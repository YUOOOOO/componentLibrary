<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>LimitTipDialog 数量提示</h1>
        <p>用于项目窗口达到上限时提醒用户先关闭部分窗口，再打开新项目。提示标题、文案和“最多 5 个项目”的数量均由组件固定提供。</p>
        <code>src/components/limitTipDialog.vue</code>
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
                <td>show</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>控制显示状态。组件不检测已打开项目数量，业务页面判断达到上限后设为 true。确认或关闭后，父页面必须在 close 回调中设为 false；不发出 update:show，不能只依赖 show.sync。</td>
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
                <td>close</td>
                <td>点击正文“确认”或右上角关闭时触发。无参数，不会自动关闭其他项目窗口。事件还会通过 $listeners 传给内部 cc-dialog，父页面处理应保持幂等。</td>
                <td>-</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="usage" class="component-doc__panel">
        <h2>提示内容与接入</h2>
        <p>原组件固定显示：窗口最多可同时打开 5 个项目，现已达上限。如需打开新项目，建议您先关闭部分现有项目窗口。</p>
        <p>组件自身只声明 show，另继承 DialogMixin 的公共弹窗配置。它没有 count、limit、message 等数量或文案配置；不执行统计、不自动关闭项目，也不提供自定义内容插槽。</p>
        <p>内部使用 cc-dialog，标题为“提示”、正文宽度为 480px，隐藏公共底部按钮，以正文“确认”作为关闭入口。本展示传 partial=false 使用全屏遮罩，不依赖业务页面的局部遮罩容器。</p>
        <p>业务页面应自行判断数量上限，然后设置 show=true；close 回调只需同步将显示状态设为 false。可参考全部项目页的 limitVisible 用法。</p>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
      <a href="#usage">提示内容与接入</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryLimitTipDialogDemo',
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
