import moment from 'moment'
import { goToNav, debounce, getDictsDataList } from '@frame/utils'
import consts from './consts'
import watermark from './utils/watermark'
import { columnTranslate } from '@frame/utils/table-col-translate.js'
import { encryptPath, decryptPath } from './utils/path-encrypt.js'
export default {
  install(Vue) {
    // click 事件 添加 防抖
    const on = Vue.prototype.$on
    // table表头header集合
    const commonTableHeader = {
      tableHeaderLabelList: [],
      // 表头自动计算高度
      getTableHeaderCalculate(ref) {
        if (ref && ref.$children) {
          this.tableHeaderLabelList = []
          ref.$children.forEach(item => {
            if (item.label && item.label != '操作') {
              return this.tableHeaderLabelList.push(item.label)
            }
          })
          setTimeout(() => {
            if (this.tableHeaderLabelList.length) {
              const tableWrap = document.querySelector('.el-table__fixed-header-wrapper')
              const elTableFixed = document.querySelector('.el-table__fixed')
              const elTableFixedRight = document.querySelector('.el-table__fixed-right')
              if (tableWrap) {
                if (elTableFixed) {
                  elTableFixed.querySelector('.el-table__fixed-body-wrapper').style.top =
                    Math.ceil(tableWrap.offsetHeight) + 'px'
                }
                if (elTableFixedRight) {
                  elTableFixedRight.querySelector('.el-table__fixed-body-wrapper').style.top =
                    Math.ceil(tableWrap.offsetHeight) + 'px'
                }
              }
            }
          }, 100)
        }
      }
    }
    Vue.prototype.$on = function (event, fn) {
      const newFunc = event === 'click' ? debounce(fn) : fn
      on.call(this, event, newFunc)
    }
    Vue.prototype.$watermark = watermark
    Vue.prototype.$goToNav = goToNav
    Vue.prototype.$consts = consts
    Vue.prototype.$moment = moment
    Vue.prototype.$eventBus = new Vue()
    Vue.prototype.$table_header = commonTableHeader
    Vue.prototype.$columnTranslate = columnTranslate
    Vue.prototype.$dicts = getDictsDataList
    Vue.prototype.$encryptPath = encryptPath
    Vue.prototype.$decryptPath = decryptPath
  }
}
