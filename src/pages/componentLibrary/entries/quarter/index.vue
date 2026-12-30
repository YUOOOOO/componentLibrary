<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>Quarter 季度选择</h1>
        <p>按年份选择第一至第四季度，自动计算该季度的开始和结束日期，用于季度筛选及统计时间范围。</p>
        <code>src/components/quarter.vue</code>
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
                <td>value</td>
                <td>Array</td>
                <td>否</td>
                <td>[]</td>
                <td>日期范围数组 [开始日期, 结束日期]，格式 YYYY-MM-DD；清空时回传 null。支持接收 input 更新，但源码没有监听 value，不能仅靠外部改变 v-model 来设置显示季度。初始化显示由 initialYear/initialQuarter 或当前日期决定。</td>
              </tr>
              <tr>
                <td>initialYear</td>
                <td>Number</td>
                <td>否</td>
                <td>null</td>
                <td>初始年份，必须与 initialQuarter 同时提供，例如 2024。两项均为有效真值时初始化指定季度；只提供一项时初始化为当前季度。后续变化时也会联动更新。</td>
              </tr>
              <tr>
                <td>initialQuarter</td>
                <td>Number</td>
                <td>否</td>
                <td>null</td>
                <td>初始季度，使用数字 1、2、3、4。与 initialYear 配套；源码未校验越界值，调用方必须保证合法。两项在后续更新中都置为 null 可触发清空，但首次均为 null 仍默认选中当前季度。</td>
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
                <td>初始化、选择季度或清空时触发，用于更新 v-model。日期范围包含季度首日和末日。</td>
                <td>dateRange 或 null</td>
              </tr>
              <tr>
                <td>change</td>
                <td>初始化、更新初始参数、选中季度、清空时触发。默认当前季度的初始化 change 在 nextTick 中发出；指定初始季度的事件在 created 中同步发出。</td>
                <td>dateRange：[开始日期, 结束日期]；year：Number；quarter：Number（1–4）。清空时三个参数全部为 null。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section id="behavior" class="component-doc__panel">
        <h2>初始化与交互说明</h2>
        <p>未指定初始年份和季度时，组件默认当前季度，不会因 value=[] 而显示为空。指定历史季度请同时传 initial-year 和 initial-quarter。</p>
        <p>输入框展示“第几季度”，年份在展开面板的标题中显示。左右箭头仅切换浏览年份，不提交新的日期范围；点击季度后才提交并关闭面板。</p>
        <p>输入框允许键入，但没有将任意文字解析为季度的逻辑。请通过季度选项完成选择；失焦时按已有选择恢复显示。</p>
        <p>组件只公开 value、initialYear、initialQuarter 三个参数，没有 disabled、placeholder、size 等公开配置；内部固定“请选择季度”及 mini 输入框，也没有自定义插槽。</p>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
      <a href="#behavior">初始化与交互说明</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'QuarterDemo',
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
