<template>
  <div class="layout-doc">
    <main>
      <header class="panel"><h1>PmisDrawerLayout 页签抽屉</h1><p>在局部抽屉中组织多页签表单或折叠分区，统一页头、内容滚动和底部操作栏。支持默认页签与自定义页签插槽，数据和保存行为由调用页面维护。</p><code>src/components/pmis-drawer-layout/index.vue</code></header>
      <section id="layout-demo" class="panel"><h2>Demo 演示</h2><basic-demo /></section>
      <section id="layout-props" class="panel"><h2>参数说明</h2><div class="table-wrap"><table><thead><tr><th>参数</th><th>类型／默认值</th><th>用途与限制</th></tr></thead><tbody><tr v-for="row in parameters" :key="row[0]"><td v-for="(cell,i) in row" :key="i">{{ cell }}</td></tr></tbody></table></div></section>
      <section id="layout-tabs" class="panel"><h2>页签数据与状态</h2><pre v-pre>tabs: [
  { name: 'basic', label: '基本信息' },
  { name: 'plan', title: '执行安排' }
]
// :tabs="tabs" :active.sync="active"
// 默认插槽可以通过 { active } 取得当前显示页签。</pre><p>name 是唯一标识，会转换为字符串；显示文字优先 label，其次 title。不要使用空值、ElTabPane、undefined 或 null 这些保留字符串。</p><p>active 为空或属于上述非法值时显示第一项；源码并未检查任意非空 active 是否真的存在于 tabs 中，因此调用方应保证它与某个 name 匹配。</p><p>组件只渲染页签标题，不会自动为每个页签生成内容。默认插槽使用 active 判断展示哪个表单；表单值应保存在父页面，避免切换时丢失。</p></section>
      <section id="layout-slots" class="panel"><h2>插槽</h2><div class="table-wrap"><table><thead><tr><th>名称</th><th>参数</th><th>说明</th></tr></thead><tbody><tr><td>default</td><td>有页签时提供 active</td><td>主体内容。hasTabs=false 的无页签分支不提供 active 作用域参数。</td></tr><tr><td>header</td><td>无</td><td>替换页头标题，未传时显示 title。</td></tr><tr><td>actions</td><td>无</td><td>页头右侧附加操作，关闭按钮由内层抽屉控制。</td></tr><tr><td>tabs</td><td>无</td><td>替换内置 el-tabs，仅 hasTabs=true 时有效。自定义内容需自行更新父级 active，不会自动与内置状态绑定。</td></tr><tr><td>footer</td><td>无</td><td>底部操作区，未传时没有底栏。使用 drawer-footer-buttons 类可复用原组件的底部布局样式。</td></tr></tbody></table></div></section>
      <section id="layout-events" class="panel"><h2>事件与关闭行为</h2><div class="table-wrap"><table><thead><tr><th>事件</th><th>参数</th><th>说明</th></tr></thead><tbody><tr><td>update:show</td><td>false</td><td>转发内层抽屉关闭状态，供 show.sync 使用。</td></tr><tr><td>close</td><td>无</td><td>转发关闭通知，父页面应同步显示状态；处理应幂等。</td></tr><tr><td>update:active</td><td>String</td><td>有效页签发生变化时回传新标识，供 active.sync 使用。</td></tr><tr><td>tab-click</td><td>String</td><td>内置页签被点击时回传解析后的名称，不是 Element UI pane 对象；无法解析时可能为空字符串。</td></tr><tr><td>confirm-save</td><td>转发参数：无</td><td>模板保留转发监听，但当前 KpiDrawer 不发出此事件，因此不能靠它触发保存。应在 footer 自行绑定保存按钮。</td></tr></tbody></table></div><p>取消可通过 ref 调用 handleCloseClick()，它委托内层 KpiDrawer 的关闭入口。点击遮罩不会关闭；当前关闭不弹出保存确认。</p></section>
      <section id="layout-container" class="panel"><h2>布局要求</h2><p>外层需要 position:relative 和明确高度，抽屉及遮罩覆盖最近定位父容器，不挂载到 body。有页签时内容放在白色面板中，无页签时可直接放折叠分区。</p><p>内层背景固定为 #f4f6f9，正文可滚动，页头与底栏不随正文滚动。演示只设计插槽内部表单，不覆盖通用抽屉的样式。</p></section>
    </main>
    <aside class="toc"><h4>目录</h4><a href="#layout-demo">Demo 演示</a><a href="#layout-props">参数说明</a><a href="#layout-tabs">页签数据与状态</a><a href="#layout-slots">插槽</a><a href="#layout-events">事件与关闭行为</a><a href="#layout-container">布局要求</a></aside>
  </div>
</template>
<script>
import BasicDemo from './BasicDemo.vue'
export default {
  name: 'LibraryPmisDrawerLayoutDoc',
  components: { BasicDemo },
  // 区分布局层实现与向内层抽屉转发的参数，保留真实限制
  data() {
    return {
      parameters: [
        ['show', 'Boolean；false', '显示状态，支持 show.sync；不会自行清空父级表单数据。'],
        ['title', "String；''", '页头标题，可由 header 插槽替换。'],
        ['size', 'String / Number；80%', '转发至 KpiDrawer，再传给 el-drawer；百分比相对局部容器，数字按像素尺寸处理。'],
        ['direction', 'String；rtl', '转发内层方向；原样式固定高度为100%，上下方向的尺寸需要实际验证。'],
        ['showClose', 'Boolean；true', '是否显示右上角关闭按钮，不控制 footer 的自定义按钮。'],
        ['showMask', 'Boolean；true', '是否显示覆盖局部容器的半透明遮罩。'],
        ['confirmClose', 'Boolean；false', '转发内层，但当前 KpiDrawer 的关闭保护直接执行，不会因为设为true而出现确认框。'],
        ['getForm', 'Function；null', '转发内层，当前 KpiDrawer 未使用，不会自动调用表单保存方法。'],
        ['hasTabs', 'Boolean；true', 'true 显示白色页签面板；false 不显示页签，内容按无页签分区布局。'],
        ['tabs', 'Array；[]', '默认页签配置，元素包含 name、label 或 title；自定义 tabs 插槽会替换内置页签。'],
        ['active', "String；''", '当前页签，支持 active.sync。有效值不自动验证是否存在于tabs，父页面需保证匹配。']
      ]
    }
  }
}
</script>
<style scoped>
.layout-doc { display: grid; grid-template-columns: minmax(0,1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.layout-doc main { min-width: 0; }
.panel { padding: 24px; margin-bottom: 20px; border: 1px solid #e4e7ed; border-radius: 8px; background: #fff; scroll-margin-top: 20px; }
h1 { font-size: 24px; margin: 0 0 16px; } h2 { font-size: 18px; margin: 0 0 20px; }
p { font-size: 14px; line-height: 1.9; color: #606266; }
pre { padding: 16px; background: #f6f8fa; overflow: auto; font-size: 12px; line-height: 1.8; }
.table-wrap { overflow-x: auto; } table { width: 100%; min-width: 680px; border-collapse: collapse; font-size: 13px; line-height: 1.8; }
th, td { padding: 12px; border: 1px solid #ebeef5; text-align: left; vertical-align: top; } th { background: #f5f7fa; }
.toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.toc h4 { margin: 0 0 12px; } .toc a { display: block; padding: 6px 0; color: #606266; text-decoration: none; font-size: 13px; }
@media (max-width: 1024px) { .layout-doc { grid-template-columns: 1fr; } .toc { position: static; order: -1; } }
@media (max-width: 768px) { .panel { padding: 16px; } }
</style>
