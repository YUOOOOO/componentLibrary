<template>
  <span v-show="renderButton">
    <el-button
      :type="buttonType"
      :size="buttonSize"
      :disabled="disabled || loading"
      @click="handleExport"
    >
      {{ buttonText }}
    </el-button>
  </span>
</template>

<script>
export default {
  name: 'VxeCustomColumnExport',
  props: {
    tableRef: {
      type: Object,
      default: null,
    },
    getTable: {
      type: Function,
      default: null,
    },
    buttonText: {
      type: String,
      default: '导出',
    },
    buttonType: {
      type: String,
      default: 'primary',
    },
    buttonSize: {
      type: String,
      default: 'mini',
    },
    excludeFields: {
      type: Array,
      default: () => ['action'],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    renderButton: {
      type: Boolean,
      default: true,
    },
    loading: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    handleExport() {
      const table = this.resolveTable();
      if (!table) {
        this.$message.warning('未获取到表格实例');
        return;
      }

      const columns = this.getColumns();
      if (!columns.length) {
        this.$message.warning('没有可导出的列');
        return;
      }

      this.$emit('export', columns);
    },
    getColumns() {
      const table = this.resolveTable();
      if (!table) {
        return [];
      }
      return this.getExportColumns(table);
    },
    resolveTable() {
      if (this.getTable) {
        return this.getTable();
      }
      return this.tableRef;
    },
    getExportColumns(table) {
      const columns = typeof table.getColumns === 'function' ? table.getColumns() : table.visibleColumn || [];
      const parentMap = this.buildColumnParentMap(table);
      return columns
        .filter((column) => {
          const fieldName = this.getColumnField(column);
          return fieldName && column.visible !== false && !this.excludeFields.includes(fieldName);
        })
        .map((column, index) => ({
          fieldName: this.toUpperCamelCase(this.getColumnField(column)),
          displayName: this.getColumnTitle(table, column, parentMap),
          width: 0, // this.getColumnWidth(column), // 自定义宽度，设置为0时导出的文件自适应宽度
          order: index,
        }));
    },
    getColumnField(column) {
      return column.field || column.property;
    },
    toUpperCamelCase(value) {
      if (!value) return '';
      return String(value)
        .replace(/[-_\s]+(.)?/g, (match, letter) => (letter ? letter.toUpperCase() : ''))
        .replace(/^./, (letter) => letter.toUpperCase());
    },
    buildColumnParentMap(table) {
      const parentMap = new Map();
      const tableColumn = typeof table.getTableColumn === 'function' ? table.getTableColumn() : {};
      const rootColumns = tableColumn.collectColumn || table.collectColumn || table.tableColumn || [];
      const walk = (columns, parentColumn) => {
        columns.forEach((column) => {
          if (parentColumn) {
            parentMap.set(column, parentColumn);
            if (column.id) {
              parentMap.set(column.id, parentColumn);
            }
          }
          const children = column.children || column.childNodes || [];
          if (children.length) {
            walk(children, column);
          }
        });
      };
      walk(rootColumns, null);
      return parentMap;
    },
    getColumnTitle(table, column, parentMap) {
      const titles = [];
      let currentColumn = column;

      while (currentColumn) {
        const title = this.getSingleColumnTitle(currentColumn, currentColumn === column);
        if (title) {
          titles.unshift(title);
        }
        currentColumn = this.getParentColumn(table, currentColumn, parentMap);
      }

      return titles.join('-') || this.getColumnField(column);
    },
    getParentColumn(table, column, parentMap) {
      if (typeof table.getParentColumn === 'function') {
        const parentColumn = table.getParentColumn(column);
        if (parentColumn) {
          return parentColumn;
        }
      }
      return parentMap.get(column) || parentMap.get(column.id) || null;
    },
    getSingleColumnTitle(column, useFieldFallback) {
      if (typeof column.getTitle === 'function') {
        return column.getTitle();
      }
      const ownTitle = column.own && column.own.title;
      return column.title || ownTitle || column.label || (useFieldFallback ? this.getColumnField(column) : '');
    },
    getColumnWidth(column) {
      const width = column.renderWidth || column.resizeWidth || column.width || column.minWidth || 0;
      const numberWidth = Number(width);
      return Number.isNaN(numberWidth) ? 0 : numberWidth;
    },
  },
};
</script>
