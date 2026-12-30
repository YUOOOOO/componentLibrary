<template>
  <section class="scenario-demo">
    <header><h3>{{ title }}</h3><p>{{ description }}</p></header>
    <div class="scenario-demo__preview">
      <filter-view
        :mode="isTabs ? 'tabs' : 'form'"
        :tabs-list="isTabs ? tabs : []"
        :active-name-value="isTabs ? activeTab : ''"
        :query-list="scenario === 'custom' ? [] : fields"
        :is-filter="scenario !== 'tabs-only'"
        @confirm="handleConfirm"
        @reset="handleReset"
        @tab-click="handleTabClick"
        @history-data="handleHistoryData"
      >
        <template v-if="scenario === 'form-search' || scenario === 'tabs'" #left-group>
          <el-input v-model="keyword" class="scenario-demo__search" placeholder="输入关键词，回车查询" clearable @keyup.enter.native="handleSearch" @clear="handleSearch" />
        </template>
        <template v-if="scenario === 'custom'" #custom-form-item>
          <el-form-item label="自定义名称"><el-input v-model="customName" clearable /></el-form-item>
          <el-form-item label="只看启用"><el-switch v-model="customEnabled" /></el-form-item>
        </template>
        <template v-if="scenario === 'form-search'" #after-filter>
          <span>{{ keyword ? '已输入关键词' : '全部记录' }}</span>
        </template>
        <template #right-buttons><el-button size="small" @click="handleRefresh">演示刷新</el-button></template>
      </filter-view>
    </div>
    <p v-if="isTabs" class="scenario-demo__note">配置后端后读取方案列表；保存、另存为、重命名、删除会写入真实数据，请按需操作。示例不自动执行写操作。</p>
    <p v-if="scenario === 'custom'" class="scenario-demo__note">插槽值由当前示例实例管理：查询时手动合并到 query，重置时手动清空，不会自动参与筛选数量统计。</p>
    <details><summary>查看交互结果</summary><pre>{{ result || '尚未操作' }}</pre></details>
  </section>
</template>

<script>
import FilterView from '@/components/filter-view/index.vue'
import searchData from './search-data.js'

export default {
  name: 'LibraryFilterViewDemo',
  components: {
    FilterView: {
      extends: FilterView,
      methods: {
        // 离线演示使用内置页签，有后端配置时沿用生产逻辑。
        getViewList(title) {
          if (process.env.VUE_APP_API_BASE_BASIC_URL || process.env.VUE_APP_API_PROXY_TARGET) {
            return FilterView.methods.getViewList.call(this, title).catch(() => {
              this.$message.warning('视图加载失败，请检查接口和登录状态')
            })
          }
          return Promise.resolve()
        }
      }
    }
  },
  props: {
    scenario: { type: String, required: true },
    title: { type: String, required: true }
  },
  // 各演示实例独立深拷贝配置，避免字段状态相互污染
  data() {
    return {
      fields: JSON.parse(JSON.stringify(searchData.queryList)),
      tabs: JSON.parse(JSON.stringify(searchData.tabsList)),
      activeTab: 'all',
      keyword: '',
      customName: '',
      customEnabled: false,
      result: null
    }
  },
  computed: {
    // 将布局组合映射到原组件支持的两种模式
    isTabs() { return this.scenario === 'tabs' || this.scenario === 'tabs-only' },
    // 解释当前实例的参数和插槽组合
    description() {
      const descriptions = {
        'form-search': 'mode=form，left-group 放置快捷输入框，筛选入口靠左；queryList 使用下方 search-data.js。',
        'form-only': 'mode=form，不传 left-group，筛选入口靠右，内部为单列表单。',
        tabs: 'mode=tabs，显示两个业务页签，字段按窗口高度自动分列；每项状态由本实例单独持有。',
        'tabs-only': 'mode=tabs、isFilter=false，只显示页签和右侧按钮。',
        custom: 'mode=form、queryList=[]，使用 custom-form-item 插入原生表单项，演示查询合并和重置。'
      }
      return descriptions[this.scenario]
    }
  },
  methods: {
    // 查询时完整记录事件参数，并手动合并快捷搜索和自定义插槽字段
    handleConfirm(query, activeName, queryList, isClose) {
      const merged = { ...(query || {}) }
      if (this.scenario === 'custom') {
        merged.customName = this.customName
        merged.customEnabled = this.customEnabled
      }
      if (this.scenario === 'form-search' || this.scenario === 'tabs') merged.keyword = this.keyword
      this.result = JSON.parse(JSON.stringify({ event: 'confirm', query: merged, activeName, queryList, isClose }))
    },
    // 原组件仅重置配置字段，插槽和快捷搜索由父示例清空
    handleReset(query, activeName, queryList) {
      this.keyword = ''
      this.customName = ''
      this.customEnabled = false
      this.result = JSON.parse(JSON.stringify({ event: 'reset', query, activeName, queryList }))
    },
    // 过滤筛选入口对象，只更新业务页签标识
    handleTabClick(tab) {
      if (tab.type === 'filter_btn') return
      this.activeTab = tab.paneName || tab.name || tab.type
    },
    // 恢复本实例的历史快照，未缓存的页签恢复配置默认值
    handleHistoryData(history, activeName) {
      const saved = history.find(item => item.viewName === activeName)
      this.fields = JSON.parse(JSON.stringify(saved && saved.queryList ? saved.queryList : searchData.queryList))
    },
    // 快捷搜索仅回显关键词，不调用实际查询接口
    handleSearch() { this.result = { event: 'search', keyword: this.keyword } },
    // 演示右侧按钮事件，不修改实际业务记录
    handleRefresh() { this.result = { event: 'refresh', activeName: this.activeTab } }
  }
}
</script>

<style scoped lang="scss">
.scenario-demo { min-width: 0; }
.scenario-demo h3 { margin: 0 0 10px; font-size: 16px; }
.scenario-demo header p, .scenario-demo__note { color: #606266; font-size: 13px; line-height: 1.8; }
.scenario-demo__preview { border: 1px solid #e4e7ed; border-radius: 6px; padding: 16px; overflow-x: auto; }
.scenario-demo__search { width: 180px; max-width: 100%; }
.scenario-demo__preview ::v-deep {
  .filter-view .filter-header,
  .filter-view .filter-header-tabs,
  .filter-view .filter-header .left-group {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    max-width: 100%;
  }
  .filter-view .filter-header-tabs { flex: 1 1 auto; }
  .filter-view .filter-header .left-group { margin: 0; }
  .filter-view .filter-header .el-tabs { max-width: 100%; }
  .filter-view .filter-header .el-tabs__header.is-top { padding-left: 0; }
  .filter-view .filter-header .filter-tab-item { display: inline-flex; align-items: center; white-space: nowrap; margin: 0; }
  .filter-view .filter-header .right-group { position: static; min-width: 0; margin: 0 0 0 auto; }
}
.scenario-demo details { margin-top: 12px; border: 1px solid #e4e7ed; border-radius: 4px; }
.scenario-demo summary { cursor: pointer; padding: 12px; font-size: 13px; }
.scenario-demo pre { padding: 16px; margin: 0; max-height: 300px; overflow: auto; background: #f7f9fc; font-size: 12px; line-height: 1.7; }
</style>
