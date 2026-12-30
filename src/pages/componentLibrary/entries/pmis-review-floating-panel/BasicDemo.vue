<template>
  <div class="review-demo">
    <div class="review-demo__controls">
      <el-switch v-model="expanded" active-text="展开内容" />
      <el-checkbox v-model="showNode">显示当前节点</el-checkbox>
      <el-checkbox v-model="showActions">显示操作区</el-checkbox>
    </div>
    <div class="review-demo__panel">
      <pmis-review-floating-panel
        v-model="expanded"
        title="审核"
        :current-node="showNode ? '初审' : ''"
      >
        <el-form label-width="76px" size="small" class="review-demo__form">
          <el-form-item label="审核意见">
            <el-input v-model="opinion" type="textarea" :rows="3" placeholder="输入本地演示意见，不提交审批" />
          </el-form-item>
        </el-form>
        <template v-if="showActions" #actions>
          <el-button size="small" @click="handleClear">清空意见</el-button>
          <el-button size="small" type="primary" @click="handlePreview">预览意见</el-button>
        </template>
      </pmis-review-floating-panel>
    </div>
    <p class="review-demo__hint">点击标题也可展开或收起内容，收起后操作区仍然可用。</p>
    <div v-if="preview !== null" class="review-demo__result">本地预览：{{ preview || '（未填写意见）' }}</div>
  </div>
</template>

<script>
import PmisReviewFloatingPanel from '@/components/pmis-drawer-layout/PmisReviewFloatingPanel.vue'

export default {
  name: 'LibraryPmisReviewFloatingPanelDemo',
  components: { PmisReviewFloatingPanel },
  // 表单、折叠状态与预览结果均由调用方维护。
  data() {
    return { expanded: true, showNode: true, showActions: true, opinion: '', preview: null }
  },
  methods: {
    // 仅清除本地输入，不发出业务请求。
    handleClear() {
      this.opinion = ''
      this.preview = null
    },
    // 展示当前意见，避免将演示按钮伪装成真实审核提交。
    handlePreview() {
      this.preview = this.opinion
    }
  }
}
</script>

<style scoped>
.review-demo { width: 100%; min-width: 0; }
.review-demo__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin-bottom: 16px; }
.review-demo__controls .el-checkbox { margin-right: 0; }
.review-demo__panel { border: 1px solid #e4e7ed; border-radius: 6px; overflow: hidden; }
.review-demo__form { padding: 4px 12px 0; }
.review-demo__form .el-form-item { margin-bottom: 12px; }
.review-demo__hint { color: #909399; font-size: 13px; line-height: 1.8; }
.review-demo__result { padding: 12px; color: #606266; background: #f5f7fa; border-radius: 4px; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
