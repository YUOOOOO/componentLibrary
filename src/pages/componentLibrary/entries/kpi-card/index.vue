<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>KpiCard 信息卡片</h1>
        <p>用于将表单或详情信息分组展示的卡片容器，提供统一页头、标题装饰线和正文留白，可通过插槽替换标题或添加操作按钮。</p>
        <code>src/components/kpi-drawer/KpiCard.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
      </section>

      <section id="params" class="component-doc__panel">
        <h2>参数说明</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>参数</th>
                <th>类型</th>
                <th>必填</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>title</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>默认标题文字。仅在未提供 title 插槽时显示；默认空字符串不会隐藏页头，标题装饰线仍会渲染。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="slots" class="component-doc__panel">
        <h2>插槽</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>插槽名</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>title</td>
                <td>替换完整默认标题，包括 h4 和橙色装饰线。自定义标题的图标、文字、标签由调用方组合；无作用域参数。</td>
              </tr>
              <tr>
                <td>actions</td>
                <td>页头右侧操作区，仅传入该插槽时渲染。按钮点击事件由调用方定义，卡片不会自动触发编辑或保存；无作用域参数。</td>
              </tr>
              <tr>
                <td>default</td>
                <td>正文区域，可放表单、详情或其他组件；默认有 16px 内边距。无作用域参数，不负责数据请求、校验或提交。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="usage" class="component-doc__panel">
        <h2>布局与交互说明</h2>
        <p>组件固定提供顶部 16px 外间距、46px 高的页头和 16px 正文内边距。它不是可折叠卡片，也没有高度、加载、禁用或保存等公开参数。</p>
        <p>放置 el-form-item 时，由调用方提供外层 el-form；KpiCard 不创建表单上下文。正文的网格、字段和按钮状态均由调用方维护。</p>
        <p>组件没有自定义事件，也没有显式转发 $listeners。不要依赖 @click、@save、@change 触发业务操作；应给插槽内实际的按钮或表单控件绑定事件。</p>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#params">参数说明</a>
      <a href="#slots">插槽</a>
      <a href="#usage">布局与交互说明</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryKpiCardDoc',
  components: { BasicDemo }
}
</script>

<style scoped lang="scss">
.component-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.component-doc__content { min-width: 0; }
.component-doc__toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; max-height: calc(100vh - 40px); overflow-y: auto; }
.component-doc__toc h4 { margin: 0 0 12px; font-size: 14px; }
.component-doc__toc a { display: block; padding: 6px 0; color: #606266; font-size: 13px; text-decoration: none; line-height: 1.6; }
.component-doc__toc a:hover { color: #0c50a5; }
.component-doc__panel { padding: 24px; margin-bottom: 20px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; scroll-margin-top: 20px; }
.component-doc h1 { margin: 0 0 16px; font-size: 24px; }
.component-doc h2 { margin: 0 0 20px; font-size: 18px; }
.component-doc p { font-size: 14px; line-height: 1.9; color: #606266; }
.component-doc code { padding: 2px 6px; background: #f6f8fa; border: 1px solid #ebeef5; border-radius: 3px; font-size: 13px; }
.component-doc__table { overflow-x: auto; }
.component-doc table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 13px; line-height: 1.9; }
.component-doc th, .component-doc td { border: 1px solid #ebeef5; padding: 12px 14px; vertical-align: top; text-align: left; white-space: pre-line; overflow-wrap: anywhere; }
.component-doc th { background: #f5f7fa; }
.component-doc td:first-child { font-family: monospace; color: #0c50a5; }
@media (max-width: 1024px) {
  .component-doc { grid-template-columns: 1fr; }
  .component-doc__toc { position: static; max-height: none; order: -1; }
}
@media (max-width: 768px) { .component-doc__panel { padding: 16px; } }
</style>
