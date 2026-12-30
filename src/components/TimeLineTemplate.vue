<template>
  <div class="milestone-steps">
    <div class="title" v-if="type === 'default'">
      <div class="title-text">
        <span>里程碑时间轴 {{ progress }}%</span>
      </div>
      <slot></slot>
    </div>
    <div class="steps-content">
      <div class="milestone-timeline">
        <div v-for="(item, index) in list"
             :key="index"
             class="milestone-item"
             :class="{
               'is-completed': currentStep > index,
               'is-current': currentStep === index,
             }">
          <div class="milestone-title">
            <span>{{ item.title }}
              <span class="milestone-tag" v-if="item.isBuildMilestone">（立项）</span>
              <span class="milestone-tag" v-else-if="item.isClosedMilestone">（结项）</span>
            </span>
          </div>
          <div class="milestone-dot"></div>
          <div class="milestone-status">
            <span>{{ item.status==4?'完成':'未完成' }}</span>
          </div>
          <div class="milestone-times">
            <div class="time-item" v-if="item.actualDate">
              <span class="label">完成：</span>
              <span class="value">{{ formatDate(item.actualDate)   || '--' }}</span>
            </div>
            <div class="time-item" v-if="item.planDate">
              <span class="label">计划：</span>
              <span class="value">{{ formatDate(item.planDate) || '--' }}</span>
            </div>
            <div class="time-item" v-if="item.baseDate">
              <span class="label">基线：</span>
              <span class="value">{{ formatDate(item.baseDate) || '--' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TimeLineTemplate',
  props: {
    progress: {
      type: Number,
      default: 0
    },
    currentStep: {
      type: Number,
      default: 0
    },
    list: {
      type: Array,
      default: () => []
    },
    buttons: {
      type: Array,
      default: () => []
    },
    type: {
      type: String,
      default: 'default'
    }
  },
  data() {
    return {
    }
  },
  computed: {
  },
  methods: {
    // 时间格式化
    formatDate(date) {
      if (date) {
        return date.split(' ')[0]
      }
      return '--'
    }
  }
}
</script>

<style lang="scss" scoped>
.milestone-steps {
  min-width: 0;
  color: #25334b;
  .title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 14px;
    font-weight: 700;
    color: #0c50a5;
  }
}

.steps-content {
  overflow-x: auto;
  padding: 24px 0 12px;
}

.milestone-timeline {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(148px, 1fr);
  min-width: 100%;
  width: max-content;
}

.milestone-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #586881;
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;

  .milestone-title {
    padding: 0 6px;
    > span {
      display: block;
      padding: 0 12px;
      line-height: 26px;
      border-radius: 13px;
      font-weight: 600;
      background: #edf1f6;
      color: #42536b;
    }
  }

  .milestone-dot {
    position: relative;
    margin: 24px 0 10px;
    width: 14px;
    height: 14px;
    box-sizing: border-box;
    background: white;
    border: 3px solid #96a7bd;
    border-radius: 50%;
    z-index: 1;
  }

  // 从本节点中心连到下一节点中心，文字和日期保持正常文档流。
  &:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 50%;
    top: 55px;
    width: 100%;
    height: 4px;
    background: #bcc9da;
  }

  .milestone-status { font-weight: 600; margin-bottom: 4px; }
  .milestone-times { font-variant-numeric: tabular-nums; }
  .time-item { line-height: 21px; }

  &.is-completed {
    &::after, .milestone-title > span { background: #0c50a5; }
    .milestone-title > span { color: white; }
    .milestone-dot { background: #0c50a5; border-color: #0c50a5; }
    .milestone-status { color: #0c50a5; }
  }

  &.is-current {
    .milestone-title > span { color: #0c50a5; background: #e6f0ff; }
    .milestone-dot {
      border-color: #0c50a5;
      box-shadow: 0 0 0 4px rgba(12, 80, 165, .13);
      &::before {
        content: '';
        position: absolute;
        bottom: 10px;
        left: 2px;
        width: 22px;
        height: 22px;
        background: url("@/assets/images/flag.png") center / contain no-repeat;
      }
    }
  }
}
</style>
