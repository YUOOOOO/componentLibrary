<template>
  <div><table-column :save="false" :data-list="columns" :check-list="checked" @get-data="onChange" /><pre>{{ result }}</pre></div>
</template>

<script>
import TableColumn from '@/components/TableColumn.vue'

export default {
  name: 'LibraryTableColumnDemo',
  components: { TableColumn },
  // 示例数据仅保存在当前组件实例
  data() { return { checked: ['名称', '分类'], columns: [{ label: '名称', prop: 'name', show: true }, { label: '分类', prop: 'category', show: true }], result: null } },
  methods: {
    // 回显本地列配置，不持久化业务设置
    onChange(result) {
      this.checked = result.checkedList
      this.result = result
    }
  }
}
</script>
