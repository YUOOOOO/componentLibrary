<template>
  <div class="limit-demo">
    <div class="limit-demo__intro">
      <div class="limit-demo__icon"><i class="el-icon-files" /></div>
      <div><h3>项目窗口数量提示</h3><p>展示达到项目窗口上限时的提示，不改变实际打开的项目。</p></div>
      <el-button type="primary" size="small" @click="openTip">查看数量提示</el-button>
    </div>
    <limit-tip-dialog :show="open" :partial="false" @close="closeTip" />
  </div>
</template>

<script>
import LimitTipDialog from '@/components/limitTipDialog.vue'

export default {
  name: 'LibraryLimitTipDialogDemo',
  components: { LimitTipDialog },
  // 仅维护演示显隐，不创建项目窗口或修改实际数量
  data() {
    return { open: false }
  },
  methods: {
    // 模拟达到数量上限后的提示入口，保留实例让显隐监听正常执行
    openTip() {
      this.open = true
    },
    // 确认和右上角关闭统一更新父级状态
    closeTip() {
      this.open = false
    }
  }
}
</script>

<style scoped>
.limit-demo__intro { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 20px; background: #f5f8fc; border: 1px solid #e4eaf3; border-radius: 8px; }
.limit-demo__icon { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 10px; color: #0c50a5; background: #e5eefb; font-size: 24px; }
.limit-demo h3 { margin: 0 0 8px; font-size: 15px; color: #303133; }
.limit-demo p { margin: 0; color: #606266; font-size: 13px; line-height: 1.8; }
.limit-demo .el-button { margin-left: auto; }
</style>
