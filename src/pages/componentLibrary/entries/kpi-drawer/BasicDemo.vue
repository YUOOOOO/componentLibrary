<template>
  <div class="drawer-demo">
    <div class="drawer-demo__toolbar"><div><strong>任务管理</strong><p>演示抽屉只覆盖此区域，不遮挡组件库导航。</p></div><el-button type="primary" size="small" @click="openDrawer">新建任务</el-button></div>
    <div class="drawer-demo__summary"><span>项目规划</span><h3>安排下一阶段的工作</h3><p>通过右侧抽屉填写信息，保存仅作用于本地示例。</p></div>
    <kpi-drawer ref="drawer" :show.sync="open" title="新建任务" size="85%" @close="handleClose">
      <template #actions><span class="drawer-demo__badge">本地演示</span></template>
      <div class="drawer-demo__card">
        <h3>基本信息</h3><p class="drawer-demo__hint">请填写任务名称与类型，明确交付目标。</p>
        <el-form ref="form" :model="form" :rules="rules" label-position="top" size="small">
          <el-form-item label="任务名称" prop="name"><el-input v-model="form.name" placeholder="输入任务名称" maxlength="60" show-word-limit /></el-form-item>
          <div class="drawer-demo__grid">
            <el-form-item label="任务类型" prop="type"><el-select v-model="form.type" placeholder="选择类型"><el-option label="需求分析" value="requirement" /><el-option label="开发任务" value="development" /><el-option label="测试验证" value="test" /></el-select></el-form-item>
            <el-form-item label="优先级"><el-select v-model="form.priority"><el-option label="普通" value="normal" /><el-option label="重要" value="important" /></el-select></el-form-item>
          </div>
          <el-form-item label="任务说明"><el-input v-model="form.description" type="textarea" :rows="4" placeholder="描述任务范围与交付要求" maxlength="300" show-word-limit /></el-form-item>
        </el-form>
      </div>
      <template #footer><div class="drawer-demo__footer"><span>不会创建真实业务记录</span><div><el-button size="small" @click="cancelDrawer">取消</el-button><el-button type="primary" size="small" @click="saveDemo">保存</el-button></div></div></template>
    </kpi-drawer>
    <p v-if="message" class="drawer-demo__message" role="status">{{ message }}</p>
  </div>
</template>

<script>
import KpiDrawer from '@/components/kpi-drawer/index.vue'

export default {
  name: 'LibraryKpiDrawerDemo',
  components: { KpiDrawer },
  // 表单仅为当前演示实例持有，不读取或修改业务记录
  data() {
    return {
      open: false,
      message: '',
      form: { name: '', type: '', priority: 'normal', description: '' },
      rules: {
        name: [{ required: true, whitespace: true, message: '请填写任务名称', trigger: 'blur' }],
        type: [{ required: true, message: '请选择任务类型', trigger: 'change' }]
      }
    }
  },
  methods: {
    // 重置演示内容后通过 show 打开局部抽屉
    openDrawer() {
      this.form = { name: '', type: '', priority: 'normal', description: '' }
      this.message = ''
      this.open = true
      this.$nextTick(() => { if (this.$refs.form) this.$refs.form.clearValidate() })
    },
    // 底部取消复用抽屉真实的关闭入口
    cancelDrawer() {
      this.$refs.drawer.handleCloseClick()
    },
    // 接收关闭事件，保持父级与抽屉状态一致
    handleClose() {
      this.open = false
    },
    // 底部保存由调用方校验并处理，不依赖未使用的 getForm 参数
    saveDemo() {
      this.$refs.form.validate(valid => {
        if (!valid) return
        this.message = `已保存演示任务：${this.form.name}（未提交到服务器）`
        this.open = false
      })
    }
  }
}
</script>

<style scoped>
.drawer-demo { position: relative; min-height: 540px; overflow: hidden; border: 1px solid #e4e7ed; border-radius: 8px; background: #f7f9fc; }
.drawer-demo__toolbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 20px; background: white; border-bottom: 1px solid #ebeef5; }
.drawer-demo__toolbar strong { color: #263b56; font-size: 16px; }
.drawer-demo__toolbar p, .drawer-demo__summary p { color: #8492a6; font-size: 13px; line-height: 1.8; }
.drawer-demo__summary { padding: 32px 24px; }
.drawer-demo__summary span, .drawer-demo__badge { color: #0c50a5; font-size: 12px; }
.drawer-demo__summary h3 { color: #303133; font-size: 20px; }
.drawer-demo__badge { background: #edf4ff; padding: 4px 8px; border-radius: 10px; }
.drawer-demo__card { margin-top: 16px; padding: 20px; background: #fff; border: 1px solid #e4e7ed; border-radius: 6px; }
.drawer-demo__card h3 { font-size: 16px; margin: 0 0 8px; }
.drawer-demo__hint { font-size: 12px; color: #909399; margin-bottom: 20px; }
.drawer-demo__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.drawer-demo__grid .el-select { width: 100%; }
.drawer-demo__footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.drawer-demo__footer > span { font-size: 12px; color: #909399; }
.drawer-demo__message { margin: 0 24px; font-size: 13px; color: #0c50a5; }
@media (max-width: 768px) { .drawer-demo__grid { grid-template-columns: 1fr; gap: 0; } .drawer-demo__footer > span { display: none; } }
</style>
