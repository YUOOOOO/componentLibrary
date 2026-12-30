<template>
  <el-popover
    placement="bottom"
    width="300"
    popper-class="table-column-popover"
    v-model="showColumn">
    <div class="column-title">列设置</div>
    <div class="check-column-list">
      <el-checkbox-group v-model="checkedList">
        <template v-for="(item, index) in tableColumn">
          <el-checkbox
            :key="index"
            :label="item.label"
            :value="item.prop"
            :title="item.label"
            v-if="!item.hidden"
            @change="handleCheckColumnChange($event, item, index)" />
        </template>
        
      </el-checkbox-group>
    </div>
    <div class="column-btn" v-if="save">
      <el-button
        type="primary"
        size="mini"
          @click="handleCheckColumnSubmit(false)"
        >提 交</el-button>
    </div>
    <i
      class="el-icon-setting"
      style="font-size: 20px; cursor: pointer; position: relative; top: 2px; left: 5px;"
      slot="reference"></i>
  </el-popover>
</template>

<script>
export default {
  name: 'table-column',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    dataList: {
      type: Array,
      default: function() {
        return []
      }
    },
    checkList: {
      type: Array,
      default: function() {
        return []
      }
    },
    colType: {
      type: String,
      default: 'table'
    },
    save: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      checkedList: [], // 选中列
      showColumn: false,
      tableColumn: [], // 表格列
      tableColumnFilter: [], // 过滤后的表格列
    }
  },
  computed: {
  },
  watch: {
    show: {
      handler(val) {
        this.showColumn = val
      },
      immediate: false
    },
    dataList: {
      handler(val) {
        this.tableColumn = val
        this.tableColumnFilter = this.tableColumn.filter(item => item.show)
      },
      immediate: true
    },
    checkList: {
      handler(val) {
        this.checkedList = val
      },
      immediate: true
    }
  },
  mounted() {
  },
  methods: {
    handleCheckColumnChange(val, item, index) {
      this.tableColumn[index].show = val
      // 过滤掉tableColumn中多余的项
      const tableColumn = this.tableColumn.filter(tableItem => {
        return this.checkedList.some(checkedItem => checkedItem === tableItem.label)
      })
      tableColumn.forEach(item => {
        item.show = true
      })
      this.tableColumnFilter = tableColumn
      this.handleCheckColumnSubmit(true)
    },
    handleCheckColumnSubmit(val) {
      this.showColumn = val
      const projectId = this.$route.params && this.$route.params.id
      const params = {
        projectId: projectId || '-1', // -1为根目录
        path: this.$route.path,
        fullPath: this.$route.fullPath,
        show: false,
        dataList: this.tableColumnFilter,
        checkedList: this.checkedList,
        type: this.colType
      }
      if (this.save) {
        localStorage.setItem('set-table-column', JSON.stringify(this.$setColumn(val)))
      }
      this.$emit('get-data', params)
    }
  }
}
</script>

<style lang="scss" scoped>
.check-column-list {
  ::v-deep .el-checkbox {
    .el-checkbox__label {
      max-width: 120px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: middle;
    }
  }
}
</style>
