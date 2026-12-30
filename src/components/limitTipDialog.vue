<template>
  <cc-dialog
    title="提示"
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
          <p class="dialog-tip">窗口最多可同时打开 5 个项目，现已达上限。<br>如需打开新项目，建议您先关闭部分现有项目窗口。</p>
          <span class="dialog-btn" @click="handleClose">确认</span>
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
    }
  },
  data() {
    return {
      buttons: []
    }
  },
  methods: {
    handleClose() {
      this.$emit('close')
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
}
.dialog-content{
  text-align: center;
}
</style>
