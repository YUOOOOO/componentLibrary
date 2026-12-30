<template>
  <div class="paste-demo">
    <section>
      <h3>粘贴与拖拽文件</h3>
      <p>仅在浏览器中接收文件，不上传。支持 TXT、PDF、PNG、JPG，最多 3 个，每个不超过 2 MB。</p>
      <paste-upload-file
        :value="files"
        :allowed-extensions="['txt', 'pdf', 'png', 'jpg', 'jpeg']"
        :max-file-size="2 * 1024 * 1024"
        :max-file-count="3"
        :autofocus="false"
        :show-download="false"
        hint-extra="最多 3 个文件，单个不超过 2 MB"
        @change="handleFilesChange"
        @reject="handleReject"
      />
      <div class="paste-demo__feedback">
        <span role="status">{{ localMessage }}</span>
        <el-button size="small" :disabled="!files.length" @click="clearLocalFiles">清空文件</el-button>
      </div>
    </section>
    <section>
      <h3>已有附件回显</h3>
      <p>使用带 url 的本地演示记录呈现已有附件。文件名点击、下载交给外层处理；此处只显示事件提示，不打开地址或请求文件。</p>
      <paste-upload-file
        :value="savedFiles"
        :autofocus="false"
        :max-file-count="2"
        :enable-file-click="true"
        @change="handleSavedChange"
        @file-click="handlePreview"
        @download="handleDownload"
      />
      <p class="paste-demo__feedback" role="status">{{ savedMessage }}</p>
    </section>
  </div>
</template>

<script>
import PasteUploadFile from '@/components/paste-upload-file/index.vue'

export default {
  name: 'LibraryPasteUploadFileDemo',
  components: { PasteUploadFile },
  // 受控列表由 value 传入，并通过 change 同步；演示不持久化附件
  data() {
    return {
      files: [],
      localMessage: '尚未接收文件',
      savedFiles: [
        { id: 'demo-note', name: '演示附件说明.pdf', url: '#demo-note', size: 2048, type: 'application/pdf' },
        { id: 'demo-checklist', name: '演示检查清单.txt', url: '#demo-checklist', size: 256, type: 'text/plain' }
      ],
      savedMessage: ''
    }
  },
  methods: {
    // 同步全部本地文件，并将来源转换为简洁的操作提示
    handleFilesChange(files, newlyAccepted, source) {
      this.files = files
      const action = { paste: '粘贴', drop: '拖拽', remove: '移除', clear: '清空' }[source] || source
      this.localMessage = `${action}后共 ${files.length} 个文件${newlyAccepted.length ? `，本次接收 ${newlyAccepted.length} 个` : ''}`
    },
    // 显示真实校验失败原因，不把拒收文件添加到列表
    handleReject(rejected) {
      this.localMessage = rejected.map(file => `${file.name}：${file.reason}`).join('；')
    },
    // 调用原组件公开方法，change 回调同步清空外层列表
    clearLocalFiles() {
      this.files = []
      this.localMessage = '文件已清空'
    },
    // 只更新当前示例记录，不调用后端删除或上传接口
    handleSavedChange(files, newlyAccepted, source) {
      this.savedFiles = files
      this.savedMessage = source === 'remove' ? '已从演示列表移除，未删除任何真实附件。' : '演示列表已更新，未上传文件。'
    },
    // 带 url 的文件名点击会抛出 file-click，演示只回显文件名
    handlePreview(file) {
      this.savedMessage = `收到 file-click：${file.name}，未打开附件。`
    },
    // 带 url 的附件下载交给调用方，此处阻止真实下载
    handleDownload(file) {
      this.savedMessage = `收到 download：${file.name}，未发起下载。`
    }
  }
}
</script>

<style scoped>
.paste-demo section + section { margin-top: 28px; padding-top: 24px; border-top: 1px solid #ebeef5; }
.paste-demo h3 { margin: 0 0 10px; font-size: 16px; }
.paste-demo p { color: #606266; font-size: 13px; line-height: 1.8; }
.paste-demo__feedback { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; margin-top: 12px; font-size: 13px; color: #606266; overflow-wrap: anywhere; }
</style>
