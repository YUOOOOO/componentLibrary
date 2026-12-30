<template>
  <div>
    <cc-dialog
      :title="title"
      :visible="show"
      :buttons="buttons"
      :class="[
        dialog.customClass ? dialog.customClass : '',
        show ? 'dialog-current-wrap' : '',
      ]"
      class="project-dialog upload-files-dialog"
      @close="onDialogClose"
      ref="dialog-ref"
      v-on="$listeners"
      v-bind="$attrs"
    >
      <div class="dialog-part dialog-part-v2">
        <div class="dialog-part-scroll" ref="dialog-part-scroll">
          <div slot="dialog-box-table" class="dialog-box-table">
            <!-- 步骤条 -->
            <div class="file-excel-step">
              <div class="step-box">
                <div class="step-item" v-for="(item, index) in uploadStepList" :key="index" :class="{'active': index == active, 'first': item.type == 'first', 'last': item.type == 'last'}">
                  <img :src="require(`@/assets/icon/upload-file/${item.img}${active == index ? '-active' : ''}.png`)" :alt="item.img">
                  {{ item.label }}
                </div>
              </div>
            </div>
            <!-- 附件内容区-第一步 -->
            <div class="dialog-table dialog-file" v-if="active == 0">
              <!-- 插槽内容 - 添加额外的表单元素 -->
              <div v-if="$slots.default" class="dialog-slot-content">
                <slot></slot>
              </div>
              <div class="dialog-file-head">
                <div class="dialog-file-btn">
                  <upload-file
                    :refs="'uploadFileRef'"
                    :uploadData="uploadFile"
                    :showDownloadTemplate="showDownloadTemplate"
                    @http-request="handleHttpRequest($event, uploadFile)"
                    @before-upload="handleBeforeUpload($event, uploadFile)"
                    @upload-file-server="handleUploadFileServer($event, uploadFile)"
                    @upload-file-template="handleUploadFileTemplate($event, uploadFile)"
                    @on-exceed="handleOnExceed($event, uploadFile)" />
                </div>
                <div class="dialog-file-note"></div>
              </div>
              <div class="dialog-file-body">
                <div class="table-modal cc-page-table upload-table">
                  <el-table
                    :data="uploadFile.fileList"
                    border
                    stripe
                    row-key="id"
                    class="base-table"
                    ref="dialogTableRef">
                    <template #empty>
                      <div class="empty-wrap">
                        <img src="@/assets/images/milestone-no-data.png" alt="">
                        <p>暂无数据</p>
                      </div>
                    </template>
                    <el-table-column
                      type="index"
                      align="center"
                      label="序号"
                      width="50"></el-table-column>
                    <el-table-column
                      prop="name"
                      align="center"
                      label="文件名"
                      min-width="100"
                      :show-overflow-tooltip="true">
                    </el-table-column>
                    <el-table-column label="操作" width="90" fixed="right">
                      <template #default="{ row }">
                        <el-button
                          type="text"
                          class="yt-text-btn"
                          @click="handleDel(row)"
                        >移除</el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
              </div>
              <div class="dialog-file-foot">
              </div>
            </div>
            <!-- 校验结果显示-第二步 -->
            <div class="dialog-table dialog-file" v-else-if="active == 1 && uploadStepList.length == 3">
              <div class="dialog-file-body">
                <div class="result-success" v-if="uploadFile.verify.success > 0 && uploadFile.verify.fail == 0">
                  <img src="@/assets/icon/upload-file/icon-success.png" alt="" class="result-icon">
                  <p class="result-text">检验完成</p>
                  <p class="result-sub-text">{{ uploadFile.verify.success }}条数据符合规则，{{ uploadFile.verify.fail }}条数据不符合规则。</p>
                </div>
                <div class="result-fail" v-else-if="uploadFile.verify.fail > 0">
                  <img src="@/assets/icon/upload-file/icon-fail.png" alt="" class="result-icon">
                  <p class="result-text">检验完成</p>
                  <p class="result-sub-text">{{ uploadFile.verify.success }}条数据符合规则，{{ uploadFile.verify.fail }}条数据不符合规则。</p>
                  <p class="result-sub-text">不符合规则的数据将无法正常导入，建议你修改后再重新导入。</p>
                  <el-button type="primary" class="download-btn" @click="handleDownloadResult">下载校验结果</el-button>
                </div>
                <div class="result-loading" v-else>
                  <p>正在导入中...</p>
                </div>
              </div>
            </div>
            <!-- 导入结果显示-第3步 -->
            <div class="dialog-table dialog-file" v-if="active == this.uploadStepList.length - 1">
              <div class="dialog-file-body">
                <div class="result-success" v-if="uploadFile.success && uploadFile.reason.fail == 0">
                  <img src="@/assets/icon/upload-file/icon-success.png" alt="" class="result-icon">
                  <p class="result-text">导入成功</p>
                </div>
                <div class="result-fail" v-else-if="!uploadFile.success && uploadFile.reason.msg">
                  <img src="@/assets/icon/upload-file/icon-fail.png" alt="" class="result-icon">
                  <p class="result-text">导入失败</p>
                  <div class="result-sub-text" style="display: flex;">
                    <span style="display: inline-block; width: 130px;">失败原因：</span>
                    <span style="white-space: pre-line;overflow-y: auto;max-height: 300px;">{{ uploadFile.reason.msg }}</span>
                  </div>
                </div>
                <div class="result-loading" v-else>
                  <p>正在导入中...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </cc-dialog>
    <!-- 导入二次确认弹窗 -->
    <export-confirm-tip
      :show="showExportConfirmTip"
      :failCount="uploadFile.verify.fail"
      @close="handleExportConfirmClose"
      @confirm="handleExportConfirm"
    />
  </div>
</template>
<script>
import DialogMixin from '@frame/mixins/dialog';
import ExportConfirmTip from './ExportConfimTip.vue';
export default {
  mixins: [DialogMixin],
  props: {
    id: {
      type: [String, Number],
      default: null
    },
    uploadData: {
      type: Object,
      default: function () {
        return {}
      }
    },
    show: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: '附件管理器'
    },
    uploadStepList: {
      type: Array,
      default: function () {
        return [
          { label: '上传文件', type: 'first', img: 'icon-upload' },
          { label: '确认导入', type: 'last', img: 'icon-confirm' }
        ]
      }
    },
    // 是否显示下载导入模板按钮-true:显示(默认) false:不显示
    showDownloadTemplate: {
      type: Boolean,
      default: true
    },
  },
  data () {
    return {
      active: 0,
      userInfo: {
        empSn: null,
        name: null
      },
      // 文件上传参数
      uploadFile: {
        show: false, // 弹窗显示
        visible: true, // 是否可见
        url: '',
        multiple: false, // 支持多文件
        accept: '', // 支持格式
        limit: 10, // 上传数量
        loading: false,
        active: 1, // 当前状态
        fileList: [], // 已上传文件
        verify: {
          success: 0,
          fail: 0,
          list: []
        },
        reason: {
          success: 0,
          fail: 0,
          list: [],
          msg: ''
        },
        uid: 'XXX', // 标识符
      },
      buttons: [],
      reasonObj: {
        height: 'auto',
        overflow: 'auto'
      },
      upDialogIndex: 0,
      showExportConfirmTip: false // 导入二次确认弹窗
    }
  },
  components: {
    UploadFile: () => import('./UploadFile.vue'),
    ExportConfirmTip
  },
  watch: {
    show: {
      handler(newV, oldV) {
        if (!newV) {
          this.showExportConfirmTip = false
        }
      },
      immediate: true,
      deep: true
    },
    uploadData: {
      handler(newV, oldV) {
        if (newV && newV.show) {
          this.uploadFile = { ...this.uploadFile, ...newV }
          // 当前第二步，且有3步，按钮文字修改
          if (this.active == 1 && this.uploadStepList.length == 3) {
            this.buttons[1].show = true
            this.buttons[2].text = '开始导入'
          }
          // 最后一步时，按钮改为完成
          if ((this.active == 2 && this.uploadStepList.length == 3) ||
            (this.active == 1 && this.uploadStepList.length == 2)) {
            if (this.uploadFile.success) {
              this.buttons = [
                {
                  text: '完 成',
                  click: () => {
                    this.onDialogClose()
                  },
                  loading: false,
                  udid: 'end'
                }
              ]
            } else {
              this.buttons = [
                {
                  text: '取 消',
                  click: () => {
                    this.onDialogClose()
                  },
                  color: 'close',
                  loading: false,
                  udid: 'close'
                },
                {
                  text: '重新上传',
                  click: () => {
                    this.handleRestart()
                  },
                  loading: false,
                  udid: 'restart'
                }
              ]
            }
          }
          // this.getActiveValue()
        }
      },
      immediate: true,
      deep: true
    },
    'uploadFile.reason': {
      handler(newV, oldV) {
        this.$nextTick(() => {
          if (newV) {
            const reasonRef = this.$refs.reasonRef
            if (reasonRef && reasonRef.offsetHeight > (window.innerHeight / 2)) {
              this.reasonObj.height = window.innerHeight / 2 + 'px'
            } else {
              this.reasonObj.height = 'auto'
            }
            // if (newV.fail > 0) {
            //   this.uploadFile.visible = true
            // } else {
            //   this.uploadFile.visible = false
            // }
          }
        })
      },
      immediate: false,
      deep: true
    },
    // 'uploadFile.visible': {
    //   handler(newV, oldV) {
    //     if (newV) {
    //       this.$nextTick(() => {
    //         // 获取upload-files-dialog的z-index，并设置-1
    //         const dialogs = document.querySelectorAll('.upload-files-dialog');
    //         const visibleDialog = Array.from(dialogs).find(dialog => window.getComputedStyle(dialog).display !== 'none');
    //         this.upDialogIndex = visibleDialog?.style.zIndex;
    //         if (this.upDialogIndex) {
    //           visibleDialog.style.zIndex = this.upDialogIndex - 1
    //         }
    //       })
    //     }
    //   },
    //   immediate: false,
    //   deep: true
    // },
    uploadStepList: {
      handler(newV, oldV) {
        this.resetButtons(newV)
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 当前步骤状态值
    // getActiveValue() {
    //   if (this.uploadFile.fileList.length == 0) {
    //     this.active = 1
    //     this.uploadFile.success = false
    //   }
    //   if (this.uploadFile.success) {
    //     this.active = 3
    //   } else if (!this.uploadFile.success && this.uploadFile.fileList.length > 0) {
    //     this.active = 2
    //   } else {
    //     this.active = 1
    //   }
    // },
    // 重置按钮
    resetButtons(list) {
      this.$nextTick(() => {
        if (list.length > 2) {
          this.buttons = [
            {
              text: '取 消',
              click: () => {
                this.onDialogClose();
              },
              color: 'close',
              loading: false,
              udid: 'close'
            },
            {
              text: '上一步',
              click: () => {
                this.handlePrev();
              },
              show: false,
              color: 'close',
              loading: false,
              udid: 'prev'
            },
            {
              text: '下一步',
              click: () => {
                this.handleNext();
              },
              disabled: !this.uploadFile.fileList.length > 0,
              loading: false,
              udid: 'next'
            }
          ]
        } else {
          this.buttons = [
            {
              text: '取 消',
              click: () => {
                this.onDialogClose();
              },
              color: 'close',
              loading: false,
              udid: 'close'
            },
            {
              text: '开始导入',
              click: () => {
                this.handleUploadFileServer();
              },
              color: 'blue',
              disabled: !this.uploadFile.fileList.length > 0,
              loading: false,
              udid: 'start'
            }
          ]
        }
      })
    },
    onDialogClose() {
      this.showExportConfirmTip = false
      this.$refs.uploadFileRef && this.$refs.uploadFileRef.clearFiles()
      this.uploadFile.success = false
      this.uploadFile.fileList = []
      this.uploadFile.reason.success = 0
      this.uploadFile.reason.fail = 0
      this.uploadFile.reason.list = []
      this.uploadFile.verify.success = 0
      this.uploadFile.verify.fail = 0
      this.uploadFile.verify.list = []
      this.handleRestart()
      this.$emit('close', this.uploadFile)
    },
    // 附件-个数限制
    handleOnExceed(file, fileData) {
    },
    // 附件-上传之前
    handleBeforeUpload(file, fileData) {
    },
    // 附件-上传接口
    async handleHttpRequest(file) {
      if (file && file.fileList) {
        this.uploadFile.fileList = this.uploadFile.fileList.concat(file.fileList)
        this.buttons[this.uploadStepList.length - 1].disabled = false
      }
      // this.getActiveValue()
    },
    // 上传服务器 接收数据
    handleUploadFileServer(file) {
      this.onDialogBtnLoading('close,start,restart,end,prev,next')
      this.$emit('upload-file-server', this.uploadFile)
    },
    // 下载模板
    handleUploadFileTemplate(file) {
      this.$emit('upload-file-template', file)
    },
    handleDel(row) {
      this.$msgbox({
        title: '提示',
        message: '确定要移除' + row.name + '?',
        closeOnClickModal: false,
        showCancelButton: true,
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        beforeClose: (action, instance, done) => {
          done()
        }
      }).then(action => {
        const findIndex = this.uploadFile.fileList.findIndex(item => item.name == row.name)
        this.uploadFile.fileList.splice(findIndex, 1)
        if (this.uploadFile.fileList.length == 0) {
          this.buttons[this.uploadStepList.length - 1].disabled = true
        }
        // this.getActiveValue()
      });
    },
    // 下一步
    handleNext() {
      this.onDialogBtnLoading('close,start,restart,end,prev,next')
      if (this.active == 0) {
        this.active++
        this.$emit('next-step', this.uploadFile, this.active)
      } else if (this.active == 1) {
        if (this.uploadFile.verify.success == 0) {
          this.$message.error('所有数据都不符合规则，请修改后操作！')
          this.onDialogClearLoading()
          return
        }
        if (this.uploadFile.verify.fail > 0) {
          this.showExportConfirmTip = true
        } else {
          this.active++
          this.$emit('next-step', this.uploadFile, this.active)
        }
      } else {
        this.active++
        this.$emit('next-step', this.uploadFile, this.active)
      }
    },
    // 上一步
    handlePrev() {
      this.active--
      this.$emit('prev-step', this.uploadFile, this.active)
      this.buttons[1].show = false
      this.buttons[2].text = '下一步'
    },
    // 下载校验结果
    handleDownloadResult() {
      this.$emit('download-result', this.uploadFile)
    },
    // 导入二次确认
    handleExportConfirm() {
      this.onDialogBtnLoading('close,start,restart,end,prev,next')
      this.showExportConfirmTip = false
      this.active++
      this.$emit('next-step', this.uploadFile, this.active)
    },
    // 导入二次确认关闭
    handleExportConfirmClose() {
      this.onDialogClearLoading()
      this.showExportConfirmTip = false
    },
    // 重新上传
    handleRestart() {
      this.active = 0
      this.resetButtons(this.uploadStepList)
      this.$emit('restart', this.uploadFile)
    }
  },
  created() {
    this.userInfo = JSON.parse(sessionStorage.getItem('user.info'))
  },
  mounted () {
    this.$nextTick(() => {
    })
  }
}
</script>
  <style lang="scss" scoped>
  ::v-deep .cc-dialog-body{
    width: 744px !important;
  }
  ::v-deep .uploadfile-wrap {
    .upload-box-wrap {
      .upload-box {
        float: left;
      }
      .upload-server {
        float: right;
      }
    }
    .upload-box {
      .el-upload {
        .upload-left {
          float: left;
          .el-button {
            float: left;
          }
          .el-upload__tip {
            float: left;
            color: #f00;
            margin-top: 0px;
            padding-left: 16px;
            line-height: 30px;
          }
        }
        .upload-right {
          float: right;
        }
      }
    }
  }
  .dialog-file {
    width: 100%;
    padding: 24px 24px 10px;
    .dialog-file-head {
      clear: both;
      overflow: hidden;
    }
    .dialog-file-body {
      margin-top: 10px;
      margin-top: 10px;
      padding-bottom: 0px;
      .table-modal {
        padding: 0px;
      }
    }
  }
  .dialog-file-template .el-button {
    padding: 0px;
    font-size: 13px;
    line-height: 28px;
  }
  ::v-deep .file-excel-step {
    clear: both;
    padding-top: 24px;
    .el-step__head {
      font-size: 13px;
      .el-step__icon {
        width: 20px;
        height: 20px;
      }
    }
    .el-step__main {
      .el-step__title {
        font-size: 13px;
      }
    }
    .el-step__head.is-process {
      color: #C0C4CC;
      border-color: #C0C4CC;
    }
    .el-step__title.is-process {
      font-weight: 500;
      color: #C0C4CC;
    }
  }
  .reason-list {
    clear: both;
    margin: 12px;
    width: 600px;
    height: auto !important;
    overflow: unset !important;
    ul{
      height: 200px;
    }
    ul li {
      clear: both;
      line-height: 20px;
      padding: 5px 0px;
      margin: 0px;
      font-size: 14px;
      overflow: hidden;
      .num {
        float: left;
        width: 60px;
        text-align: center;
      }
      .text {
        float: left;
        width: calc(100% - 100px);
        padding-left: 12px;
      }
    }
    li:nth-of-type(odd) {
      background-color: #ecf5ff;
    }
    li.title {
      background-color: #f4f4f5;
      div {
        font-weight: 550;
      }
      .text {
        color: #f00;
      }
    }
  }
  .step-box{
    display: flex;
    align-items: center;
    justify-content: center;
    .step-item{
      flex: 1;
      height: 42px;
      background: #E7EEF6;
      line-height: 42px;
      text-align: center;
      font-size: 14px;
      color: #999;
      position: relative;
      padding-left: 21px;
      padding-right: 21px;
      img{
        width: 16px;
        height: 16px;
        vertical-align: sub;
      }
    }
    .step-item::after {
      content: '';
      width: 0;
      height: 0;
      border-top: 21px solid transparent;
      border-bottom: 21px solid transparent;
      border-left: 21px solid #E7EEF6;
      position: absolute;
      right: 0;
      top: 0;
      background: #fff;
    }
    .step-item::before {
      content: '';
      width: 0;
      height: 0;
      border-top: 21px solid transparent;
      border-bottom: 21px solid transparent;
      border-left: 21px solid #fff;
      position: absolute;
      left: 0;
      top: 0;
      background: #E7EEF6;
    }
    .active{
      background: #0C50A5;
      color: #fff;
      font-weight: 700;
    }
    .active::after {
      border-left: 21px solid #0C50A5;
    }
    .active::before {
      border-left: 21px solid #fff;
      background: #0C50A5;
    }
    .first::before {
      border:0;
    }
    .last::after {
      border:0;
    }
  }
  ::v-deep .upload-table .base-table{
    height: 100% !important;
  }
  ::v-deep .upload-table .el-table__body-wrapper{
    height: 100% !important;
  }
  .empty-wrap{
    margin: 0 auto;
    img{
      width: 100px;
      height: 100px;
    }
    p{
      text-align: center;
      font-weight: 400;
      font-size: 12px;
      color: #000;
      margin-bottom: 10px;
    }
  }
  .result-icon{
    width: 40px;
    height: 40px;
  }
  .result-success,
  .result-fail{
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    .result-text{
      font-size: 16px;
      color: #000;
      font-weight: 700;
      margin-top: 20px;
      margin-bottom: 20px;
    }
    .result-sub-text{
      font-size: 14px;
      color: #666;
      font-weight: 400;
      margin-bottom: 20px;
    }
  }
  .result-loading{
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    p{
      color: #000;
      font-size: 16px;
      font-weight: 700;
      padding: 117px 0;
    }
  }
  .download-btn{
    background: #DD5824;
    color: #fff;
    border: 0;
    border-radius: 4px;
    padding: 10px 20px;
    cursor: pointer;
  }
  .dialog-slot-content {
    margin-bottom: 20px;
    // padding: 20px;
    // border: 1px solid #ebeef5;
    // border-radius: 4px;
    // background-color: #fafbfc;

    ::v-deep .el-form-item {
      margin-bottom: 0;

      .el-form-item__label {
        font-weight: 500;
        color: #606266;
      }

      .el-select {
        .el-input__inner {
          border-color: #dcdfe6;

          &:focus {
            border-color: #409eff;
          }
        }
      }
    }
  }
 </style>
<style lang="scss">
.upload-files-dialog .dialog-footer-btns .el-button[data-props='start'] {
  color: #0c50a5 !important;
  background-color: #fff !important;
  border-color: #0c50a5 !important;
  transition: filter 0.14s ease, transform 0.14s ease, box-shadow 0.14s ease;
}

.upload-files-dialog .dialog-footer-btns .el-button[data-props='start']:not(.is-disabled):not(.is-loading):hover,
.upload-files-dialog .dialog-footer-btns .el-button[data-props='start']:not(.is-disabled):not(.is-loading):focus {
  color: #0c50a5 !important;
  background-color: #fff !important;
  border-color: #0c50a5 !important;
  opacity: 1 !important;
  filter: brightness(0.96) !important;
  transform: translateY(-1px) !important;
  box-shadow: 0 2px 6px rgb(20 30 45 / 16%) !important;
}

.upload-files-dialog .dialog-footer-btns .el-button[data-props='start']:not(.is-disabled):not(.is-loading):active {
  filter: brightness(1) !important;
  transform: translateY(0) !important;
  box-shadow: none !important;
}
</style>
