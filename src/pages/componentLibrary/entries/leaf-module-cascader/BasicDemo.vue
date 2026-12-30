<template>
  <el-form class="leaf-module-demo" label-width="110px">
    <p v-if="offline">当前使用本地示例数据。选择项目后可展开模块树，切换项目会清空已选模块。</p>
    <el-form-item label="项目名称/编号">
      <el-select
        v-model="projectId"
        filterable
        :remote="!offline"
        clearable
        :remote-method="searchProjects"
        :loading="projectLoading"
        :placeholder="offline ? '选择演示项目' : '搜索项目名称或编号'"
        @change="handleProjectChange"
      >
        <el-option v-for="project in projects" :key="project.id" :label="project.label" :value="project.id" />
      </el-select>
    </el-form-item>
    <el-form-item label="项目模块">
      <leaf-module-cascader
        v-model="selectedModule"
        :project-id="projectId"
        :allow-disabled="allowDisabled"
        placeholder="请选择叶子模块"
        @change="handleModuleChange"
      />
    </el-form-item>
    <el-form-item label="允许禁用叶子">
      <el-switch v-model="allowDisabled" @change="handlePolicyChange" />
      <span class="leaf-module-demo__hint">默认关闭，与编辑场景一致；开启用于查询筛选。</span>
    </el-form-item>
    <p role="status">已选模块：{{ selectedNode ? selectedNode.label + '（' + selectedModule + '）' : '未选择' }}</p>
    <el-alert v-if="projectError" :title="projectError" type="error" :closable="false" />
  </el-form>
</template>

<script>
import { get } from '@frame/utils/http'
import LeafModuleCascader from '@/components/LeafModuleCascader.vue'

const offline = !(process.env.VUE_APP_API_BASE_BASIC_URL || process.env.VUE_APP_API_PROXY_TARGET)
const demoProjects = [
  { id: 'demo-a', label: '样机研发', modules: [
    { id: 'machine', name: '机械模块', status: 1, children: [
      { id: 'frame', name: '机架', status: 1 },
      { id: 'old-frame', name: '旧版机架（停用）', status: 0 }
    ] }
  ] },
  { id: 'demo-b', label: '控制系统', modules: [{ id: 'panel', name: '控制面板', status: 1 }] }
]

// 只在未配置后端的示例中替换取数，保留原组件的选择和禁用逻辑。
const localCascader = {
  extends: LeafModuleCascader,
  methods: {
    loadModules(id) {
      const project = demoProjects.find(item => item.id === id)
      this.moduleTree = project ? project.modules : []
    }
  }
}

export default {
  name: 'LeafModuleCascaderDemo',
  components: { LeafModuleCascader: offline ? localCascader : LeafModuleCascader },
  data() {
    return {
      projectId: '',
      offline,
      projects: offline ? demoProjects : [],
      projectLoading: false,
      projectError: '',
      searchVersion: 0,
      selectedModule: null,
      selectedNode: null,
      allowDisabled: false
    }
  },
  methods: {
    // 搜索真实项目供模块组件使用，过期搜索结果不覆盖最新选项
    async searchProjects(keyword) {
      if (offline) return
      const version = ++this.searchVersion
      this.projectError = ''
      if (!keyword || !keyword.trim()) {
        this.projects = []
        this.projectLoading = false
        return
      }
      this.projectLoading = true
      try {
        const res = await get('/api/Project/GetKpiProjectsByName/' + encodeURIComponent(keyword.trim()))
        if (version !== this.searchVersion) return
        if (!res || res.code !== 0 || !Array.isArray(res.body)) {
          this.projects = []
          this.projectError = '项目搜索未成功，请检查登录状态及接口响应。'
          return
        }
        this.projects = res.body.map(project => ({
          id: project.id,
          label: project.projectNo ? `【${project.projectNo}】${project.projectName}` : project.projectName
        }))
      } catch (error) {
        if (version !== this.searchVersion) return
        this.projects = []
        this.projectError = '项目搜索失败，请检查网络及登录状态。'
      } finally {
        if (version === this.searchVersion) this.projectLoading = false
      }
    },
    // 项目切换后同步清空旧模块和节点，不保留跨项目选择
    handleProjectChange() {
      this.selectedModule = null
      this.selectedNode = null
    },
    // 接收原组件 change(moduleId, selectedNode) 的两个参数
    handleModuleChange(moduleId, selectedNode) {
      this.selectedModule = moduleId
      this.selectedNode = selectedNode
    },
    // 收紧禁用策略时清空旧选项，避免保留已不可选择的叶子
    handlePolicyChange() {
      this.selectedModule = null
      this.selectedNode = null
    }
  }
}
</script>

<style scoped>
.leaf-module-demo { max-width: 680px; }
.leaf-module-demo .el-select,
.leaf-module-demo .el-cascader { width: 100%; }
.leaf-module-demo__hint { margin-left: 12px; color: #909399; font-size: 12px; }
</style>
