// 每项对应 entries 下独立组件目录，入口由目录名自动加载。
export default [
  {
    group: '查询筛选',
    children: [
      { id: 'filter-view', name: 'FilterView 筛选弹层' }
    ]
  },
  {
    group: '表单与选择',
    children: [
      { id: 'leaf-module-cascader', name: 'LeafModuleCascader 叶子模块' },
      { id: 'module-cascader-form', name: 'ModuleCascaderForm 模块选择' },
      { id: 'select-disable-echo', name: 'SelectDisableEcho 禁用项回显' },
      { id: 'quarter', name: 'Quarter 季度选择' }
    ]
  },
  {
    group: '文件处理',
    children: [
      { id: 'paste-upload-file', name: 'PasteUploadFile 粘贴附件' },
      { id: 'upload-file', name: 'UploadFile 分步导入' }
    ]
  },
  {
    group: '弹窗与抽屉',
    children: [
      { id: 'project-dialog', name: 'ProjectDialog 通用弹窗' },
      { id: 'kpi-drawer', name: 'KpiDrawer 局部抽屉' },
      { id: 'pmis-drawer-layout', name: 'PmisDrawerLayout 页签抽屉' },
      { id: 'limit-tip-dialog', name: 'LimitTipDialog 数量提示' }
    ]
  },
  {
    group: '布局与信息展示',
    children: [
      { id: 'kpi-card', name: 'KpiCard 信息卡片' },
      { id: 'pmis-collapsible-section', name: 'PmisCollapsibleSection 折叠分区' },
      { id: 'pmis-review-floating-panel', name: 'PmisReviewFloatingPanel 审核面板' },
      { id: 'timeline-template', name: 'TimeLineTemplate 时间轴' },
      { id: 'cc-milestone', name: 'CcMilestone 里程碑节点' },
      { id: 'milestone-template', name: 'MilestoneTemplate 里程碑组合' },
      { id: 'process-flow-chart', name: 'ProcessFlowChart 流程图' }
    ]
  },
  {
    group: '表格工具',
    children: [
      { id: 'table-column', name: 'TableColumn 列设置' },
      { id: 'vxe-custom-column-export', name: 'VxeCustomColumnExport 导出列' }
    ]
  }
]
