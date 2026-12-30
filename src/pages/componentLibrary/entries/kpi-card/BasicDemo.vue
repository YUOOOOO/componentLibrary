<template>
  <div class="card-demo">
    <section>
      <h3>基本信息卡片</h3>
      <p>使用 title 设置标题，正文通过默认插槽填充。</p>
      <kpi-card title="项目信息">
        <dl class="card-demo__details">
          <div><dt>项目名称</dt><dd>组件展示示例</dd></div>
          <div><dt>项目类型</dt><dd>研发项目</dd></div>
          <div><dt>当前状态</dt><dd><el-tag size="small" type="success">进行中</el-tag></dd></div>
          <div><dt>备注</dt><dd>仅展示本地示例信息，不对应真实项目。</dd></div>
        </dl>
      </kpi-card>
    </section>
    <section>
      <h3>自定义标题与操作区</h3>
      <p>title 插槽替换默认标题；actions 插槽放置按钮，事件由当前页面处理。</p>
      <kpi-card>
        <template #title>
          <div class="card-demo__title"><i class="el-icon-edit-outline" /><span>任务说明</span><el-tag size="mini" type="info">示例</el-tag></div>
        </template>
        <template #actions>
          <el-button type="text" size="small" @click="toggleEditing">{{ editing ? '完成编辑' : '编辑内容' }}</el-button>
        </template>
        <el-form v-if="editing" label-position="top" size="small">
          <el-form-item label="任务名称"><el-input v-model="form.name" maxlength="60" placeholder="填写任务名称" /></el-form-item>
          <el-form-item label="任务说明"><el-input v-model="form.description" type="textarea" :rows="3" maxlength="200" placeholder="填写任务说明" /></el-form-item>
        </el-form>
        <dl v-else class="card-demo__details">
          <div><dt>任务名称</dt><dd>{{ form.name || '未填写' }}</dd></div>
          <div><dt>任务说明</dt><dd>{{ form.description || '未填写' }}</dd></div>
        </dl>
      </kpi-card>
    </section>
  </div>
</template>

<script>
import KpiCard from '@/components/kpi-drawer/KpiCard.vue'

export default {
  name: 'LibraryKpiCardDemo',
  components: { KpiCard },
  // 操作区的编辑状态和内容由示例页面维护，卡片本身不保存数据
  data() {
    return {
      editing: false,
      form: { name: '完善组件使用说明', description: '展示标题、操作区和正文三个插槽的组合用法。' }
    }
  },
  methods: {
    // 切换本地表单与只读内容，不调用业务接口
    toggleEditing() {
      this.editing = !this.editing
    }
  }
}
</script>

<style scoped>
.card-demo > section + section { margin-top: 28px; padding-top: 24px; border-top: 1px solid #ebeef5; }
.card-demo > section > h3 { margin: 0 0 10px; font-size: 16px; color: #303133; }
.card-demo > section > p { color: #606266; font-size: 13px; line-height: 1.8; }
.card-demo__details { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px; margin: 0; }
.card-demo__details dt { margin-bottom: 8px; color: #909399; font-size: 12px; }
.card-demo__details dd { margin: 0; color: #303133; font-size: 14px; line-height: 1.8; overflow-wrap: anywhere; white-space: pre-wrap; }
.card-demo__title { display: flex; align-items: center; gap: 8px; color: #36414f; font-size: 15px; font-weight: 600; }
.card-demo__title > i { color: #0c50a5; font-size: 18px; }
@media (max-width: 768px) { .card-demo__details { grid-template-columns: 1fr; } }
</style>
