<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>ProcessFlowChart 流程图</h1>
        <p>根据节点和连线数据生成只读流程图，展示处理状态、条件分支和流转方向。自动横向布局，支持滚轮缩放和拖拽画布平移，不支持编辑节点、连线或文字。</p>
        <code>src/components/process-flow-chart/index.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
        <p>以上为本地演示数据，不请求审批接口，不执行审批操作。基础流程的状态切换会更新传入的 nodes、edges，条件分支直接展示自动网关与连线标签。</p>
      </section>

      <section id="usage" class="component-doc__panel">
        <h2>业务接入方式</h2>
        <p>延期审批流程信息中，DelayProcessInfo.vue 负责获取流程配置与实例记录：把配置节点的 code 转为字符串 id，name 和 type 传入节点；把流转关系 from/to 转为 source/target，条件描述转为 label。</p>
        <p>节点与连线的 status 都由业务调用方计算后传入，不是组件根据连线、当前节点或审批条件自动判断。实际业务中，当前节点为 current，已走过的节点为 done，其余为 pending；进入当前节点的连线为 current，两端均已处理的连线为 done，其余为 pending。</p>
        <p>组件仅接收整理后的 nodes 和 edges，不直接读取后端 configuration、transitions 或审批记录。它不会加载流程、提交审批或持久化数据。</p>
      </section>

      <section id="params" class="component-doc__panel">
        <h2>组件参数</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>参数</th><th>类型</th><th>必填</th><th>默认值</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>nodes</td><td>Array</td><td>否</td><td>[]</td><td>节点数组。没有有效 id 的节点时显示“暂无流程数据”。</td></tr>
              <tr><td>edges</td><td>Array</td><td>否</td><td>[]</td><td>连线数组。节点可以独立展示，不要求必须有连线。</td></tr>
            </tbody>
          </table>
        </div>
        <p>两个参数均有深度监听；更新节点或连线后，组件合并 50ms 内的变化重新布局、渲染并适配视图。</p>
      </section>

      <section id="nodes" class="component-doc__panel">
        <h2>nodes 节点格式</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>id</td><td>String / Number</td><td>节点标识，渲染时转为字符串。必须唯一且为真值，建议使用非空字符串；数字 0、空字符串等会被过滤。连线通过此标识引用节点。</td></tr>
              <tr><td>name</td><td>String</td><td>显示名称，未提供或为空时回退到 id。普通任务框宽度根据名称计算。</td></tr>
              <tr><td>kind</td><td>String</td><td>start / end 显示圆形，gateway 显示菱形并固定显示“×”，其他值或未传显示圆角矩形。</td></tr>
              <tr><td>type</td><td>Number / String</td><td>兼容业务节点类型，转为数字后为 0 或 4 时也显示圆形；kind 为 gateway 时优先显示菱形。其他数值不区分额外形状。</td></tr>
              <tr><td>status</td><td>String</td><td>done / current / pending；未提供或未知值按 pending 配色。</td></tr>
            </tbody>
          </table>
        </div>
        <p>不需要传入坐标或尺寸；组件自行布局，输入的 x、y 不用于节点位置。请避免使用 __gw_ 开头的节点 ID，以免与自动生成的网关标识冲突。</p>
      </section>

      <section id="edges" class="component-doc__panel">
        <h2>edges 连线格式</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>source</td><td>String / Number</td><td>起点节点 id，必须为真值且能匹配 nodes 中的节点。</td></tr>
              <tr><td>target</td><td>String / Number</td><td>终点节点 id，必须为真值且能匹配 nodes 中的节点。</td></tr>
              <tr><td>label</td><td>String</td><td>可选连线文字，例如“通过”“退回”。未传或为空时不显示。</td></tr>
              <tr><td>status</td><td>String</td><td>独立控制连线与箭头配色，支持 done / current / pending；未提供或未知值使用 pending 配色。</td></tr>
            </tbody>
          </table>
        </div>
        <p>连线无需提供 id，组件在渲染时生成内部标识，输入的 id 不会被使用。缺少起终点的连线会被过滤，最终找不到对应节点的连线不会绘制。</p>
      </section>

      <section id="behavior" class="component-doc__panel">
        <h2>状态与展示行为</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>状态</th><th>含义</th><th>配色</th></tr></thead>
            <tbody>
              <tr><td>current</td><td>当前处理</td><td>橙色</td></tr>
              <tr><td>done</td><td>已处理</td><td>绿色</td></tr>
              <tr><td>pending</td><td>未到达</td><td>灰色</td></tr>
            </tbody>
          </table>
        </div>
        <p>同一节点有多条出边时，会在该节点后自动插入“×”菱形网关，再连接各分支；网关只是结构展示，不执行条件判断，也不自动选择审批路径。输入数据不必为普通分叉额外创建网关。</p>
        <p>画布默认高 280px。节点按连线关系横向分层，自动适配可视范围；重绘时会重新适配视图。滚轮用于缩放，拖拽画布用于平移，节点、连线与文字不能编辑。</p>
        <p>组件没有对外声明自定义事件或插槽。无需接入节点点击、状态更新等事件；需要变更流程时由调用方更新 nodes、edges。</p>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#usage">业务接入方式</a>
      <a href="#params">组件参数</a>
      <a href="#nodes">nodes 节点格式</a>
      <a href="#edges">edges 连线格式</a>
      <a href="#behavior">状态与展示行为</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryProcessFlowChartDemo',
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
