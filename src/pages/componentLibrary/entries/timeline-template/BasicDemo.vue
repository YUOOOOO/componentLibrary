<template>
  <div class="timeline-demo">
    <el-radio-group v-model="scene" size="small" class="timeline-demo__switch">
      <el-radio-button label="current">进行中</el-radio-button>
      <el-radio-button label="complete">全部完成</el-radio-button>
      <el-radio-button label="plain">隐藏标题</el-radio-button>
    </el-radio-group>
    <div class="timeline-demo__viewport">
      <time-line-template
        :progress="isComplete ? 100 : 50"
        :current-step="isComplete ? milestones.length : 1"
        :list="milestones"
        :type="scene === 'plain' ? 'plain' : 'default'"
      >
        <span class="timeline-demo__extra">默认插槽：本地演示</span>
      </time-line-template>
    </div>
  </div>
</template>

<script>
import TimeLineTemplate from '@/components/TimeLineTemplate.vue'

export default {
  name: 'LibraryTimelineTemplateDemo',
  components: { TimeLineTemplate },
  // 仅维护本地展示场景，不读取或更新业务数据。
  data() {
    return { scene: 'current' }
  },
  computed: {
    // 完成场景同时更新样式索引、状态文字和标题百分比。
    isComplete() {
      return this.scene === 'complete'
    },
    // 日期、状态和立项/结项标记按源码格式传入。
    milestones() {
      return [
        { title: '项目启动', status: 4, isBuildMilestone: true, planDate: '2026-11-01', actualDate: '2026-11-01 09:00:00', baseDate: '2026-11-01' },
        { title: '方案评审', status: this.isComplete ? 4 : 0, planDate: '2026-11-20', actualDate: this.isComplete ? '2026-11-19' : null, baseDate: '2026-11-20' },
        { title: '验收交付', status: this.isComplete ? 4 : 0, isClosedMilestone: true, planDate: '2026-12-01', actualDate: this.isComplete ? '2026-12-01' : null, baseDate: '2026-12-01' }
      ]
    }
  }
}
</script>

<style scoped lang="scss">
.timeline-demo { width: 100%; min-width: 0; }
.timeline-demo__switch { margin-bottom: 20px; }
.timeline-demo__extra { color: #909399; font-size: 12px; font-weight: normal; }
</style>
