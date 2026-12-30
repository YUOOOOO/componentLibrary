/**
 * 消息相关扩展插件，注意按插件使用时必须通过Vue.use()形式执行;同时也支持普通import形式调用。
 * 注意：此插件声明的Vue原型方法与elementUI声明的存在冲突，必须放在其后以覆盖。
 */
import { Message, MessageBox } from 'element-ui'
/**
 * 成功提示
 * @param {string} msg - 提示文案
 * @param {number} duration - 提示时间，默认5秒
 * @param {boolean} dangerouslyUseHTMLString - 是否危险使用HTML字符串
 * @param {boolean} showClose - 是否显示关闭按钮
 */
function success(msg, duration = 5000, dangerouslyUseHTMLString = false, showClose = true) {
  return Message.success({
    message: msg,
    duration,
    showClose,
    dangerouslyUseHTMLString
  })
}
/**
 * 警告提示
 * @param {string} msg - 提示文案
 * @param {number} duration - 提示时间，默认5秒
 * @param {boolean} dangerouslyUseHTMLString - 是否危险使用HTML字符串
 * @param {boolean} showClose - 是否显示关闭按钮
 */
function warning(msg, duration = 5000, dangerouslyUseHTMLString = false, showClose = true) {
  return Message.warning({
    message: msg,
    duration,
    showClose,
    dangerouslyUseHTMLString
  })
}
/**
 * 错误提示
 * @param {string} msg - 提示文案
 * @param {number} duration - 提示时间，默认5秒
 * @param {boolean} dangerouslyUseHTMLString - 是否危险使用HTML字符串
 * @param {boolean} showClose - 是否显示关闭按钮
 */
function error(msg, duration = 5000, dangerouslyUseHTMLString = false, showClose = true) {
  return Message.error({
    message: msg,
    duration,
    showClose,
    dangerouslyUseHTMLString
  })
}

/**
 * 提示框
 * @param {*} msg
 * @param {*} title
 * @param {*} type
 * @param {*} callback
 */
function alert(msg, title, type, callback) {
  return MessageBox.alert(msg, title || '提示', {
    type: type,
    callback: callback
  })
}

/**
 * 确认框
 * @param {*} msg
 * @param {*} title
 * @param {*} done
 * @param {*} cancel
 * @param {*} cfg
 */
function confirm(msg, title, done, cancel = () => { }, cfg = {}) {
  MessageBox.confirm(msg, title || '提示', {
    type: cfg.type || 'warning',
    confirmButtonText: cfg.okText || '确 定',
    cancelButtonText: cfg.cancelText || '取 消',
    closeOnClickModal: false,
    distinguishCancelAndClose: cfg.distinguishCancelAndClose || false,
    customClass: cfg.customClass || 'cc-confirm'
  })
    .then(() => {
      done()
    })
    .catch((action) => {
      cancel(action)
    })
}

/**
 * 输入弹窗
 * @param {*} msg
 * @param {*} title
 * @param {*} done
 * @param {*} cancel
 * @param {*} cfg
 */
function prompt(
  msg,
  title,
  done = () => { },
  cancel,
  cfg = {}
) {
  MessageBox.prompt(msg, title || '提示', {
    confirmButtonText: cfg.okText || '确 定',
    cancelButtonText: cfg.cancelText || '取 消',
    inputType: cfg.inputType || 'textarea',
    inputValue: cfg.inputValue,
    inputPattern: cfg.reg,
    inputValidator: cfg.validator,
    inputErrorMessage: cfg.errormsg,
    closeOnClickModal: false
  })
    .then(({ value }) => {
      done(value)
    })
    .catch(() => {
      cancel && cancel()
    })
}

/**
 * 提示信息更多文案预览展开收起
 * @param {*} element Vue的createElement方法
 * @param {string} content 提示文案
 * @param {number} maxPreviewLength 预览最大长度，默认180
 * @param {string} msgUidCounter 消息唯一标识计数器，默认0
 * @returns {string} 预览文案
 */
export function messageContentPreview(element, content, maxPreviewLength = 500) {
  const h = element
  const MAX_PREVIEW_LENGTH = maxPreviewLength // 预览默认最大长度
  const uid = 'msg-' + Math.random().toString(36).substring(2) // 消息唯一标识

  if (content.length <= MAX_PREVIEW_LENGTH) {
    return h('div', { class: 'el-message__content', style: { width: '100%' } }, [
      h('div', {}, content)
    ])
  }

  const previewText = content.substring(0, MAX_PREVIEW_LENGTH) + '...'
  const createLink = (text, handler) => {
    return h('a', {
      class: 'msg-full-content-link',
      on: {
        click: handler
      }
    }, text)
  }

  return h('div', { class: 'el-message__content' }, [
    h('div', { attrs: { 'data-msg-content-uid': uid } }, [
      h('div', { class: 'msg-preview-content' }, [
        h('span', previewText),
        createLink('展开更多', () => {
          const wrapper = document.querySelector(`[data-msg-content-uid="${uid}"]`)
          if (!wrapper) return
          wrapper.querySelector('.msg-preview-content').style.display = 'none'
          wrapper.querySelector('.msg-full-content').style.display = 'block'
          wrapper.querySelector('.msg-full-content-text').style.maxHeight = '500px'
          wrapper.querySelector('.msg-full-content-text').style.overflowY = 'auto'
        })
      ]),
      h('div', { class: 'msg-full-content', style: { display: 'none' } }, [
        h('div', { class: 'msg-full-content-text' }, [
          h('span', content)
        ]),
        createLink('收起', () => {
          const wrapper = document.querySelector(`[data-msg-content-uid="${uid}"]`)
          if (!wrapper) return
          wrapper.querySelector('.msg-full-content').style.display = 'none'
          wrapper.querySelector('.msg-preview-content').style.display = 'block'
        })
      ])
    ])
  ])
}

/**
 * 带插入提示信息标题的文案预览
 * @param {*} title 提示文案标题
 * @param {string} content 提示文案
 * @returns {string} 预览文案
 */
export function messageContentWithTitle(title, content) {
  return `<div class="cc-message-title">${title}</div><div class="cc-message-text">${content}</div>`
}

export default {
  success,
  warning,
  error,
  alert,
  confirm,
  prompt,
  install(Vue) {
    Vue.prototype.$success = success;
    Vue.prototype.$warning = warning;
    Vue.prototype.$error = error;
    Vue.prototype.$alert = alert;
    Vue.prototype.$confirm = confirm;
    Vue.prototype.$prompt = prompt;
  }
};
