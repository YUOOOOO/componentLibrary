<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>PmisCollapsibleSection 折叠分区</h1>
        <p>基于 Element UI 折叠面板封装的独立内容分区，支持双向展开状态、可选编号、标题强调条、自定义标题和标题操作区。内容由默认插槽提供，不限定为表单或表格。</p>
        <code>src/components/pmis-drawer-layout/PmisCollapsibleSection.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
      </section>

      <section id="usage" class="component-doc__panel">
        <h2>业务接入与交互规则</h2>
        <p>技术评审 BasicInfo.vue 使用多个独立的 v-model 控制基本信息、交付件和审核人员分区。交付件的“一键下载”按钮放在 title-actions 中，点击只执行下载逻辑，不切换分区。</p>
        <p>本页使用本地内容演示同样的接入方式：普通分区、带编号及标题操作的分区、自定义标题分区。全部展开／收起由调用方修改三个绑定值完成，不是组件内置的批量方法。</p>
        <p>title 属性和 title 插槽是二选一：title 非空时，自定义 title 插槽不会显示；title 为空时，title-actions 不会渲染。三个插槽均无作用域参数。</p>
        <p>组件内部把布尔 value 转为 Element UI 折叠项名称数组，不需要调用方维护数组。没有表单校验、接口请求、内容懒加载控制或展开状态持久化功能，也不额外发出 change、expand、collapse 事件。</p>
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
                <td>是否展开，默认 true。通过 v-model 双向绑定，各分区独立控制，不自动组成互斥手风琴</td>
              </tr>
              <tr>
                <td>title</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>非空时显示文本标题及 title-actions；为空时改用 title 插槽</td>
              </tr>
              <tr>
                <td>index</td>
                <td>[Number, String]</td>
                <td>否</td>
                <td>''</td>
                <td>左侧编号。仅等于空字符串时隐藏，数字 0 也显示；推荐数字或非空字符串，不会自动递增</td>
              </tr>
              <tr>
                <td>showAccent</td>
                <td>Boolean</td>
                <td>否</td>
                <td>true</td>
                <td>控制标题左侧橙色强调条，不影响编号、展开状态或边框</td>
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
                <td>用户点击标题切换展开状态时发出，调用方需通过 v-model 或监听事件更新 value；修改父级值本身不额外触发事件</td>
                <td>Boolean：true 为展开，false 为收起</td>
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
                <td>title-actions</td>
                <td>仅 title 非空时渲染，位于标题右侧。容器已阻止 click 冒泡，点击按钮不切换折叠；按钮行为由调用方实现</td>
              </tr>
              <tr>
                <td>title</td>
                <td>仅 title 为空时渲染，用于自定义标题。若在此处放按钮，需要自行 @click.stop，避免触发折叠</td>
              </tr>
              <tr>
                <td>default</td>
                <td>折叠正文，可放表单、表格等。组件不提供默认正文内边距，建议调用方包裹带 padding 的容器；收起不主动清空内容数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#usage">业务接入与交互规则</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
      <a href="#slots">插槽</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryPmisCollapsibleSectionDemo',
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
