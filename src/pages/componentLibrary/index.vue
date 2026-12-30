<template>
  <div class="component-library app-main">
    <div class="dialog-host el-main"></div>
    <header class="library-bar">
      <button class="menu-toggle" aria-label="切换导航" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen"><i class="el-icon-s-fold"></i></button>
      <button class="brand" @click="selectComponent('overview')"><i class="brand-symbol" aria-hidden="true"></i>PMIS <span>组件库</span></button>
      <span class="stack">Vue 2.7 · Element UI</span>
    </header>
    <button v-if="menuOpen" class="nav-curtain" aria-label="关闭导航" @click="menuOpen = false"></button>
    <aside class="component-nav" :class="{ 'is-open': menuOpen }">
      <nav>
        <div class="nav-group">
          <h3 class="group-title">使用指南</h3>
          <ul class="component-list">
            <li
              :class="{ 'is-active': activeComponent === 'overview' }"
              tabindex="0"
              role="button"
              @click="selectComponent('overview')"
              @keydown.enter="selectComponent('overview')"
              @keydown.space.prevent="selectComponent('overview')"
            >
              <i class="el-icon-menu" aria-hidden="true"></i>
              <span>组件总览</span>
            </li>
            <li
              v-for="guide in guides"
              :key="guide.id"
              :class="{ 'is-active': activeComponent === guide.id }"
              tabindex="0"
              role="button"
              @click="selectComponent(guide.id)"
              @keydown.enter="selectComponent(guide.id)"
              @keydown.space.prevent="selectComponent(guide.id)"
            >
              <i class="el-icon-document" aria-hidden="true"></i>
              <span>{{ guide.name }}</span>
            </li>
          </ul>
        </div>
        <div v-for="group in navigation" :key="group.group" class="nav-group">
          <h3 class="group-title">{{ group.group }}</h3>
          <ul class="component-list">
            <li
              v-for="component in group.children"
              :key="component.id"
              :class="{ 'is-active': activeComponent === component.id || activeTopic === component }"
              tabindex="0"
              role="button"
              @click="selectComponent(component.id)"
              @keydown.enter="selectComponent(component.id)"
              @keydown.space.prevent="selectComponent(component.id)"
            >
              <span>{{ component.name.replace(/^[A-Za-z]+ /, '') }}</span>
            </li>
          </ul>
        </div>
      </nav>
    </aside>

    <main ref="content" class="component-main">
      <library-overview v-if="activeComponent === 'overview'" :catalog="navigation" @select="selectComponent" />
      <mcp-guide v-else-if="activeComponent === 'mcp'" />
      <guide-document v-else-if="activeGuide" :key="activeGuide.id" :guide="activeGuide" />
      <template v-else-if="currentComponentDoc">
        <section v-if="activeTopic" class="selection">
          <p>{{ activeTopic.hint }}</p>
          <el-radio-group :value="activeComponent" size="small" @input="selectComponent">
            <el-radio-button v-for="item in activeTopic.items" :key="item.id" :label="item.id">{{ item.name.replace(/^[A-Za-z]+ /, '') }}</el-radio-button>
          </el-radio-group>
        </section>
        <p v-else-if="hints[activeComponent]" class="selection">{{ hints[activeComponent] }}</p>
        <component :is="currentComponentDoc" :key="activeComponent" />
      </template>
      <div v-else class="empty-placeholder">
        <p>请从左侧选择组件查看文档</p>
      </div>
    </main>
  </div>
</template>

<script>
import catalog from './catalog.js'
import LibraryOverview from './components/LibraryOverview.vue'
import McpGuide from './components/McpGuide.vue'
import GuideDocument from './components/GuideDocument.vue'
import guideIntroductions from './guide-introductions.js'
// 每个目录提供独立入口，切换时才加载示例及其依赖。
const entries = require.context('./entries', true, /\/index\.vue$/, 'lazy')
const componentDocs = {}
const topics = [
  {
    name: '抽屉',
    ids: ['kpi-drawer', 'pmis-drawer-layout'],
    hint: '局部抽屉提供遮罩、内容区和底部操作。页签抽屉在它的基础上增加页签切换。两种用法都由业务方处理保存。'
  },
  {
    name: '模块选择',
    ids: ['module-cascader-form', 'leaf-module-cascader'],
    hint: '已有模块选项时使用 ModuleCascaderForm，leafOnly 可限制末级。按项目 ID 加载末级模块时使用 LeafModuleCascader。'
  },
  {
    name: '里程碑',
    ids: ['cc-milestone', 'milestone-template', 'timeline-template'],
    hint: '自定义节点和旗帜时选「里程碑节点」。按计划日期计算进度和延期时选「里程碑组合」。已有步骤和进度时选「时间轴」。'
  }
]
const navigation = catalog.map(group => {
  const children = []
  group.children.forEach(item => {
    const topic = topics.find(entry => entry.ids.includes(item.id))
    if (!topic) {
      children.push(item)
    } else if (topic.ids[0] === item.id) {
      const items = topic.ids.map(id => group.children.find(child => child.id === id))
      children.push({ ...topic, id: item.id, items })
    }
  })
  return { group: group.group, children }
})
// 根据目录名注册示例，避免导航与手写组件映射不同步。
entries.keys().forEach(path => {
  const id = path.split('/')[1]
  componentDocs[id] = () => entries(path)
})

export default {
  name: 'ComponentLibrary',
  components: { LibraryOverview, GuideDocument, McpGuide },
  // 首次进入展示组件库定位及使用指南
  data() {
    return {
      menuOpen: false,
      catalog,
      navigation,
      hints: {
        'kpi-drawer': '局部表单由底部插槽处理提交。需要页签切换时可选 PmisDrawerLayout。',
        'pmis-drawer-layout': '用于页签切换，保存确认由调用方实现。简单局部表单可用 KpiDrawer。GateReviewDrawer 沿用 el-drawer。',
        'vxe-custom-column-export': '用于选择导出字段，业务接入待核实。调整页面显示列请使用 TableColumn。'
      },
      guides: [{ id: 'mcp', name: 'MCP 接入' }, ...guideIntroductions]
    }
  },
  computed: {
    // 按网址恢复使用指南或组件，未知路径显示总览。
    activeComponent() {
      const id = this.$route.path.slice(1)
      return this.guides.some(item => item.id === id) || Object.prototype.hasOwnProperty.call(componentDocs, id) ? id : 'overview'
    },
    // 合并入口中的不同组件共享主题导航。
    activeTopic() {
      for (const group of this.navigation) {
        const topic = group.children.find(item => item.ids && item.ids.includes(this.activeComponent))
        if (topic) return topic
      }
      return null
    },
    // 获取当前选择的项目指南
    activeGuide() {
      return this.guides.find(guide => guide.id === this.activeComponent)
    },
    // 当前展示的组件文档
    currentComponentDoc() {
      return componentDocs[this.activeComponent]
    }
  },
  watch: {
    // 浏览器前进、后退和菜单切换都重置内容滚动位置。
    activeComponent() {
      this.$refs.content.scrollTop = 0
      this.menuOpen = false
    }
  },
  methods: {
    // 保留首页地址，并支持分享指南及组件的直接链接。
    selectComponent(componentId) {
      this.menuOpen = false
      const path = componentId === 'overview' ? '/' : '/' + componentId
      if (this.$route.path !== path) this.$router.push(path)
      else this.$refs.content.scrollTop = 0
    }
  }
}
</script>

<style scoped lang="scss">
.selection {
  background: #fff;
  padding: 12px 20px;
  margin: 0 0 12px;
  color: #475569;
  line-height: 1.7;
  font-size: 14px;
  p { margin: 0 0 10px; }
}
.component-library {
  display: grid;
  grid-template: 64px minmax(0, 1fr) / 236px minmax(0, 1fr);
  height: 100%;
  background: white;
  color: #202237;
  font: 14px/1.6 Inter, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.library-bar {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  padding: 0 28px;
  border-bottom: 1px solid #e9eaf0;
  button { background: transparent; border: none; cursor: pointer; padding: 0; color: inherit; }
  .brand { display: flex; align-items: center; gap: 9px; font: 750 21px Inter, Arial, sans-serif; }
  .brand span { font-size: 16px; font-weight: 600; }
  .stack { margin-left: auto; font-size: 13px; color: #687087; }
}
.brand-symbol {
  width: 12px;
  height: 12px;
  background: #5b50e5;
  border-radius: 3px;
  box-shadow: 14px 0 #aaa2ff, 0 14px #8176f5, 14px 14px #5b50e5;
  margin: 0 17px 14px 0;
}
.menu-toggle, .nav-curtain { display: none; }
.component-nav {
  background: #f8f9fc;
  padding: 22px 14px;
  overflow-y: auto;
  scrollbar-width: thin;
  border-right: 1px solid #eceef4;
}
.group-title { margin: 0 14px 8px; font-size: 12px; color: #72798d; font-weight: 600; }
.component-list {
  list-style: none;
  margin: 0 0 24px;
  padding: 0;
  li { display: flex; gap: 10px; align-items: center; padding: 8px 14px; color: #454d63; cursor: pointer; border-radius: 7px; }
  li:hover { background: #eef0f7; }
  li.is-active { background: #eae8ff; color: #5041d4; font-weight: 600; }
  i { font-size: 16px; }
}
.dialog-host { padding: 0; position: absolute; inset: 0; pointer-events: none; }
.dialog-host ::v-deep > * { pointer-events: auto; }
.component-main { position: relative; overflow: auto; min-width: 0; padding: 36px clamp(20px, 4vw, 72px) 72px; }
@media (max-width: 800px) {
  .component-library { grid-template-columns: minmax(0, 1fr); position: relative; }
  .library-bar { padding: 0 18px; gap: 16px; }
  .library-bar .menu-toggle { display: block; font-size: 21px; }
  .stack { display: none; }
  .component-nav, .nav-curtain { position: absolute; inset: 64px 0 0; z-index: 40; }
  .nav-curtain { display: block; background: #191b3433; border: none; }
  .component-nav { display: none; width: 215px; }
  .component-nav.is-open { display: block; }
  .component-main { padding: 24px 16px 48px; }
}
</style>

<style lang="scss">
/* 仅作用于展示页参数表，不改变被展示组件的样式。 */
.component-library .component-api {
  margin-top: 24px;
  overflow-x: auto;
  h2 { margin: 20px 0 12px; font-size: 18px; }
  table { width: 100%; border-collapse: collapse; background: #fff; font-size: 14px; }
  th, td { border: 1px solid #e4e7ed; padding: 10px 12px; text-align: left; vertical-align: top; }
  th { background: #f5f7fa; }
  code { white-space: pre-wrap; overflow-wrap: anywhere; }
}
</style>
