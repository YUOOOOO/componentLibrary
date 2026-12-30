<template>
  <div class="filter-view-examples">
    <basic-demo scenario="form-search" title="01 · 快捷搜索与筛选" />
    <basic-demo scenario="form-only" title="02 · 仅筛选" />
    <basic-demo scenario="tabs" title="03 · 页签与多字段筛选" />
    <basic-demo scenario="tabs-only" title="04 · 仅页签" />
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'FilterViewExamples',
  components: { BasicDemo }
}
</script>

<style scoped>
.filter-view-examples { display: grid; gap: 32px; }
.filter-view-examples > * { padding-bottom: 28px; border-bottom: 1px solid #ebeef5; }
.filter-view-examples > *:last-child { padding-bottom: 0; border-bottom: 0; }
</style>
