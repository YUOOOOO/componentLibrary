<template>
  <div style="clear: both; width: 100%; padding: 52px 62px 0px; overflow-y: auto;">
    <cc-milestone :height="150" :data-list="processedNodeData" @call-back="handleCallBack" @get-data="handleGetData"
      :style="{ minWidth: (Math.max(0, processedNodeData.length - 1) * 128 + 40) + 'px', boxSizing: 'border-box' }">
      <!-- 扩展内容自定义 -->
      <template v-slot:milestone-extend="slotProps">
        <div class="milestone-extend-wrap"
          v-if="!isAddMode && slotProps.data.nodeStatus === 'doing' && slotProps.data.percent != null">
          <div class="milestone-extend-content">
            <span class="milestone-extend-lines" :style="{ width: slotProps.data.percent+'%' }"></span>
            <div class="extend-line" :style="{ left: slotProps.data.percent+'%' }"></div>
            <div class="extend-date" :style="{ left: `calc(${slotProps.data.percent}% - 40px)` }">NOW:{{ createTime ? $moment(createTime).format('YYYY.MM.DD') : $moment().format('YYYY.MM.DD') }}</div>
          </div>
        </div>
        <!-- 文本自定义 -->
        <div class="custom-node-text" v-if="slotProps.data.type != 'start'">
          <el-popover placement="top" width="200" trigger="hover" popper-class="milestone-flag-popover">
            <div class="popover-content">
              <div class="popover-title">进度偏差</div>
              <div class="popover-item" v-if="type != 'son'">实际-基线进度偏差：{{ slotProps.data.baseProgressDeviation == 0 ? 0 : (slotProps.data.baseProgressDeviation || '--') }}</div>
              <div class="popover-item">实际-计划进度偏差：{{ slotProps.data.planProgressDeviation == 0 ? 0 : (slotProps.data.planProgressDeviation || '--') }}</div>
            </div>
            <div class="item-node-text" slot="reference">
              <div class="node-text-default">
                <span class="node-text-name">{{ slotProps.data.textName }}</span>
              </div>
            </div>
          </el-popover>
        </div>
      </template>
      <!-- 旗帜自定义 -->
      <template v-slot:milestone-flag="slotProps">
        <el-popover placement="top" width="200" trigger="hover" popper-class="milestone-flag-popover">
          <div class="popover-content">
            <div class="popover-title">进度偏差</div>
            <div class="popover-item" v-if="type != 'son'">实际-基线进度偏差：{{ slotProps.data.baseProgressDeviation == 0 ? 0 : (slotProps.data.baseProgressDeviation || '--')}}</div>
            <div class="popover-item">实际-计划进度偏差：{{ slotProps.data.planProgressDeviation == 0 ? 0 : (slotProps.data.planProgressDeviation || '--') }}</div>
          </div>
          <div slot="reference" class="custom-flag" :style="{ visibility:slotProps.data.index == 0?'hidden':'visible' }">
            <span class="milestone-flag-icon">
              <i class="icon-flag el-icon-s-flag"></i>
            </span>
          </div>
        </el-popover>
      </template>
    </cc-milestone>
  </div>
</template>
<script>
import CcMilestone from '@/components/cc-milestone/index.vue'
import { getDayWeeksDuration } from '@frame/utils/time'

export default {
  name: 'MilestoneTemplate',
  components: {
    CcMilestone
  },
  props: {
    nodeData: {
      type: Array,
      default: () => []
    },
    isAddMode: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: ''
    },
    projectStartDate: {
      type: String,
      default: ''
    },
    createTime: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      processedNodeData: [],
      milestoneProgress: 0
    }
  },
  watch: {
    nodeData: {
      handler(newVal) {
        if (newVal && newVal.length) {
          // 创建深拷贝，避免直接修改 prop
          const dataCopy = JSON.parse(JSON.stringify(newVal));
          if (this.isAddMode) {
            dataCopy.forEach(item => {
              item.actualDate = null
              item.nodeStatusExtend = ''
              item.status = 0
              item.exDay = 0
              item.nodeClass = ''
              item.nodeStatus = ''
            })
          }
          this.handleInit(dataCopy)
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    handleCallBack(data) {
      this.$emit('call-back', data)
    },
    handleGetData(data) {
      this.$emit('get-data', data)
    },
    handleInit(resData) {
      this.$nextTick(() => {
        const date = this.projectStartDate ? this.$moment(this.projectStartDate).format('YYYY-MM-DD') : '--'
        // 当前时间取值：在快照记录页面取快照时间，在里程碑详情页面去当前时间
        const nowDate = this.createTime ? this.$moment(this.createTime).format('YYYY-MM-DD') : this.$moment().format('YYYY-MM-DD')
        const startNode = {
          title: '',
          status: 4,
          actualDate: date,
          planDate: date,
          type: 'start'
        }
        this.processedNodeData = [startNode, ...(resData || [])]
        let currentPercent = 0 // 当前进行中的进度
        // 找到最后一个状态为4(完成)的里程碑的索引
        // const lastFinshIndex = this.processedNodeData.findLastIndex(item => item.status == 4)
        const lastFinshIndex = this.processedNodeData.map(item => item.status).lastIndexOf(4)
        this.processedNodeData.map((item, index) => {
          item.index = index
          item.textName = item.title || '--'
          item.statusName = item.type == 'start' ? '' : item.status == 4 ? '完成' : '未完成' // 开始节点不需要显示状态
          item.actualDate = item.actualDate ? item.actualDate.split(' ')[0] : null
          item.baseDate = item.baseDate ? item.baseDate.split(' ')[0] : ''
          item.planDate = item.planDate ? item.planDate.split(' ')[0] : ''
          item.nodeFlagClick = true // 节点标识可回调
          if (!this.isAddMode) {
            // 控制节点进度颜色
            if (item.status == 4) {
              item.nodeClass = 'active'
              item.nodeStatus = 'finish'
              if (lastFinshIndex == index) {
                // 设置最后一个status:4节点为进行中
                this.processedNodeData[index].nodeClass = 'active active-doing'
                this.processedNodeData[index].nodeStatus = 'doing'
              }
            }
            // 设置节点的进度延期、完成、进行中状态
            if (index < lastFinshIndex) {
              if (item.actualDate) {
                if (new Date(item.actualDate) > new Date(item.planDate)) {
                  // 当前节点的实际时间大于计划时间，则进度为延期
                  item.nodeClass = 'active warn'
                  item.nodeStatus = 'finish'
                  item.exDay = getDayWeeksDuration(item.actualDate, item.planDate)
                } else if (new Date(item.actualDate) < new Date(item.planDate)) {
                  // 当前节点的实际时间小于计划时间，则进度为完成
                  item.nodeClass = 'active'
                  item.nodeStatus = 'finish'
                }
              }
            }
            if (index == lastFinshIndex && this.processedNodeData.length > lastFinshIndex) {
              if (item.type != 'start') {
                if (item.actualDate > item.planDate) {
                  item.nodeClass = 'active warn'
                  item.nodeStatus = 'finish'
                } else {
                  item.nodeClass = 'active active-doing'
                  item.nodeStatus = 'doing'
                }
              } else {
                item.nodeClass = 'active'
                item.nodeStatus = 'finish'
              }
              if (this.processedNodeData[index + 1] && !this.processedNodeData[index + 1].actualDate && this.processedNodeData[index + 1].planDate) {
                if (this.$moment(this.processedNodeData[index + 1].planDate).format('YYYY-MM-DD') < nowDate) {
                  item.percent = 100
                  // item.nodeClass = 'active'
                  // item.nodeStatus = 'finish'
                  this.processedNodeData[index + 1].nodeClass = 'warn warning'
                  this.processedNodeData[index + 1].nodeStatus = 'doing'
                  this.processedNodeData[index + 1].exDay = getDayWeeksDuration(this.processedNodeData[index + 1].planDate, nowDate)
                  currentPercent = 100
                } else if (this.$moment(this.processedNodeData[index + 1].planDate).format('YYYY-MM-DD') == nowDate) {
                  item.percent = 100
                  // item.nodeClass = 'active'
                  // item.nodeStatus = 'finish'
                  this.processedNodeData[index + 1].nodeClass = ''
                  this.processedNodeData[index + 1].nodeStatus = 'doing'
                  this.processedNodeData[index + 1].exDay = getDayWeeksDuration(this.processedNodeData[index + 1].planDate, nowDate)
                  currentPercent = 100
                } else {
                  item.nodeStatus = 'doing'
                  this.processedNodeData[index + 1].nodeClass = ''
                  this.processedNodeData[index + 1].nodeStatus = ''
                  this.processedNodeData[index + 1].exDay = 0
                  if (item.actualDate > item.planDate) {
                    item.nodeClass = 'active active-doing warn'
                  } else {
                    item.nodeClass = 'active active-doing'
                  }
                  // item.nodeClass = 'active active-doing'
                  // item.nodeStatus = 'doing'
                  // 判断当前是否在计划时间范围内有效时间
                  // 两个节点范围之差 如有实际完成时间，则计算实际完成时间与计划时间之差
                  // 20250325 修改 进度是根据计划时间算
                  // item.duration = item.actualDate ? (getDayWeeksDuration(item.actualDate, this.processedNodeData[index + 1].planDate) ? getDayWeeksDuration(item.planDate, this.processedNodeData[index + 1].planDate) : 0) : 0
                  // if (item.actualDate) {
                  //   item.duration = getDayWeeksDuration(item.actualDate, this.processedNodeData[index + 1].planDate)
                  // } else {
                  item.duration = getDayWeeksDuration(item.planDate, this.processedNodeData[index + 1].planDate) ? getDayWeeksDuration(item.planDate, this.processedNodeData[index + 1].planDate) : 0
                  // }
                  // 实际时间范围之差 如有实际完成时间，则计算实际完成时间与计划时间之差
                  // 20250325 修改 根据计划时间算
                  // 如果当前时间小于最新完成节点的计划时间，则卡点在最新完成节点上
                  if (item.planDate && item.planDate != '--') {
                    if (nowDate < item.planDate) {
                      item.percent = 0
                    } else {
                      item.actualDuration = getDayWeeksDuration(nowDate, item.planDate)
                      item.percent = (item.actualDuration / item.duration).toFixed(4) * 100
                    }
                    currentPercent = item.percent
                  } else {
                    currentPercent = 0
                  }
                }
              }
            }
            // 设置最后一个完成节点为doing
            // item.nodeClass = 'active active-doing'
            // item.nodeStatus = 'doing'
          }
          // 开始节点不需要显示内容
          if (item.type != 'start') {
            // 状态节点数据扩展
            item.nodeStatusExtend = `
              <div class="time" style="display: ${item.exDay > 0 && item.status != 4 ? 'block' : 'none'}; text-align:center" >已延期:<span>${item.exDay}天</span></div>
              <div class="time" style="display: ${item.actualDate ? 'block' : 'none'}">完成:<span>${item.actualDate}</span></div>
              <div class="time" style="display: ${item.planDate ? 'block' : 'none'}">计划:<span>${item.planDate}</span></div>
              <div class="time" style="display: ${item.baseDate ? 'block' : 'none'}" v-if="type != 'son'">基线:<span>${item.baseDate}</span></div>
            `
          } else {
            item.nodeTextHtml = `
              <span></span>
            `
            item.nodeStatusExtend = `
              <div class="time" style="display: ${item.actualDate ? 'block' : 'none'}">项目开始时间:</br><span>${item.actualDate}</span></div>
            `
          }
          return item
        })
        // 计算里程碑进度（（1/里程碑个数）*已评审个数 + 当前里程碑进度 *（1/里程碑个数））*100%
        // 里程碑个数-1:开始节点不需要计算
        // lastFinshIndex: 最后一个完成节点,开始节点也是完成的，所以lastFinshIndex不需要+1，等于已完成个数
        const milestoneProgress = ((1 / (this.processedNodeData.length - 1)) * (lastFinshIndex) + (currentPercent / 100) * (1 / (this.processedNodeData.length - 1))) * 100
        this.milestoneProgress = Number(milestoneProgress.toFixed(2))
        this.$emit('update:progress', this.milestoneProgress)
      })
    }
  }
}
</script>

<style lang="scss" scoped>
::v-deep .milestone-item-flag{
  z-index: 1000;
  .item-flag-default {
    display: none;
  }
}
::v-deep .cc-milestone-wrap .cc-milestone-item::after{
  min-width: 128px;
}
::v-deep .cc-milestone-wrap .cc-milestone-item:last-child::after{
  min-width: 0px;
}
.custom-flag {
  cursor: pointer;
  position: relative;
  top: 20px;
  .milestone-flag-icon {
    color: #0C50A5;
    font-size: 16px;
  }
}
::v-deep .milestone-flag-popover {
  position: absolute;
  top: 50px;
}
.popover-content {
  .popover-title {
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 8px;
  }
  .popover-item {
    font-size: 12px;
    color: #666;
    margin-bottom: 4px;
  }
}

::v-deep .milestone-item-node-text{
  display: none
}
.custom-node-text{
  clear: both;
  top: -12px;
  position: absolute;
  transform: translateX(-50%);
  height: 40px;
  display: flex;
  align-items: center;
  z-index: 1000;
  .item-node-text {
    clear: both;
    font-size: 12px;
  }
  .node-text-html {
    clear: both;
  }
  .node-text-default {
    clear: both;
    width: 100%;
    min-width: 70px;
    height: auto;
    line-height: 14px;
    white-space: normal;
    text-align: center;
    padding: 3px 2px;
    background: #fff;
  }
  .node-text-icon {
    clear: both;
  }
  .node-text-name {
    clear: both;
    font-weight: 550;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100px;
    width: auto;
    display: inline-block;
    background: #fff;
  }
  .node-text-extend {
    clear: both;
  }
}
.extend-line {
  height: 70px !important;
  border-left: 3px dashed #FF0000;
  position: absolute;
  bottom: 0px;
}
.extend-date {
  color:#FF0000;
  font-size: 10px;
  font-weight: 400;
  position: absolute;
  bottom: 75px;
  white-space: nowrap;
  left: -40px;
}
::v-deep .cc-milestone-wrap .milestone-item-point{
  z-index: 1000;
}
::v-deep .cc-milestone-wrap .milestone-item-point .item-point-default{
  width: 8px;
  height: 8px;
}
.milestone-extend-lines{
  margin-top: 6px !important;
}
.active .custom-node-text .node-text-name {
  background: unset;
}
</style>
