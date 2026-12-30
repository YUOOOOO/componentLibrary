<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>CcMilestone 里程碑节点</h1>
        <p>底层里程碑时间轴组件，只负责按 dataList 渲染节点、连线和插槽内容。节点样式、文字、进度等展示字段需要调用方先准备，不会读取业务日期或自动计算完成状态。</p>
        <code>src/components/cc-milestone/index.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
      </section>

      <section id="usage" class="component-doc__panel">
        <h2>接入方式与节点格式</h2>
        <p>MilestoneTemplate 业务组合组件会把 title、status、计划日期等转换成此组件需要的展示字段，并用插槽添加进度线、日期和偏差浮层。CcMilestone 本身不会执行这些计算，也不会主动发出 call-back 或 update:progress。</p>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>字段</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>textName / statusName</td><td>节点名称、状态文字，需要调用方提供。</td></tr>
              <tr><td>nodeClass</td><td>节点 CSS 类，例如 active、active active-doing、active warn；控制实际视觉效果。</td></tr>
              <tr><td>nodeStatus</td><td>当前底层模板不直接使用，常由上层插槽读取以判断 finish、doing 等业务展示状态。</td></tr>
              <tr><td>nodeFlagClick</td><td>为真时，默认旗帜绑定点击回调；为假时仍显示旗帜但没有点击回调。</td></tr>
              <tr><td>textIcon / statusIcon</td><td>名称或状态前的 HTML 图标内容。</td></tr>
              <tr><td>nodeTextHtml / nodeStatusHtml / nodeFlagHtml / nodePointHtml</td><td>替换对应默认文字、状态、旗帜或圆点。自定义旗帜 HTML 不自动绑定默认点击事件。</td></tr>
              <tr><td>nodeLineHtml</td><td>添加自定义连线 HTML，默认连线仍存在，不是替换关系。</td></tr>
              <tr><td>nodeTextExtend / nodeStatusExtend / nodeFlagExtend / nodeLineExtend / nodePointExtend</td><td>追加到对应区域的 HTML 内容。仅传入可信内容，不使用未经处理的外部输入。</td></tr>
              <tr><td>customWidth / intervalDay</td><td>customWidth 为真时按 intervalDay × cellWidth ÷ interval 计算连线宽度；首节点采用同样计算，后续末节点宽度为 0。</td></tr>
              <tr><td>percent / duration / actualDuration</td><td>底层不自动计算或绘制这些字段，需在调用方或插槽中使用。本 Demo 仅展示原组件默认连线，不添加额外进度线。</td></tr>
            </tbody>
          </table>
        </div>
        <p>dataList 深度监听后浅拷贝数组，节点对象仍是原对象。没有有效的节点数据时传 []；组件不提供默认空状态文案。virtual 添加无业务文字的首尾圆点，不等于自动补充项目开始日期。</p>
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
                <td>height</td>
                <td>Number</td>
                <td>否</td>
                <td>150</td>
                <td>高度</td>
              </tr>
              <tr>
                <td>virtual</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>虚拟节点(开始和结束2个节点)</td>
              </tr>
              <tr>
                <td>validate</td>
                <td>[Object, Boolean]</td>
                <td>否</td>
                <td>false</td>
                <td>校验字段，当前源码未参与模板渲染或校验逻辑</td>
              </tr>
              <tr>
                <td>params</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>仅作为 onDialogRadio 方法事件的第二个参数，不参与节点字段映射</td>
              </tr>
              <tr>
                <td>dataList</td>
                <td>Array</td>
                <td>实际接入必传</td>
                <td>未声明</td>
                <td>节点数组。内部直接展开数组，请至少传 []，不可省略或传 null</td>
              </tr>
              <tr>
                <td>bindKey</td>
                <td>Object</td>
                <td>否</td>
                <td>{ label: 'label', value: 'value' }</td>
                <td>当前源码未使用，不支持通过此参数映射节点字段</td>
              </tr>
              <tr>
                <td>disabled</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>当前源码未使用，不能依靠此参数禁用旗帜点击</td>
              </tr>
              <tr>
                <td>placeholder</td>
                <td>String</td>
                <td>否</td>
                <td>'请选择'</td>
                <td>当前源码未使用，不会作为空状态文案显示</td>
              </tr>
              <tr>
                <td>cellWidth</td>
                <td>Number</td>
                <td>否</td>
                <td>0</td>
                <td>启用节点 customWidth 时参与间距计算的像素基准</td>
              </tr>
              <tr>
                <td>interval</td>
                <td>Number</td>
                <td>否</td>
                <td>1</td>
                <td>自定义间距计算的除数，必须保持非零；与 cellWidth 配合使用</td>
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
                <td>on-dialog-radio</td>
                <td>仅调用实例 onDialogRadio(value) 方法时发出，当前模板没有弹窗或单选入口</td>
                <td>(value, params)</td>
              </tr>
              <tr>
                <td>get-data</td>
                <td>点击默认旗帜且 nodeFlagClick 为真时发出；不是整个节点的点击事件</td>
                <td>{ data: 节点对象, type: 'flag' }；直接调用方法时 type 取传入值</td>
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
                <th>作用域参数</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>milestone-extend</td>
                <td>扩展内容</td>
                <td>{ data: item }</td>
              </tr>
              <tr>
                <td>milestone-status</td>
                <td>追加在默认状态与 HTML 扩展之后，不自动替换默认内容</td>
                <td>{ data: item }</td>
              </tr>
              <tr>
                <td>milestone-flag</td>
                <td>追加在默认旗帜之后，需自行处理自定义内容的点击事件</td>
                <td>{ data: item }</td>
              </tr>
              <tr>
                <td>milestone-point</td>
                <td>追加在节点圆点之后，不自动隐藏默认圆点</td>
                <td>{ data: item }</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#usage">接入方式与节点格式</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
      <a href="#slots">插槽</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryCcMilestoneDoc',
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
