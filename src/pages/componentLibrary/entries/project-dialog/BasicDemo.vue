<template>
  <div class="dialog-demo">
    <el-button type="primary" @click="openDialog">打开通用弹窗</el-button>
    <project-dialog
      :visible="open"
      :partial="false"
      :fixed-width="720"
      :show-max-button="true"
      title="新建任务 · 表单演示"
      confirm-button-text="保存"
      cancel-button-text="取消"
      @close="handleClose"
      @submit="handleSubmit"
    >
      <div class="task-demo">
        <div class="task-demo__intro">
          <div class="task-demo__icon"><i class="el-icon-document-add" /></div>
          <div><h3>填写任务信息</h3><p>清晰描述任务目标，安排负责人和计划时间。</p></div>
          <span class="task-demo__badge">本地演示</span>
        </div>
        <el-form ref="taskForm" :model="form" :rules="rules" label-position="top" class="task-demo__form">
          <div class="task-demo__heading"><span>01</span><h4>基本信息</h4></div>
          <el-form-item label="任务名称" prop="name">
            <el-input v-model="form.name" maxlength="60" show-word-limit placeholder="例如：完成项目需求评审" />
          </el-form-item>
          <div class="task-demo__grid">
            <el-form-item label="任务类型" prop="type">
              <el-select v-model="form.type" placeholder="选择任务类型"><el-option label="需求分析" value="requirement" /><el-option label="开发任务" value="development" /><el-option label="测试验证" value="testing" /></el-select>
            </el-form-item>
            <el-form-item label="优先级">
              <el-radio-group v-model="form.priority" size="small"><el-radio-button label="normal">普通</el-radio-button><el-radio-button label="important">重要</el-radio-button><el-radio-button label="urgent">紧急</el-radio-button></el-radio-group>
            </el-form-item>
          </div>
          <div class="task-demo__heading"><span>02</span><h4>执行安排</h4></div>
          <div class="task-demo__grid">
            <el-form-item label="负责人" prop="owner">
              <el-select v-model="form.owner" placeholder="选择示例负责人"><el-option label="示例成员 A" value="a" /><el-option label="示例成员 B" value="b" /></el-select>
            </el-form-item>
            <el-form-item label="计划完成日期" prop="dueDate">
              <el-date-picker v-model="form.dueDate" type="date" value-format="yyyy-MM-dd" placeholder="选择完成日期" />
            </el-form-item>
          </div>
          <el-form-item label="任务说明">
            <el-input v-model="form.description" type="textarea" :rows="3" maxlength="300" show-word-limit placeholder="补充任务范围、交付物或验收要求" />
          </el-form-item>
          <div class="task-demo__reminder"><div><strong>完成提醒</strong><p>示例开关，仅演示表单交互，不发送通知。</p></div><el-switch v-model="form.remind" /></div>
        </el-form>
      </div>
      <template #cc-dialog-footer><span class="task-demo__footer"><i class="el-icon-info" /> 演示数据仅保存在当前页面，不会创建真实任务</span></template>
    </project-dialog>
    <p v-if="message" role="status">{{ message }}</p>
  </div>
</template>

<script>
import ProjectDialog from '@/components/Dialog.vue'

// 每次打开使用独立空白表单，示例不接入业务数据
function createForm() {
  return { name: '', type: '', priority: 'normal', owner: '', dueDate: '', description: '', remind: true }
}

export default {
  name: 'LibraryProjectDialogDemo',
  components: { ProjectDialog },
  // 仅维护本地演示字段和必填规则
  data() {
    return {
      open: false,
      message: '',
      form: createForm(),
      rules: {
        name: [{ required: true, whitespace: true, message: '请填写任务名称', trigger: 'blur' }],
        type: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
        owner: [{ required: true, message: '请选择负责人', trigger: 'change' }],
        dueDate: [{ required: true, message: '请选择计划完成日期', trigger: 'change' }]
      }
    }
  },
  methods: {
    // 打开弹窗并清除上次演示内容与校验提示
    openDialog() {
      this.form = createForm()
      this.message = ''
      this.open = true
      this.$nextTick(() => {
        if (this.$refs.taskForm) this.$refs.taskForm.clearValidate()
      })
    },
    // 取消及右上角关闭共用同一显示状态
    handleClose() {
      this.open = false
    },
    // 父页面执行表单校验，校验成功后仅显示本地保存提示
    handleSubmit() {
      this.$refs.taskForm.validate(valid => {
        if (!valid) return
        this.message = `已保存演示任务：${this.form.name}（未提交到服务器）`
        this.open = false
      })
    }
  }
}
</script>

<style scoped>
.dialog-demo > p { font-size: 13px; line-height: 1.8; color: #606266; }
.task-demo { padding: 4px 24px 12px; }
.task-demo__intro { display: flex; align-items: center; gap: 12px; padding: 18px; margin-bottom: 22px; background: #f0f5fc; border: 1px solid #e1eaf7; border-radius: 8px; }
.task-demo__icon { display: flex; justify-content: center; align-items: center; flex: 0 0 40px; height: 40px; background: #dce9fa; color: #0c50a5; border-radius: 10px; font-size: 22px; }
.task-demo__intro h3 { margin: 0 0 6px; font-size: 16px; color: #24344d; }
.task-demo__intro p { margin: 0; font-size: 12px; color: #687990; line-height: 1.6; }
.task-demo__badge { margin-left: auto; white-space: nowrap; border: 1px solid #bfd3ee; color: #0c50a5; border-radius: 12px; padding: 3px 9px; font-size: 11px; }
.task-demo__heading { display: flex; align-items: center; gap: 8px; margin: 4px 0 16px; }
.task-demo__heading span { color: #0c50a5; font-size: 11px; background: #edf3fa; border-radius: 4px; padding: 4px 6px; }
.task-demo__heading h4 { margin: 0; font-size: 14px; color: #303133; }
.task-demo__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.task-demo__grid .el-select, .task-demo__grid .el-date-editor { width: 100%; }
.task-demo__reminder { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border: 1px solid #ebeef5; border-radius: 6px; }
.task-demo__reminder strong { font-size: 13px; font-weight: 500; color: #303133; }
.task-demo__reminder p { margin: 5px 0 0; color: #909399; font-size: 12px; line-height: 1.6; }
.task-demo__footer { font-size: 12px; color: #909399; }
@media (max-width: 768px) { .task-demo { padding: 4px 12px 12px; } .task-demo__grid { grid-template-columns: 1fr; gap: 0; } .task-demo__badge { display: none; } }
</style>
