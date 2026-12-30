<template>
  <div class="uploadfile-wrap">
    <div class="upload-box-wrap">
      <el-upload
        class="upload-box"
        action="upload"
        :disabled="uploadFile.disabled"
        :ref="refs"
        :accept="uploadFile.accept"
        :on-preview="handleOnPreview"
        :on-remove="handleOnRemove"
        :on-success="handleOnSuccess"
        :on-error="handleOnError"
        :on-exceed="handleOnExceed"
        :show-file-list="false"
        :before-upload="handleBeforeUpload"
        :http-request="handleHttpRequest"
        :multiple="uploadFile.multiple"
        :limit="uploadFile.limit"
        :data="uploadFile.data"
        :headers="uploadFile.headers"
        :file-list="uploadFile.fileList">
          <el-button
            slot="trigger"
            size="small"
            type="primary"
            :disabled="uploadFile.disabled"
            :loading="uploadFile.loading"
            ><img class="upload-icon" src="@/assets/icon/upload-file/icon-select.png" alt="">选取文件</el-button>
          <el-button
            v-if="showDownloadTemplate"
            class="download-template"
            type="text"
            size="small"
            @click="handleDownLoadTemplate"><img class="upload-icon" style="margin-right: 8px;" src="@/assets/icon/upload-file/icon-download.png" alt="">点击下载导入模板</el-button>
          <span v-if="uploadFile.msg && uploadFile.msg.tip" class="tip">({{ uploadFile.msg.tip }})</span>
      </el-upload>
    </div>
  </div>
  </template>
  
<script>
export default {
  data () {
    return {
      uploadFile: {
        url: '/api/file-cloud-storage/upload', // 接口地址
        headers: {}, // 请求头部
        data: {}, // 传参
        accept: '', // 文件类型
        multiple: false, // 是否支持多选
        limit: 1, // 最大允许上传个数
        tip: '', // 文本提示
        errorMsg: '', // 上传失败提示
        fileList: [], // 存储已上传文件
        disabled: false // 是否禁用
      },
    }
  },
  props: {
    uploadData: {
      type: Object,
      default: function () {
        return {}
      }
    },
    refs: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'dialog'
    },
    // 是否可见-true:可见(默认) false:不可见
    isVisible: {
      type: Boolean,
      default: true
    },
    // 是否显示下载导入模板按钮-true:显示(默认) false:不显示
    showDownloadTemplate: {
      type: Boolean,
      default: true
    }
  },
  watch: {
    uploadData: {
      handler(newV, oldV) {
        if (newV) {
          this.uploadFile = { ...newV }
          if (this.uploadFile.limit && (this.uploadFile.fileList.length >= this.uploadFile.limit)) {
            this.uploadFile.disabled = true
          } else {
            this.uploadFile.disabled = false
          }
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    // 点击文件列表中已上传的文件时的钩子
    handleOnPreview (file) {
    },
    // 文件列表移除文件时的钩子
    handleOnRemove (file, fileList) {
    },
    // 文件上传成功时的钩子
    handleOnSuccess (response, file, fileList) {
      // this.$emit('handleOnSuccess', { file, uid: this.uploadFile.uid })
    },
    // 文件上传失败时的钩子
    handleOnError () {
    },
    // 文件超出个数限制
    handleOnExceed(files, fileList) {
      const fileListLen = this.uploadFile.fileList.length + Array.from(files).length
      if (this.uploadFile.limit) {
        if (this.uploadFile.limit >= fileListLen) {
          this.uploadFile.fileList = []
          this.uploadFile.fileList = Array.from(files)
          this.$emit('http-request', { fileList: this.uploadFile.fileList, uid: this.uploadFile.uid })
        } else {
          this.$error(`失败原因: 当前限制选择只能传 ${this.uploadFile.limit} 个文件，本次选择了 ${files.length} 个文件`)
        }
      }
    },
    // 上传文件之前。以 . 开头的按文件名后缀判断，其余仍按 file.type。
    handleBeforeUpload (file) {
      // this.$emit('before-upload', { file, uid: this.uploadFile.uid })
      if (!file) return false
      else if (this.uploadFile.accept && !this.isAcceptedUploadFile(file)) {
        this.$error(`失败原因: ${this.uploadFile.msg.type}`)
        return false
      } else if (file.size / 1024 > this.uploadFile.size) {
        this.$error(`失败原因: ${this.uploadFile.msg.size}`)
        return false
      } else {
        return true
      }
    },
    // 后缀看 file.name，MIME 仍用原来的 includes(file.type)
    isAcceptedUploadFile(file) {
      const rawAccept = this.uploadFile.accept || ''
      const accepts = rawAccept.split(',').map(item => item.trim()).filter(Boolean)
      if (!accepts.length) return true
      const fileName = (file.name || '').toLowerCase()
      return accepts.some(type => {
        if (type.charAt(0) === '.') return fileName.endsWith(type.toLowerCase())
        return !!file.type && rawAccept.includes(file.type)
      })
    },
    // 点击上传文件
    handleUploadFile(file) {
    },
    // 覆盖默认的上传行为，可以自定义上传的实现
    handleHttpRequest(file) {
      if (file && file.file) {
        this.uploadFile.fileList = []
        this.uploadFile.fileList.push(file.file)
      }
      this.$emit('http-request', { fileList: this.uploadFile.fileList, uid: this.uploadFile.uid })
    },
    // 上传服务器
    handleUploadFileServer () {
      this.$emit('upload-file-server', this.uploadFile)
    },
    // 下载模板
    handleDownLoadTemplate() {
      this.$emit('upload-file-template', this.uploadFile)
    },
  },
  created () {
  
  },
  mounted () {
    this.$nextTick(() => {
  
    })
  }
}
</script>
  
  <style lang="scss" scoped>
  .uploadfile-result {
    clear: both;
    ul {
      clear: both;
      padding-top: 10px;
      li {
        clear: both;
        height: 24px;
        line-height: 24px;
        a {

        }
        .icon {
          padding-left: 10px;
          cursor: pointer;
        }
      }
    }
  }
  .icon-download{
    color: #0C50A5;
  }
  .upload-box{
    .download-template{
      color: #0C50A5;
      margin-left: 20px;
      font-size: 12px;
    }
    .tip{
      color: #DD5824;
      margin-left: 10px;
      font-size: 12px;
    }
  }
  .upload-icon{
    width: 16px;
    height: 16px;
    vertical-align: sub;
  }
  </style>
