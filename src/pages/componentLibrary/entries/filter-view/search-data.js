// 独立示例使用本地选项，不向业务接口发送演示 ID。
export default {
  tabsList: [
    { name: '全部记录', type: 'all', edit: false },
    { name: '我的记录', type: 'mine', edit: false }
  ],
  queryList: [
    { fieldName: '名称', field: 'name', type: 'input', value: null, placeholder: '请输入名称', show: true },
    { fieldName: '分类', field: 'category', type: 'select', multiple: true, resultArr: [], options: [{ label: '分类 A', value: 'a' }, { label: '分类 B', value: 'b' }], filterable: true, collapseTags: true, isClearable: true, show: true },
    { fieldName: '优先级', field: 'priority', type: 'select', value: null, options: [{ label: '高', value: 'high' }, { label: '普通', value: 'normal' }], show: true },
    { fieldName: '日期范围', field: 'dateRange', type: 'date', dateType: 'daterange', resultArr: [], format: 'yyyy-MM-dd', valueFormat: 'yyyy-MM-dd', show: true },
    { fieldName: '是否启用', field: 'enabled', type: 'radio', value: null, options: [{ label: '是', value: true }, { label: '否', value: false }], isClearable: true, show: true },
    { fieldName: '包含子项', field: 'includeChildren', type: 'checkbox', value: false, checkboxLabel: '包含子项', tip: '复选框提交 true 或 false', show: true },
    { fieldName: '通知开关', field: 'notify', type: 'switch', value: null, show: true },
    { fieldName: '层级', field: 'categoryPath', type: 'cascader', multiple: false, resultArr: [], options: [{ label: '本地示例', value: 'local', children: [{ label: '子级', value: 'child' }] }], show: true },
    {
      fieldName: '计划起止',
      field: 'planGroup',
      type: 'group',
      separator: '~',
      span: 2,
      show: true,
      children: [
        { field: 'planStart', type: 'date', dateType: 'date', value: null, widthPercent: 45, placeholder: '开始日期' },
        { field: 'planEnd', type: 'date', dateType: 'date', value: null, widthPercent: 45, placeholder: '结束日期' }
      ]
    },
    { fieldName: '数量', field: 'quantity', type: 'input', inputType: 'number', value: null, tip: '仅保留 0–9，返回数字字符串，不支持小数或负数', show: true }
  ]
}
