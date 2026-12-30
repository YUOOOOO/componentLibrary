<template>
  <div class="overview-layout">
  <article class="library-overview">
    <header class="intro-header">
      <h1>组件总览</h1>
      <p>共 {{ allComponents.length }} 个组件入口，包含 {{ documentCount }} 份使用文档，选择组件查看交互示例、参数和使用方式。</p>
      <a class="mcp-entry" href="#/mcp"><i class="el-icon-connection" aria-hidden="true"></i> MCP 接入 <span>让 AI 查组件、规范和页面模板</span><i class="el-icon-right" aria-hidden="true"></i></a>
      <div class="gallery">
        <button v-for="preview in previews" :key="preview.id" type="button" @click="$emit('select', preview.id)">
          <span class="preview" :class="preview.kind" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="caption">{{ preview.name }}<i class="el-icon-right"></i></span>
        </button>
      </div>
    </header>

    <section ref="purpose">
      <h2>为什么还需要 PMIS 自有组件？</h2>
      <p><code>src/framework</code> 是 HZCC.Framework.Front 公共框架子模块，提供基础能力。PMIS 的项目筛选、模块选择、里程碑、审核区域等有自己的业务语义，筛选弹层、抽屉布局、列设置等也需要统一交互，因此在宿主工程中补充可复用组件。</p>
      <p>把共性收敛到一处，可以减少页面重复代码，统一样式、参数和事件，修复问题时也能让使用同一组件的页面一起受益。这里的“通用”指 PMIS 内复用，并不意味着每个组件都适合其他系统，或都已注册为全局组件。</p>
    </section>

    <section ref="count">
      <h2>这次梳理了多少个？</h2>
      <div class="stats">
        <div><strong>{{ allComponents.length }}</strong><span>组件入口</span></div>
        <div><strong>{{ functionalComponents.length }}</strong><span>功能型</span></div>
        <div><strong>{{ businessComponents.length }}</strong><span>业务型</span></div>
      </div>
      <p>按左侧导航统计。抽屉、模块选择和里程碑各占一个入口，进入后可切换不同用法，查看各自的示例和参数。</p>
      <p>这是当前组件库已整理的范围，不是 <code>src/components</code> 的全量组件数；工作项表单、评审抽屉等未收录模块仍需到实际源码及业务页面核实。</p>
    </section>

    <section ref="origin">
      <h2>这些组件怎么来的？</h2>
      <p>本页整理已有宿主组件，并提供独立演示与参数文档；组件实现仍保留在原目录，没有搬入框架子模块，也没有把演示页变成新的生产组件。</p>
      <ol>
        <li><b>基础交互的项目化封装：</b>例如 FilterView、KpiDrawer、SelectDisableEchoResponseForm，围绕筛选、抽屉、选择回显等公共交互形成 PMIS 可复用入口。</li>
        <li><b>已有能力的组合：</b>例如 PmisDrawerLayout 下的折叠分区与审核面板、MilestoneTemplate 对里程碑节点的组合，让页面复用统一结构。</li>
        <li><b>业务语义的沉淀：</b>例如项目搜索、模块级联、组织树和里程碑展示，保留项目数据结构及业务事件，供相同业务场景复用。</li>
      </ol>
      <p class="note">以上按当前源码职责归纳来源，不代表每个组件的创建时间或历史迁移批次。具体实现与依赖，以组件源码和实际调用方为准。</p>
    </section>

    <section ref="classification">
      <h2>怎么分类、选哪个？</h2>
      <p>按复用职责分为功能型与业务型：功能型解决“交互如何实现”，业务型解决“PMIS 的业务如何表达”。业务型也可能组合功能型组件。左侧仍按使用场景分组，方便查找；下面按职责列出同一批组件，点击名称可查看示例和参数。</p>
      <h3>功能型 · {{ functionalComponents.length }} 个</h3>
      <p>侧重容器、输入、展示与工具能力。接入时仍需确认参数、依赖及事件，不能仅凭“通用”二字直接替换现有页面。</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>组件 / 文档</th><th>适用能力</th><th>实现位置（相对 src/components/）</th></tr></thead>
          <tbody>
            <tr v-for="item in functionalComponents" :key="item.id">
              <td><button type="button" class="doc-link" @click="$emit('select', item.id)">{{ item.name }}</button></td>
              <td><div v-for="doc in item.items || [item]" :key="doc.id">{{ metadata[doc.id].purpose }}</div></td>
              <td><div v-for="doc in item.items || [item]" :key="doc.id"><code>{{ metadata[doc.id].source }}</code></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3>业务型 · {{ businessComponents.length }} 个</h3>
      <p>包含项目、模块、组织、里程碑或审核语义。复用前核对数据结构、状态、项目上下文以及是否会调用真实接口，不能把演示数据当成接口合同。</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>组件 / 文档</th><th>业务职责</th><th>实现位置（相对 src/components/）</th></tr></thead>
          <tbody>
            <tr v-for="item in businessComponents" :key="item.id">
              <td><button type="button" class="doc-link" @click="$emit('select', item.id)">{{ item.name }}</button></td>
              <td><div v-for="doc in item.items || [item]" :key="doc.id">{{ metadata[doc.id].purpose }}</div></td>
              <td><div v-for="doc in item.items || [item]" :key="doc.id"><code>{{ metadata[doc.id].source }}</code></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section ref="location">
      <h2>代码放在哪里？</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>位置</th><th>职责与维护方式</th></tr></thead>
          <tbody>
            <tr><td><code>src/framework/</code></td><td>公共框架子模块，只读。项目定制放宿主工程，不直接修改子模块。</td></tr>
            <tr><td><code>src/components/</code></td><td>PMIS 跨页面复用组件的实现；生产页面从这里导入。</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section ref="usage">
      <h2>大家怎么使用？</h2>
      <ol>
        <li><b>先选场景：</b>从左侧菜单或上方清单进入组件文档，查看效果、参数、事件、插槽，确认组件职责符合当前需求。</li>
        <li><b>再读示例：</b>到对应 <code>entries/&lt;id&gt;/BasicDemo.vue</code> 查看真实接法，按表中的实现路径局部导入、注册；不要从组件库演示目录导入生产组件。</li>
        <li><b>接入业务数据：</b>示例中的本地数据需要替换成业务页面的状态和接口结果；由调用方核实项目范围、权限、字段以及提交行为。</li>
        <li><b>验证实际页面：</b>检查默认值、回显、清空、事件、长内容和窄窗口；涉及接口、权限、缓存的组件还需在真实上下文中验证。</li>
      </ol>
      <h3>局部导入示例：季度选择</h3>
      <p>Quarter 的 <code>v-model</code> 是日期范围数组；<code>change</code> 依次返回日期范围、年份和季度。以下为 Vue 2 单文件组件接法：</p>
      <pre><code>{{ usageExample }}</code></pre>
      <p>宿主 <code>src/main.js</code> 已全局注册 <code>project-dialog</code>、<code>table-column</code>、<code>cc-organization</code>；其他组件参照各自示例显式导入。全局可用并不意味着所有新场景都应使用旧组件。</p>
      <p class="note">选型遵循当前规范：业务弹窗优先使用 <code>cc-dialog + class="project-dialog"</code>，不能因为目录中有 ProjectDialog 就继续推广旧用法；GateReviewDrawer 保留现有 el-drawer。通过 <a href="#/mcp">MCP</a> 读取 <code>api</code> 和 <code>selection</code>，并核对宿主项目的业务例外。</p>
    </section>

    <section ref="maintenance">
      <h2>后续怎么维护？</h2>
      <p>页面专属内容先留在页面内；出现明确的跨页面共性时，再提取到 <code>src/components</code>。新增组件文档时，在 <code>catalog.js</code> 登记唯一 ID，在同名 <code>entries</code> 目录增加入口、示例和参数说明，并同步本介绍页的职责分类与实现路径，统计数量随目录自动更新。</p>
      <p>修改共享组件前查清调用方与现行规范，优先通过已有参数、事件、插槽扩展；确需调整公共协议时同步消费者与文档，验证各类实际使用场景。演示可运行不等于业务页面已完成验收。</p>
    </section>
  </article>
  <aside class="overview-toc" aria-label="介绍页目录">
    <h4>目录</h4>
    <button v-for="item in overviewSections" :key="item.id" type="button" @click="scrollToSection(item.id)">{{ item.title }}</button>
  </aside>
  </div>
</template>

<script>
// 按当前实现职责标注已收录组件，源码路径相对 src/components。
const metadata = {
  'filter-view': { type: 'functional', source: 'filter-view/index.vue', purpose: '统一筛选容器和自定义表单插槽' },
  'kpi-project-filter': { type: 'business', source: 'KpiProjectFilterForm.vue', purpose: '项目搜索与选择' },
  'leaf-module-cascader': { type: 'business', source: 'LeafModuleCascader.vue', purpose: '按叶子模块选择业务范围' },
  'module-cascader-form': { type: 'business', source: 'ModuleCascaderForm.vue', purpose: '模块级联选择表单' },
  'select-disable-echo': { type: 'functional', source: 'SelectDisableEchoResponseForm.vue', purpose: '选择器禁用项回显与多选交互' },
  quarter: { type: 'functional', source: 'quarter.vue', purpose: '季度选择及日期范围输出' },
  'cc-organization': { type: 'business', source: 'cc-organization/index.vue', purpose: '组织架构树选择' },
  'paste-upload-file': { type: 'functional', source: 'paste-upload-file/index.vue', purpose: '粘贴文件交互' },
  'upload-file': { type: 'functional', source: 'upload-files/index.vue', purpose: '分步导入、模板下载及结果处理' },
  'project-dialog': { type: 'functional', source: 'Dialog.vue', purpose: '既有项目弹窗壳；新用法遵循现行弹窗规范' },
  'kpi-drawer': { type: 'functional', source: 'kpi-drawer/index.vue', purpose: '局部遮罩与自定义底部操作' },
  'pmis-drawer-layout': { type: 'functional', source: 'pmis-drawer-layout/index.vue', purpose: '页签抽屉布局' },
  'limit-tip-dialog': { type: 'functional', source: 'limitTipDialog.vue', purpose: '数量限制提示弹窗' },
  'kpi-card': { type: 'functional', source: 'kpi-drawer/KpiCard.vue', purpose: '信息卡片容器' },
  'pmis-collapsible-section': { type: 'functional', source: 'pmis-drawer-layout/PmisCollapsibleSection.vue', purpose: '可折叠内容分区' },
  'pmis-review-floating-panel': { type: 'business', source: 'pmis-drawer-layout/PmisReviewFloatingPanel.vue', purpose: '审核区域、当前节点与操作区组合' },
  'timeline-template': { type: 'business', source: 'TimeLineTemplate.vue', purpose: '里程碑状态、进度及计划/实际日期展示' },
  'cc-milestone': { type: 'business', source: 'cc-milestone/index.vue', purpose: '里程碑节点展示及扩展' },
  'milestone-template': { type: 'business', source: 'MilestoneTemplate.vue', purpose: '里程碑组合及进度偏差展示' },
  'process-flow-chart': { type: 'functional', source: 'process-flow-chart/index.vue', purpose: '流程图展示' },
  'table-column': { type: 'functional', source: 'TableColumn.vue', purpose: '表格列设置' },
  'vxe-custom-column-export': { type: 'functional', source: 'VxeCustomColumnExport.vue', purpose: 'VXE 自定义导出列选择' }
}

const usageExample = `<template>
  <quarter v-model="dateRange" @change="handleQuarterChange" />
</template>

<script>
import Quarter from '@/components/quarter.vue'

export default {
  components: { Quarter },
  // 保存选择的日期范围、年份和季度
  data() {
    return { dateRange: [], year: null, quarter: null }
  },
  methods: {
    // 接收季度组件输出，业务查询由页面按需发起
    handleQuarterChange(dateRange, year, quarter) {
      this.year = year
      this.quarter = quarter
    }
  }
}
<${'/'}script>`

export default {
  name: 'LibraryOverview',
  props: {
    catalog: { type: Array, required: true }
  },
  // 提供职责说明与可复制的局部导入示例
  data() {
    return {
      previews: [
        { id: 'filter-view', name: '筛选弹层', kind: 'filters' },
        { id: 'module-cascader-form', name: '模块选择', kind: 'options' },
        { id: 'kpi-drawer', name: '抽屉', kind: 'drawer' },
        { id: 'upload-file', name: '分步导入', kind: 'upload' },
        { id: 'cc-milestone', name: '里程碑', kind: 'steps' },
        { id: 'table-column', name: '列设置', kind: 'columns' }
      ],
      metadata,
      usageExample,
      overviewSections: [
        { id: 'purpose', title: '为什么还需要 PMIS 自有组件？' },
        { id: 'count', title: '这次梳理了多少个？' },
        { id: 'origin', title: '这些组件怎么来的？' },
        { id: 'classification', title: '怎么分类、选哪个？' },
        { id: 'location', title: '代码放在哪里？' },
        { id: 'usage', title: '大家怎么使用？' },
        { id: 'maintenance', title: '后续怎么维护？' }
      ]
    }
  },
  methods: {
    // 滚动到介绍页对应章节，不修改应用的 hash 路由
    scrollToSection(sectionId) {
      this.$refs[sectionId].scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  },
  computed: {
    // 统计现有导航中的组件，介绍菜单不参与计数
    documentCount() {
      return this.allComponents.reduce((count, item) => count + (item.items ? item.items.length : 1), 0)
    },
    allComponents() {
      return this.catalog.reduce((items, group) => items.concat(group.children), [])
    },
    // 按职责展示功能型组件清单
    functionalComponents() {
      return this.allComponents.filter(item => metadata[item.id].type === 'functional')
    },
    // 按职责展示携带 PMIS 业务语义的组件清单
    businessComponents() {
      return this.allComponents.filter(item => metadata[item.id].type === 'business')
    }
  }
}
</script>

<style scoped lang="scss">
.overview-layout { display: grid; grid-template-columns: minmax(0,1fr) 176px; gap: 44px; max-width: 1320px; margin: auto; }
.overview-toc { position: sticky; top: 0; align-self: start; padding-left: 18px; border-left: 1px solid #e5e7ef; }
.overview-toc h4 { margin: 0 0 10px; }
.overview-toc button { background: none; border: 0; display: block; font-size: 13px; line-height: 1.65; color: #667085; cursor: pointer; text-align: left; padding: 6px 0; }
.overview-toc button:hover { color: #5644df; }
.library-overview {
  min-width: 0;
  color: #535c71;
  line-height: 1.9;
  h1, h2, h3 { color: #191d33; line-height: 1.4; }
  h1 { font-size: 32px; margin: 0; letter-spacing: -.6px; }
  h2 { font-size: 21px; margin: 0 0 14px; }
  p { margin: 10px 0; }
  section { border-top: 1px solid #e8eaf1; margin-top: 34px; padding-top: 28px; }
  .mcp-entry { display: inline-flex; align-items: center; gap: 8px; padding: 8px 12px; color: #5144cc; font-weight: 600; background: #f2f1ff; border-radius: 7px; text-decoration: none; }
  .mcp-entry span { font-size: 13px; color: #565e77; font-weight: 400; }
  .mcp-entry:hover { background: #eae8ff; }
  @media (max-width: 540px) { .mcp-entry span { display: none; } }
  .stats { display: flex; gap: 8%; }
  .stats strong { font-size: 26px; margin-right: 8px; color: #5245d6; }
  .table-wrap, pre { overflow: auto; }
  pre { padding: 18px; background: #f7f8fc; }
  table { border-collapse: collapse; width: 100%; font-size: 13px; }
  td, th { text-align: left; padding: 10px; border-bottom: 1px solid #e8eaf1; }
  th { background: #f8f9fc; }
  .doc-link { color: #5346d6; background: none; border: none; padding: 0; cursor: pointer; text-align: left; }
  code { overflow-wrap: anywhere; }
}
.gallery {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 22px 18px;
  margin: 28px 0 38px;
  button { background: none; border: none; padding: 0; cursor: pointer; font: inherit; color: #242940; }
  .caption { display: flex; align-items: center; justify-content: space-between; margin-top: 9px; font-weight: 600; }
  .caption i { color: #81899e; }
  button:hover .caption, button:hover .caption i { color: #584add; }
  button:hover .preview { outline: 2px solid #b9b2ff; }
}
.preview {
  display: flex;
  position: relative;
  align-items: center;
  justify-content: center;
  background: #f0efff;
  height: clamp(112px, 10vw, 156px);
  border-radius: 10px;
  i { display: block; position: relative; border-radius: 4px; }
}
.filters {
  flex-direction: column;
  gap: 13px;
  i { height: 4px; width: 90px; background: #c5c0fa; }
  i::after { content: ''; position: absolute; top: -5px; left: 18px; width: 14px; height: 14px; background: #6958e9; border-radius: 50%; }
  i:nth-child(2)::after { left: 60px; }
  i:last-child::after { left: 36px; }
}
.options {
  background: #eaf6ff;
  flex-direction: column;
  gap: 6px;
  i { height: 18px; width: 100px; background: white; }
  i::before { content: ''; position: absolute; left: 10px; top: 7px; width: 46px; height: 4px; background: #93bce9; }
  i:nth-child(2) { background: #438deb; &::before { background: white; } }
}
.drawer {
  background: #e5f7f3;
  i:first-child { width: 110px; height: 70px; background: #b3e4da; }
  i:nth-child(2) { position: absolute; margin-left: 48px; width: 62px; height: 70px; background: white; }
  i:last-child { position: absolute; margin-left: 48px; top: calc(50% - 22px); width: 40px; height: 5px; background: #27a890; box-shadow: 0 14px #cbede6, 0 25px #cbede6; }
}
.upload {
  background: #fff3e6;
  i:first-child { width: 108px; height: 64px; border: 2px dashed #efaf78; background: #fffbf5; }
  i:nth-child(2), i:last-child { position: absolute; background: #ec9146; width: 5px; height: 30px; }
  i:last-child { width: 15px; height: 15px; background: transparent; border: solid #ec9146; border-width: 5px 5px 0 0; transform: translateY(-5px) rotate(-45deg); }
}
.steps {
  background: #faeef7;
  gap: 26px;
  &::before { content: ''; position: absolute; width: 100px; height: 4px; background: #e5b5dc; }
  i { background: #cc64ac; width: 20px; height: 20px; border-radius: 50%; }
  i:last-child { background: white; border: 4px solid #de98cd; box-sizing: border-box; }
}
.columns {
  background: #eef1ff;
  gap: 5px;
  i { width: 30px; height: 64px; background: repeating-linear-gradient(white 0 12px, #dce3ff 12px 16px); border-top: 13px solid #99aaf6; }
  i:nth-child(2) { background: #c5ceff; border-color: #5d70df; }
}
@media (max-width: 1120px) {
  .overview-layout { grid-template-columns: minmax(0,1fr); }
  .overview-toc { position: static; }
}
@media (max-width: 620px) {
  .gallery { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .library-overview .stats strong { display: block; }
}</style>
