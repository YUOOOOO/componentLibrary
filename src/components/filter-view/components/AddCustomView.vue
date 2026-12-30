<template>
  <cc-dialog
    :title="title"
    :visible="show"
    :class="[
      dialog.customClass ? dialog.customClass : '',
      show ? 'dialog-current-wrap' : '',
    ]"
    class="project-dialog"
    :showButtons="false"
    @close="handleClose"
    ref="dialog-ref"
    v-on="$listeners"
    v-bind="$attrs"
  >
    <div class="dialog-part dialog-part-v2">
      <div class="dialog-part-scroll" ref="dialog-part-scroll">
        <div slot="dialog-box-table" class="dialog-box-table dialog-content">
          <p class="dialog-title">标题名称</p>
          <el-input v-model="viewName" placeholder="请输入标题名称"></el-input>
          <div class="dialog-btn-group">
            <el-button type="default" class="dialog-btn default-btn" @click="handleClose" :loading="loading">取消</el-button>
            <el-button type="primary" class="dialog-btn" @click="handleConfirm" :loading="loading">保存</el-button>
          </div>
        </div>
      </div>
    </div>
  </cc-dialog>
</template>

<script>
import DialogMixin from "@frame/mixins/dialog";
export default {
  mixins: [DialogMixin],
  props: {
    show: {
      type: Boolean,
      default: false
    },
    content: {
      type: String,
      default: ''
    },
    dialogType: {
      type: String,
      default: ''
    },
    rowData: {
      type: Object,
      default: () => {}
    },
  },
  data() {
    return {
      buttons: [],
      loading: false,
      viewName: '',
      title: '另存为新视图'
    }
  },
  watch: {
    dialogType: {
      handler(newVal) {
        if (newVal === 'edit') {
          this.viewName = this.rowData.viewName
          this.title = '重命名视图'
        } else {
          this.viewName = ''
          this.title = '另存为新视图'
        }
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    handleClose() {
      this.viewName = ''
      this.title = ''
      this.$emit('close')
    },
    handleConfirm() {
      this.$emit('submit', this.viewName)
      this.handleClose()
    }
  }
}
</script>
<style lang="scss" scoped>
.project-dialog {
  ::v-deep .cc-dialog-body{
    width: 520px !important;
  }
  .dialog-part-scroll{
    overflow: hidden;
    margin:0 40px 0;
  }
}
.dialog-content{
  .dialog-title{
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 10px;
  }
  ::v-deep .el-input{
    width: 100%;
  }
  .dialog-btn-group{
    margin-top: 30px;
    text-align: center;
    .dialog-btn{
      width: 110px;
    }
    .default-btn{
      margin-right: 30px;
    }
  }
}
</style>
