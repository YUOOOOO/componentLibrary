<template>
  <div class="drawer-doc">
    <main>
      <header class="panel"><h1>KpiDrawer 局部抽屉</h1><p>在当前内容区内展示编辑表单或详情，提供局部遮罩、页头、滚动内容区及底部操作栏。支持通过插槽组合业务内容，不直接提交数据。</p><code>src/components/kpi-drawer/index.vue</code></header>
      <section id="drawer-demo" class="panel"><h2>Demo 演示</h2><basic-demo /></section>
      <section id="drawer-props" class="panel"><h2>参数说明</h2><div class="table-wrap"><table><thead><tr><th>参数</th><th>类型／默认值</th><th>说明</th></tr></thead><tbody><tr v-for="row in parameters" :key="row[0]"><td v-for="(cell,i) in row" :key="i">{{ cell }}</td></tr></tbody></table></div></section>
      <section id="drawer-slots" class="panel"><h2>插槽</h2><div class="table-wrap"><table><thead><tr><th>名称</th><th>说明</th></tr></thead><tbody><tr><td>default</td><td>正文内容，自带滚动容器；表单、卡片由调用方提供。</td></tr><tr><td>header</td><td>替换默认标题，没有传入时显示 title。</td></tr><tr><td>actions</td><td>页头右侧操作区域，位于关闭按钮之前。</td></tr><tr><td>footer</td><td>底部操作区域；未传此插槽时，不渲染底部栏。保存和取消按钮需由调用方提供。</td></tr></tbody></table></div></section>
      <section id="drawer-usage" class="panel"><h2>布局、关闭与保存</h2><p>父容器必须提供 position:relative 和明确高度。抽屉及遮罩只覆盖此容器，不挂载到 body；不能用没有高度的占位节点承载。内部 modal=false，使用自己的局部遮罩，点击遮罩不关闭。</p><p>show.sync 接收 update:show(false)；close 没有参数，用于同步业务状态。右上角关闭和原生抽屉关闭路径会发出通知，调用方关闭逻辑应保持幂等。</p><p>底部取消可调用抽屉 ref 的 handleCloseClick()，与右上角共用关闭路径。当前 runCloseGuard 直接关闭，不触发保存确认。</p><p>组件不发出 submit、confirm-save 等保存事件。footer 内保存按钮应自行校验表单、处理提交，并在成功后更新 show；本例只做本地校验，不调用业务接口。</p></section>
    </main>
    <aside class="toc"><h4>目录</h4><a href="#drawer-demo">Demo 演示</a><a href="#drawer-props">参数说明</a><a href="#drawer-slots">插槽</a><a href="#drawer-usage">布局、关闭与保存</a></aside>
  </div>
</template>
<script>
import BasicDemo from './BasicDemo.vue'
export default {
  name: 'LibraryKpiDrawerDoc',
  components: { BasicDemo },
  // 按当前源码说明有效参数和保留但未接入的参数
  data() {
    return {
      parameters: [
        ['show', 'Boolean；false', '是否展开，支持 .sync；初始化为true时直接显示并跳过入场动画。'],
        ['title', "String；''", '默认页头标题，header插槽可以替换。'],
        ['size', 'String / Number；80%', '传给el-drawer，百分比基于局部容器；数字按像素处理。'],
        ['direction', 'String；rtl', 'el-drawer方向：rtl、ltr、ttb、btt；当前样式固定抽屉height:100%，上下方向需谨慎验证，不承诺与原生纵向尺寸一致。'],
        ['showClose', 'Boolean；true', '显示页头右上角关闭按钮，不控制调用方自行放置的按钮。'],
        ['cardPadding', 'String / Number；16', '保留声明；computed cardStyle会计算padding，但模板未使用，当前不改变内容内边距。'],
        ['containerBackground', 'String；#f5f7fa', '设置抽屉内部容器背景，页头和底部仍使用原组件白色背景。'],
        ['confirmClose', 'Boolean；false', '保留参数；当前关闭逻辑直接执行，不论true/false都不显示保存确认。'],
        ['showMask', 'Boolean；true', '显示组件自己的局部半透明遮罩，范围为定位父容器；不启用点击遮罩关闭。'],
        ['getForm', 'Function；null', '保留参数，当前源码未调用，也不会自动执行form.handleConfirm(1)。保存由footer插槽自行实现。']
      ]
    }
  }
}
</script>
<style scoped>
.drawer-doc { display: grid; grid-template-columns: minmax(0,1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.drawer-doc main { min-width: 0; }
.panel { padding: 24px; margin-bottom: 20px; border: 1px solid #e4e7ed; border-radius: 8px; background: #fff; scroll-margin-top: 20px; }
h1 { font-size: 24px; margin: 0 0 16px; } h2 { font-size: 18px; margin: 0 0 20px; }
p { font-size: 14px; color: #606266; line-height: 1.9; }
.table-wrap { overflow-x: auto; } table { width: 100%; min-width: 680px; border-collapse: collapse; font-size: 13px; line-height: 1.8; }
th, td { padding: 12px; border: 1px solid #ebeef5; vertical-align: top; text-align: left; } th { background: #f5f7fa; }
.toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.toc h4 { margin: 0 0 12px; } .toc a { display: block; padding: 6px 0; color: #606266; text-decoration: none; font-size: 13px; }
@media (max-width: 1024px) { .drawer-doc { grid-template-columns: 1fr; } .toc { position: static; order: -1; } }
@media (max-width: 768px) { .panel { padding: 16px; } }
</style>
