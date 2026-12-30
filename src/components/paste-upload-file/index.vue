<template>
  <div
    ref="pasteArea"
    class="paste-upload-file"
    :class="{ 'is-focused': isFocused, 'is-dragging': isDragging }"
    tabindex="0"
    aria-label="文件粘贴与拖拽接收区"
    @click="focus"
    @paste="handlePaste"
    @focus="isFocused = true"
    @blur="isFocused = false"
    @dragenter.prevent="handleDragEnter"
    @dragover.prevent
    @dragleave.prevent="handleDragLeave"
    @drop.prevent="handleDrop"
  >
    <div v-if="isDragging" class="drag-overlay">松开鼠标添加文件</div>
    <div v-if="acceptedFiles.length === 0" class="hint">
      点击此处后按ctrl+v粘贴
      <div v-if="hintExtra" class="hint-extra">{{ hintExtra }}</div>
    </div>
    <template v-if="acceptedFiles.length > 0">
      <!-- <div class="section-title">
        已接收（<span class="count">{{ acceptedFiles.length }}</span> / {{ maxFileCount }}）
      </div> -->
      <ul class="file-list" :class="{ 'multi-column': acceptedFiles.length > 1 }">
        <li v-for="(file, index) in acceptedFiles" :key="index">
          <svg class="file-type-icon" :class="`file-type-${getFileType(file)}`" viewBox="0 0 24 28" aria-hidden="true">
            <path class="file-icon-page" d="M3 1h12l6 6v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" />
            <path class="file-icon-fold" d="M15 1v6h6" />
            <g class="file-icon-mark">
              <template v-if="getFileType(file) === 'image'">
                <circle cx="8" cy="12" r="1.5" />
                <path d="M4.5 21l4.5-5 3 3 2-2 5 4z" />
              </template>
              <template v-else-if="getFileType(file) === 'archive'">
                <path d="M11 8h2v2h-2zm0 3h2v2h-2zm0 3h2v2h-2zm0 3h2v4h-2z" />
              </template>
              <template v-else-if="getFileType(file) === 'text' || getFileType(file) === 'other'">
                <path d="M5 11h13v1.5H5zm0 4h13v1.5H5zm0 4h9v1.5H5z" />
              </template>
              <text v-else x="11" y="20" text-anchor="middle">{{ getFileTypeLabel(file) }}</text>
            </g>
          </svg>
          <span class="file-name" :title="file.name" :class="{ 'clickable': enableFileClick }" @click="handleFileNameClick(file)">{{ file.name }}</span>
          <span class="file-actions">
            <i v-if="showDownload" class="el-icon-download" @click="handleDownload(file)" title="下载"></i>
            <i v-if="showRemove" class="el-icon-close" @click="handleRemove(index)" title="删除"></i>
          </span>
        </li>
      </ul>
    </template>
    <el-image-viewer
      v-if="previewVisible"
      :url-list="[previewUrl]"
      :on-close="closePreview"
      :append-to-body="true"
      @click.native.stop
    />
  </div>
</template>

<script>
import ElImageViewer from 'element-ui/packages/image/src/image-viewer.vue';

let activePasteArea = null;

export default {
  name: 'PasteUploadFile',
  components: { ElImageViewer },
  props: {
    // 可选受控列表：支持已上传附件回显，不传时保持原本地文件模式
    value: {
      type: Array,
      default: null,
    },
    allowedExtensions: {
      type: Array,
      default: () => ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'txt'],
    },
    allowedMimeTypes: {
      type: Array,
      default: () => [],
    },
    maxFileSize: {
      type: Number,
      default: 1024 * 1024,
      validator: (value) => Number.isFinite(value) && value >= 0,
    },
    maxFileCount: {
      type: Number,
      default: 1,
      validator: (value) => Number.isInteger(value) && value >= 0,
    },
    autofocus: {
      type: Boolean,
      default: true,
    },
    enableFileClick: {
      type: Boolean,
      default: true,
    },
    showDownload: {
      type: Boolean,
      default: true,
    },
    showRemove: {
      type: Boolean,
      default: true,
    },
    hintExtra: {
      type: String,
      default: '',
    },
  },
  // 保存当前交互状态，File 对象保持原样供父组件上传
  data() {
    return {
      isFocused: false,
      isDragging: false,
      dragCounter: 0,
      acceptedFiles: [],
      previewVisible: false,
      previewUrl: '',
      previewObjectUrl: '',
    };
  },
  watch: {
    value: {
      // 同步父级附件及上传结果，不触发 change，避免回显重复上传
      handler(files) {
        if (files !== null) this.acceptedFiles = files.slice();
      },
      immediate: true,
    },
  },
  // 注册窗口粘贴补充监听，并按配置聚焦接收区
  mounted() {
    window.addEventListener('paste', this.handleWindowPaste, true);
    window.addEventListener('mousedown', this.handleOutsideInteraction, true);
    window.addEventListener('focusin', this.handleOutsideInteraction, true);
    if (this.autofocus) this.$nextTick(this.focus);
  },
  // 移除窗口监听并释放图片预览资源
  beforeDestroy() {
    window.removeEventListener('paste', this.handleWindowPaste, true);
    window.removeEventListener('mousedown', this.handleOutsideInteraction, true);
    window.removeEventListener('focusin', this.handleOutsideInteraction, true);
    if (activePasteArea === this) activePasteArea = null;
    this.closePreview();
  },
  methods: {
    // 根据文件扩展名区分常用附件类型
    getFileType(file) {
      const ext = this.getExtension(file.name || '');
      if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) return 'image';
      if (ext === 'pdf') return 'pdf';
      if (['doc', 'docx'].includes(ext)) return 'word';
      if (['xls', 'xlsx', 'csv'].includes(ext)) return 'excel';
      if (['ppt', 'pptx'].includes(ext)) return 'ppt';
      if (['zip', 'rar', '7z'].includes(ext)) return 'archive';
      if (['txt', 'md'].includes(ext)) return 'text';
      return 'other';
    },
    // 文件类型标识用于区分附件
    getFileTypeLabel(file) {
      const labels = { pdf: 'PDF', word: 'W', excel: 'X', ppt: 'P' };
      return labels[this.getFileType(file)];
    },
    // 记录最后启用的接收区，即使旧浏览器随后把粘贴目标设为 body 也可提示
    focus() {
      this.$refs.pasteArea.focus();
      activePasteArea = this;
    },
    // 点击接收区外或焦点转到其他控件后停止接管粘贴
    handleOutsideInteraction(event) {
      if (activePasteArea !== this) return;
      if (!this.$refs.pasteArea.contains(event.target)) activePasteArea = null;
    },
    // 默认名截图按当前附件中的最大截图编号续编，保留其他文件原名
    renameDefaultScreenshots(files) {
      let screenshotIndex = 0;
      [...this.acceptedFiles, ...files].forEach((file) => {
        const match = /^image_(\d+)\.png$/i.exec(file.name);
        if (match) screenshotIndex = Math.max(screenshotIndex, Number(match[1]));
      });
      return files.map((file) => {
        if (file.name !== 'image.png' || file.type !== 'image/png') return file;
        screenshotIndex += 1;
        return new File([file], `image_${screenshotIndex}.png`, { type: file.type, lastModified: file.lastModified });
      });
    },
    // 当前接收区补充处理区外粘贴，避免多实例重复提示
    handleWindowPaste(event) {
      const pasteArea = this.$refs.pasteArea;
      if (!pasteArea || this.previewVisible || event.defaultPrevented) return;
      if (activePasteArea !== this && !pasteArea.contains(document.activeElement)) return;
      if (event.target && pasteArea.contains(event.target)) return;
      if (!pasteArea.getClientRects().length) return;
      this.handlePaste(event);
    },
    // 剪贴板内容为空时提示拖拽上传，普通文本保留默认粘贴行为
    handlePaste(event) {
      const clipboardData = event.clipboardData;
      if (!clipboardData) return;
      const items = Array.from(clipboardData.items || []);
      const clipboardFiles = Array.from(clipboardData.files || []);
      if (clipboardFiles.length === 0 && items.length === 0) {
        this.$message.warning('当前浏览器版本不支持直接粘贴本地文件，请使用拖拽上传或升级浏览器');
        return;
      }
      const files = items
        .filter((item) => item.kind === 'file')
        .map((item) => item.getAsFile())
        .filter(Boolean);
      if (!files.length) files.push(...clipboardFiles);
      if (!files.length) return;
      event.preventDefault();
      const namedFiles = this.renameDefaultScreenshots(files);
      this.processFiles(namedFiles, 'paste');
    },
    // 用嵌套进入计数避免经过子元素时拖拽提示闪烁
    handleDragEnter(event) {
      if (!event.dataTransfer || !Array.from(event.dataTransfer.types || []).includes('Files')) return;
      this.dragCounter += 1;
      this.isDragging = true;
    },
    // 离开整个接收区后关闭拖拽提示
    handleDragLeave() {
      this.dragCounter = Math.max(0, this.dragCounter - 1);
      if (this.dragCounter === 0) this.isDragging = false;
    },
    // 放下文件后清理拖拽状态并执行统一校验
    handleDrop(event) {
      this.dragCounter = 0;
      this.isDragging = false;
      const files = Array.from((event.dataTransfer && event.dataTransfer.files) || []);
      if (files.length) {
        const namedFiles = this.renameDefaultScreenshots(files);
        this.processFiles(namedFiles, 'drop');
      }
    },
    // 按类型、大小、累计数量接收文件，父组件通过事件执行实际上传
    processFiles(files, source) {
      const rejected = [];
      const newlyAccepted = [];
      files.forEach((file) => {
        const check = this.validateFile(file);
        if (!check.ok) {
          rejected.push({ name: file.name, reason: check.reason });
        } else if (this.acceptedFiles.length + newlyAccepted.length >= this.maxFileCount) {
          rejected.push({ name: file.name, reason: `超过数量上限（最多 ${this.maxFileCount} 个）` });
        } else {
          newlyAccepted.push(file);
        }
      });
      this.acceptedFiles.push(...newlyAccepted);
      if (newlyAccepted.length) {
        this.$emit('change', this.acceptedFiles.slice(), newlyAccepted, source);
      }
      if (rejected.length) {
        this.$message.warning(`以下文件未添加：${rejected.map((file) => `${file.name}（${file.reason}）`).join('；')}`);
        this.$emit('reject', rejected, source);
      }
    },
    // 校验扩展名、可选 MIME 白名单与单文件字节数上限
    validateFile(file) {
      const ext = this.getExtension(file.name);
      if (this.allowedExtensions.length) {
        if (!ext) return { ok: false, reason: '无文件扩展名' };
        if (!this.allowedExtensions.includes(ext)) return { ok: false, reason: `不支持 .${ext} 格式` };
      }
      if (this.allowedMimeTypes.length && !this.allowedMimeTypes.includes(file.type)) {
        return { ok: false, reason: 'MIME 类型不匹配' };
      }
      if (file.size > this.maxFileSize) {
        return { ok: false, reason: `超过 ${this.formatSize(this.maxFileSize)} 大小限制` };
      }
      return { ok: true };
    },
    // 提取最后一段扩展名并忽略文件名大小写
    getExtension(filename) {
      const index = filename.lastIndexOf('.');
      if (index === -1 || index === filename.length - 1) return '';
      return filename.slice(index + 1).toLowerCase();
    },
    // 将字节数格式化为接收区提示及文件列表大小
    formatSize(bytes) {
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    },
    // 点击文件名，仅在父组件启用时响应
    handleFileNameClick(file) {
      if (!this.enableFileClick) return
      this.handleFileClick(file)
    },
    // 图片弹窗预览，PDF 在新标签页打开，其他文件下载
    handleFileClick(file) {
      const type = this.getFileType(file);
      if (type === 'image') {
        this.handlePreview(file);
      } else if (type === 'pdf') {
        if (file.url) {
          window.open(file.url, '_blank', 'noopener');
        } else {
          const url = URL.createObjectURL(file);
          window.open(url, '_blank', 'noopener');
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        }
      } else {
        this.handleDownload(file);
      }
    },
    // 本地图片使用临时地址，远程图片使用附件地址
    handlePreview(file) {
      this.closePreview();
      this.previewObjectUrl = file.url ? '' : URL.createObjectURL(file);
      this.previewUrl = file.url || this.previewObjectUrl;
      this.previewVisible = true;
    },
    // 关闭预览器并释放本地图片地址
    closePreview() {
      this.previewVisible = false;
      if (this.previewObjectUrl) URL.revokeObjectURL(this.previewObjectUrl);
      this.previewObjectUrl = '';
      this.previewUrl = '';
    },
    // 远程附件交给业务方下载，本地文件沿用 Blob 下载
    handleDownload(file) {
      if (file.url) {
        this.$emit('download', file)
        return
      }
      const url = URL.createObjectURL(file)
      const a = document.createElement('a')
      a.href = url
      a.download = file.name
      a.click()
      URL.revokeObjectURL(url)
    },
    // 删除文件
    handleRemove(index) {
      this.acceptedFiles.splice(index, 1)
      this.$emit('change', this.acceptedFiles.slice(), [], 'remove')
    },
    // 父组件在上传结束或重开表单时清空接收状态
    clearFiles() {
      this.acceptedFiles = [];
      this.dragCounter = 0;
      this.isDragging = false;
      this.$emit('change', [], [], 'clear');
    },
  },
};
</script>

<style lang="scss" scoped>
.paste-upload-file {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  min-height: 200px;
  padding: 20px;
  border: 2px dashed #ccc;
  border-radius: 8px;
  background: #fff;
  transition: border-color 0.2s, background-color 0.2s, box-shadow 0.2s;

  &:focus { outline: none; }
  &.is-focused {
    border-color: #4caf50;
    background: #f1f8e9;
    box-shadow: 0 0 0 0px;
  }
  &.is-dragging {
    border-color: #2196f3;
    background: #e3f2fd;
    box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.18);
  }
  .drag-overlay {
    position: absolute;
    z-index: 1;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 6px;
    background: rgba(227, 242, 253, 0.85);
    color: #1565c0;
    font-size: 18px;
    font-weight: 600;
    pointer-events: none;
  }
  .hint {
    margin-top: 40px;
    color: #999;
    text-align: center;
    line-height: 1.9;
    code {
      padding: 2px 6px;
      border-radius: 4px;
      background: #f0f0f0;
      color: #e91e63;
      font-size: 13px;
    }
  }
  .hint-small {
    margin: 4px 0;
    color: #999;
    font-size: 10px;
    text-align: center;
    line-height: 1.4;
    user-select: none;
  }
  .hint-extra {
    margin-top: 4px;
    font-size: 10px;
    color: #909399;
  }
  .section-title {
    margin: 16px 0 8px;
    color: #999;
    font-size: 13px;
    .count { color: #4caf50; font-weight: 600; }
  }
  .file-list {
    margin: 0;
    padding: 0;
    list-style: none;
    li {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      margin-bottom: 4px;
      border-radius: 3px;
      background: #f5f7fa;
      font-size: 11px;
      min-width: 0;
      &:last-child { margin-bottom: 0; }
    }
    // 多文件时2列布局
    &.multi-column {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 4px;
      li {
        margin-bottom: 0;
      }
    }
  }
  .file-type-icon {
    flex: 0 0 16px;
    width: 16px;
    height: 20px;
    color: #909399;
    .file-icon-page { fill: currentColor; }
    .file-icon-fold { fill: none; stroke: #fff; stroke-opacity: 0.7; stroke-width: 1; }
    .file-icon-mark { fill: #fff; }
    text { font-size: 9px; font-weight: 700; font-family: Arial, sans-serif; }
  }
  .file-type-image { color: #67c23a; }
  .file-type-pdf { color: #f56c6c; }
  .file-type-pdf text { font-size: 6px; }
  .file-type-word { color: #409eff; }
  .file-type-excel { color: #38a169; }
  .file-type-ppt { color: #e67e22; }
  .file-type-archive { color: #9b6bc2; }
  .file-type-text { color: #5b8c96; }
  .file-name {
    flex: 1;
    min-width: 0;
    color: #606266;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    &.clickable {
      color: #409eff;
      cursor: pointer;
      &:hover {
        text-decoration: underline;
      }
    }
  }
  .file-actions {
    flex-shrink: 0;
    display: flex;
    gap: 8px;
    i {
      font-size: 14px;
      cursor: pointer;
      color: #606266;
      &:hover {
        color: #409eff;
      }
      &.el-icon-close:hover {
        color: #f56c6c;
      }
    }
  }
}
</style>
