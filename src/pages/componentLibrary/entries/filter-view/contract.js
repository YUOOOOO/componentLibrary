// 以下说明核对 FilterView、Form、FilterFieldControl 的当前实现，不把历史配置当作已支持功能。
export const sections = [
  {
    id: 'props',
    title: 'FilterView 组件参数（全部 9 项）',
    columns: ['参数', '类型／默认值', '完整说明'],
    rows: [
      ['tabsList', 'Array；[]', '业务页签数组，仅 mode="tabs" 显示。元素结构见下表。内部会追加接口返回的自定义视图，不需要调用方拼接。'],
      ['queryList', 'Array；[]', '筛选字段配置，即 search-data.js 导出的 queryList。父组件应按实例深拷贝后传入。字段初始化、表单渲染、事件回传结构见字段说明。'],
      ['activeNameValue', 'String；空字符串', '初始／外部指定的页签 type。watch 会更新内部 activeName，并请求当前路由的自定义视图列表；不提供 update:activeNameValue，不能依赖 .sync。通过 tab-click/history-data 获取内部变化。'],
      ['mode', 'String；tabs', '只明确支持 tabs 和 form。tabs 显示业务页签与方案操作；form 为单列筛选、无方案操作。不要传入 custom 等自造模式。'],
      ['alwaysUpdate', 'Boolean；false', '虽然公开声明，但 FilterView 向内部 Form 始终传 always-update=true。设置 false 不会停止 get-update-data；不能把该参数作为关闭实时回传的开关。'],
      ['isFilter', 'Boolean；true', '是否显示筛选入口及弹层。false 不隐藏业务页签、left-group 和 right-buttons。'],
      ['labelWidth', 'String；空字符串', '传给 Form 的表单标签宽度，如 120px。不传时竖排单列为 100px，多列为 140px。'],
      ['formMinWidth', 'Number；367，单位 px', '仅 form 模式有效：弹层宽=max(367, formMinWidth, round(窗口宽×24%))。不是最大宽度，不用于 tabs，也不改变内部控件样式。'],
      ['extraFilterData', 'Array；[]', '不参与表单渲染的附加字段配置。保存／另存为时合并进序列化 filterData，与顶层 queryList 同 field 时附加项覆盖；不自动写入 query、不计筛选数量。加载方案后由业务方在 get-query-list 中拆出恢复。']
    ]
  },
  {
    id: 'search-data',
    title: 'search-data.js 配置格式',
    columns: ['字段', '类型／默认行为', '说明'],
    rows: [
      ['queryList', 'Array；调用方提供', '传给 :query-list。组件不直接读取 search-data.js 文件，也不识别该文件名；由页面 import 后传入。详细字段配置见下表。'],
      ['tabsList', 'Array；调用方提供', '传给 :tabs-list。示例结构：[{ name: "全部", type: "all", edit: false }]。'],
      ['tabsList[].name', 'String；无默认值', '可见页签文字，同时用于当前筛选弹层标题。'],
      ['tabsList[].type', 'String；无默认值', '页签唯一标识，作为 el-tab-pane 的 name；activeNameValue 必须匹配此值。不要用 filter_btn，该值留给筛选按钮。'],
      ['tabsList[].edit', 'Boolean；缺省不显示菜单', 'true 显示重命名／删除自定义方案菜单。普通业务页签应不传或设 false，否则操作会调用真实方案接口。'],
      ['自定义方案附加字段', 'id / viewName / sortOrder / filterData', '由方案接口提供；内部把 viewName 同时转为 type/name、edit=true。filterData 为 JSON 字符串形式的字段数组。不要把普通演示页签伪装成后端方案。']
    ]
  },
  {
    id: 'querylist',
    title: 'queryList 字段配置（search-data.js 的核心部分）',
    columns: ['字段', '类型／默认值', '作用、适用范围和限制'],
    rows: [
      ['field', 'String；空字符串', '必填的唯一查询键，写入 query[field]。group 的 field 只用作容器 key，不进入 query；separator 不需要 field。'],
      ['fieldName', 'String；空字符串', '表单标签文字。不要用 label 代替；label 只用于 options 元素。group 使用父项 fieldName，子项不单独显示标签。'],
      ['type', 'String；空字符串', '可渲染类型：input、select、cascader、leaf-module、date、radio、switch、checkbox、group。separator 仅用于 group.children。其他类型不会渲染对应控件。'],
      ['show', 'Boolean；Form 合并默认 true', '控制顶层表单项是否渲染，建议明确填写。FilterView 计算列数时直接读取原数组 item.show，未填 show 会与 Form 的默认可见性不一致。隐藏项仍可能初始化并回传 query。group 子项 show=false 不会在模板中隐藏子控件，只在计数等逻辑中跳过，不要用它隐藏子项。'],
      ['value', 'String / Number / Boolean / null；初始空字符串转 null', '标量字段初始值。false、0 保留；checkbox 用 Boolean，空值变 false；switch 非空转 Boolean。多选、级联、daterange 不从这里初始化，使用 resultArr。'],
      ['resultArr', 'Array；未提供按 [] 处理', 'select 且 multiple=true、所有 cascader、date 且 dateType=daterange 的初始值与回写值。单选级联也使用路径数组；多选级联为路径数组的数组。'],
      ['placeholder', 'String；空字符串', 'input 空值回退"请输入"，select/cascader/date/leaf-module 回退"请选择"。未分别绑定范围日期的 start-placeholder/end-placeholder。'],
      ['disabled', 'Boolean；false', '传给输入、下拉、级联、日期、单选、开关、复选框及叶子模块，控制禁用。'],
      ['readonly', 'Boolean；false', '模板传给 input/select/cascader/date/radio/switch/checkbox；是否实际支持由底层 Element UI 控件决定，不能认为所有控件都只读。leaf-module 未绑定此字段。需可靠禁止编辑请用 disabled。'],
      ['options', 'Array；[]', 'select/radio 为 [{ label, value }]；cascader 为 [{ label, value, children }]。select 和 radio 未绑定 options[].disabled；不要宣称支持逐项禁用。'],
      ['multiple', 'Boolean；false', 'select、cascader 多选；date 模板也透传，但日期选择类型主要由 dateType 决定。仅 select 的 multiple 参与数组类型判定；cascader 始终数组。'],
      ['collapseTags', 'Boolean；未传视为 true', 'select/cascader 多选标签默认折叠；设 false 取消折叠。'],
      ['isClearable', 'Boolean；未传视为 true', 'select 控制 clearable；radio 控制"清除／不限"。input/cascader 为固定 clearable，不读此配置。日期未显式绑定该字段。'],
      ['filterable', 'Boolean；未传视为 false', '仅非远程 select 控制本地筛选。remote=true 的 select 固定 filterable。cascader 未透传此字段。'],
      ['inputType', 'String；未提供', 'inputType="number" 时 Form 过滤所有非 0–9 字符，返回字符串，不是 Number；不支持负号、小数、科学计数。并未改变 el-input 的 HTML type。'],
      ['dateType', 'String；date', '传给 el-date-picker 的 type，如 date/daterange/month/year。当前数组判定只处理 daterange，其他范围／多日期类型不能直接认为受完整支持。'],
      ['pickerOptions', 'Object；Form 默认 []', '原样传给 el-date-picker 的 picker-options；实际使用应按 Element UI API 传 Object，例如 disabledDate(time)。'],
      ['format', 'String；yyyy-MM-dd', '日期显示格式；如果没填 valueFormat，也作为输出日期字符串格式。'],
      ['valueFormat', 'String；回退 format，再回退 yyyy-MM-dd', '日期输出格式。可与显示格式分开配置。'],
      ['checkboxLabel', 'String；未提供', 'checkbox 右侧文字；字段标签仍由 fieldName 决定。'],
      ['tip', 'String；未提供', '控件右侧问号提示文本，input/select 等普通项和 group 子控件均可用。'],
      ['span', 'Number；未提供', 'span===2 添加 is-span-2 类。当前 Form 普通项本身也是 width:100%，不能承诺它一定跨越两个物理列。列分配按顶层项数量，而不是 span。'],
      ['children', 'Array；group 缺省 []', 'group 的一级子项数组，每项使用同样字段协议；每个非 separator 子项 field 写入扁平 query。嵌套 group 不在控件模板支持范围内。'],
      ['separator', 'String；未提供', 'group 中控件之间的分隔文字；空字符串也回退为 ~。如果 children 已有 separator 子项，不再自动插入。'],
      ['text', 'String；~', '仅 type=separator 子项的显示文字；不进入 query、不计数。'],
      ['widthPercent', 'Number / 数字字符串；未提供', 'group 子项宽度占容器百分比。有限且大于 0 时生效；未限制 <=100，应由调用方控制总宽。未设时输入类伸展、checkbox/radio/switch 按内容宽。'],
      ['allowDisabled', 'Boolean；false', '仅 leaf-module：是否允许查询场景选择禁用叶子。联动项目来源为同一 query 的 projectId；数组必须只有一个项目，否则模块组件收到 null。'],
      ['remote', 'Boolean；false', 'select 启用远程检索；实际请求、回显规则见后表。其他类型不使用 remote。'],
      ['url', 'String；空字符串', '远程搜索前缀；实际直接 get(url + queryString)，组件不拼接 params、不额外编码关键词。'],
      ['formatRemote', 'Object；未提供', '远程结果映射字段：{ label: "name", value: "id" }。普通接口和 projectId 分支会直接访问此对象，应始终配置。'],
      ['remoteExactOptions', 'Object；可选', '输入完整关键词时优先使用对应选项，例如 / 匹配无需机型，值为数字 0。其他关键词走远程请求。'],
      ['remoteEchoOptions', 'Array；未提供', '远程已选项显示文本，格式 [{ label, value }]，不是原始接口对象。合并当前选中值对应的回显项；单选值要与 value 对应，多选与 resultArr 对应。']
    ]
  },
  {
    id: 'slots',
    title: '插槽（全部 4 项）',
    columns: ['名称', '作用域参数', '使用及责任'],
    rows: [
      ['after-filter', '无', '紧跟筛选弹层入口，用于展示业务统计。'],
      ['left-group', '无', '快捷搜索或其他左侧控件；form 有此插槽时筛选入口靠左，没有时靠右；内容的状态和提交由调用方维护。'],
      ['custom-form-item', '无', '位于内部 el-form 中，建议放 el-form-item。不会自动合入 query，不自动计数或重置；调用方在 confirm/reset 中处理。不能直接取到内部 query 的作用域变量。'],
      ['right-buttons', '无', '右侧新建、刷新等按钮；由调用方绑定事件。与 isFilter 无关，不会因隐藏筛选入口而消失。']
    ]
  },
  {
    id: 'values',
    title: '值、清空、重置与计数',
    columns: ['类型／场景', '初始化', '清空／重置与注意点'],
    rows: [
      ['input／单选 select／radio／普通 date', '使用 value；空字符串和 undefined 转 null，0/false 保留。', '重置为 null。radio 恰有两个非空选项且可清空时自动追加"不限"（null）；其他单选提供清除图标。'],
      ['多选 select／所有 cascader／daterange', '使用 resultArr，缺省 []。级联单选也是路径数组。', '清空／重置为 []；其他 dateType 不纳入该数组约定。'],
      ['checkbox', 'value 非空转 Boolean，缺省 false。', '重置 false；false 不计筛选数量。'],
      ['switch', '非空转 Boolean，空值为 null。', '重置 null，而非 false；用户关闭时通常为 false，false 不计筛选数量。'],
      ['group', '递归初始化一级非 separator 子项，不产生父 field 键。', '计数按每个子字段而非每个 group；子项各自重置，separator 跳过。'],
      ['隐藏项与计数', '隐藏顶层项仍会初始化；表单渲染按 show 筛选。', '计数忽略隐藏字段、null/undefined/空白串/空数组；保留 radio 的 false 和数值 0 作为有效条件。show=false 不保证字段从 query 删除。'],
      ['自定义插槽', '父页面自行初始化。', '父页面在 confirm 中合并，在 reset 中清空；不会自动参与计数。'],
      ['对象快照', '返回的 query/newQueryList 包含当前状态。', '要长期保存独立快照，调用方应深拷贝；配置包含函数时 JSON 序列化不会保留函数。']
    ]
  }
]
