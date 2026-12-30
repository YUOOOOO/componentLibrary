<template>
  <div class="paste-doc">
    <main>
      <header class="panel"><h1>PasteUploadFile 粘贴附件</h1><p>接收剪贴板和拖拽文件，校验文件类型、大小和数量，并显示附件列表。支持本地文件和已有附件回显；实际上传、远程预览和远程下载由业务页面处理。</p><code>src/components/paste-upload-file/index.vue</code></header>
      <section id="paste-demo" class="panel"><h2>Demo 演示</h2><basic-demo /></section>
      <section id="paste-data" class="panel">
        <h2>文件列表与绑定方式</h2>
        <p>使用 :value="files" 和 @change 更新 files。组件没有 input 事件，因此不能使用默认 v-model。未传 value 时使用内部列表；传入数组时会复制数组，但保留文件对象本身。</p>
        <pre v-pre>// 新接收文件：浏览器原生 File，不要用 JSON 序列化复制
files = [file]

// 已有附件：包含 name 和非空 url 的业务对象
files = [{ id: '附件标识', name: '附件.pdf', url: '真实附件地址' }]

// change 回调
handleChange(files, newlyAccepted, source) {
  this.files = files
  // 上传仅处理 newlyAccepted，remove / clear 时该数组为空
}</pre>
        <p>已有附件回显不重新校验大小、类型或数量，也不会触发 change。将 value 置为 [] 可清空显示；置为 null 不会清空已有内部列表。value 的 watch 不是 deep，外部更新应替换数组。</p>
        <p>组件不会去重，相同文件重复粘贴也会占用数量。更改限制参数不自动移除已经接收或回显的附件。</p>
      </section>
      <section id="paste-props" class="panel"><h2>参数说明</h2><div class="table-wrap"><table><thead><tr><th>参数</th><th>类型／默认值</th><th>说明（均非必填）</th></tr></thead><tbody><tr v-for="row in parameters" :key="row[0]"><td v-for="(cell, index) in row" :key="index">{{ cell }}</td></tr></tbody></table></div></section>
      <section id="paste-events" class="panel"><h2>事件与实例方法</h2><div class="table-wrap"><table><thead><tr><th>名称</th><th>参数</th><th>准确行为</th></tr></thead><tbody>
        <tr><td>change</td><td>files, newlyAccepted, source</td><td>files 为当前完整列表的浅拷贝；newlyAccepted 为本次接收的原生 File 数组；source 为 paste、drop、remove、clear。remove/clear 的 newlyAccepted=[]。只有接收到新文件时才因粘贴／拖拽触发。</td></tr>
        <tr><td>reject</td><td>rejected, source</td><td>rejected 为 [{ name, reason }]；source 为 paste 或 drop。拒收时还会显示 warning。同一批文件可部分接收、部分拒绝，同时触发 change 和 reject。</td></tr>
        <tr><td>file-click</td><td>file</td><td>仅 enableFileClick=true 且文件含非空 url 时，由点击文件名触发。由调用方决定远程预览行为。</td></tr>
        <tr><td>download</td><td>file</td><td>带非空 url 的附件点击下载图标时触发；启用文件名点击时，远程附件仍触发 file-click 而非 download。</td></tr>
        <tr><td>clearFiles()</td><td>无</td><td>通过 ref 调用，清空内部列表及拖拽状态，并触发 change([], [], 'clear')。受控使用时父组件同步更新 value。</td></tr>
      </tbody></table></div></section>
      <section id="paste-behavior" class="panel"><h2>校验与预览规则</h2><ul>
        <li>先校验扩展名、MIME 和大小，再判断累计数量；按传入顺序接收，超过限制的剩余文件被拒绝。</li>
        <li>单文件大小等于 maxFileSize 时允许；大于限制才拒绝。maxFileSize=0 仅允许零字节文件，maxFileCount=0 不接收新文件，不代表无限制。</li>
        <li>扩展名取最后一个点后的文字并转为小写；白名单自身不转小写，应传不带点的小写后缀。扩展名白名单为空时不限后缀。</li>
        <li>MIME 白名单非空时精确匹配 file.type；不支持 image/* 等通配符。扩展名与 MIME 都配置时，两者均需满足。</li>
        <li>普通文本粘贴不触发文件接收，也不阻止默认行为。含文件的粘贴会阻止默认行为；拖拽接收来自 dataTransfer.files。</li>
        <li>enableFileClick=true：远程附件抛出 file-click；原生图片 File 使用对象 URL 在新窗口预览；其他原生 File 直接下载。</li>
        <li>本地下载由组件直接创建 Blob URL 执行，不触发 download 事件；远程附件才交给 download 回调。本例关闭本地下载入口，不在展示页自动产生下载。</li>
        <li>删除图标仅从当前列表移除并触发 change，不请求后端删除接口。组件没有公开 disabled 参数，也没有自定义插槽。</li>
      </ul></section>
    </main>
    <aside class="toc"><h4>目录</h4><a href="#paste-demo">Demo 演示</a><a href="#paste-data">文件列表与绑定方式</a><a href="#paste-props">参数说明</a><a href="#paste-events">事件与实例方法</a><a href="#paste-behavior">校验与预览规则</a></aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryPasteUploadFileDoc',
  components: { BasicDemo },
  // 按真实接收、校验和文件操作流程说明全部公开参数
  data() {
    return {
      parameters: [
        ['value', 'Array；null', '可选受控文件列表：原生 File 或含 name/url 的已有附件。传数组时同步回显，不触发 change；null 表示不主动同步，不会清空列表。'],
        ['allowedExtensions', 'Array；pdf、doc、docx、xls、xlsx、ppt、pptx、zip、rar、7z、txt', '允许的小写扩展名，不带点；[] 不限扩展名。默认不含图片类型，接收截图需明确配置 png/jpg 等。'],
        ['allowedMimeTypes', 'Array；[]', '可选 MIME 精确白名单；[] 不校验 MIME。与后缀限制同时生效，不支持通配符。'],
        ['maxFileSize', 'Number；1048576（1 MiB）', '单文件最大字节数，有限且不小于 0；等于上限允许。0 只接受零字节文件。'],
        ['maxFileCount', 'Number；1', '列表累计最大文件数，必须为非负整数。已有回显文件也占名额；0 拒绝所有新文件。'],
        ['autofocus', 'Boolean；true', '挂载后 nextTick 聚焦接收区。多个演示并列时设置 false，避免抢焦点；点击接收区仍可聚焦粘贴。'],
        ['enableFileClick', 'Boolean；false', '启用文件名点击：远程文件交给 file-click，原生图片预览，其他原生文件下载。不是是否允许粘贴的开关。'],
        ['showDownload', 'Boolean；true', '是否显示下载图标；不会阻止 enableFileClick 引发的本地文件下载。'],
        ['showRemove', 'Boolean；true', '是否显示移除图标；只控制入口，不禁用其他接收操作或 clearFiles 方法。'],
        ['hintExtra', "String；''", '列表为空时显示在默认粘贴提示下方的补充文字；有文件时隐藏。']
      ]
    }
  }
}
</script>

<style scoped>
.paste-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.paste-doc main { min-width: 0; }
.panel { padding: 24px; margin-bottom: 20px; border: 1px solid #e4e7ed; border-radius: 8px; background: #fff; scroll-margin-top: 20px; }
h1 { font-size: 24px; margin: 0 0 16px; }
h2 { font-size: 18px; margin: 0 0 20px; }
p, li { font-size: 14px; line-height: 1.9; color: #606266; }
pre { padding: 16px; background: #f6f8fa; overflow-x: auto; font-size: 12px; line-height: 1.8; }
.table-wrap { overflow-x: auto; }
table { width: 100%; min-width: 700px; border-collapse: collapse; font-size: 13px; line-height: 1.8; }
th, td { border: 1px solid #ebeef5; padding: 12px; vertical-align: top; text-align: left; }
th { background: #f5f7fa; }
.toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.toc h4 { margin: 0 0 12px; }
.toc a { display: block; padding: 6px 0; color: #606266; text-decoration: none; font-size: 13px; }
.toc a:hover { color: #0c50a5; }
@media (max-width: 1024px) { .paste-doc { grid-template-columns: 1fr; } .toc { position: static; order: -1; } }
@media (max-width: 768px) { .panel { padding: 16px; } }
</style>
