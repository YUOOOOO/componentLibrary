<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>TimeLineTemplate 时间轴</h1>
        <p>用于横向展示里程碑名称、状态与计划／实际／基线日期。节点高亮由 currentStep 控制，完成文字由节点 status 控制，标题百分比直接读取 progress，三者由调用方分别维护。</p>
        <code>src/components/TimeLineTemplate.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
      </section>

      <section id="usage" class="component-doc__panel">
        <h2>接入规则</h2>
        <p>直接传入 progress、currentStep、list 即可展示。当前项目 src 检索未发现除组件库 Demo 外对该组件的直接引用；项目中其他里程碑组件不能当作它的实际用法。</p>
        <p>例如 3 个节点中第二个正在处理时，传 currentStep=1；第一个节点显示已完成样式，第二个显示当前样式，第三个未高亮。第一个节点还需自行设置 status=4 才显示“完成”，样式不会自动修改状态文字。</p>
        <p>全部完成时，调用方同时将各节点 status 设为 4、progress 设为 100、currentStep 设为 list.length。Demo 按这个方式切换场景，不将组件展示结果当作真实业务进度。</p>
        <p>组件没有对外发出自定义事件，也不计算进度、操作后端或编辑节点。默认插槽里的操作逻辑由调用方自行处理。</p>
      </section>

      <section id="fields" class="component-doc__panel">
        <h2>list 节点格式</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>title</td><td>String</td><td>节点标题，没有默认占位文字。</td></tr>
              <tr><td>status</td><td>Number</td><td>值为 4 显示“完成”，其他值显示“未完成”。源码为宽松比较，字符串 '4' 也能匹配，但建议传数字。</td></tr>
              <tr><td>isBuildMilestone</td><td>Boolean</td><td>为真时在标题后显示“（立项）”。</td></tr>
              <tr><td>isClosedMilestone</td><td>Boolean</td><td>为真时显示“（结项）”；两种标记同时为真时优先显示立项。</td></tr>
              <tr><td>actualDate</td><td>String</td><td>实际完成日期，有值才显示“完成”日期行。</td></tr>
              <tr><td>planDate</td><td>String</td><td>计划日期，有值才显示对应行。</td></tr>
              <tr><td>baseDate</td><td>String</td><td>基线日期，有值才显示对应行。</td></tr>
            </tbody>
          </table>
        </div>
        <p>日期请传 YYYY-MM-DD 或以空格分隔时间的字符串，例如 2026-11-01 09:00:00。源码只截取第一个空格之前的内容，不做日期解析、合法性校验，也不会转换 Date 对象或时间戳。</p>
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
                <td>progress</td>
                <td>Number</td>
                <td>否</td>
                <td>0</td>
                <td>仅显示在标题中的百分比，不驱动节点高亮，也不自动计算或限制在 0–100</td>
              </tr>
              <tr>
                <td>currentStep</td>
                <td>Number</td>
                <td>否</td>
                <td>0</td>
                <td>从 0 开始的节点索引。小于该值的节点显示已完成样式，等于该值的节点显示当前样式和旗帜。传 list.length 可让全部节点高亮且不显示当前旗帜</td>
              </tr>
              <tr>
                <td>list</td>
                <td>Array</td>
                <td>否</td>
                <td>[]</td>
                <td>按展示顺序排列的节点数组，不自动补首尾节点或排序。空数组不显示节点，也没有内置空状态文字</td>
              </tr>
              <tr>
                <td>buttons</td>
                <td>Array</td>
                <td>否</td>
                <td>[]</td>
                <td>当前源码声明但未使用，不会根据该数组渲染按钮；操作区域应使用默认插槽</td>
              </tr>
              <tr>
                <td>type</td>
                <td>String</td>
                <td>否</td>
                <td>'default'</td>
                <td>仅当值为 default 时显示标题及默认插槽，其他字符串隐藏整个标题区域，不改变时间轴结构</td>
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
                <td>位于标题右侧，无作用域参数，可放按钮或说明；仅 type 为 default 时渲染。组件没有内置按钮点击事件</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#usage">接入规则</a>
      <a href="#fields">list 节点格式</a>
      <a href="#params">参数说明</a>
      <a href="#slots">插槽</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryTimelineTemplateDemo',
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
