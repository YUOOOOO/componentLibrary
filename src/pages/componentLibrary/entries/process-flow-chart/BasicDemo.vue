<template>
  <div class="flow-demo">
    <div class="flow-demo__section">
      <h3>基础流程与状态更新</h3>
      <el-radio-group v-model="stage" size="small">
        <el-radio-button label="review">审批中</el-radio-button>
        <el-radio-button label="complete">已完成</el-radio-button>
      </el-radio-group>
      <process-flow-chart :nodes="basicNodes" :edges="basicEdges" />
    </div>
    <div class="flow-demo__section">
      <h3>条件分支</h3>
      <p>一个节点存在多条出边时，组件自动插入菱形网关。连线文字通过 label 传入。</p>
      <process-flow-chart :nodes="branchNodes" :edges="branchEdges" />
    </div>
    <div class="flow-demo__section">
      <h3>空数据</h3>
      <process-flow-chart :nodes="[]" :edges="[]" />
    </div>
  </div>
</template>

<script>
import ProcessFlowChart from '@/components/process-flow-chart/index.vue'

export default {
  name: 'LibraryProcessFlowChartDemo',
  components: { ProcessFlowChart },
  // 独立维护本地演示状态，不加载或修改真实审批数据。
  data() {
    return {
      stage: 'review',
      branchNodes: [
        { id: 'branch-start', name: '开始', kind: 'start', status: 'done' },
        { id: 'branch-review', name: '审批', status: 'done' },
        { id: 'branch-pass', name: '执行', status: 'current' },
        { id: 'branch-reject', name: '退回修改', status: 'pending' },
        { id: 'branch-end', name: '结束', kind: 'end', status: 'pending' }
      ],
      branchEdges: [
        { source: 'branch-start', target: 'branch-review', status: 'done' },
        { source: 'branch-review', target: 'branch-pass', label: '通过', status: 'current' },
        { source: 'branch-review', target: 'branch-reject', label: '退回', status: 'pending' },
        { source: 'branch-pass', target: 'branch-end', status: 'pending' },
        { source: 'branch-reject', target: 'branch-end', status: 'pending' }
      ]
    }
  },
  computed: {
    // 由调用方计算节点状态，模拟业务数据更新后重新渲染。
    basicNodes() {
      const complete = this.stage === 'complete'
      return [
        { id: 'start', name: '开始', type: 0, status: 'done' },
        { id: 'review', name: '审批', status: complete ? 'done' : 'current' },
        { id: 'end', name: '结束', type: 4, status: complete ? 'done' : 'pending' }
      ]
    },
    // 连线状态独立传入，组件不会根据两端节点自动推导。
    basicEdges() {
      const complete = this.stage === 'complete'
      return [
        { source: 'start', target: 'review', status: complete ? 'done' : 'current' },
        { source: 'review', target: 'end', status: complete ? 'done' : 'pending' }
      ]
    }
  }
}
</script>

<style scoped>
.flow-demo__section + .flow-demo__section { margin-top: 24px; padding-top: 20px; border-top: 1px solid #ebeef5; }
.flow-demo h3 { margin: 0 0 12px; color: #303133; font-size: 15px; }
.flow-demo p { margin: 0 0 12px; color: #606266; font-size: 13px; line-height: 1.8; }
.flow-demo .el-radio-group { margin-bottom: 12px; }
</style>
