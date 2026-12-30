<template>
  <div class="echo-demo">
    <section v-for="item in cases" :key="item.id">
      <h3>{{ item.title }}</h3>
      <p>{{ item.description }}</p>
      <select-disable-echo-response-form
        v-model="item.value"
        :options="item.options"
        :label-key="item.labelKey"
        :value-key="item.valueKey"
        :multiple="item.multiple"
        :show-select-all="item.showSelectAll"
        :disabled="item.disabled"
        placeholder="请选择"
      />
    </section>
  </div>
</template>

<script>
import SelectDisableEchoResponseForm from '@/components/SelectDisableEchoResponseForm.vue'

// 使用业务默认的 name/id 字段，禁用项始终留在数据源中供名称回显
function createOptions() {
  return [
    { id: 'a', name: '可选类型 A', status: 1 },
    { id: 'b', name: '可选类型 B', status: 1 },
    { id: 'old', name: '历史类型（已停用）', status: 0 }
  ]
}

export default {
  name: 'SelectDisableEchoDemo',
  components: { SelectDisableEchoResponseForm },
  // 各场景独立持有选择值，不向业务接口发送数据
  data() {
    return {
      cases: [
        { id: 'single', title: '单选：历史禁用项回显', description: '已选停用项显示名称，但不会出现在可选列表中。可清空或改选启用项。', value: 'old', options: createOptions(), multiple: false, showSelectAll: false, disabled: false, labelKey: '', valueKey: '' },
        { id: 'multi', title: '多选：保留历史名称', description: '同时回显启用与停用项，可增选启用项或移除标签；未移除的停用项仍属于当前选中值。', value: ['a', 'old'], options: createOptions(), multiple: true, showSelectAll: false, disabled: false, labelKey: '', valueKey: '' },
        { id: 'all', title: '多选：全选与取消全选', description: '全选只写入当前全部启用项，会替换已有禁用值；取消全选清空整个数组。计数只统计启用项。', value: ['old'], options: createOptions(), multiple: true, showSelectAll: true, disabled: false, labelKey: '', valueKey: '' },
        { id: 'mapping', title: '自定义字段映射', description: '选项使用 title/code，通过 labelKey、valueKey 指定字段，不依赖默认 name/id。', value: 'legacy', options: [{ code: 'current', title: '当前岗位', enable: 1 }, { code: 'legacy', title: '历史岗位（已停用）', enable: 0 }], multiple: false, showSelectAll: false, disabled: false, labelKey: 'title', valueKey: 'code' },
        { id: 'disabled', title: '整体禁用', description: '禁止修改，但仍回显已选择的历史类型。', value: 'old', options: createOptions(), multiple: false, showSelectAll: false, disabled: true, labelKey: '', valueKey: '' }
      ]
    }
  }
}
</script>

<style scoped>
.echo-demo section + section { border-top: 1px solid #ebeef5; padding-top: 24px; margin-top: 24px; }
.echo-demo h3 { margin: 0 0 10px; font-size: 16px; }
.echo-demo p { font-size: 13px; line-height: 1.8; color: #606266; }
.echo-demo .el-select { width: 380px; max-width: 100%; }
</style>
