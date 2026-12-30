<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>MilestoneTemplate 里程碑组合</h1>
        <p>组合 CcMilestone 展示业务里程碑时间轴，自动补充项目开始节点，并根据计划日期、实际日期与观察日期计算进度、延期及 NOW 标记。悬停节点名称或旗帜可查看传入的进度偏差。</p>
        <code>src/components/MilestoneTemplate.vue</code>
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
                <td>nodeData</td>
                <td>Array</td>
                <td>否</td>
                <td>[]</td>
                <td>里程碑节点数据</td>
              </tr>
              <tr>
                <td>isAddMode</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>是否为新增模式</td>
              </tr>
              <tr>
                <td>type</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>取值 son 时隐藏浮层中的实际-基线进度偏差，不代表隐藏所有基线日期内容</td>
              </tr>
              <tr>
                <td>projectStartDate</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>项目开始日期</td>
              </tr>
              <tr>
                <td>createTime</td>
                <td>String</td>
                <td>否</td>
                <td>''</td>
                <td>创建时间（快照日期）</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="data" class="component-doc__panel">
        <h2>nodeData 数据格式</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>title</td><td>String</td><td>节点名称，未提供时显示 --。</td></tr>
              <tr><td>status</td><td>Number</td><td>4 表示完成，其余显示未完成。建议传数字，最后完成节点的查找使用严格匹配，不要传字符串 '4'。</td></tr>
              <tr><td>planDate</td><td>String</td><td>计划日期，用于时间区间、进度及延期计算，建议 YYYY-MM-DD。</td></tr>
              <tr><td>actualDate</td><td>String / null</td><td>实际完成日期，未完成传 null。日期字符串有空格分隔的时间部分时，计算前会截取日期。</td></tr>
              <tr><td>baseDate</td><td>String</td><td>基线日期，用于日期展示，未提供时不显示对应行。</td></tr>
              <tr><td>baseProgressDeviation</td><td>Number / String</td><td>业务传入的实际-基线进度偏差，组件不自行计算；type='son' 时隐藏这一条浮层说明。</td></tr>
              <tr><td>planProgressDeviation</td><td>Number / String</td><td>业务传入的实际-计划进度偏差，显示在悬停浮层中。0 正常显示，未提供时显示 --。</td></tr>
            </tbody>
          </table>
        </div>
        <p>按时间轴顺序传入业务节点，不需要手动添加项目开始节点。节点会先深拷贝再加工，不直接修改原数组；nodeClass、nodeStatus、percent 等展示字段由组件处理，不建议自行构造。</p>
      </section>

      <section id="behavior" class="component-doc__panel">
        <h2>接入与计算规则</h2>
        <p>项目里程碑列表传入 tableListData、projectStartDate、isAddMode，并通过 update:progress 展示完成率。历史快照传入快照 detail 和 createTime，以快照日期而不是今天计算时间轴。</p>
        <p>完成率不是简单的已完成节点占比：组件找到数组中最后一个数字状态为 4 的节点，再结合该节点到下一个节点的计划时间区间和观察日期计算当前区间进度。假定节点按顺序推进，请保证日期有效、计划区间合理。</p>
        <p>未传 createTime 时使用当前日期，传入时同时用于计算和 NOW 文本。后续未完成节点已超过计划日期时会展示延期；已完成节点也会根据实际日期与计划日期比较使用不同颜色。</p>
        <p>isAddMode 会重置输入副本中的实际日期、状态及进度样式，跳过正常进度计算分支。但仍会发出 update:progress，不应将其数值直接作为新增项目的完成率。</p>
        <p>仅 nodeData 设置了深度监听。单独改变 createTime、projectStartDate、type 或 isAddMode 不会触发数据重新加工；需要同步更新 nodeData，或像 Demo 一样更换 key 重新创建组件。</p>
        <p>空数组首次传入不显示业务节点；从非空改为空时，当前源码不会清空旧的加工结果。需要空态时由外层控制显示。组件不提供编辑、保存或接口请求功能，也未向外透传底层插槽。</p>
        <p>相邻节点至少间隔 128px。示例包含项目开始和三个计划节点，宽度不足 548px 时可横向滚动。</p>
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
                <td>call-back</td>
                <td>转发底层同名事件；当前底层源码没有主动发出该事件，不作为已实现的点击回调使用</td>
                <td>原样转发 data</td>
              </tr>
              <tr>
                <td>get-data</td>
                <td>转发底层节点操作数据。底层默认旗帜点击可发出，但组合组件隐藏默认旗帜，自定义旗帜只绑定悬停浮层，不保证点击触发</td>
                <td>{ data: 加工后的节点, type: 'flag' }</td>
              </tr>
              <tr>
                <td>update:progress</td>
                <td>进度更新</td>
                <td>milestoneProgress</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#params">参数说明</a>
      <a href="#data">nodeData 数据格式</a>
      <a href="#behavior">接入与计算规则</a>
      <a href="#events">事件</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryMilestoneTemplateDemo',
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
