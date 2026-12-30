<template>
  <cc-dialog
    title="提示"
    :visible="show"
    :class="[
      dialog.customClass ? dialog.customClass : '',
      show ? 'dialog-current-wrap' : '',
    ]"
    class="project-dialog"
    :appendToSelector="'.el-main'"
    :buttons="buttons"
    @close="handleClose"
    ref="dialog-ref"
    v-on="$listeners"
    v-bind="$attrs"
  >
    <div class="dialog-part dialog-part-v2">
      <div class="dialog-part-scroll" ref="dialog-part-scroll">
        <div slot="dialog-box-table" class="dialog-box-table dialog-content">
          <p class="dialog-tip">{{ failCount }}条数据不符合规则。</p>
          <p class="dialog-tip">不符合规则的数据将无法正常导入，是否继续导入？</p>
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
    failCount: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      buttons: [
        { text: '取消', click: () => this.handleClose(), color: 'close' },
        { text: '继续导入', click: () => this.handleConfirm(), color: 'blue' },
      ],
    }
  },
  methods: {
    handleClose() {
      this.$emit('close')
    },
    handleConfirm() {
      this.$emit('confirm')
    }
  }
}
</script>
<style lang="scss" scoped>
.project-dialog {
  ::v-deep .cc-dialog-body{
    width: 480px !important;
  }
  .dialog-part-scroll{
    overflow: hidden;
  }
  ::v-deep .cc-dialog-header .header-title {
    color: #DD5824 !important;
  }
}
.dialog-content{
  text-align: center;
}
.dialog-tip{
  line-height: 16px;
}
</style>
