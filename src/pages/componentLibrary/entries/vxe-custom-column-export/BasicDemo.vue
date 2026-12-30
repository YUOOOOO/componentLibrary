<template>
  <div class="export-demo">
    <vxe-toolbar ref="toolbar" custom />
    <vxe-table
      ref="table"
      id="component-library-export"
      border
      show-overflow
      :custom-config="{ storage: false }"
      :data="rows"
    >
      <vxe-column field="name" title="名称" />
      <vxe-colgroup title="项目属性">
        <vxe-column field="category" title="分类" />
        <vxe-column field="status" title="状态" />
      </vxe-colgroup>
      <vxe-column field="action" title="操作" />
    </vxe-table>

    <div class="demo-actions">
      <vxe-custom-column-export :get-table="getTable" @export="handleExport" />
      <span class="demo-tip">可先用表格右上角的列设置隐藏列，再点击导出</span>
    </div>

    <div v-if="columns.length" class="result">
      <div class="result-title">export 事件回传的列配置</div>
      <table>
        <thead>
          <tr>
            <th>fieldName</th>
            <th>displayName</th>
            <th>width</th>
            <th>order</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="column in columns" :key="column.fieldName">
            <td>{{ column.fieldName }}</td>
            <td>{{ column.displayName }}</td>
            <td>{{ column.width }}</td>
            <td>{{ column.order }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import VxeCustomColumnExport from '@/components/VxeCustomColumnExport.vue'

export default {
  name: 'LibraryVxeCustomColumnExportDemo',
  components: { VxeCustomColumnExport },
  data() {
    return {
      rows: [{ name: '本地示例', category: '展示数据', status: '启用', action: '查看' }],
      columns: []
    }
  },
  mounted() {
    this.$refs.table.connect(this.$refs.toolbar)
  },
  methods: {
    getTable() {
      return this.$refs.table
    },
    handleExport(columns) {
      this.columns = columns
    }
  }
}
</script>

<style scoped>
.export-demo { padding: 4px 0; }
.demo-actions { display: flex; align-items: center; gap: 12px; margin-top: 16px; }
.demo-tip { color: #909399; font-size: 13px; }
.result { margin-top: 16px; }
.result-title { margin-bottom: 8px; color: #303133; font-size: 14px; font-weight: 600; }
.result table { width: 100%; border-collapse: collapse; font-size: 13px; }
.result th, .result td { padding: 8px 10px; border: 1px solid #ebeef5; text-align: left; }
.result th { background: #f5f7fa; }
.result td:first-child { color: #0c50a5; font-family: monospace; }
</style>
