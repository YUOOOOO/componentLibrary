<template>
  <div class="quarter-demo">
    <section>
      <h3>默认当前季度</h3>
      <p>未指定初始年月时，组件自动选择当前季度，并回传日期范围。</p>
      <div class="quarter-demo__picker"><quarter v-model="currentRange" @change="handleCurrentChange" /></div>
      <p class="quarter-demo__result">{{ currentLabel }}</p>
    </section>
    <section>
      <h3>指定初始季度</h3>
      <p>通过 initialYear 和 initialQuarter 同时指定初始季度；下面以 2024 年第一季度为例。</p>
      <div class="quarter-demo__picker"><quarter v-model="presetRange" :initial-year="2024" :initial-quarter="1" @change="handlePresetChange" /></div>
      <p class="quarter-demo__result">{{ presetLabel }}</p>
    </section>
  </div>
</template>

<script>
import Quarter from '@/components/quarter.vue'

// 将原组件的三个 change 参数转换为易读结果，清空时不显示旧值
function describeQuarter(range, year, quarter) {
  return range ? `${year} 年第 ${quarter} 季度：${range[0]} 至 ${range[1]}` : '未选择季度'
}

export default {
  name: 'LibraryQuarterDemo',
  components: { Quarter },
  // 两个实例独立接收初始化和用户选择产生的日期范围
  data() {
    return { currentRange: [], presetRange: [], currentLabel: '', presetLabel: '' }
  },
  methods: {
    // 接收默认实例的日期范围、年份、季度（清空时均为 null）
    handleCurrentChange(range, year, quarter) {
      this.currentLabel = describeQuarter(range, year, quarter)
    },
    // 接收指定初始季度实例的最新选择，不用事件值反写 initial props
    handlePresetChange(range, year, quarter) {
      this.presetLabel = describeQuarter(range, year, quarter)
    }
  }
}
</script>

<style scoped>
.quarter-demo section + section { margin-top: 28px; padding-top: 24px; border-top: 1px solid #ebeef5; }
.quarter-demo h3 { margin: 0 0 10px; font-size: 16px; }
.quarter-demo p { color: #606266; font-size: 13px; line-height: 1.8; }
.quarter-demo__picker { width: 280px; max-width: 100%; margin: 16px 0; }
.quarter-demo__result { min-height: 24px; }
</style>
