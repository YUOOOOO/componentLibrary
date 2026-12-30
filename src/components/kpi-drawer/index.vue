<template>
  <div class="kpi-drawer-host" :class="{ 'is-open': visible, 'is-instant-open': instantOpen }">
    <!-- 局部遮罩：只盖住定位父级内容区，不全屏 -->
    <div v-show="visible && showMask" class="kpi-drawer-mask" aria-hidden="true" />
    <el-drawer
      ref="drawer"
      :visible.sync="visible"
      :size="size"
      :modal="false"
      :modal-append-to-body="false"
      :with-header="false"
      :direction="direction"
      :append-to-body="false"
      :wrapper-closable="false"
      class="kpi-drawer"
      :before-close="handleBeforeClose"
      @close="handleClose"
    >
    <div class="kpi-drawer__container" :style="{ background: containerBackground }">
      <div class="kpi-drawer__header">
        <div class="kpi-drawer__title">
          <slot name="header">
            <h3 class="kpi-drawer__title-text">{{ title }}</h3>
          </slot>
        </div>
        <div class="kpi-drawer__header-actions">
          <slot name="actions" />
          <button v-if="showClose" class="kpi-drawer__close" type="button" aria-label="关闭" @click="handleCloseClick">×</button>
        </div>
      </div>

      <div class="kpi-drawer__content">
        <slot />
      </div>

      <div v-if="$slots.footer" class="kpi-drawer__footer">
        <slot name="footer" />
      </div>
    </div>
    </el-drawer>
  </div>
</template>

<script>

export default {
  name: 'KpiDrawer',
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: '' },
    size: { type: [String, Number], default: '80%' },
    direction: { type: String, default: 'rtl' },
    showClose: { type: Boolean, default: true },
    cardPadding: { type: [String, Number], default: 16 },
    containerBackground: { type: String, default: '#f5f7fa' },
    // 可编辑抽屉：右上角关闭 / 底部取消前二次确认
    confirmClose: { type: Boolean, default: false },
    // 可选：关闭局部遮罩（默认开；一二层同级抽屉都保留遮罩）
    showMask: { type: Boolean, default: true },
    // 可选：返回表单实例；点「保存」时调用 form.handleConfirm(1)
    getForm: { type: Function, default: null },
  },
  data() {
    return {
      visible: false,
      // page-cache 恢复时首帧已打开，跳过滑入动画避免列表闪一下
      instantOpen: false,
    };
  },
  computed: {
    cardStyle() {
      return {
        padding: typeof this.cardPadding === 'number' ? `${this.cardPadding}px` : this.cardPadding,
      };
    },
  },
  created() {
    // 父级 created 已提前恢复 show=true 时，首屏直接打开且无动画
    if (this.show) {
      this.instantOpen = true;
      this.visible = true;
    }
  },
  mounted() {
    if (this.instantOpen) {
      this.$nextTick(() => {
        this.instantOpen = false;
      });
    }
  },
  watch: {
    show: {
      handler(value) {
        this.visible = value;
      },
      // 不用 immediate：避免与 created 抢首帧，导致先关后开闪烁
      immediate: false,
    },
  },
  methods: {
    // 底部「取消」与右上角关闭统一入口
    handleCloseClick() {
      this.runCloseGuard(() => {
        this.visible = false;
        this.$emit('update:show', false);
        this.$emit('close');
      });
    },
    // el-drawer 原生 before-close
    handleBeforeClose(done) {
      this.runCloseGuard(done);
    },
    runCloseGuard(done) {
      // 关闭/取消直接离开，不再弹「是否保存本次操作」
      done();
    },
    handleClose() {
      this.visible = false;
      this.$emit('update:show', false);
      this.$emit('close');
    },
  },
};
</script>

<style lang="scss" scoped>
.kpi-drawer-host {
  // 打开时铺满最近的 relative 父级（页面主内容区），遮罩与抽屉同级
  &.is-open {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 2000;
  }

  // 缓存恢复首帧：关掉 el-drawer 滑入/遮罩渐变
  &.is-instant-open {
    ::v-deep .el-drawer {
      transition: none !important;
      animation: none !important;
    }

    ::v-deep .el-drawer__wrapper,
    ::v-deep .el-drawer__container {
      transition: none !important;
    }
  }
}

.kpi-drawer-mask {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  background-color: rgba(0, 0, 0, 0.5);
}

.kpi-drawer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  height: 100%;
  z-index: 2;
  text-align: left;

  // 局部抽屉高度跟随铺满父级的 host，避免页面缓存恢复时按视口公式计算成窄条
  ::v-deep .el-drawer {
    height: 100% !important;
  }

  ::v-deep .el-drawer__body {
    height: 100%;
    overflow: hidden;
    padding: 0;
  }
  &__container {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: #f5f7fa;
  }

  &__header {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    height: 56px;
    padding: 0 18px;
    border-bottom: 1px solid #dfe4eb;
    background: #ffffff;
  }

  &__title-text {
    margin: 0 !important;
    color: #2f3a49 !important;
    font-size: 18px !important;
    font-weight: 600 !important;
    line-height: normal !important;
  }

  &__header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 12px;
  }

  &__close {
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
    color: #9ba5b3 !important;
    cursor: pointer;
    font-size: 22px !important;
    line-height: 1 !important;

    &:hover {
      color: #000 !important;
    }
  }

  &__content {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: 0 16px 16px;
  }

  &__card {
    min-height: 100%;
    border: 1px solid #d8dee8;
    border-radius: 4px;
    background: #ffffff;
    box-sizing: border-box;
  }

  &__footer {
    flex-shrink: 0;
    padding: 12px 18px;
    border-top: 1px solid #dfe4eb;
    background: #ffffff;
  }
}
</style>
