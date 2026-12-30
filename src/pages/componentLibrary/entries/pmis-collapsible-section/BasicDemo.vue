<template>
  <div class="section-demo">
    <div class="section-demo__controls">
      <el-button size="mini" @click="setAllExpanded(true)">全部展开</el-button>
      <el-button size="mini" @click="setAllExpanded(false)">全部收起</el-button>
      <el-checkbox v-model="showAccent">显示标题强调条</el-checkbox>
    </div>

    <pmis-collapsible-section v-model="basicOpen" title="基本信息" :show-accent="showAccent">
      <div class="section-demo__body">
        <div class="section-demo__row"><span>项目名称</span><strong>组件库演示项目</strong></div>
        <div class="section-demo__row"><span>当前状态</span><strong>进行中</strong></div>
      </div>
    </pmis-collapsible-section>

    <pmis-collapsible-section v-model="numberedOpen" title="交付件信息" :index="1" :show-accent="showAccent">
      <template #title-actions>
        <el-button type="text" size="mini" @click="handleTitleAction">查看文件数量</el-button>
      </template>
      <div class="section-demo__body">
        <div class="section-demo__row"><span>演示文件</span><strong>设计说明.pdf</strong></div>
        <p v-if="actionCount">标题操作已点击 {{ actionCount }} 次，本地文件共 1 个。</p>
      </div>
    </pmis-collapsible-section>

    <pmis-collapsible-section v-model="customOpen" :show-accent="showAccent">
      <template #title>
        <span class="section-demo__custom-title">自定义标题 <el-tag size="mini" type="info">title 插槽</el-tag></span>
      </template>
      <div class="section-demo__body">
        <el-input v-model="remark" size="small" placeholder="输入备注，收起再展开后内容保留" />
      </div>
    </pmis-collapsible-section>
  </div>
</template>

<script>
import PmisCollapsibleSection from '@/components/pmis-drawer-layout/PmisCollapsibleSection.vue'

export default {
  name: 'LibraryPmisCollapsibleSectionDemo',
  components: { PmisCollapsibleSection },
  // 每个分区独立维护展开状态与本地内容。
  data() {
    return { basicOpen: true, numberedOpen: true, customOpen: true, showAccent: true, actionCount: 0, remark: '' }
  },
  methods: {
    // 批量更新各分区的 v-model，不依赖组件实例方法。
    setAllExpanded(value) {
      this.basicOpen = value
      this.numberedOpen = value
      this.customOpen = value
    },
    // 仅更新本地提示，标题操作不会连带切换折叠状态。
    handleTitleAction() {
      this.actionCount += 1
    }
  }
}
</script>

<style scoped lang="scss">
.section-demo { width: 100%; min-width: 0; }
// 编号模式原始标题没有左内边距，演示中需为强调条预留空间。
.section-demo ::v-deep .pmis-collapsible-section.has-index .pmis-section-collapse .el-collapse-item__header {
  padding-left: 22px;
}
.section-demo ::v-deep .pmis-section-title.has-title-actions {
  gap: 12px;
}
.section-demo ::v-deep .pmis-section-title-actions {
  flex-shrink: 0;
}
.section-demo__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
.section-demo__controls .el-button + .el-button { margin-left: 0; }
.section-demo > .pmis-collapsible-section + .pmis-collapsible-section { margin-top: 16px; }
.section-demo__body { padding: 14px 16px; }
.section-demo__row { display: flex; flex-wrap: wrap; gap: 12px; line-height: 26px; font-size: 13px; }
.section-demo__row > span { min-width: 64px; color: #909399; }
.section-demo__row strong { font-weight: normal; color: #303133; overflow-wrap: anywhere; }
.section-demo__body p { margin: 8px 0 0; font-size: 12px; color: #909399; }
.section-demo__custom-title { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; }
</style>
