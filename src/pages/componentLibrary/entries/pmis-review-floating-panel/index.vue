<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>PmisReviewFloatingPanel 审核面板</h1>
        <p>基于 PmisCollapsibleSection 组合的审核区域：标题展示当前节点，默认插槽承载审核表单，actions 插槽承载操作按钮。它不内置表单、审核流程或固定定位。</p>
        <code>src/components/pmis-drawer-layout/PmisReviewFloatingPanel.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
      </section>

      <section id="usage" class="component-doc__panel">
        <h2>业务接入与行为</h2>
        <p>技术评审中的 AuditFloatPanel.vue 使用 v-model 维护展开状态，在默认插槽内根据节点加载审核表单，在 actions 内放置取消、同意、不同意或提交按钮。真正的校验与提交通过业务表单完成，不是此组件自动执行。</p>
        <p>传入 currentNode 只是展示节点名称。组件不会根据名称切换表单、判断权限或更改流程。实际业务中的加载状态、按钮可见性、意见必填规则也都由调用方决定。</p>
        <p>虽然名称中带 Floating，源码没有 fixed、sticky 或 absolute 定位。需要抽屉底部悬浮效果时，必须由外层布局提供位置和空间；本页直接展示组件，不添加伪造抽屉或审核接口。</p>
        <p>折叠只影响内容区域，底部操作按钮保持显示。没有 actions 插槽时不渲染操作区。组件只有 input 事件，不会自动发出 submit、cancel、success、expand 或 collapse。</p>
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
                <td>value</td>
                <td>Boolean</td>
                <td>否</td>
                <td>true</td>
                <td>是否展开内容区，支持 v-model。默认展开；折叠不会隐藏 actions 操作区</td>
              </tr>
              <tr>
                <td>title</td>
                <td>String</td>
                <td>否</td>
                <td>'审核'</td>
                <td>面板标题</td>
              </tr>
              <tr>
                <td>currentNode</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>当前节点显示名称。有值时显示“（当前节点：名称）”，空字符串不显示；不影响审核权限或表单选择</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="events" class="component-doc__panel">
        <h2>事件</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>事件名</th>
                <th>说明</th>
                <th>回调参数</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>input</td>
                <td>点击折叠标题改变展开状态时发出，用于 v-model。需由调用方回写 value；直接修改父级绑定值不额外发出该事件</td>
                <td>Boolean：true 展开，false 收起</td>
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
                <td>default</td>
                <td>折叠区域内的默认内容，无作用域参数。可放任意表单；收起隐藏内容而非清空表单数据</td>
              </tr>
              <tr>
                <td>actions</td>
                <td>折叠卡下方独立的右对齐操作区，无作用域参数。仅提供此插槽时渲染区域；即使内容收起也保留按钮。按钮事件、禁用和加载状态由调用方维护</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#usage">业务接入与行为</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
      <a href="#slots">插槽</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryPmisReviewFloatingPanelDemo',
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
