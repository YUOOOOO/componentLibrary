<template>
  <div class="layout-demo">
    <div class="layout-demo__toolbar"><div><strong>项目资料</strong><p>选择一种布局打开抽屉，两种形式共用原组件。</p></div><div><el-button type="primary" size="small" @click="openDrawer(true)">页签表单</el-button><el-button size="small" @click="openDrawer(false)">无页签分区</el-button></div></div>
    <div class="layout-demo__intro"><i class="el-icon-folder-opened" /><h3>集中查看与编辑项目信息</h3><p>抽屉覆盖当前演示区域，保留页面导航。</p></div>
    <pmis-drawer-layout ref="drawer" :show.sync="open" title="项目资料" size="90%" :has-tabs="hasTabs" :tabs="tabs" :active.sync="active" @close="handleClose">
      <template #actions><span class="layout-demo__badge">本地演示</span></template>
      <template #default="slotProps">
        <div v-if="hasTabs && slotProps.active === 'basic'" class="layout-demo__card">
          <h3>基本信息</h3>
          <el-form ref="basicForm" :model="form" :rules="rules" label-position="top" size="small">
            <el-form-item label="项目名称" prop="name"><el-input v-model="form.name" placeholder="填写项目名称" maxlength="60" show-word-limit /></el-form-item>
            <div class="layout-demo__grid">
              <el-form-item label="项目类型"><el-select v-model="form.type"><el-option label="研发项目" value="rd" /><el-option label="改善项目" value="improvement" /></el-select></el-form-item>
              <el-form-item label="优先级"><el-select v-model="form.priority"><el-option label="普通" value="normal" /><el-option label="重要" value="important" /></el-select></el-form-item>
            </div>
            <el-form-item label="项目说明"><el-input v-model="form.description" type="textarea" :rows="3" placeholder="补充项目目标与交付要求" /></el-form-item>
          </el-form>
        </div>
        <div v-else-if="hasTabs" class="layout-demo__card"><h3>执行安排</h3><el-form :model="form" label-position="top" size="small"><el-form-item label="计划完成日期"><el-date-picker v-model="form.date" type="date" value-format="yyyy-MM-dd" placeholder="选择日期" /></el-form-item><el-form-item label="完成提醒"><el-switch v-model="form.remind" /></el-form-item></el-form></div>
        <template v-else>
          <pmis-collapsible-section v-model="basicExpanded" title="基本信息">
            <div class="layout-demo__section-body">
              <el-form :model="form" label-position="top" size="small">
                <el-form-item label="项目名称"><el-input v-model="form.name" placeholder="填写项目名称" /></el-form-item>
                <div class="layout-demo__grid">
                  <el-form-item label="项目类型"><el-select v-model="form.type"><el-option label="研发项目" value="rd" /><el-option label="改善项目" value="improvement" /></el-select></el-form-item>
                  <el-form-item label="优先级"><el-select v-model="form.priority"><el-option label="普通" value="normal" /><el-option label="重要" value="important" /></el-select></el-form-item>
                </div>
                <el-form-item label="项目说明"><el-input v-model="form.description" type="textarea" :rows="3" placeholder="补充项目目标与交付要求" /></el-form-item>
              </el-form>
            </div>
          </pmis-collapsible-section>

        </template>
      </template>
      <template #footer><div class="drawer-footer-buttons"><el-button size="small" @click="cancelDrawer">取消</el-button><el-button type="primary" size="small" @click="saveDemo">保存</el-button></div></template>
    </pmis-drawer-layout>
    <p v-if="message" class="layout-demo__message" role="status">{{ message }}</p>
  </div>
</template>

<script>
import PmisDrawerLayout from '@/components/pmis-drawer-layout/index.vue'
import PmisCollapsibleSection from '@/components/pmis-drawer-layout/PmisCollapsibleSection.vue'

// 演示表单不读取或修改真实项目数据
function createForm() {
  return { name: '', type: 'rd', priority: 'normal', description: '', date: '', remind: true }
}

export default {
  name: 'LibraryPmisDrawerLayoutDemo',
  components: { PmisDrawerLayout, PmisCollapsibleSection },
  // 页签、折叠状态与表单均由调用方维护
  data() {
    return {
      open: false,
      hasTabs: true,
      active: 'basic',
      basicExpanded: true,
      message: '',
      form: createForm(),
      tabs: [{ name: 'basic', label: '基本信息' }, { name: 'plan', label: '执行安排' }],
      rules: { name: [{ required: true, whitespace: true, message: '请填写项目名称', trigger: 'blur' }] }
    }
  },
  methods: {
    // 打开指定布局并重置本地数据，避免上次输入与页签残留
    openDrawer(hasTabs) {
      this.hasTabs = hasTabs
      this.active = 'basic'
      this.basicExpanded = true
      this.form = createForm()
      this.message = ''
      this.open = true
      this.$nextTick(() => { if (this.$refs.basicForm) this.$refs.basicForm.clearValidate() })
    },
    // 取消走布局组件公开入口，并由内层抽屉发出关闭通知
    cancelDrawer() { this.$refs.drawer.handleCloseClick() },
    // 接收关闭通知同步外层状态
    handleClose() { this.open = false },
    // 页签切换会卸载表单实例，保存时直接校验始终保存在父级的数据
    saveDemo() {
      if (!this.form.name.trim()) {
        this.active = 'basic'
        this.$message.warning('请填写项目名称')
        return
      }
      this.message = `已保存演示资料：${this.form.name}（未提交到服务器）`
      this.open = false
    }
  }
}
</script>

<style scoped>
.layout-demo { position: relative; min-height: 560px; overflow: hidden; background: #f7f9fc; border: 1px solid #e4e7ed; border-radius: 8px; }
.layout-demo__toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 20px; border-bottom: 1px solid #ebeef5; background: white; }
.layout-demo__toolbar strong { color: #263b56; font-size: 16px; }
.layout-demo__toolbar p, .layout-demo__intro p { color: #909399; font-size: 13px; line-height: 1.8; }
.layout-demo__intro { padding: 32px 24px; }
.layout-demo__intro > i { color: #0c50a5; font-size: 32px; }
.layout-demo__intro h3 { font-size: 18px; color: #303133; }
.layout-demo__badge { color: #0c50a5; font-size: 12px; border-radius: 12px; padding: 4px 8px; background: #edf4ff; }
.layout-demo__card, .layout-demo__section-body { padding: 16px; }
.layout-demo__section-body .el-form-item:last-child { margin-bottom: 0; }
.layout-demo__card h3 { font-size: 15px; margin: 0 0 20px; }
.layout-demo__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.layout-demo__card .el-select, .layout-demo__card .el-date-editor,
.layout-demo__section-body .el-select, .layout-demo__section-body .el-date-editor { width: 100%; }
.layout-demo__message { margin: 0 24px; font-size: 13px; color: #0c50a5; }
@media (max-width: 768px) { .layout-demo__grid { grid-template-columns: 1fr; gap: 0; } }
</style>
