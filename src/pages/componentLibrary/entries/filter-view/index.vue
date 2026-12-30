<template>
  <div class="filter-doc">
    <section class="filter-doc__content">
      <header class="filter-doc__panel">
        <h1>FilterView 筛选弹层</h1>
        <p>统一筛选入口与业务页签切换，支持单列表单、多列自适应筛选，以及自定义筛选方案的保存与加载。</p>
        <code>src/components/filter-view/index.vue</code>
      </header>
    <section id="filter-examples" class="filter-doc__panel">
      <h2>Demo 演示</h2>
      <examples />
    </section>
    <section id="filter-config" class="filter-doc__panel">
      <h2>search-data.js 配置说明</h2>
      <p>本例使用 search-data.js 管理筛选配置，为 FilterView 提供筛选字段和页签定义。文件导出包含 tabsList、queryList 的对象，组件本身不会自动查找文件，需由页面 import 后传入。以下配置正是上方示例使用的文件；每个实例深拷贝，避免互相污染。</p>
      <h3>search-data.js（完整文件）</h3><pre><code>{{ configurationSource }}</code></pre>
      <h3>BasicDemo.vue（完整接入代码）</h3><pre><code>{{ demoSource }}</code></pre>
      <h3>Examples.vue（四个实例的调用）</h3><pre><code>{{ examplesSource }}</code></pre>
      <h3>远程字段结构（按实际接口修改后再使用）</h3><pre><code>{{ remoteSource }}</code></pre>
      <h3>机型精确匹配</h3>
      <p>在机型远程选择字段中加入下列配置。输入 / 时直接显示“无需机型”，选中后提交数字 0。其他关键词继续检索机型接口。</p>
      <pre v-pre><code>remoteExactOptions: { '/': [{ label: '/（无需机型）', value: 0 }] }</code></pre>
      <h3>query 输出结构</h3><pre><code>{{ querySource }}</code></pre>
      <p>group 不产生 planGroup 键，planStart、planEnd 位于 query 顶层。自定义插槽及快捷搜索需要调用方手动合并。newQueryList 仍为配置数组，保留 type、options 等，并把当前值写回 value／resultArr。</p>
    </section>
    <section v-for="section in sections" :id="'filter-' + section.id" :key="section.id" class="filter-doc__panel">
      <h2>{{ section.title }}</h2>
      <div class="filter-doc__table">
        <table>
          <thead><tr><th v-for="column in section.columns" :key="column">{{ column }}</th></tr></thead>
          <tbody><tr v-for="(row, index) in section.rows" :key="index"><td v-for="(cell, columnIndex) in row" :key="columnIndex">{{ cell }}</td></tr></tbody>
        </table>
      </div>
    </section>
    </section>
    <aside class="filter-doc__toc">
      <h4>目录</h4>
      <a href="#filter-examples">Demo 演示</a>
      <a href="#filter-config">search-data.js 配置说明</a>
      <a v-for="section in sections" :key="section.id" :href="'#filter-' + section.id">{{ section.title }}</a>
    </aside>
  </div>
</template>

<script>
import Examples from './Examples.vue'
import { sections } from './contract.js'
const configurationSource = "// 独立示例使用本地选项，不向业务接口发送演示 ID。\nexport default {\n  tabsList: [\n    { name: '全部记录', type: 'all', edit: false },\n    { name: '我的记录', type: 'mine', edit: false }\n  ],\n  queryList: [\n    { fieldName: '名称', field: 'name', type: 'input', value: null, placeholder: '请输入名称', show: true },\n    { fieldName: '分类', field: 'category', type: 'select', multiple: true, resultArr: [], options: [{ label: '分类 A', value: 'a' }, { label: '分类 B', value: 'b' }], filterable: true, collapseTags: true, isClearable: true, show: true },\n    { fieldName: '优先级', field: 'priority', type: 'select', value: null, options: [{ label: '高', value: 'high' }, { label: '普通', value: 'normal' }], show: true },\n    { fieldName: '日期范围', field: 'dateRange', type: 'date', dateType: 'daterange', resultArr: [], format: 'yyyy-MM-dd', valueFormat: 'yyyy-MM-dd', show: true },\n    { fieldName: '是否启用', field: 'enabled', type: 'radio', value: null, options: [{ label: '是', value: true }, { label: '否', value: false }], isClearable: true, show: true },\n    { fieldName: '包含子项', field: 'includeChildren', type: 'checkbox', value: false, checkboxLabel: '包含子项', tip: '复选框提交 true 或 false', show: true },\n    { fieldName: '通知开关', field: 'notify', type: 'switch', value: null, show: true },\n    { fieldName: '层级', field: 'categoryPath', type: 'cascader', multiple: false, resultArr: [], options: [{ label: '本地示例', value: 'local', children: [{ label: '子级', value: 'child' }] }], show: true },\n    {\n      fieldName: '计划起止',\n      field: 'planGroup',\n      type: 'group',\n      separator: '~',\n      span: 2,\n      show: true,\n      children: [\n        { field: 'planStart', type: 'date', dateType: 'date', value: null, widthPercent: 45, placeholder: '开始日期' },\n        { field: 'planEnd', type: 'date', dateType: 'date', value: null, widthPercent: 45, placeholder: '结束日期' }\n      ]\n    },\n    { fieldName: '数量', field: 'quantity', type: 'input', inputType: 'number', value: null, tip: '仅保留 0–9，返回数字字符串，不支持小数或负数', show: true }\n  ]\n}\n"
const demoSource = "\u003ctemplate>\n  \u003csection class=\"scenario-demo\">\n    \u003cheader>\u003ch3>{{ title }}\u003c/h3>\u003cp>{{ description }}\u003c/p>\u003c/header>\n    \u003cdiv class=\"scenario-demo__preview\">\n      \u003cfilter-view\n        :mode=\"isTabs ? 'tabs' : 'form'\"\n        :tabs-list=\"isTabs ? tabs : []\"\n        :active-name-value=\"isTabs ? activeTab : ''\"\n        :query-list=\"scenario === 'custom' ? [] : fields\"\n        :is-filter=\"scenario !== 'tabs-only'\"\n        @confirm=\"handleConfirm\"\n        @reset=\"handleReset\"\n        @tab-click=\"handleTabClick\"\n        @history-data=\"handleHistoryData\"\n      >\n        \u003ctemplate v-if=\"scenario === 'form-search' || scenario === 'tabs'\" #left-group>\n          \u003cel-input v-model=\"keyword\" class=\"scenario-demo__search\" placeholder=\"输入关键词，回车查询\" clearable @keyup.enter.native=\"handleSearch\" @clear=\"handleSearch\" />\n        \u003c/template>\n        \u003ctemplate v-if=\"scenario === 'custom'\" #custom-form-item>\n          \u003cel-form-item label=\"自定义名称\">\u003cel-input v-model=\"customName\" clearable />\u003c/el-form-item>\n          \u003cel-form-item label=\"只看启用\">\u003cel-switch v-model=\"customEnabled\" />\u003c/el-form-item>\n        \u003c/template>\n        \u003ctemplate v-if=\"scenario === 'form-search'\" #after-filter>\n          \u003cspan>{{ keyword ? '已输入关键词' : '全部记录' }}\u003c/span>\n        \u003c/template>\n        \u003ctemplate #right-buttons>\u003cel-button size=\"small\" @click=\"handleRefresh\">演示刷新\u003c/el-button>\u003c/template>\n      \u003c/filter-view>\n    \u003c/div>\n    \u003cp v-if=\"isTabs\" class=\"scenario-demo__note\">配置后端后读取方案列表；保存、另存为、重命名、删除会写入真实数据，请按需操作。示例不自动执行写操作。\u003c/p>\n    \u003cp v-if=\"scenario === 'custom'\" class=\"scenario-demo__note\">插槽值由当前示例实例管理：查询时手动合并到 query，重置时手动清空，不会自动参与筛选数量统计。\u003c/p>\n    \u003cdetails>\u003csummary>查看交互结果\u003c/summary>\u003cpre>{{ result || '尚未操作' }}\u003c/pre>\u003c/details>\n  \u003c/section>\n\u003c/template>\n\n\u003cscript>\nimport FilterView from '@/components/filter-view/index.vue'\nimport searchData from './search-data.js'\n\nexport default {\n  name: 'LibraryFilterViewDemo',\n  components: {\n    FilterView: {\n      extends: FilterView,\n      methods: {\n        // 离线演示使用内置页签，有后端配置时沿用生产逻辑。\n        getViewList(title) {\n          if (process.env.VUE_APP_API_BASE_BASIC_URL || process.env.VUE_APP_API_PROXY_TARGET) {\n            return FilterView.methods.getViewList.call(this, title).catch(() => {\n              this.$message.warning('视图加载失败，请检查接口和登录状态')\n            })\n          }\n          return Promise.resolve()\n        }\n      }\n    }\n  },\n  props: {\n    scenario: { type: String, required: true },\n    title: { type: String, required: true }\n  },\n  // 各演示实例独立深拷贝配置，避免字段状态相互污染\n  data() {\n    return {\n      fields: JSON.parse(JSON.stringify(searchData.queryList)),\n      tabs: JSON.parse(JSON.stringify(searchData.tabsList)),\n      activeTab: 'all',\n      keyword: '',\n      customName: '',\n      customEnabled: false,\n      result: null\n    }\n  },\n  computed: {\n    // 将布局组合映射到原组件支持的两种模式\n    isTabs() { return this.scenario === 'tabs' || this.scenario === 'tabs-only' },\n    // 解释当前实例的参数和插槽组合\n    description() {\n      const descriptions = {\n        'form-search': 'mode=form，left-group 放置快捷输入框，筛选入口靠左；queryList 使用下方 search-data.js。',\n        'form-only': 'mode=form，不传 left-group，筛选入口靠右，内部为单列表单。',\n        tabs: 'mode=tabs，显示两个业务页签，字段按窗口高度自动分列；每项状态由本实例单独持有。',\n        'tabs-only': 'mode=tabs、isFilter=false，只显示页签和右侧按钮。',\n        custom: 'mode=form、queryList=[]，使用 custom-form-item 插入原生表单项，演示查询合并和重置。'\n      }\n      return descriptions[this.scenario]\n    }\n  },\n  methods: {\n    // 查询时完整记录事件参数，并手动合并快捷搜索和自定义插槽字段\n    handleConfirm(query, activeName, queryList, isClose) {\n      const merged = { ...(query || {}) }\n      if (this.scenario === 'custom') {\n        merged.customName = this.customName\n        merged.customEnabled = this.customEnabled\n      }\n      if (this.scenario === 'form-search' || this.scenario === 'tabs') merged.keyword = this.keyword\n      this.result = JSON.parse(JSON.stringify({ event: 'confirm', query: merged, activeName, queryList, isClose }))\n    },\n    // 原组件仅重置配置字段，插槽和快捷搜索由父示例清空\n    handleReset(query, activeName, queryList) {\n      this.keyword = ''\n      this.customName = ''\n      this.customEnabled = false\n      this.result = JSON.parse(JSON.stringify({ event: 'reset', query, activeName, queryList }))\n    },\n    // 过滤筛选入口对象，只更新业务页签标识\n    handleTabClick(tab) {\n      if (tab.type === 'filter_btn') return\n      this.activeTab = tab.paneName || tab.name || tab.type\n    },\n    // 恢复本实例的历史快照，未缓存的页签恢复配置默认值\n    handleHistoryData(history, activeName) {\n      const saved = history.find(item => item.viewName === activeName)\n      this.fields = JSON.parse(JSON.stringify(saved && saved.queryList ? saved.queryList : searchData.queryList))\n    },\n    // 快捷搜索仅回显关键词，不调用实际查询接口\n    handleSearch() { this.result = { event: 'search', keyword: this.keyword } },\n    // 演示右侧按钮事件，不修改实际业务记录\n    handleRefresh() { this.result = { event: 'refresh', activeName: this.activeTab } }\n  }\n}\n\u003c/script>\n\n\u003cstyle scoped lang=\"scss\">\n.scenario-demo { min-width: 0; }\n.scenario-demo h3 { margin: 0 0 10px; font-size: 16px; }\n.scenario-demo header p, .scenario-demo__note { color: #606266; font-size: 13px; line-height: 1.8; }\n.scenario-demo__preview { border: 1px solid #e4e7ed; border-radius: 6px; padding: 16px; overflow-x: auto; }\n.scenario-demo__search { width: 180px; max-width: 100%; }\n.scenario-demo__preview ::v-deep {\n  .filter-view .filter-header,\n  .filter-view .filter-header-tabs,\n  .filter-view .filter-header .left-group {\n    display: flex;\n    align-items: center;\n    flex-wrap: wrap;\n    gap: 8px;\n    max-width: 100%;\n  }\n  .filter-view .filter-header-tabs { flex: 1 1 auto; }\n  .filter-view .filter-header .left-group { margin: 0; }\n  .filter-view .filter-header .el-tabs { max-width: 100%; }\n  .filter-view .filter-header .el-tabs__header.is-top { padding-left: 0; }\n  .filter-view .filter-header .filter-tab-item { display: inline-flex; align-items: center; white-space: nowrap; margin: 0; }\n  .filter-view .filter-header .right-group { position: static; min-width: 0; margin: 0 0 0 auto; }\n}\n.scenario-demo details { margin-top: 12px; border: 1px solid #e4e7ed; border-radius: 4px; }\n.scenario-demo summary { cursor: pointer; padding: 12px; font-size: 13px; }\n.scenario-demo pre { padding: 16px; margin: 0; max-height: 300px; overflow: auto; background: #f7f9fc; font-size: 12px; line-height: 1.7; }\n\u003c/style>\n"
const examplesSource = "\u003ctemplate>\n  \u003cdiv class=\"filter-view-examples\">\n    \u003cbasic-demo scenario=\"form-search\" title=\"01 · 快捷搜索与筛选\" />\n    \u003cbasic-demo scenario=\"form-only\" title=\"02 · 仅筛选\" />\n    \u003cbasic-demo scenario=\"tabs\" title=\"03 · 页签与多字段筛选\" />\n    \u003cbasic-demo scenario=\"tabs-only\" title=\"04 · 仅页签\" />\n  \u003c/div>\n\u003c/template>\n\n\u003cscript>\nimport BasicDemo from './BasicDemo.vue'\n\nexport default {\n  name: 'FilterViewExamples',\n  components: { BasicDemo }\n}\n\u003c/script>\n\n\u003cstyle scoped>\n.filter-view-examples { display: grid; gap: 32px; }\n.filter-view-examples > * { padding-bottom: 28px; border-bottom: 1px solid #ebeef5; }\n.filter-view-examples > *:last-child { padding-bottom: 0; border-bottom: 0; }\n\u003c/style>\n"
const remoteSource = `{
  fieldName: '负责人', field: 'ownerIds', type: 'select',
  multiple: true, resultArr: [], remote: true,
  url: '/api/UserExtend/simple/search?empSnOrName=',
  options: [], remoteEchoOptions: [],
  formatRemote: { label: 'name', value: 'id' },
  placeholder: '输入姓名或工号', show: true
}
// 接口返回：{ code: 0, body: [{ id: '实际ID', name: '姓名', empSn: '工号' }] }
// 也支持 body: { list: [...] }。回显项必须标准化为 { label, value }。
// 不会提交 params 对象；请求为 get(url + 关键词)。`
const querySource = `{
  name: null,
  category: [],
  priority: null,
  dateRange: [],
  enabled: null,
  includeChildren: false,
  notify: null,
  categoryPath: [],
  planStart: null,
  planEnd: null,
  quantity: null
}`

export default {
  name: 'LibraryFilterViewDoc',
  components: { Examples },
  // 同时展示完整说明与实际运行示例所用源码
  data() {
    return { sections, configurationSource, demoSource, examplesSource, remoteSource, querySource }
  }
}
</script>

<style scoped lang="scss">
.filter-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.filter-doc__content { min-width: 0; }
.filter-doc__toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; max-height: calc(100vh - 40px); overflow-y: auto; }
.filter-doc__toc h4 { margin: 0 0 12px; font-size: 14px; }
.filter-doc__toc a { display: block; padding: 6px 0; color: #606266; font-size: 13px; text-decoration: none; line-height: 1.6; }
.filter-doc__toc a:hover { color: #0c50a5; }
.filter-doc__panel { padding: 24px; margin-bottom: 20px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; scroll-margin-top: 20px; }
.filter-doc h1 { margin: 0 0 16px; font-size: 24px; }
.filter-doc h2 { margin: 0 0 20px; font-size: 18px; }
.filter-doc h3 { font-size: 15px; margin: 20px 0 12px; }
.filter-doc p { font-size: 14px; line-height: 1.9; color: #606266; }
.filter-doc pre { padding: 16px; background: #f6f8fa; border: 1px solid #ebeef5; border-radius: 4px; max-height: 520px; overflow: auto; font-size: 12px; line-height: 1.8; }
.filter-doc__table { overflow-x: auto; }
.filter-doc table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 13px; line-height: 1.9; }
.filter-doc th, .filter-doc td { border: 1px solid #ebeef5; padding: 12px 14px; vertical-align: top; text-align: left; white-space: pre-line; overflow-wrap: anywhere; }
.filter-doc th { background: #f5f7fa; }
.filter-doc td:first-child { width: 20%; font-family: monospace; color: #0c50a5; }
.filter-doc td:nth-child(2) { width: 25%; }
.filter-doc__note { color: #606266; font-size: 13px; line-height: 1.9; }
@media (max-width: 1024px) {
  .filter-doc { grid-template-columns: 1fr; }
  .filter-doc__toc { position: static; max-height: none; order: -1; }
}
@media (max-width: 768px) { .filter-doc__panel { padding: 16px; } }
</style>
