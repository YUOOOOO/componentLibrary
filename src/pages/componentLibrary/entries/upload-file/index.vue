<template>
  <div class="upload-doc">
    <main>
      <header class="panel"><h1>UploadFile 分步导入</h1><p>通过按钮打开附件管理弹窗，在弹窗内选取文件、查看文件列表并移除文件。业务页面接收导入事件后调用自己的接口，组件负责选择界面和步骤展示。</p><code>src/components/upload-files/index.vue</code><p>弹窗内的选取控件：src/components/upload-files/UploadFile.vue</p></header>
      <section id="upload-demo" class="panel"><h2>Demo 演示</h2><basic-demo /></section>
      <section id="upload-usage" class="panel"><h2>入口与流程</h2><p>业务页面使用 UploadFiles（目录下的 index.vue），由按钮将 show 设为 true。弹窗内部使用 UploadFile.vue 选择文件，而不是直接把选取按钮放在业务页面。</p><p>show 控制弹窗可见，uploadData.show=true 才会触发内部配置合并。关闭时监听 close 将外部 show 设为 false。此例保留弹窗实例，通过 show 切换显示；重新打开时创建新配置。展示场景传 partial=false 使用全屏遮罩，避免依赖业务布局的局部遮罩。</p><p>默认两步为“上传文件、确认导入”；三步模式通过 uploadStepList 配置。点击开始导入仅触发 upload-file-server，组件不自动完成业务导入；父页面需调用接口、更新结果并清除按钮加载状态。</p></section>
      <section id="upload-props" class="panel"><h2>弹窗参数</h2><div class="table-wrap"><table><thead><tr><th>参数</th><th>类型／默认值</th><th>说明</th></tr></thead><tbody><tr v-for="row in parameters" :key="row[0]"><td v-for="(cell, i) in row" :key="i">{{ cell }}</td></tr></tbody></table></div><p>弹窗还继承 DialogMixin 的通用弹窗参数；这里列出附件弹窗自身声明的参数。额外属性及事件通过 $attrs/$listeners 传给 cc-dialog，不等于内部选取控件的参数。</p></section>
      <section id="upload-config" class="panel"><h2>uploadData 配置</h2><div class="table-wrap"><table><thead><tr><th>字段</th><th>类型／示例</th><th>用途</th></tr></thead><tbody><tr v-for="row in fields" :key="row[0]"><td v-for="(cell, i) in row" :key="i">{{ cell }}</td></tr></tbody></table></div><p>类型由调用页面传入 accept，组件不自行读取字典。若业务从字典获得文件类型，应由页面转换成 accept 的逗号分隔字符串；示例的 .xlsx,.xls 只是本地演示配置。</p><p>内层 UploadFile 的 uploadData 是整体替换，不是深度合并，因此 fileList、msg 等要提供完整。外层附件弹窗先做浅合并，嵌套 verify/reason/msg 仍应传完整对象。</p></section>
      <section id="upload-events" class="panel"><h2>事件</h2><div class="table-wrap"><table><thead><tr><th>事件</th><th>参数</th><th>用途</th></tr></thead><tbody><tr v-for="row in events" :key="row[0]"><td v-for="(cell, i) in row" :key="i">{{ cell }}</td></tr></tbody></table></div><p>默认插槽可在第一步文件选择区域上方加入业务表单。内层控件的 http-request 由弹窗内部消费，不是外层弹窗的文件选择回调；内层注释掉的 before-upload、handleOnSuccess 不能当作有效事件。</p></section>
    </main>
    <aside class="toc"><h4>目录</h4><a href="#upload-demo">Demo 演示</a><a href="#upload-usage">入口与流程</a><a href="#upload-props">弹窗参数</a><a href="#upload-config">uploadData 配置</a><a href="#upload-events">事件</a></aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryUploadFileDoc',
  components: { BasicDemo },
  // 说明实际弹窗入口及内层文件选择配置，避免将两种组件混淆
  data() {
    return {
      parameters: [
        ['id', 'String / Number；null', '业务标识，弹窗自身未直接读取。'],
        ['show', 'Boolean；false', '控制弹窗显示。通过 close 回调在父页面关闭，不是 show.sync 更新事件。'],
        ['title', 'String；附件管理器', '弹窗标题。'],
        ['uploadData', 'Object；{}', '上传状态与选择配置；show=true 时合并到内部 uploadFile，配置结构见下表。'],
        ['uploadStepList', 'Array；默认两步', '每项为 { label, type, img }；默认上传文件(first/icon-upload)、确认导入(last/icon-confirm)。img 对应项目现有图标，激活状态自动加 -active。通常使用两步或三步。'],
        ['showDownloadTemplate', 'Boolean；true', '是否显示下载导入模板按钮；演示关闭此入口，避免真实下载。']
      ],
      fields: [
        ['show', 'Boolean；true', '外层配置更新的门控条件，不替代弹窗 show prop。'],
        ['uid', 'String；业务自定', '选择配置标识，随内层文件事件返回。'],
        ['accept', 'String；.xlsx,.xls', '允许后缀或 MIME，逗号分隔。点号开头按文件名后缀校验，忽略大小写；其他写法按 file.type 包含关系校验，不支持通配符语义。'],
        ['multiple', 'Boolean；false', '是否允许系统文件选择框多选。'],
        ['limit', 'Number；外层默认10', '文件数量上限；内层初始值是1，但传入 uploadData 会覆盖。建议使用明确正整数。'],
        ['size', 'Number；如10240', '单文件大小上限，单位 KB，以 file.size/1024 比较；10240 为10 MiB。不可与 PasteUploadFile 的字节单位混用。'],
        ['fileList', 'Array；[]', '文件列表。选择后由弹窗内部追加原生 File 并显示；移除只改变当前列表，不删除服务器文件。不要直接预置假 File 触发真实接口。'],
        ['loading', 'Boolean；false', '选取文件按钮的加载状态。'],
        ['disabled', 'Boolean', '内层选择控件会按 fileList.length 与 limit 重算 disabled，不能保证调用方传入值保持不变。'],
        ['msg', 'Object', '{ tip, type, size }：提示文字、类型校验失败文字、大小校验失败文字。'],
        ['headers / data', 'Object；{}', '传给 el-upload 的请求头和附加参数；当前使用自定义 http-request，实际业务请求由外层事件处理。'],
        ['url', 'String', '配置保留字段，内层 action 固定为 upload，但自定义 http-request 接管发送，不会自动请求这个 url。'],
        ['verify', 'Object', '{ success:0, fail:0, list:[] }，三步流程第二步的校验结果。'],
        ['success', 'Boolean', '最终业务导入是否成功，由父页面根据真实接口结果设置。'],
        ['reason', 'Object', '{ success:0, fail:0, list:[], msg:"" }，结果页根据 fail/msg 展示成功或失败原因。'],
        ['active / visible', '保留字段', '外层真实步骤由内部 active 管理；不能靠 uploadData.active 任意跳步。uploadData.visible 不控制外层弹窗显示。']
      ],
      events: [
        ['close', 'uploadFile', '关闭时重置状态，父页面必须同步关闭 show。重置过程中也会触发 restart。'],
        ['upload-file-server', 'uploadFile', '默认两步流程点击开始导入时触发；父页面执行自己的接口。本例只提示并清除 loading，不伪造成功。'],
        ['upload-file-template', 'uploadFile', '下载模板按钮触发，由父页面处理下载。'],
        ['next-step', 'uploadFile, active', '三步流程前进时返回配置和当前步骤索引。校验失败可能出现二次确认。'],
        ['prev-step', 'uploadFile, active', '三步流程返回上一步。'],
        ['download-result', 'uploadFile', '下载校验结果，由父页面处理。'],
        ['restart', 'uploadFile', '点击重新上传或关闭时重置到第一步。']
      ]
    }
  }
}
</script>

<style scoped>
.upload-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.upload-doc main { min-width: 0; }
.panel { padding: 24px; margin-bottom: 20px; border: 1px solid #e4e7ed; border-radius: 8px; background: #fff; scroll-margin-top: 20px; }
h1 { font-size: 24px; margin: 0 0 16px; } h2 { font-size: 18px; margin: 0 0 20px; }
p { font-size: 14px; line-height: 1.9; color: #606266; }
.table-wrap { overflow-x: auto; } table { width: 100%; min-width: 700px; border-collapse: collapse; font-size: 13px; line-height: 1.8; }
th, td { padding: 12px; border: 1px solid #ebeef5; text-align: left; vertical-align: top; } th { background: #f5f7fa; }
.toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.toc h4 { margin: 0 0 12px; } .toc a { display: block; padding: 6px 0; font-size: 13px; color: #606266; text-decoration: none; }
@media (max-width: 1024px) { .upload-doc { grid-template-columns: 1fr; } .toc { position: static; order: -1; } }
@media (max-width: 768px) { .panel { padding: 16px; } }
</style>
