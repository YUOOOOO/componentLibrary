<template>
  <kpi-drawer
    ref="kpiDrawer"
    class="pmis-drawer-layout"
    :show="show"
    :title="title"
    :size="size"
    :direction="direction"
    :show-close="showClose"
    :show-mask="showMask"
    :confirm-close="confirmClose"
    :get-form="getForm"
    container-background="#f4f6f9"
    @update:show="$emit('update:show', $event)"
    @close="$emit('close')"
    @confirm-save="$emit('confirm-save')"
  >
    <template #header>
      <slot name="header">
        <h3 class="pmis-drawer-layout__title">{{ title }}</h3>
      </slot>
    </template>
    <template #actions>
      <slot name="actions" />
    </template>
    <div class="pmis-drawer-layout__body" :class="{ 'has-tabs': hasTabs }">
      <div v-if="hasTabs" class="pmis-drawer-layout__tab-panel">
        <div v-if="$slots.tabs" class="pmis-drawer-layout__tabs-slot">
          <slot name="tabs" />
        </div>
        <el-tabs v-else v-model="activeName" class="pmis-drawer-layout__tabs" @tab-click="handleTabClick">
          <el-tab-pane
            v-for="tab in tabs"
            :key="String(tab.name)"
            :label="tab.label || tab.title"
            :name="String(tab.name)"
          >
          </el-tab-pane>
        </el-tabs>
        <div class="pmis-drawer-layout__tab-pane">
          <slot :active="activeName" />
        </div>
      </div>
      <div v-else class="pmis-drawer-layout__plain">
        <slot />
      </div>
    </div>
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </kpi-drawer>
</template>

<script>
import KpiDrawer from '@/components/kpi-drawer';

export default {
  name: 'PmisDrawerLayout',
  components: { KpiDrawer },
  props: {
    show: { type: Boolean, default: false },
    title: { type: String, default: '' },
    size: { type: [String, Number], default: '80%' },
    direction: { type: String, default: 'rtl' },
    showClose: { type: Boolean, default: true },
    showMask: { type: Boolean, default: true },
    confirmClose: { type: Boolean, default: false },
    getForm: { type: Function, default: null },
    // 有页签：白底圆角面板 + el-tabs；无页签：灰底直接铺可折叠卡片
    hasTabs: { type: Boolean, default: true },
    tabs: { type: Array, default: () => [] },
    active: { type: String, default: '' },
  },
  computed: {
    // 当前页签，空或非法值时回落到第一项
    activeName: {
      get() {
        if (this.isValidTabName(this.active)) return String(this.active);
        const first = this.tabs && this.tabs[0];
        return first ? String(first.name) : '';
      },
      set(name) {
        this.commitActive(name);
      },
    },
  },
  methods: {
    // Element tab-click 第一参是 pane 实例：用 paneName，避免 name 撞上组件名 ElTabPane
    resolveTabName(tab) {
      if (!tab || typeof tab !== 'object') return '';
      if (this.isValidTabName(tab.paneName)) return String(tab.paneName);
      if (this.isValidTabName(tab.name)) return String(tab.name);
      return '';
    },
    // 排除空值和组件选项名，避免把页签写回非法值后回落到第一项
    isValidTabName(name) {
      if (name === undefined || name === null || name === '') return false;
      const text = String(name);
      return text !== 'ElTabPane' && text !== 'undefined' && text !== 'null';
    },
    // 同步当前页签给父组件
    commitActive(name) {
      if (!this.isValidTabName(name)) return;
      const next = String(name);
      if (String(this.active) === next) return;
      this.$emit('update:active', next);
    },
    // 页签点击：只转发 tab-click；active 已由 v-model setter 提交，避免二次覆盖
    handleTabClick(tab) {
      const name = this.resolveTabName(tab);
      if (name) this.commitActive(name);
      this.$emit('tab-click', name);
    },
    // 取消/关闭走内层 kpi-drawer，保留 confirmClose
    handleCloseClick() {
      const drawer = this.$refs.kpiDrawer;
      if (drawer && typeof drawer.handleCloseClick === 'function') {
        drawer.handleCloseClick();
      }
    },
  },
};
</script>

<style lang="scss" scoped>
.pmis-drawer-layout {
  ::v-deep .kpi-drawer__content {
    display: flex;
    flex-direction: column;
    padding: 0;
    overflow: hidden;
    background: #f4f6f9;
  }

  ::v-deep .kpi-drawer__footer {
    z-index: 1;
    padding: 0;
    border-top: 1px solid #e2e7ef;
    box-shadow: 0 -4px 12px rgb(20 30 45 / 8%);
  }

  // 插槽底栏在业务页，必须 ::v-deep 才能命中
  ::v-deep .kpi-drawer__footer .drawer-footer-buttons {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    box-sizing: border-box;
    width: 100%;
    padding: 10px 16px;

    .el-button + .el-button {
      margin-left: 12px !important;
    }
  }

  // 通用抽屉统一折叠卡标题与表单字号、文字色。
  ::v-deep .pmis-section-title,
  ::v-deep .pmis-section-title-slot {
    font-size: 13px !important;
  }

  ::v-deep .el-form-item__label,
  ::v-deep .project-info-label,
  ::v-deep .edit-info-label,
  ::v-deep .list-item-label,
  ::v-deep .el-input__inner,
  ::v-deep .el-textarea__inner,
  ::v-deep .el-range-input,
  ::v-deep .el-range-separator,
  ::v-deep .el-select__tags-text,
  ::v-deep .el-radio__label,
  ::v-deep .el-checkbox__label {
    color: #151515 !important;
    font-size: 12px !important;
  }

  ::v-deep .el-input.is-disabled .el-input__inner,
  ::v-deep .el-textarea.is-disabled .el-textarea__inner,
  ::v-deep .el-range-editor.is-disabled .el-range-input,
  ::v-deep .el-range-editor.is-disabled .el-range-separator,
  ::v-deep .el-select.is-disabled .el-select__tags-text,
  ::v-deep .el-select.is-disabled .el-input__inner,
  ::v-deep .el-select:has(.el-input.is-disabled) .el-select__tags-text,
  ::v-deep .el-radio.is-disabled .el-radio__label,
  ::v-deep .el-checkbox.is-disabled .el-checkbox__label {
    color: #151515D9 !important;
    -webkit-text-fill-color: #151515D9 !important;
  }

  // 禁用输入底色对齐审核只读灰底，不用 Element 默认 #F5F7FA
  ::v-deep .el-input.is-disabled .el-input__inner,
  ::v-deep .el-textarea.is-disabled .el-textarea__inner,
  ::v-deep .el-range-editor.is-disabled,
  ::v-deep .el-range-editor.is-disabled input,
  ::v-deep .el-range-editor.is-disabled .el-range-input,
  ::v-deep .el-select.is-disabled .el-input__inner,
  ::v-deep .el-cascader.is-disabled .el-input__inner {
    background-color: #eef1f5 !important;
  }
}

.pmis-drawer-layout__title {
  margin: 0;
  color: #2f3a49;
  font-size: 16px;
  font-weight: 600;
}

.pmis-drawer-layout__body {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: #f4f6f9;
}

.pmis-drawer-layout__tab-panel {
  display: flex;
  height: calc(100% - 16px);
  margin: 8px 12px;
  overflow: hidden;
  flex-direction: column;
  border: 1px solid #dce2ea;
  border-radius: 6px;
  background: #fff;
}

.pmis-drawer-layout__tabs {
  flex: 0 0 auto;
  background: #fff;
}

.pmis-drawer-layout__tabs-slot {
  flex: 0 0 auto;
  background: #fff;
}
.pmis-drawer-layout__tabs ::v-deep .el-tabs__header {
  margin: 0;
  padding: 0 12px;
}

.pmis-drawer-layout__tabs ::v-deep .el-tabs__nav-wrap::after {
  height: 1px;
  background-color: #e3e8ef;
}

.pmis-drawer-layout__tabs ::v-deep .el-tabs__item {
  height: 36px;
  line-height: 36px;
  font-size: 13px;
}

.pmis-drawer-layout__tabs ::v-deep .el-tabs__content {
  display: none;
}

.pmis-drawer-layout__tab-pane,
.pmis-drawer-layout__plain {
  display: grid;
  gap: 7px;
  min-height: 0;
  padding: 8px;
  align-content: start;
}

.pmis-drawer-layout__tab-pane {
  flex: 1;
  overflow: auto;
  background: #fff;
}

.pmis-drawer-layout__plain {
  flex: 1;
  overflow: auto;
  background: #f4f6f9;
}
</style>
