const config = {
  inserted(el) {
    const layerHeader = el.querySelector('.el-dialog__header')
    const dragDom = el.querySelector('.el-dialog')
    layerHeader.style.cssText += ';cursor:move;'
    // 获取 dragDom 的原有属性
    const style = dragDom.currentStyle || window.getComputedStyle(dragDom, null)
    const dialogDom = el && el.getAttribute("class") && el.getAttribute("class").includes('cc-dialog-wrap')
    layerHeader.onmousedown = e => {
      const disX = e.clientX - layerHeader.offsetLeft
      const disY = e.clientY - layerHeader.offsetTop
      const dragDomWidth = dragDom.offsetWidth
      const dragDomHeight = dragDom.offsetHeight
      const screenWidth = document.body.clientWidth
      const screenHeight = document.body.clientHeight
      const minDragDomLeft = dragDom.getBoundingClientRect().left
      const maxDragDomLeft = screenWidth - dragDom.getBoundingClientRect().left - dragDomWidth
      const minDragDomTop = dragDom.offsetTop
      const maxDragDomTop = screenHeight - dragDom.offsetTop - dragDomHeight
      let styL, styT
      // 当弹窗className包含cc-part-fullscreen-dialog时，不支持拖拽
      const partFullScreenDialog = el && el.className.includes('cc-part-fullscreen-dialog')
      if (partFullScreenDialog) {
        layerHeader.style.cssText += ';cursor:default;'
        return false
      } else {
        layerHeader.style.cssText += ';cursor:move;'
      }
      // 当弹窗内容区高度大于主体窗口时，不支持拖拽
      if (dialogDom && dragDomHeight > el.offsetHeight) {
        return false
      }
      if (/%/.test(style.left)) {
        styL = +document.body.clientWidth * (+style.left.replace(/%/g, '') / 100)
      } else {
        styL = +style.left.replace(/px/g, '')
      }
      if (/%/.test(style.top)) {
        styT = +document.body.clientHeight * (+style.top.replace(/%/g, '') / 100)
      } else {
        styT = +style.top.replace(/px/g, '')
      }
      document.onmousemove = e => {
        let left = e.clientX - disX
        let top = e.clientY - disY
        // 边界处理
        if (-(left) > minDragDomLeft) {
          left = -minDragDomLeft
        } else if (left > maxDragDomLeft) {
          left = maxDragDomLeft
        }
        if (-(top) > minDragDomTop) {
          top = -minDragDomTop
        } else if (top > maxDragDomTop) {
          top = maxDragDomTop
        }
        dragDom.style.cssText += `;left:${left + styL}px;top:${top + styT}px;`
      }
      document.onmouseup = () => {
        document.onmousemove = null
        document.onmouseup = null
      }
    }
  }
}

export default {
  install(Vue) {
    Vue.directive('drag', config);
  }
}
