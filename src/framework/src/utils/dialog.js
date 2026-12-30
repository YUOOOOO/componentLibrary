// import { defineAsyncComponent, createVNode, render } from 'vue'
import Vue from 'vue'
import store from '@frame/store'
import router from '@frame/router'

let id = 0 // 容器类名计数

const notifyInstances = [] // notify 实例池子

// notify 弹窗消失 数量跟踪 - 调整后续的notify的top值
const notifyInstancesSpliceTrack = (height = 0, index = 0) => {
  notifyInstances.forEach((ins, i) => {
    if (i >= index) {
      ins.el.style.top = ins.el.getBoundingClientRect().top - height - 16 + 'px'
    }
  })
}

/**
 * 拖拽绑定
 * @param {*} dragEl 拖拽事件绑定元素
 * @param {*} dragWrap 拖拽目标元素
 */
const bindDrag = (dragEl, dragWrap) => {
  const style =
    dragWrap.currentStyle || window.getComputedStyle(dragWrap, null)
  dragEl.onmousedown = e => {
    const disx = e.clientX - dragWrap.offsetLeft
    const disy = e.pageY - dragWrap.offsetTop

    document.onmousemove = e => {
      let x = e.pageX - disx
      let y = e.pageY - disy
      const { clientWidth, clientHeight } = document.body
      const maxX = clientWidth - parseInt(style.width)
      const maxY = clientHeight - parseInt(style.height)

      if (x < 0) {
        x = 0
      } else if (x > maxX) {
        x = maxX
      }

      if (y < 0) {
        y = 0
      } else if (y > maxY) {
        y = maxY
      }

      dragWrap.style.left = x + 'px'
      dragWrap.style.top = y + 'px'
    }

    document.onmouseup = function () {
      document.onmousemove = document.onmouseup = null
    }
  }
}
class Dialog {
  static showModalDialog(title, component, options = {}, params = {}) {
    return new Promise((resolve, reject) => {
      // 创建弹窗容器
      const layoutWrap = document.createElement('div')
      const layoutMain = document.createElement('div')
      const layoutHeader = document.createElement('div')
      const layoutBody = document.createElement('div')
      const layoutHeaderTitle = document.createElement('div')
      const layoutHeaderClose = document.createElement('i')
      layoutWrap.className = `el-dialog__wrapper cc-show-dialog-nomodal-${id++}`
      // 兼容ie style 在 ie 浏览器中为只读属性,不可编辑
      layoutWrap.style.position = 'fixed'
      layoutWrap.style.left = '0'
      layoutWrap.style.top = '0'
      layoutWrap.style.right = '0'
      layoutWrap.style.bottom = '0'
      layoutWrap.style.zIndex = 1000 + id
      layoutWrap.style.background = 'rgba(0,0,0,.2)'
      layoutWrap.style.display = 'flex'
      layoutWrap.style.justifyContent = 'center'
      if (options.center !== false) {
        layoutWrap.style.alignItems = 'center'
      }
      layoutMain.style.position = 'absolute'
      layoutMain.style.width = `${options.width || 'auto'}`
      layoutMain.style.height = `${options.height || 'auto'}`
      layoutMain.style.marginBottom = `0px`
      layoutMain.style.display = "flex"
      layoutMain.style.flexDirection = "column"
      layoutMain.className = 'el-dialog '
      // if (!options.center) {
      //   layoutWrap.style.top = '15vh'
      // }
      layoutHeader.className = 'el-dialog__header'
      layoutHeader.style.cursor = 'move'
      layoutHeader.style.userSelect = 'none'
      layoutHeader.style.display = 'flex'
      layoutHeaderTitle.className = 'cc-show-dialog-header-title'
      layoutHeaderTitle.style.flexGrow = '1'
      layoutHeaderTitle.innerHTML = title
      layoutHeaderClose.className = 'el-dialog__close el-icon el-icon-close'
      layoutHeaderClose.style.cursor = 'pointer'
      if (options.noClose) {
        layoutHeaderClose.style.display = 'none'
      } else {
        layoutHeaderClose.style.display = 'block'
      }
      // layoutHeaderClose.style = `display:${options.noClose ? 'none' : 'block'}`
      layoutBody.className = 'el-dialog__body'
      layoutBody.style.flexGrow = "1"
      layoutHeader.appendChild(layoutHeaderTitle)
      layoutHeader.appendChild(layoutHeaderClose)

      // 给 弹窗 绑定 拖拽事件
      bindDrag(layoutHeader, layoutMain)

      const Content = Vue.extend(component)
      const vueObj = new Content({
        router,
        store,
        propsData: params
      })

      vueObj.observer = {
        cancel: function (isSuccess = false) {
          this.close()
          if (isSuccess) {
            resolve(isSuccess)
          } else {
            resolve(false)
          }
        },
        close: () => {
          vueObj.$destroy()
          document.body.removeChild(layoutWrap)
          layoutWrap && layoutWrap.remove()
        }
      }
      vueObj.$mount()
      layoutBody.appendChild(vueObj.$el)

      layoutHeaderClose.addEventListener('click', () => {
        vueObj.observer.close()
      })
      layoutMain.appendChild(layoutHeader)
      layoutMain.appendChild(layoutBody)
      layoutWrap.appendChild(layoutMain)

      document.body.appendChild(layoutWrap)
    })
  }

  static showDialog(title, component, options = {}, params = {}) {
    return new Promise((resolve, reject) => {
      // 创建弹窗容器
      // const layout = document.createElement('div')
      const layoutWrap = document.createElement('div')
      const layoutMain = document.createElement('div')
      const layoutHeader = document.createElement('div')
      const layoutBody = document.createElement('div')
      const layoutHeaderTitle = document.createElement('div')
      const layoutHeaderClose = document.createElement('i')
      // layout.className = `cc-show-dialog cc-show-dialog-${id++}`
      // 兼容ie style 在 ie 浏览器中为只读属性,不可编辑
      layoutWrap.style.position = 'absolute'
      layoutWrap.style.pointerEvents = 'none'
      layoutWrap.style.zIndex = 1000 + id
      layoutWrap.className = `el-dialog__wrapper cc-show-dialog-nomodal-${id++}`
      layoutMain.style.position = 'absolute'
      layoutMain.style.pointerEvents = 'initial'
      layoutMain.style.width = `${options.width || '300px'}`
      layoutMain.style.height = `${options.height || '300px'}`
      layoutMain.style.left = document.body.clientWidth * 0.5 - 0.5 * parseInt(options.width || 300) + 'px'
      layoutMain.style.top = document.body.clientHeight * 0.5 - 0.5 * parseInt(options.height || 300) + 'px'
      layoutMain.className = 'el-dialog '
      layoutMain.style.display = "flex"
      layoutMain.style.flexDirection = "column"
      layoutHeader.className = 'el-dialog__header'
      layoutHeader.style.cursor = 'move'
      layoutHeader.style.userSelect = 'none'
      layoutHeader.style.display = 'flex'
      layoutHeaderTitle.className = 'cc-show-dialog-header-title'
      layoutHeaderTitle.style.flexGrow = '1'
      layoutHeaderTitle.innerHTML = title
      layoutHeaderClose.className = 'el-dialog__close el-icon el-icon-close'
      layoutHeaderClose.style.cursor = 'pointer'
      // if (options.noClose) {
      //   layoutHeaderClose.style.display = 'none'
      // } else {
      //   layoutHeaderClose.style.display = 'block'
      // }
      layoutBody.className = 'el-dialog__body'
      layoutBody.style.flexGrow = "1"
      layoutHeader.appendChild(layoutHeaderTitle)
      layoutHeader.appendChild(layoutHeaderClose)

      // 给 弹窗 绑定 拖拽事件
      bindDrag(layoutHeader, layoutMain)

      const Content = Vue.extend(component)
      const vueObj = new Content({
        router,
        store,
        propsData: params
      })

      vueObj.observer = {
        cancel: function (isSuccess = false) {
          this.close()
          if (isSuccess) {
            resolve(isSuccess)
          } else {
            resolve(false)
          }
        },
        close: () => {
          vueObj.$destroy()
          document.body.removeChild(layoutWrap)
          layoutWrap && layoutWrap.remove()
        }
      }
      vueObj.$mount()
      layoutBody.appendChild(vueObj.$el)
      layoutHeaderClose.addEventListener('click', () => {
        vueObj.observer.close()
      })
      layoutMain.appendChild(layoutHeader)
      layoutMain.appendChild(layoutBody)
      layoutWrap.appendChild(layoutMain)

      document.body.appendChild(layoutWrap)
    })
  }

  static showNotify(component, params) {
    const layout = document.createElement('div')
    layout.classList.add('rh-notify')
    layout.classList.add(`rh-notify-${id++}`)
    layout.style.position = 'fixed'
    layout.style.zIndex = 1000
    layout.style.right = '16px'
    layout.id = `notify-${id}`
    let top = 0
    notifyInstances.forEach(ins => {
      top += ins.el.offsetHeight + 16
    })
    top += 16
    layout.style.top = top + 'px'
    const Content = Vue.extend(component)
    const vueObj = new Content({
      router,
      store,
      propsData: params
    })
    const observer = {
      close: () => {
        vueObj.$destroy()
        const height = layout.offsetHeight
        document.body.removeChild(layout)
        layout && layout.remove()
        const index = notifyInstances.findIndex(v => v.id === layout.id)
        notifyInstances.splice(index, 1)
        notifyInstancesSpliceTrack(height, index)
      }
    }
    vueObj.observer = observer
    vueObj.$mount()
    layout.appendChild(vueObj.$el)
    document.body.appendChild(layout)
    notifyInstances.push({ id: layout.id, el: layout })
  }
}

export default {
  showDialog: Dialog.showDialog,
  showModalDialog: Dialog.showModalDialog,
  install(Vue) {
    Vue.prototype.$dialog = Dialog.showModalDialog;
  }
}
