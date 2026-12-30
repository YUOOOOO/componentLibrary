<template>
  <div class="module-demo">
    <section v-for="item in cases" :key="item.id" class="module-demo__case">
      <h3>{{ item.title }}</h3>
      <p>{{ item.description }}</p>
      <el-form label-width="100px">
        <el-form-item label="所属模块">
          <module-cascader-form
            v-model="item.value"
            :original-module-options="item.options"
            :selected-module-ids="item.echoIds"
            :leaf-only="item.leafOnly"
            :show-all-levels="item.showAllLevels"
            :disabled="item.disabled"
            :role-selected="item.roleSelected"
            placeholder="请选择模块"
            @role-required="handleRoleRequired(item)"
          />
        </el-form-item>
        <el-form-item v-if="item.id === 'role'" label="已选择角色">
          <el-switch v-model="item.roleSelected" />
        </el-form-item>
      </el-form>
      <p v-if="item.notice" class="module-demo__notice" role="status">{{ item.notice }}</p>
    </section>
  </div>
</template>

<script>
import ModuleCascaderForm from '@/components/ModuleCascaderForm.vue'

// 本地树使用组件读取的字段；各场景独立持有数据，不修改真实业务记录
function createOptions() {
  return [
    {
      id: 'mechanical',
      name: '机械模块',
      status: 1,
      children: [
        { id: 'frame', name: '机架', status: 1 },
        { id: 'old-frame', name: '旧版机架（已禁用）', status: 0 }
      ]
    },
    {
      id: 'electrical',
      name: '电气模块',
      status: 1,
      children: [
        { id: 'control', name: '控制单元', status: 1 }
      ]
    },
    { id: 'standalone', name: '独立模块', status: 1 },
    {
      id: 'retired',
      name: '停用模块',
      status: 0,
      children: [
        { id: 'retired-child', name: '停用模块下的子项', status: 1 }
      ]
    }
  ]
}

export default {
  name: 'LibraryModuleCascaderFormDemo',
  components: { ModuleCascaderForm },
  // 每个演示都有独立选择值、回显列表和原始树
  data() {
    return {
      cases: [
        { id: 'basic', title: '默认选择', description: '过滤停用节点；含启用子节点的父节点不可选。支持搜索和清空。', value: '', echoIds: [], leafOnly: false, showAllLevels: false, disabled: false, roleSelected: true },
        { id: 'echo', title: '已停用模块回显', description: '通过 selectedModuleIds 保留旧版机架的显示位置；已停用项不可重新选择，清空后可改选启用模块。', value: 'old-frame', echoIds: ['old-frame'], leafOnly: false, showAllLevels: true, disabled: false, roleSelected: true },
        { id: 'leaf', title: '仅选择叶子节点', description: '显示完整层级路径；保留停用节点但禁止选择，停用父级下的子项也禁用。', value: '', echoIds: [], leafOnly: true, showAllLevels: true, disabled: false, roleSelected: true },
        { id: 'role', title: '角色选择前置限制', description: '未选择角色时阻止展开，并触发 role-required；开启角色开关后可正常选择。', value: '', echoIds: [], leafOnly: false, showAllLevels: false, disabled: false, roleSelected: false, notice: '' },
        { id: 'disabled', title: '禁用状态', description: 'disabled 禁用整个选择器，保留当前模块显示。', value: 'control', echoIds: ['control'], leafOnly: false, showAllLevels: false, disabled: true, roleSelected: true }
      ].map(item => ({ ...item, options: createOptions() }))
    }
  },
  methods: {
    // 演示业务页面如何响应角色前置条件，不调用业务接口
    handleRoleRequired(item) {
      item.notice = '请先选择角色。'
    }
  }
}
</script>

<style scoped>
.module-demo__case + .module-demo__case { border-top: 1px solid #ebeef5; margin-top: 24px; padding-top: 24px; }
.module-demo__case h3 { margin: 0 0 10px; font-size: 16px; }
.module-demo__case p { line-height: 1.8; font-size: 13px; color: #606266; }
.module-demo__case .el-form { max-width: 600px; }
.module-demo__case .el-cascader { width: 100%; }
.module-demo__notice { color: #e6a23c; }
</style>
