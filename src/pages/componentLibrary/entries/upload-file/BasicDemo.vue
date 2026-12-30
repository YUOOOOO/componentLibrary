<template>
  <div class="upload-demo">
    <el-button type="primary" @click="openDialog">打开文件选择弹窗</el-button>
    <p v-if="message" role="status">{{ message }}</p>
    <upload-files
      :partial="false"
      :append-to-body="true"
      ref="uploadDialog"
      :show="visible"
      :upload-data="uploadData"
      :show-download-template="false"
      title="文件选择演示"
      @close="closeDialog"
      @upload-file-server="handleImport"
    />
  </div>
</template>

<script>
import UploadFiles from '@/components/upload-files/index.vue'

// 每次打开创建完整配置，避免沿用上次选择的文件与导入状态
function createUploadData() {
  return {
    show: true,
    uid: 'library-upload-demo',
    accept: '.xlsx,.xls',
    multiple: false,
    limit: 1,
    size: 10240,
    loading: false,
    fileList: [],
    headers: {},
    data: {},
    verify: { success: 0, fail: 0, list: [] },
    reason: { success: 0, fail: 0, list: [], msg: '' },
    msg: { tip: 'Excel 文件，单个不超过 10 MB；此演示不执行导入', type: '请选择 xlsx 或 xls 文件', size: '文件不能超过 10 MB' }
  }
}

export default {
  name: 'LibraryUploadFileDemo',
  components: { UploadFiles },
  // 仅保存当前演示弹窗和配置，不绑定真实业务导入接口
  data() {
    return { visible: false, uploadData: createUploadData(), message: '' }
  },
  methods: {
    // 打开真实附件管理弹窗，在弹窗内部选取文件
    openDialog() {
      this.uploadData = createUploadData()
      this.message = ''
      this.visible = true
    },
    // 关闭后保留实例，让原弹窗完成关闭动画和内部状态重置
    closeDialog() {
      this.visible = false
      this.uploadData.show = false
    },
    // 接管导入事件，仅提示而不请求接口或伪造导入成功
    handleImport(config) {
      this.message = `已选择 ${config.fileList.length} 个文件；演示未上传或导入。`
      this.$refs.uploadDialog.onDialogClearLoading()
      this.$message.info('演示仅选择文件，不执行上传或导入。')
    }
  }
}
</script>

<style scoped>
.upload-demo p { margin-top: 12px; color: #606266; font-size: 13px; line-height: 1.8; }
</style>
