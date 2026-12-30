<template>
  <div class="milestone-demo">
    <div class="demo-toolbar">
      <el-button size="mini" :type="activeScene === 'normal' ? 'primary' : 'default'" @click="selection = null; activeScene = 'normal'">状态样式</el-button>
      <el-button size="mini" :type="activeScene === 'virtual' ? 'primary' : 'default'" @click="selection = null; activeScene = 'virtual'">虚拟首尾节点</el-button>
      <span class="demo-tip">点击旗帜验证 get-data 事件</span>
    </div>

    <div v-if="activeScene === 'normal'" class="demo-panel">
      <cc-milestone :data-list="nodes" :height="180" @get-data="handleNodeClick">
        <template #milestone-status="{ data }">
          <small v-if="data.note" class="status-note">{{ data.note }}</small>
        </template>
      </cc-milestone>
    </div>
    <div v-else class="demo-panel demo-panel--virtual">
      <cc-milestone :data-list="virtualNodes" :height="180" virtual @get-data="handleNodeClick" />
    </div>

    <p>输入节点的 <code>nodeClass</code> 控制样式，<code>textName</code>、<code>statusName</code> 控制文字；组件不会根据 status 自动计算这些字段。</p>
    <pre v-if="selection">最近一次事件：{{ selection }}</pre>
  </div>
</template>

<script>
import CcMilestone from '@/components/cc-milestone/index.vue'

export default {
  name: 'LibraryCcMilestoneDemo',
  components: { CcMilestone },
  data() {
    return {
      activeScene: 'normal',
      selection: null,
      nodes: [
        { textName: '项目立项', statusName: '已完成', nodeClass: 'active', nodeStatus: 'finish', nodeFlagClick: true },
        { textName: '方案设计', statusName: '进行中', nodeClass: 'active active-doing', nodeStatus: 'doing', nodeFlagClick: true, note: '设计评审中' },
        { textName: '项目交付', statusName: '未开始', nodeClass: 'default', nodeStatus: '', nodeFlagClick: true }
      ],
      virtualNodes: [
        { textName: '首个节点', statusName: '已完成', nodeClass: 'active', nodeStatus: 'finish', nodeFlagClick: true },
        { textName: '末个节点', statusName: '未开始', nodeClass: 'default', nodeStatus: '', nodeFlagClick: true }
      ]
    }
  },
  methods: {
    // 回显组件旗帜点击发出的节点数据，不执行业务操作。
    handleNodeClick(data) {
      this.selection = data
    }
  }
}
</script>

<style scoped lang="scss">
.milestone-demo { width: 100%; min-width: 0; }
.demo-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
.demo-tip { color: #909399; font-size: 12px; }
.demo-panel { overflow-x: auto; width: 100%; min-width: 0; box-sizing: border-box; padding: 24px 48px 0; }
.demo-panel ::v-deep .cc-milestone-wrap { min-width: 320px; }
.demo-panel ::v-deep .icon-flag { cursor: pointer; }
// 虚拟节点没有旗帜占位，默认伪元素会在真实时间轴上方生成额外灰线。
.demo-panel--virtual ::v-deep .cc-milestone-item.item-virtual::after {
  display: none;
}
// 虚拟尾节点占据最后一项，末个业务节点需单独去掉向后的连线。
.demo-panel--virtual ::v-deep .cc-milestone-item:nth-last-child(2)::after {
  display: none;
}
.milestone-demo p { color: #606266; font-size: 13px; line-height: 1.8; }
.milestone-demo code { padding: 2px 4px; color: #0c50a5; background: #f5f7fa; }
.status-note { display: block; margin-top: 4px; color: #909399; font-size: 12px; white-space: nowrap; }
@media (max-width: 600px) {
  .demo-panel { padding-left: 36px; padding-right: 36px; }
}
</style>
