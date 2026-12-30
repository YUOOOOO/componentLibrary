export default {
  state: {
    menuList: [],
    menuItem: null, // 当前菜单
    layoutSize: true, // 控制屏幕
    sideBarSize: false, // 小屏菜单
    sideBarWidth: Number(process.env.VUE_APP_SIDE_BAR_WIDTH) || 200, // 侧边栏宽度(通过VUE_APP_SIDE_BAR_WIDTH配置, 配置为空时取默认200; 统一为数字类型, 避免参与运算时字符串拼接)
    appNameSize: true, // 控制项目名
    menuCollapse: false, // 控制菜单折叠状态
    modalMaskList: [], // 弹窗遮罩
    messageNotReadNum: 0, // 站内信未读数量
    iframeList: [], // iframe页面
    responsesStatus: null, // ajax状态
    filterStatus: { status: {}, route: {}, timeKeys: {} }
  },
  mutations: {
    setMenuList(state, menuList) {
      state.menuList = menuList
    },
    saveFilterStatus(state, filterStatus) {
      state.filterStatus = filterStatus
    },
    setLayoutSize(state, layoutSize) {
      state.layoutSize = layoutSize
    },
    setSideBarSize(state, sideBarSize) {
      state.sideBarSize = sideBarSize
    },
    // 拖拽拉伸过程中高频调用: 只更新内存中的宽度, 不写 localStorage
    updateSideBarWidth(state, width) {
      state.sideBarWidth = width
    },
    // 设置侧边栏宽度并持久化(拖拽结束/初始化时调用), 便于下次进入页面恢复宽度
    setSideBarWidth(state, width) {
      state.sideBarWidth = width
      try {
        localStorage.setItem('sideBarWidth', width)
      } catch (e) {
        console.warn('Failed to save sideBarWidth to localStorage', e)
      }
    },
    setAppNameSize(state, appNameSize) {
      state.appNameSize = appNameSize
    },
    setModalMaskList(state, modalMaskList) {
      state.modalMaskList = modalMaskList
    },
    setMessageNotReadNum(state, messageNotReadNum) {
      state.messageNotReadNum = messageNotReadNum
    },
    setAreaDisabledDrag() {
      console.log('setAreaDisabledDrag not defined')
    },
    setIframeList(state, iframeList) {
      state.iframeList = iframeList
    },
    setMenuItem(state, menuItem) {
      state.menuItem = menuItem
    },
    setMenuCollapse(state, menuCollapse) {
      state.menuCollapse = menuCollapse
    },
    setResponsesStatus(state, status) {
      state.responsesStatus = status
    }
  }
}
