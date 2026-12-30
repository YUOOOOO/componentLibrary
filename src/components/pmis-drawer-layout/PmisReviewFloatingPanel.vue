<template>
  <div class="pmis-review-floating-panel">
    <pmis-collapsible-section v-model="expanded">
      <template slot="title">
        <span class="pmis-review-title">{{ title }}</span>
        <span v-if="currentNode" class="pmis-review-current-node">（当前节点：{{ currentNode }}）</span>
      </template>
      <slot />
    </pmis-collapsible-section>
    <div v-if="$slots.actions" class="pmis-review-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script>
import PmisCollapsibleSection from './PmisCollapsibleSection.vue';

export default {
  name: 'PmisReviewFloatingPanel',
  components: { PmisCollapsibleSection },
  props: {
    value: { type: Boolean, default: true },
    title: { type: String, default: '审核' },
    currentNode: { type: String, default: '' },
  },
  computed: {
    // 底栏审核卡展开态
    expanded: {
      get() {
        return this.value;
      },
      set(val) {
        this.$emit('input', val);
      },
    },
  },
};
</script>

<style lang="scss" scoped>
.pmis-review-floating-panel {
  box-sizing: border-box;
  width: 100%;
  padding: 10px 12px 6px;
  background: #fff;

  ::v-deep .el-collapse-item__content {
    padding-top: 10px;
  }
}

.pmis-review-title {
  color: #1d355f;
  font-size: 12px;
  font-weight: 600;
}

.pmis-review-current-node {
  margin-left: 4px;
  color: #333;
  font-size: 12px;
  font-weight: 400;
}

.pmis-review-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 8px;
}
</style>
