<template>
  <section
    class="pmis-collapsible-section"
    :class="{ 'has-index': index !== '', 'without-accent': !showAccent }"
  >
    <aside v-if="index !== ''" class="pmis-section-index">{{ index }}</aside>
    <el-collapse v-model="openNames" class="pmis-section-collapse">
      <el-collapse-item name="content">
        <template slot="title">
          <span v-if="title" class="pmis-section-title" :class="{ 'has-title-actions': $slots['title-actions'] }">
            <span>{{ title }}</span>
            <span v-if="$slots['title-actions']" class="pmis-section-title-actions" @click.stop>
              <slot name="title-actions" />
            </span>
          </span>
          <span v-else class="pmis-section-title-slot"><slot name="title" /></span>
        </template>
        <slot />
      </el-collapse-item>
    </el-collapse>
  </section>
</template>

<script>
export default {
  name: 'PmisCollapsibleSection',
  props: {
    value: { type: Boolean, default: true },
    title: { type: String, default: '' },
    index: { type: [Number, String], default: '' },
    showAccent: { type: Boolean, default: true },
  },
  computed: {
    // 单卡片展开态映射到 el-collapse 的 name 数组
    openNames: {
      get() {
        return this.value ? ['content'] : [];
      },
      set(names) {
        this.$emit('input', Array.isArray(names) && names.indexOf('content') !== -1);
      },
    },
  },
};
</script>

<style lang="scss" scoped>
.pmis-collapsible-section {
  align-self: start;
  overflow: hidden;
  border: 1px solid #dce2ea;
  border-radius: 6px;
  background: #fff;
}

.pmis-collapsible-section.has-index {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr);
  border-radius: 4px;
}

.pmis-section-index {
  display: flex;
  min-height: 100%;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #dce2ea;
  color: #41536a;
  background: #eef1f5;
  font-size: 12px;
  font-weight: 600;
}

.pmis-section-collapse {
  min-width: 0;
  border: 0;
}

.pmis-section-collapse ::v-deep .el-collapse-item__header {
  position: relative;
  height: 34px;
  line-height: 34px;
  padding: 0 10px 0 22px;
  border-bottom: 0;
  color: #1d355f;
  background: #fff;
  font-size: 12px;
  font-weight: 600;
}

.pmis-section-collapse ::v-deep .el-collapse-item__header.is-active {
  border-bottom: 1px solid #e3e8ef;
}

.pmis-collapsible-section:not(.without-accent) .pmis-section-collapse ::v-deep .el-collapse-item__header::before {
  position: absolute;
  left: 11px;
  width: 3px;
  height: 17px;
  border-radius: 1px;
  background: #f5a623;
  content: '';
}

.has-index .pmis-section-collapse ::v-deep .el-collapse-item__header {
  height: auto;
  min-height: 48px;
  padding: 0 8px 0 0;
}

.pmis-section-collapse ::v-deep .el-collapse-item__wrap {
  overflow: hidden;
  border: 0;
  background: #fff;
}

// 默认间距保持低优先级，让业务页覆盖不依赖懒加载样式的先后顺序。
::v-deep .el-collapse-item__content {
  padding: 0;
}

.pmis-section-collapse ::v-deep .el-collapse-item__arrow {
  flex: 0 0 auto;
  margin-right: 2px;
  margin-left: 8px;
  color: #667085;
  font-size: 12px;
}

.pmis-section-collapse ::v-deep .el-collapse-item__header:hover .el-collapse-item__arrow {
  color: #0c50a5;
}

.pmis-section-title,
.pmis-section-title-slot {
  min-width: 0;
  flex: 1;
}

.pmis-section-title {
  line-height: 1;
}

.pmis-section-title.has-title-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.pmis-section-title-actions {
  display: inline-flex;
  align-items: center;
  font-weight: 400;
}

.pmis-section-title-slot {
  display: block;
}
</style>
