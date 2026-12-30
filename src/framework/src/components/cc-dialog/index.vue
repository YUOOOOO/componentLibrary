<template>
  <el-dialog
    ref="refDialog"
    v-drag
    :modal="!partial"
    :top="top"
    :title="title"
    :close-on-click-modal="false"
    :append-to-body="!partial"
    :close-on-press-escape="closeOnPressEscape"
    class="cc-dialog cc-dialog-wrap"
    :class="[
      fullScreened ? 'cc-dialog-screen-wrap' : '',
      partFullScreened ? 'cc-part-fullscreen-dialog' : '',
      menuCollapse ? 'cc-dialog-menu-collapse' : ''
    ]"
    :style="{ position: !partial ? 'fixed' : 'absolute' }"
    custom-class="cc-dialog-modal"
    @open="onOpen"
    @close="onClosed"
    @update:visible="onCloseButtonClick"
    v-bind="$attrs"
  >
    <!-- 头部 -->
    <template #title>
      <div class="cc-dialog-header">
        <slot name="cc-dialog-header">
          <div class="header-title">{{ title }}</div>
        </slot>
        <div class="dialog-header-btns">
          <el-button
            type="text"
            v-if="enableFullScreen"
            @click="onFullScreenToggle"
          >
            <i
              class="el-icon-bottom-left icon"
              v-if="fullScreened"
              title="还原"
            ></i>
            <i class="el-icon-full-screen icon" v-else title="最大化"></i>
          </el-button>
          <!-- 仅支持局部弹窗 -->
          <el-button
            type="text"
            v-if="!fitWidth && partFullScreen"
            @click="onPartFullScreenToggle"
          >
            <i
              class="el-icon-bottom-left icon"
              v-show="partFullScreened"
              title="还原"
            ></i>
            <i
              class="el-icon-full-screen icon"
              v-show="!partFullScreened"
              title="最大化"
            ></i>
          </el-button>
        </div>
      </div>
    </template>
    <!-- 内容 -->
    <div
      class="cc-dialog-body"
      :class="[
        fitWidth || partFullScreened ? 'cc-dialog-fit-width' : '',
        (fitWidth || partFullScreened) && dialog.innerWidth < 1300
          ? 'cc-dialog-fit-mini-width'
          : '',
      ]"
      :style="{ width: Number(fixedWidth) > 0 ? fixedWidth + 'px' : '1000px' }"
    >
      <slot></slot>
      <!-- 删栏内容 -->
      <slot name="cc-dialog-fence"></slot>
    </div>
    <!-- 底部 -->
    <template #footer>
      <div class="cc-dialog-footer">
        <slot name="cc-dialog-footer">
          <div class="dialog-footer-adds"></div>
        </slot>
        <div class="dialog-footer-btns" v-if="showButtons">
          <slot name="buttons">
            <!-- 如果用户按老模式传入了按钮（允许空），则以传入为准；否则使用组件式按钮 -->
            <template v-if="!buttons || buttons.length == 0 || buttons[0].text">
              <el-button
                v-for="(item, index) in buttons || []"
                :key="index"
                :size="item.size || 'mini'"
                :class="(item.color?`cc-btn-${item.color}`:'cc-btn') + ' cc-btn'"
                :type="btnTypeMap[item.color] || 'primary'"
                :data-props="item.udid"
                :loading="item.loading"
                :disabled="item.disabled"
                v-show="item.show == false ? false : true"
                @click="item.click"
              >
                {{ item.text }}
              </el-button>
            </template>
            <template v-else>
              <el-button @click="onCloseButtonClick">
                {{ cancelButtonText }}
              </el-button>
              <el-button
                type="primary"
                :loading="buttonLoading"
                @click="onOKButtonClick"
              >
                {{ confirmButtonText }}
              </el-button>
            </template>
          </slot>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script>
let onlyExecuteOnce = false // 只执行过一次
export default {
  name: "CCDialog",
  inheritAttrs: false,
  data() {
    return {
      btnTypeMap: {
        close: "default",
        gray: "default",
        default: "default",
        green: "success",
        success: "success",
        red: "danger",
        danger: "danger",
        blue: "primary",
        primary: "primary",
      },
      fullScreened: false, // 全屏
      partFullScreened: false, // 局部全屏
      dialog: {
        innerWidth: null, // 浏览器可视窗口高度
        innerHeight: null, // 浏览器可视窗口高度
        offsetHeight: null, // 弹窗区域高度
        clientHeight: null, // 弹窗内容高度
        partScroll: null, // 弹窗内容滚动
        subtitle: null, // 弹窗子标题
        header: null, // 弹窗头部
        footer: null, // 弹窗底部
      },
      isActivePage: true, // keep-alive 下标记当前 tab 是否激活
    };
  },
  props: {
    title: {
      type: String,
      default: "提示",
    },
    top: {
      type: String,
      default: "3vh",
    },
    partial: {
      type: Boolean,
      default: true,
    },
    appendToSelector: {
      type: String,
      default: "",
    },
    showMaxButton: {
      type: Boolean,
      default: false,
    },
    // 固定宽度
    fixedWidth: {
      type: [String, Number],
      default: 0,
    },
    // 适应宽度
    fitWidth: {
      type: Boolean,
      default: false,
    },
    // 固定屏幕
    fixedScreen: {
      type: Boolean,
      default: false,
    },
    // 局部全屏开启
    partFullScreen: {
      type: Boolean,
      default: false,
    },
    // 是否加载完成
    loadFinish: {
      type: Boolean,
      default: false,
    },
    buttons: {
      type: Array,
      default: function () {
        return [{}]; // 占位兼容
      },
    },
    // 是否展示按钮
    showButtons: {
      type: Boolean,
      default: true,
    },
    // 主按钮是否加载中
    buttonLoading: {
      type: Boolean,
      default: false,
    },
    cancelButtonText: {
      type: String,
      default: "取 消",
    },
    confirmButtonText: {
      type: String,
      default: "提 交",
    },
    // 页面化
    page: {
      type: Boolean,
      default: false,
    },
    // 局部默认全屏
    partialFullscreen: {
      type: Boolean,
      default: false
    },
    // ESC 键关闭
    closeOnPressEscape: {
      type: Boolean,
      default: true
    }
  },
  watch: {
    partFullScreen: {
      handler() {},
      immediate: false,
      deep: true,
    },
    fitWidth: {
      handler() {},
      immediate: false,
      deep: true,
    },
    fixedScreen: {
      handler() {},
      immediate: false,
      deep: true,
    },
    partialFullscreen: {
      handler(newV, oldV) {
        this.partFullScreened = this.partialFullscreen || false
      },
      immediate: true,
      deep: true
    },
    // 加载完成
    loadFinish: {
      handler(newV, oldV) {
        this.$nextTick(() => {
          if (newV) {
            if (this.fitWidth || this.fixedScreen || this.partFullScreened) {
              this.onCurrentDiaglogHeight(newV);
            }
          } else {
            this.handleReSetPartScroll();
          }
          if (this.appendToSelector && this.$el) {
            // 只执行一次 主要是为了解决CRM双子模块执行多次的问题
            if (onlyExecuteOnce) return
            onlyExecuteOnce = true
            if (onlyExecuteOnce) {
              if (this.page) {
                this.$emit('load', {
                  page: this.page,
                  appendToSelector: this.appendToSelector,
                  element: this.$el
                })
              } else {
                document
                  .querySelector(this.appendToSelector).appendChild(this.$el);
              }
            }
          }
        });
      },
      immediate: false,
      deep: true,
    }
  },
  computed: {
    enableFullScreen() {
      // 局部弹窗不支持最大化按钮，全局弹窗支持
      return this.partial ? false : this.showMaxButton;
    },
    // 菜单折叠状态
    menuCollapse() {
      return this.$store.state.sys.menuCollapse
    }
  },
  mounted() {
    // 将弹窗移至主区域或body内使其平级，解决嵌套问题
    this.$nextTick(() => {
      // 当page=true平面化时 不需要预加载
      if (this.$el && !this.page) {
        document
          .querySelector(
            this.appendToSelector || (this.partial ? ".app-main > *" : "body")
          )
          .appendChild(this.$el);
      }
    });
    // ESC 键监听（Element UI 内部 @keydown 依赖焦点，局部弹窗内容聚焦后可能失效）
    this.handleEscEvent = (e) => {
      if (e.key === 'Escape' || e.keyCode === 27) {
        // 仅当前激活 tab 的可见弹窗才响应（keep-alive 缓存的多 tab 互不干扰）
        if (this.isActivePage && this.$attrs.visible) {
          this.onCloseButtonClick()
        }
      }
    }
    document.addEventListener('keydown', this.handleEscEvent)
  },
  activated() {
    this.isActivePage = true
  },
  deactivated() {
    this.isActivePage = false
  },
  beforeDestroy() {
    if (this.handleEscEvent) {
      document.removeEventListener('keydown', this.handleEscEvent)
      this.handleEscEvent = null
    }
  },
  methods: {
    // 当前弹窗初始位置
    onCurrentDiaglogDefaultPos() {
      const CCDialog = document.querySelector(
        ".cc-dialog-wrap.dialog-current-wrap"
      );
      if (CCDialog) {
        const DialogModal = CCDialog.querySelector(
          ".el-dialog.cc-dialog-modal"
        );
        DialogModal.style.top = "auto";
        DialogModal.style.left = "50%";
      }
    },
    // 当前弹窗属性值
    onCurrentDiaglogHeight(fit) {
      if (!this.$attrs.visible) return false;
      const CCDialog = document.querySelector(
        ".cc-dialog.dialog-current-wrap"
      );
      const ElDialogHeader =
        CCDialog && CCDialog.querySelector(".el-dialog__header");
      const ElDialogFooter =
        CCDialog && CCDialog.querySelector(".el-dialog__footer");
      const DialogPartScroll = this.$parent.$refs["dialog-part-scroll"];
      const DialogPartSubtitle =
        DialogPartScroll &&
        DialogPartScroll.querySelector(".dialog-part-subtitle");
      if (CCDialog) {
        // 浏览器可视窗口宽度/高度
        this.dialog.innerWidth = window.innerWidth || 0;
        this.dialog.innerHeight = window.innerHeight || 0;
        // 弹窗区域高度
        this.dialog.offsetHeight = CCDialog.offsetHeight || 0;
        // 弹窗内容高度
        this.dialog.clientHeight = DialogPartScroll
          ? DialogPartScroll.clientHeight
          : 0;
        // 弹窗子标题
        this.dialog.subtitle = DialogPartSubtitle
          ? DialogPartSubtitle.clientHeight
          : 0;
        // 弹窗头部
        this.dialog.header = ElDialogHeader ? ElDialogHeader.clientHeight : 0;
        // 弹窗底部
        this.dialog.footer = ElDialogFooter ? ElDialogFooter.clientHeight : 0;
        // 固定屏幕 | 适配宽度/高度
        if (fit) {
          const dialogScroll =
            this.dialog.subtitle + this.dialog.header + this.dialog.footer + 50;
          if (
            this.dialog.clientHeight + dialogScroll >
            this.dialog.offsetHeight
          ) {
            DialogPartScroll.classList.add("part-add-scroll");
          } else {
            this.handleReSetPartScroll();
          }
        } else {
          this.handleReSetPartScroll();
        }
      }
    },
    onFullScreenToggle() {
      this.fullScreened = !this.fullScreened;
      this.$eventBus.$emit(this.$consts.DIALOG_FULL_SCREEN, {
        fullScreen: this.fullScreened,
      });
    },
    // 局部全屏
    onPartFullScreenToggle() {
      this.partFullScreened = !this.partFullScreened;
      this.onCurrentDiaglogDefaultPos();
      this.handleReSetPartScroll();
      let fit = this.partFullScreened;
      if (this.fixedScreen) {
        fit = true;
      }
      this.onCurrentDiaglogHeight(fit);
    },
    // 重置100% 为获取内容高度
    handleReSetPartScroll() {
      const partScroll = this.$parent.$refs["dialog-part-scroll"];
      if (partScroll) {
        partScroll.classList.remove("part-add-scroll");
        partScroll.style.height = "100%";
      }
    },
    onCloseButtonClick() {
      this.$emit("close");
    },
    onOKButtonClick() {
      this.$emit("submit");
    },
    onOpen() {
      this.fullScreened = false;
      if (this.partial && !this.page) {
        this.$nextTick(() => {
          this.handleModalMaskStatus(this.$refs.refDialog, "open", true);
        });
      }
      this.onCurrentDiaglogDefaultPos();
      this.$emit("open");
    },
    onClosed() {
      if (this.partial && !this.page) {
        this.handleModalMaskStatus(this.$refs.refDialog, "close", false);
      }
      this.onCurrentDiaglogDefaultPos();
    },
    /**
     * 设置弹窗遮罩状态
     * @param [path] [路由]
     * @param [status] [弹窗状态]
     * @param [need] [是否遮罩]
     * @param [uid] [层级码]
     * @param [all] [路由所有弹窗]
     * @return {}
     */
    handleModalMaskStatus(obj, status, need, all = false) {
      if (obj && obj.$el && obj.$el.style["z-index"]) {
        this.$eventBus.$emit("dialog-modal-mask", {
          path: this.$route.path,
          status: status,
          need: need,
          uid: obj.$el.style["z-index"],
          all,
        });
      }
    },
  },
};
</script>
