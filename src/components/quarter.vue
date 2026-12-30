<template>
  <!--季度时间类型组件-->
  <div class="quarter-picker" v-clickoutside="closeBox">
    <i style="font-size: 16px; color: #c0c4cc" class="el-icon-date"></i>
    <el-input
      @blur="handleBlur"
      @focus="handleFocus"
      @clear="handleClear"
      v-model.trim="quarterTime"
      size="mini"
      clearable
      placeholder="请选择季度"
    ></el-input>
    <!-- 选项 -->
    <div v-if="isOpen" class="mark_box el-picker-panel el-date-picker el-popper">
      <div class="el-date-picker__header el-date-picker__header--bordered">
        <button @click="prev" class="el-picker-panel__icon-btn el-date-picker__prev-btn el-icon-d-arrow-left"></button>
        <span class="el-date-picker__header-label">{{ year }}年</span>
        <button @click="next" class="el-picker-panel__icon-btn el-date-picker__next-btn el-icon-d-arrow-right"></button>
      </div>
      <div class="mark_content" @click="handleSelect">
        <div class="text_box" :class="{ active: active == 1 }" data-id="1">第一季度</div>
        <div class="text_box" :class="{ active: active == 2 }" data-id="2">第二季度</div>
        <div class="text_box" :class="{ active: active == 3 }" data-id="3">第三季度</div>
        <div class="text_box" :class="{ active: active == 4 }" data-id="4">第四季度</div>
      </div>
    </div>
  </div>
</template>

<script>
import Clickoutside from 'element-ui/src/utils/clickoutside';
import moment from 'moment';
export default {
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    initialYear: {
      type: Number,
      default: null,
    },
    initialQuarter: {
      type: Number,
      default: null,
    },
  },
  directives: {
    Clickoutside,
  },
  data() {
    return {
      year: moment().format('YYYY'),
      quarterTime: null,
      isOpen: false,
      active: null,
      selectedYear: null, // 记录选中季度时的年份
      selectedQuarter: null, // 记录选中的季度
    };
  },
  created() {
    if (this.initialYear && this.initialQuarter) {
      // 如果传入了初始年份和季度，使用这些值
      this.updateFromProps(this.initialYear, this.initialQuarter);
    } else {
      // 如果没有传入值，默认设置为当前季度
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      const currentQuarter = Math.ceil(currentMonth / 3);

      this.year = currentYear.toString();
      this.active = currentQuarter;
      this.selectedYear = currentYear; // 记录选中的年份
      this.selectedQuarter = currentQuarter; // 记录选中的季度

      // 设置显示文本
      const quarterTexts = ['第一季度', '第二季度', '第三季度', '第四季度'];
      this.quarterTime = quarterTexts[currentQuarter - 1];

      // 计算日期范围
      let startMonth, endMonth;
      if (currentQuarter === 1) {
        startMonth = '01';
        endMonth = '03';
      } else if (currentQuarter === 2) {
        startMonth = '04';
        endMonth = '06';
      } else if (currentQuarter === 3) {
        startMonth = '07';
        endMonth = '09';
      } else {
        startMonth = '10';
        endMonth = '12';
      }

      const startDate = moment(`${currentYear}-${startMonth}`).startOf('month').format('YYYY-MM-DD');
      const endDate = moment(`${currentYear}-${endMonth}`).endOf('month').format('YYYY-MM-DD');

      // 触发事件通知父组件
      this.$emit('input', [startDate, endDate]);
      this.$nextTick(() => {
        this.$emit('change', [startDate, endDate], currentYear, currentQuarter);
      });
    }
  },
  watch: {
    // 监听 initialYear 和 initialQuarter 的变化
    initialYear(newYear) {
      if (newYear && this.initialQuarter) {
        this.updateFromProps(newYear, this.initialQuarter);
      } else if (newYear === null && this.initialQuarter === null) {
        // 当两个 props 都为 null 时，清空选择
        this.clearSelection();
      }
    },
    initialQuarter(newQuarter) {
      if (this.initialYear && newQuarter) {
        this.updateFromProps(this.initialYear, newQuarter);
      } else if (this.initialYear === null && newQuarter === null) {
        // 当两个 props 都为 null 时，清空选择
        this.clearSelection();
      }
    },
  },
  methods: {
    // 从 props 更新组件状态
    updateFromProps(year, quarter) {
      this.year = year.toString();
      this.active = quarter;
      this.selectedYear = year;
      this.selectedQuarter = quarter;

      const quarterTexts = ['第一季度', '第二季度', '第三季度', '第四季度'];
      this.quarterTime = quarterTexts[quarter - 1];

      // 计算日期范围
      let startMonth, endMonth;
      if (quarter === 1) {
        startMonth = '01';
        endMonth = '03';
      } else if (quarter === 2) {
        startMonth = '04';
        endMonth = '06';
      } else if (quarter === 3) {
        startMonth = '07';
        endMonth = '09';
      } else {
        startMonth = '10';
        endMonth = '12';
      }

      const startDate = moment(`${year}-${startMonth}`).startOf('month').format('YYYY-MM-DD');
      const endDate = moment(`${year}-${endMonth}`).endOf('month').format('YYYY-MM-DD');

      this.$emit('input', [startDate, endDate]);
      this.$emit('change', [startDate, endDate], year, quarter);
    },
    // 清空选择
    clearSelection() {
      this.active = null;
      this.quarterTime = null;
      this.selectedYear = null;
      this.selectedQuarter = null;
      this.year = new Date().getFullYear().toString();

      this.$emit('input', null);
      this.$emit('change', null, null, null);
    },
    prev() {
      this.year = this.year * 1 - 1;
      // 切换年份时，检查是否与选中年份匹配
      if (this.selectedYear && this.year == this.selectedYear) {
        this.active = this.selectedQuarter;
      } else {
        this.active = null;
      }
    },
    next() {
      this.year = this.year * 1 + 1;
      // 切换年份时，检查是否与选中年份匹配
      if (this.selectedYear && this.year == this.selectedYear) {
        this.active = this.selectedQuarter;
      } else {
        this.active = null;
      }
    },
    handleFocus() {
      this.isOpen = true;
    },
    handleBlur() {
      // 如果有选中的年份和季度，恢复显示
      if (this.selectedYear && this.selectedQuarter) {
        // 检查当前年份是否与选中年份匹配
        if (parseInt(this.year) === this.selectedYear) {
          this.active = this.selectedQuarter;
          const quarterTexts = ['第一季度', '第二季度', '第三季度', '第四季度'];
          this.quarterTime = quarterTexts[this.selectedQuarter - 1];
        } else {
          // 如果年份不匹配，不显示选中状态，但保留显示文本
          this.active = null;
        }
      } else if (this.value && this.value[0]) {
        // 如果有传入的 value，根据 value 设置显示
        const month = moment(this.value[0]).format('MM');
        if (parseInt(month) < 4) {
          this.active = 1;
          this.quarterTime = '第一季度';
        } else if (parseInt(month) < 7 && parseInt(month) > 3) {
          this.active = 2;
          this.quarterTime = '第二季度';
        } else if (parseInt(month) < 10 && parseInt(month) > 6) {
          this.active = 3;
          this.quarterTime = '第三季度';
        } else {
          this.active = 4;
          this.quarterTime = '第四季度';
        }
      }
    },
    closeBox() {
      this.isOpen = false;
    },
    // 选择季度
    handleSelect(event) {
      // 获取被点击的子元素
      const clickedElement = event.target;
      // 判断点击的是否为子元素
      if (clickedElement.classList.contains('text_box')) {
        // 获取子元素的数据
        const dataId = clickedElement.dataset.id;
        this.active = dataId;
        let start = null;
        let end = null;
        if (dataId == 1) {
          start = moment(`${this.year}-01`).startOf('month').format('YYYY-MM-DD');
          end = moment(`${this.year}-03`).endOf('month').format('YYYY-MM-DD');
          this.quarterTime = '第一季度';
        } else if (dataId == 2) {
          start = moment(`${this.year}-04`).startOf('month').format('YYYY-MM-DD');
          end = moment(`${this.year}-06`).endOf('month').format('YYYY-MM-DD');
          this.quarterTime = '第二季度';
        } else if (dataId == 3) {
          start = moment(`${this.year}-07`).startOf('month').format('YYYY-MM-DD');
          end = moment(`${this.year}-09`).endOf('month').format('YYYY-MM-DD');
          this.quarterTime = '第三季度';
        } else {
          start = moment(`${this.year}-10`).startOf('month').format('YYYY-MM-DD');
          end = moment(`${this.year}-12`).endOf('month').format('YYYY-MM-DD');
          this.quarterTime = '第四季度';
        }
        // 记录选中的年份和季度
        this.selectedYear = parseInt(this.year);
        this.selectedQuarter = parseInt(dataId);

        this.$emit('input', [start, end]);
        // 传递日期范围、年份和季度值
        this.$emit('change', [start, end], parseInt(this.year), parseInt(dataId));
        this.isOpen = false;
      }
    },
    // 清空选择日期
    handleClear() {
      this.$emit('input', null);
      this.$emit('change', null, null, null);
      this.active = null;
      this.selectedYear = null;
      this.selectedQuarter = null;
    },
  },
};
</script>
<style lang="scss" scoped>
.quarter-picker {
  min-width: 160px;
  height: 32px;
  border: 1px solid #e7e9f1;
  background-color: #ffffff;
  display: flex;
  align-items: center;
  padding: 0 5px;
  position: relative;
}
.mark_box {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  box-sizing: border-box;
  width: 100%;
  height: auto;
  z-index: 999;
}
.mark_content {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  padding: 10px;
  .text_box {
    padding: 5px;
    white-space: nowrap;
    border-radius: 4px;
    &:hover { background: #ecf5ff; }
    text-align: center;
    cursor: pointer;
    color: #606266;
  }
  .active {
    font-weight: 600;
    color: #409eff;
  }
}
::v-deep .el-input--mini .el-input__inner {
  border: none !important;
  padding: 0;
  padding-left: 5px;
}
</style>
