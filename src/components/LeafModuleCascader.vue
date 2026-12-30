<template>
  <el-cascader
    ref="cascader"
    :value="value"
    :options="selectableTree"
    :props="cascaderProps"
    :disabled="disabled || !projectId || loading"
    :placeholder="placeholder"
    :show-all-levels="false"
    clearable
    filterable
    @input="handleInput"
    @change="handleChange"
  >
    <template #default="{ data }">
      <span :class="{ 'leaf-module-label--disabled': !allowDisabled && data.statusDisabled }">{{ data.label }}</span>
    </template>
  </el-cascader>
</template>

<script>
import { get } from '@frame/utils/http'

export default {
  name: 'LeafModuleCascader',
  props: {
    value: { type: [String, Number], default: null },
    projectId: { type: [String, Number], default: null },
    disabled: { type: Boolean, default: false },
    placeholder: { type: String, default: '请选择' },
    // 查询筛选可选禁用叶子，编辑场景默认仍禁止选择
    allowDisabled: { type: Boolean, default: false },
  },
  // 原始模块树完整保留，避免过滤禁用子节点后把父节点误认为叶子
  data() {
    return { moduleTree: [], loading: false }
  },
  computed: {
    // 父节点始终可展开；禁用叶子显示但不可选择
    selectableTree() {
      const normalize = (nodes) => (nodes || []).map((node) => {
        const children = normalize(node.children)
        const leaf = children.length === 0
        return {
          value: node.id,
          label: node.name || '',
          leaf,
          statusDisabled: Number(node.status) !== 1,
          disabled: leaf && !this.allowDisabled && Number(node.status) !== 1,
          children: leaf ? undefined : children,
        }
      })
      return normalize(this.moduleTree)
    },
    // 非严格模式只允许选择叶节点，提交单个模块 ID 而非整条路径
    cascaderProps() {
      return { emitPath: false, checkStrictly: false, leaf: 'leaf' }
    },
  },
  watch: {
    projectId: {
      immediate: true,
      // 切换项目立即清空旧模块；首次挂载保留传入的回显值
      handler(value, previous) {
        if (previous !== undefined && String(value || '') !== String(previous || '')) this.$emit('input', null)
        this.loadModules(value)
      },
    },
  },
  methods: {
    // 与列表模块下拉共用接口，异步结果只写入仍处于该项目的实例
    async loadModules(projectId) {
      this.moduleTree = []
      this.loading = false
      if (!projectId) return
      this.loading = true
      try {
        const res = await get('/api/MemberTag/SearchMemberTagTree', { projectId, tagType: 2 })
        if (String(this.projectId) !== String(projectId) || !res || res.code !== 0) return
        this.moduleTree = Array.isArray(res.body) ? res.body : (res.body && Array.isArray(res.body.list) ? res.body.list : [])
      } finally {
        if (String(this.projectId) === String(projectId)) this.loading = false
      }
    },
    // 清空按筛选约定传 null，选中传叶子模块 ID
    handleInput(value) {
      const next = value === '' || value == null ? null : value
      this.$emit('input', next)
      if (next === null) this.$emit('change', null, null)
    },
    // 同时回传已选叶子选项，业务页无需再次请求模块名称
    handleChange(value) {
      const nodes = this.$refs.cascader.getCheckedNodes(true)
      const selected = nodes.length ? nodes[0].data : null
      this.$emit('change', value === '' || value == null ? null : value, selected)
    },
  },
}
</script>

<style scoped>
.leaf-module-label--disabled {
  color: #c0c4cc;
}
</style>
