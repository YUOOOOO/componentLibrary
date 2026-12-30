// 定制化常量
export default {
  // 项目内需要手动角色权限配置才会显示出来的页面ID列表（默认无需配置，所有角色默认都能看到）
  MENU_PERMISSION_ID_LIST: [
    '1980530267722485796', // 绩效报表
    '1726483920571638274', // 管理员补报工时
    '8374920481756293845', // 功能开关
  ],
  // 工作项类型
  JOB_TYPE_LIST: [
    {
      value: 1,
      label: '任务',
    },
    // {
    //   value: 2,
    //   label: '需求'
    // }
    // , {
    //   value: 3,
    //   label: '会议'
    // }
    // , {
    //   value: 4,
    //   label: '里程碑'
    // }
  ],
  // 项目、工作项、审核共用同一状态
  PROJECT_STATUS_LIST: [
    {
      value: -1,
      label: '草稿',
      show: true,
      disabled: false,
      color: '#999',
      border: '#999',
      background: '#9999991A',
    },
    // {
    //   value: 0,
    //   label: '未开始',
    //   show: true,
    //   disabled: false,
    //   color: '#DD5824',
    //   border: '#DD5824',
    //   background: '#DD58241A'
    // },
    // {
    //   value: 1,
    //   label: '待办',
    //   show: true,
    //   disabled: false,
    //   color: '#DD5824',
    //   border: '#DD5824',
    //   background: '#DD58241A'
    // },
    {
      value: 2,
      label: '进行中',
      show: true,
      disabled: false,
      color: '#0C50A5',
      border: '#0C50A5',
      background: '#0C50A51A',
    },
    // {
    //   value: 3,
    //   label: '已完成',
    //   show: true,
    //   disabled: false,
    //   color: '#fff',
    //   border: '#0C50A5',
    //   background: '#DD5824'
    // },
    {
      value: 4,
      label: '废弃',
      show: true,
      disabled: false,
      color: '#fff',
      border: '#A7AEB6',
      background: '#A7AEB6',
    },
    {
      value: 5,
      label: '已关闭', // IPD:指项目完成
      show: true,
      disabled: false,
      color: '#fff',
      border: '#0C50A5',
      background: '#0C50A5',
    },
    {
      value: 6,
      label: '暂停',
      show: true,
      disabled: false,
      color: '#AA0069',
      border: '#AA0069',
      background: '#AA00691A',
    },
    {
      value: 7,
      label: '正在提交',
      show: true,
      disabled: false,
      color: '#DD5824',
      border: '#DD5824',
      background: '#DD58241A',
    },
    {
      value: 8,
      label: '正在审阅',
      show: true,
      disabled: false,
      color: '#DD5824',
      border: '#DD5824',
      background: '#DD58241A',
    },
  ],
  // 工作项状态
  JOB_STATUS_LIST: [
    {
      value: -1,
      label: '草稿',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 0,
      label: '未开始',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 1,
      label: '待办',
      show: false,
      disabled: true,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 2,
      label: '进行中',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 3,
      label: '已完成',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 4,
      label: '已取消',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 5,
      label: '已关闭',
      show: false,
      disabled: true,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 6,
      label: '暂停',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
  ],
  // 工作项状态-过滤草稿、暂停
  JOB_STATUS_FILTER_LIST: [
    {
      value: 0,
      label: '未开始',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 1,
      label: '待办',
      show: false,
      disabled: true,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 2,
      label: '进行中',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 3,
      label: '已完成',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 4,
      label: '已取消',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 5,
      label: '已关闭',
      show: false,
      disabled: true,
      color: '#666',
      background: 'transparent',
    },
    {
      value: 6,
      label: '暂停',
      show: true,
      disabled: false,
      color: '#666',
      background: 'transparent',
    },
  ],
  // 工作项状态过滤条件
  JOB_STATUS_FILTER: [
    {
      value: -1,
      label: '草稿',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 0,
      label: '未开始',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 2,
      label: '进行中',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 3,
      label: '已完成',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 4,
      label: '已取消',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 6,
      label: '暂停',
      type: 'primary ',
      disabled: true,
    },
  ],
  // 工作项状态-过滤草稿
  JOB_STATUS_FILTER_DRAFT_LIST: [
    {
      value: 0,
      label: '未开始',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 2,
      label: '进行中',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 3,
      label: '已完成',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 4,
      label: '已取消',
      type: 'primary ',
      disabled: true,
    },
    {
      value: 6,
      label: '暂停',
      type: 'primary ',
      disabled: true,
    },
  ],
  // 项目变更类型
  PROJECT_CHANGE_TYPE_LIST: [
    {
      value: 1,
      label: '里程碑调整',
    },
    {
      value: 2,
      label: '关键成员替换/角色添加',
    },
    {
      value: 3,
      label: '关键成员新增',
    },
  ],
  // 审核类型
  AUDIT_JOB_TYPE_LIST: [
    // {
    //   value: 1,
    //   label: '研发工作项'
    // },
    // {
    //   value: 2,
    //   label: '需求工作项'
    // },
    // {
    //   value: 3,
    //   label: '会议'
    // },
    {
      value: 4,
      label: '工作项延期申请',
    },
    {
      value: 5,
      label: '工作项完成申请',
    },
    {
      value: 9,
      label: '技术评审',
    },
    {
      value: 10,
      label: '问题评审',
    },
    {
      value: 12,
      label: '过点评审延期申请',
    },
    {
      value: 13,
      label: 'PRLM推送申请',
    },
    {
      value: 14,
      label: '工作项变更申请',
    },
    // {
    //   value: 6,
    //   label: '项目开始'
    // },
    // {
    //   value: 7,
    //   label: '项目变更'
    // },
    // {
    //   value: 8,
    //   label: '项目'
    // }
  ],
  // 项目进度视图-项目进度状态
  PROJECT_PROGRESS_STATUS_LIST: [
    {
      value: 0,
      label: '正常',
    },
    {
      value: 1,
      label: '预警',
    },
    {
      value: 2,
      label: '异常',
    },
  ],
  // 项目属性
  PROJECT_TYPE_LIST: [
    {
      value: 1,
      label: 'IPD项目',
      key: 'ipd',
    },
    {
      value: 3,
      label: '公共项目',
      key: 'public',
    },
  ],
  // 审核状态
  AUDIT_STATUS_LIST: [
    {
      value: 1,
      label: '审核中',
      color: '#fff',
      background: '#DD5824',
      border: '#DD5824',
    },
    {
      value: 2,
      label: '已通过',
      color: '#fff',
      background: '#0C50A5',
      border: '#0C50A5',
    },
    {
      value: 3,
      label: '已完成',
      color: '#fff',
      background: '#AA0069',
      border: '#AA0069',
    },
  ],
  // 分页配置
  PAGINATION_CONFIG: {
    // 默认页码
    pageIndex: 1,
    // 默认每页显示条数
    pageSize: 20,
    // 每页显示条数选项
    pageSizes: [10, 20, 50, 100],
    // 大数据量每页显示条数选项
    largePageSizes: [20, 50, 100, 200],
    // 分页布局
    defaultLayout: 'total, sizes, prev, pager, next, jumper',
    // 紧凑布局 (适用于弹窗内的表格)
    compactLayout: 'total, prev, pager, next',
  },
  // 每日最大报工时长
  MAXIMUM_REPORT_WORK_HOUR: 18,
};
