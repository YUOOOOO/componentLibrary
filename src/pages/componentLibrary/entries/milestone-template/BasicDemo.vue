<template>
  <div class="milestone-demo">
    <el-radio-group v-model="scene" size="small">
      <el-radio-button label="normal">正常推进</el-radio-button>
      <el-radio-button label="overdue">计划延期</el-radio-button>
      <el-radio-button label="add">新增模式</el-radio-button>
    </el-radio-group>
    <p>快照日期：{{ snapshotDate }}；项目开始：2026-11-01</p>
    <div class="milestone-demo__chart">
      <milestone-template
        :key="scene"
        :node-data="nodes"
        :is-add-mode="scene === 'add'"
        project-start-date="2026-11-01"
        :create-time="snapshotDate"
        @update:progress="handleProgress"
      />
    </div>
    <p v-if="scene !== 'add'">组件回传进度：<strong>{{ progress }}%</strong></p>
    <p v-else>新增模式清除完成状态与实际日期，仅展示计划节点；不将回传数值作为业务完成率。</p>
  </div>
</template>

<script>
import MilestoneTemplate from '@/components/MilestoneTemplate.vue'

export default {
  name: 'LibraryMilestoneTemplateDemo',
  components: { MilestoneTemplate },
  // 使用固定快照日期，避免演示随系统日期变化。
  data() {
    return { scene: 'normal', progress: 0 }
  },
  computed: {
    // 延期示例只改变观察日期，不修改实际业务记录。
    snapshotDate() {
      return this.scene === 'overdue' ? '2026-12-05' : '2026-11-25'
    },
    // 传入业务节点即可，组件会自动补充项目开始节点。
    nodes() {
      return [
        { title: '设计完成', status: 4, planDate: '2026-11-15', actualDate: '2026-11-14', baseDate: '2026-11-15', baseProgressDeviation: 0, planProgressDeviation: -1 },
        { title: '开发完成', status: 0, planDate: '2026-12-01', actualDate: null, baseDate: '2026-12-01', baseProgressDeviation: 0, planProgressDeviation: 0 },
        { title: '项目交付', status: 0, planDate: '2026-12-15', actualDate: null, baseDate: '2026-12-15', baseProgressDeviation: 0, planProgressDeviation: 0 }
      ]
    }
  },
  methods: {
    // 展示组件实际回传的进度，不自行模拟计算结果。
    handleProgress(value) {
      this.progress = value
    }
  }
}
</script>

<style scoped>
.milestone-demo > p { color: #606266; font-size: 13px; line-height: 1.8; }
.milestone-demo__chart { position: relative; width: 100%; overflow-x: auto; }
.milestone-demo__chart > div { box-sizing: border-box; min-width: 548px; }
</style>
