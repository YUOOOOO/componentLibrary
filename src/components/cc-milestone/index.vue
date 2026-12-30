<template>
<div
  class="cc-milestone-wrap"
  :style="{
    height: `${height}px`
  }">
  <!-- 虚拟开始节点 -->
  <div class="cc-milestone-item item-virtual virtual-start" v-if="virtual">
    <div class="milestone-item-point">
      <div class="milestone-item-point-circle">
        <div class="point-solid"></div>
        <div class="point-hollow"></div>
      </div>
    </div>
  </div>
  <!-- 节点数据 start -->
  <div
    class="cc-milestone-item"
    :class="[item.nodeClass?item.nodeClass:'',item.customWidth?'custom-width':'' ]"
    :style="getItemStyle(item, index)"
    v-for="(item, index) in nodeData"
    :key="index">
    <!-- 插槽内容 -->
    <slot name="milestone-extend" :data="item"></slot>
    <!-- 节点文本 -->
    <div class="milestone-item-node-text">
      <div class="item-node-text">
        <!-- 文本自定义 -->
        <div
          class="node-text-html"
          v-if="item.nodeTextHtml"
          v-html="item.nodeTextHtml"></div>
        <!-- 文本默认 -->
        <div class="node-text-default" v-else>
          <span class="node-text-icon" v-html="item.textIcon"></span>
          <span class="node-text-name">{{ item.textName }}</span>
        </div>
      </div>
      <!-- 文本扩展  -->
      <div class="node-text-extend" v-html="item.nodeTextExtend">
      </div>
    </div>
    <!-- 节点状态 -->
    <div class="milestone-item-node-status">
      <div class="item-node-status">
        <!-- 状态自定义 -->
        <div
          class="node-status-html"
          v-if="item.nodeStatusHtml"
          v-html="item.nodeStatusHtml"></div>
        <!-- 状态默认 -->
        <div class="node-status-default" v-else>
          <span class="node-status-icon" v-html="item.statusIcon"></span>
          <span class="node-status-name">{{ item.statusName }}</span>
        </div>
      </div>
      <!-- 状态扩展 -->
      <div class="node-status-extend" v-html="item.nodeStatusExtend">
      </div>
      <slot name="milestone-status" :data="item"></slot>
    </div>
    <!-- 节点标识 -->
    <div class="milestone-item-flag">
      <!-- 标识自定义 -->
      <div
        class="item-flag-html"
        v-if="item.nodeFlagHtml"
        v-html="item.nodeFlagHtml"></div>
      <!-- 标识默认 -->
      <div class="item-flag-default" v-else>
        <span class="item-flag">
          <i v-if="item.nodeFlagClick" class="icon-flag el-icon-s-flag" @click="handleGetItemClick(item, 'flag')"></i>
          <i v-else class="icon-flag el-icon-s-flag"></i>
        </span>
      </div>
      <!-- 标识扩展 -->
      <div class="item-flag-extend" v-html="item.nodeFlagExtend"></div>
      <slot name="milestone-flag" :data="item"></slot>
    </div>
    <!-- 节点状态线 -->
    <div class="milestone-item-line">
      <!-- 状态线自定义 -->
      <div
        class="item-line-html"
        v-if="item.nodeLineHtml"
        v-html="item.nodeLineHtml"></div>
      <!-- 状态线默认 -->
      <div class="item-line-default">
        <span class="line-solid"></span>
        <span class="line-dashed"></span>
      </div>
      <!-- 状态线扩展 -->
      <div class="item-line-extend" v-html="item.nodeLineExtend">
      </div>
    </div>
    <!-- 节点状态点 -->
    <div class="milestone-item-point">
      <!-- 状态点自定义 -->
      <div
        class="item-point-html"
        v-if="item.nodePointHtml"
        v-html="item.nodePointHtml"></div>
      <!-- 状态点默认 -->
      <!-- 状态点默认 -->
      <div class="item-point-default" v-else>
        <div class="item-point-circle">
          <div class="point-solid"></div>
          <div class="point-hollow"></div>
        </div>
      </div>
      <!-- 状态点扩展 -->
      <div class="item-point-extend" v-html="item.nodePointExtend">
      </div>
      <slot name="milestone-point" :data="item"></slot>
    </div>
  </div>
  <!-- 节点数据 end -->
  <!-- 虚拟结束节点 -->
  <div class="cc-milestone-item item-virtual virtual-end" v-if="virtual">
    <div class="milestone-item-point">
      <div class="milestone-item-point-circle">
        <div class="point-solid"></div>
        <div class="point-hollow"></div>
      </div>
    </div>
  </div>
</div>
</template>
<script>
export default {
  name: 'cc-milestone',
  data () {
    return {
      text: null, // 值
      // 节点字段名
      milestone: {
        virtualNode: false, // 是否虚拟节点
        extendNode: false, // 是否扩展节点
        textName: '', // 节点文本名称
        statusName: '', // 节点状态名称
        nodeTextHtml: '', // 节点文本自定义
        nodeStatusHtml: '', // 节点状态自定义
        nodeFlagHtml: '', // 节点标识自定义
        nodeLineHtml: '', // 节点状态线自定义
        nodePointHtml: '', // 节点状态点自定义
        nodeTextExtend: '', // 节点文本扩展
        nodeStatusExtend: '', // 节点状态扩展
        nodeFlagExtend: '', // 节点标识扩展
        nodeLineExtend: '', // 节点状态线扩展
        nodePointExtend: '', // 节点状态点扩展
        // default:未激活节点, start:开始节点
        // active:激活节点, doing: 进行中节点, warn:异常节点
        // finish:完成节点, end:结束节点
        nodeClass: '', // 节点样式
        nodeStatus: '', // 节点状态
        duration: 0, // 两个节点范围之差
        actualDuration: 0, // 实际范围之差
        percent: 0, // 百分比
      },
      nodeData: [], // 节点数据
    }
  },
  props: {
    // 高度
    height: {
      type: Number,
      default: 150
    },
    // 虚拟节点(开始和结束2个节点)
    virtual: {
      type: Boolean,
      default: false
    },
    // 校验
    validate: {
      type: [Object, Boolean],
      default: function () {
        return false
      }
    },
    // 参数名
    params: {
      type: String,
      default: ''
    },
    // 数据
    dataList: {
      type: Array
    },
    // 指定参数
    bindKey: {
      type: Object,
      default: function () {
        return { label: 'label', value: 'value' }
      }
    },
    // 禁用
    disabled: {
      type: Boolean,
      default: false
    },
    // 占位符文本信息
    placeholder: {
      type: String,
      default: '请选择'
    },
    cellWidth: {
      type: Number,
      default: 0
    },
    interval: {
      type: Number,
      default: 1
    }
  },
  computed: {
  },
  watch: {
    dataList: {
      handler (newV, oldV) {
        this.nodeData = [...newV]
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    onDialogRadio(value) {
      if (value || value == 0 || value == false) {
        this.radioValue = value
        this.$emit('on-dialog-radio', value, this.params)
      }
    },
    // 回调函数
    handleGetItemClick(item, type) {
      this.$emit('get-data', { data: item, type: type })
    },
    // 获取节点宽度
    getItemStyle(item, index) {
      if (!item.customWidth) return {}
      // 日期靠左显示，所以第一个节点的位置是天数*宽度
      const firstNodeWidth = item.intervalDay * this.cellWidth / this.interval
      // 计算节点之间连线的宽度
      const getWidth = (days) => `${days * this.cellWidth / this.interval}px`
      // 第一个节点
      if (index === 0) {
        return { '--after-width': `${firstNodeWidth}px` }
      }
      // 最后一个节点
      const isLastNode = index === this.nodeData.length - 1
      if (isLastNode) {
        // ongoing类型特殊处理
        // if (item.type === 'ongoing') {
        //   return {
        //     '--after-width': item.intervalDay === 0
        //       ? `${this.cellWidth / 2}px`
        //       : getWidth(item.intervalDay)
        //   }
        // }
        return { '--after-width': '0px' }
      }
      // 中间节点
      return { '--after-width': getWidth(item.intervalDay) }
    }
  },
  beforeDestroyed() {
    // 清理全局方法
    delete window.handleGetItemClick
  },
  destroyed() {
    // 清理全局方法
    delete window.handleGetItemClick
  },
  created () {
    // 在全局对象上注册方法
    window.handleGetItemClick = (item) => {
      this.handleGetItemClick(item)
    }
  },
  mounted () {
    this.$nextTick(() => {
      // setTimeout(() => {
      //   if (this.nodeData.length) {
      //     const milestoneActiveDom = Array.from(document.querySelectorAll('.cc-milestone-item.active'))
      //     if (milestoneActiveDom.length) {
      //       // 设置最后一个激活状态节点样式
      //       // active-doing: 激活未未完成; active-finish: 激活已完成
      //       milestoneActiveDom[milestoneActiveDom.length - 1].classList.add('active-doing')
      //     }
      //   }
      // }, 100);
    })
  }
}
</script>

<style lang="scss" src="./milestone.scss"></style>
<style lang="scss" scoped>
.custom-width {
  width: auto;
  &::after {
    width: var(--after-width, 0);
  }
}
</style>
