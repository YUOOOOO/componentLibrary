<template>
  <div class="filter-view" :class="{ 'has-no-tabs': mode !== 'tabs' || !newTabsList.length }">
    <div class="filter-header" :class="{ 'is-form-mode': mode === 'form', 'has-left-group': hasLeftGroup }">
      <!-- <span @click="toggleFilterContent">111</span> -->
      <!-- tab列表 -->
      <div v-if="mode === 'tabs'" class="filter-header-tabs">
        <el-tabs v-if="newTabsList.length" v-model="activeName" type="card" :before-leave="handleBeforeLeave" @tab-click="handleTabClick">
          <el-tab-pane v-for="(item, index) in newTabsList" :key="item.type + '-' + index" :name="item.type">
            <div slot="label">
              <span style="max-width: 150px;overflow: hidden;text-overflow: ellipsis;white-space: nowrap;vertical-align: middle; display: inline-block;" :title="item.name">{{ item.name }}</span>
              <el-dropdown @command="(val) => { handleDropdownCommand(val, item)}" v-if="item.edit">
                <img src="@/assets/icon/filter-view/icon-more.png" alt="" class="more-btn" @click.stop>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item command="edit">重命名</el-dropdown-item>
                  <el-dropdown-item command="delete">删除</el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </div>
          </el-tab-pane>
        </el-tabs>
        <div v-if="hasLeftGroup" class="left-group">
          <slot name="left-group"></slot>
        </div>
        <el-popover
          v-if="isFilter"
          ref="filterPopoverRef"
          placement="bottom-start"
          :width="popoverWidth"
          v-model="isShowFilterContent"
          trigger="manual"
          popper-class="filter-popover-group">
          <span class="filter-tab-item" :class="{'is-btn-active': isShowFilterContent || filterCount > 0}" slot="reference" @click="handleTabClick(tab)">
            <i class="iconfont icon-shaixuan"></i>
            <el-badge :value="filterCount" :max="99" class="filter-count-badge">
              <span class="filter-text">筛选</span>
            </el-badge>
          </span>
          <div class="filter-warp">
            <div class="filter-warp-header">
              <span class="title">{{ filterTitle }}</span>
              <span class="close-btn" @click="handleCancel">
                <i class="el-icon-close"></i>
              </span>
            </div>
            <div class="filter-content">
              <filter-form ref="filterFormRef" :mode="mode" :queryList="queryList" :show-change-count="showChangeCount" :has-extra-filter-data="hasExtraFilterData" :always-update="true" :show-form-vertical="showFormVertical" :column-count="filterColumnCount" :items-per-col="filterItemsPerCol" :label-width="labelWidth" :content-width="filterContentWidth" :popover-width="popoverWidth" @filter-count="handleFilterCount" @cancel="handleCancel" @reset="handleReset" @confirm="handleConfirm" @save="handleSave" @save-other="handleSaveOther" @restore="handleRestore" @get-update-data="handleGetUpdateData">
                <div slot="form-item">
                  <slot name="custom-form-item"></slot>
                </div>
              </filter-form>
            </div>
          </div>
        </el-popover>
      </div>
      <template v-else>
        <div v-if="hasLeftGroup" class="left-group">
          <slot name="left-group"></slot>
          <el-popover
            v-if="isFilter && mode === 'form'"
            ref="filterPopoverSingleRef"
            placement="bottom-start"
            :width="popoverWidth"
            v-model="isShowFilterContent"
            trigger="manual"
            popper-class="filter-popover-group not-save">
            <span class="filter-tab-item" :class="{'is-btn-active': isShowFilterContent || filterCount > 0}" slot="reference" @click="handleTabClick(tab)">
              <i class="iconfont icon-shaixuan"></i>
              <el-badge :value="filterCount" :max="99" class="filter-count-badge">
                <span class="filter-text">筛选</span>
              </el-badge>
            </span>
            <div class="filter-warp">
              <div class="filter-warp-header">
                <span class="title">{{ filterTitle }}</span>
                <span class="close-btn" @click="handleCancel">
                  <i class="el-icon-close"></i>
                </span>
              </div>
              <div class="filter-content">
                <filter-form ref="filterFormRef" :mode="mode" :queryList="queryList" :show-change-count="showChangeCount" :has-extra-filter-data="hasExtraFilterData" :always-update="true" :show-form-vertical="showFormVertical" :column-count="filterColumnCount" :items-per-col="filterItemsPerCol" :label-width="labelWidth" :content-width="filterContentWidth" :popover-width="popoverWidth" @filter-count="handleFilterCount" @cancel="handleCancel" @reset="handleReset" @confirm="handleConfirm" @save="handleSave" @save-other="handleSaveOther" @restore="handleRestore" @get-update-data="handleGetUpdateData">
                  <div slot="form-item">
                    <slot name="custom-form-item"></slot>
                  </div>
                </filter-form>
              </div>
            </div>
          </el-popover>
          <slot name="after-filter"></slot>
        </div>
      </template>
      <!-- 右侧按钮组；无快捷搜时筛选也挂这里 -->
      <div class="right-group" :class="{ 'is-form-filter': mode === 'form' && isFilter }">
        <el-popover
          v-if="isFilter && mode === 'form' && !hasLeftGroup"
          ref="filterPopoverSingleRef"
          placement="bottom-end"
          :width="popoverWidth"
          v-model="isShowFilterContent"
          trigger="manual"
          popper-class="filter-popover-group not-save">
          <span class="filter-tab-item" :class="{'is-btn-active': isShowFilterContent || filterCount > 0}" slot="reference" @click="handleTabClick(tab)">
            <i class="iconfont icon-shaixuan"></i>
            <el-badge :value="filterCount" :max="99" class="filter-count-badge">
              <span class="filter-text">筛选</span>
            </el-badge>
          </span>
          <div class="filter-warp">
            <div class="filter-warp-header">
              <span class="title">{{ filterTitle }}</span>
              <span class="close-btn" @click="handleCancel">
                <i class="el-icon-close"></i>
              </span>
            </div>
            <div class="filter-content">
              <filter-form ref="filterFormRef" :mode="mode" :queryList="queryList" :show-change-count="showChangeCount" :has-extra-filter-data="hasExtraFilterData" :always-update="true" :show-form-vertical="showFormVertical" :column-count="filterColumnCount" :items-per-col="filterItemsPerCol" :label-width="labelWidth" :content-width="filterContentWidth" :popover-width="popoverWidth" @filter-count="handleFilterCount" @cancel="handleCancel" @reset="handleReset" @confirm="handleConfirm" @save="handleSave" @save-other="handleSaveOther" @restore="handleRestore" @get-update-data="handleGetUpdateData">
                <div slot="form-item">
                  <slot name="custom-form-item"></slot>
                </div>
              </filter-form>
            </div>
          </div>
        </el-popover>
        <slot name="right-buttons"></slot>
      </div>
    </div>
    <add-custom-view :show="showAddCustomView" :row-data="query" :dialog-type="dialogType" @submit="handleAddCustomView" @close="handleCloseAddCustomView" />
  </div>
</template>
<script>
import FilterForm from './components/Form.vue'
import AddCustomView from './components/AddCustomView.vue'
import api from './api'
// 每列最多 7 项；按视口高度压低每列条数；每列占视口 24%；最多 4 列
const FILTER_ITEMS_PER_COL = 7;
const FILTER_COL_WIDTH_PERCENT = 24;
const FILTER_MAX_COLS = 4;
const FILTER_FORM_MIN_WIDTH = 367;
const FILTER_TAB_COL_MIN_WIDTH = 300;
const FILTER_TABS_MAX_COLS = 2;
const FILTER_ITEM_HEIGHT = 42;
const FILTER_POPOVER_CHROME = 220;
export default {
  name: 'filter-view',
  components: {
    FilterForm,
    AddCustomView,
  },
  props: {
    // tab列表
    tabsList: {
      type: Array,
      default: () => [],
    },
    // 筛选条件
    queryList: {
      type: Array,
      default: () => [],
    },
    // 当前选中的tab
    activeNameValue: {
      type: String,
      default: '',
    },
    // 模式
    mode: {
      type: String,
      default: 'tabs',
    },
    // 实时回传最新数据到父组件
    alwaysUpdate: {
      type: Boolean,
      default: false,
    },
    // 是否显示筛选按钮
    isFilter: {
      type: Boolean,
      default: true,
    },
    // 筛选表单 label 宽，空则走 Form 默认
    labelWidth: {
      type: String,
      default: '',
    },
    // 业务页可加宽单列表单弹层，默认保持现有尺寸
    formMinWidth: {
      type: Number,
      default: FILTER_FORM_MIN_WIDTH,
    },
    // 业务页附加到自定义视图 filterData 中的字段（不参与表单渲染，仅随视图保存/回显）
    extraFilterData: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      isShowFilterContent: false, // 是否显示筛选内容
      filterCount: 0, // 筛选条件已填数量
      query: {}, // 筛选条件
      showAddCustomView: false, // 是否显示另存为新视图
      viewList: [], // 视图列表
      newQueryList: [], // 新增和编辑时用的最新配置列表
      saveNewData: false, // 是否保存一下最新数据
      savedData: [], // 保存的筛选条件
      activeName: '', // 当前选中的tab
      oldActiveName: '', // 旧的tab
      tab: {
        name: '筛选',
        type: 'filter_btn',
        isFilterBtn: true,
      },
      dialogType: 'add', // 是编辑还是新增
      updateData: {}, // 更新的数据
      visible: false, // 是否显示筛选内容
      appMainElement: null, // app-main元素引用，用于事件监听器管理
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : 1920, // 视口宽，弹层百分比转 px
      viewportHeight: typeof window !== 'undefined' ? window.innerHeight : 900, // 视口高，用于按高度分列
      showChangeCount: 0, // 回显的筛选条件数量
      // 是否由 before-leave 触发的真实 tab 切换（再点当前 tab 不会走 before-leave）
      isLeavingTab: false,
      // changeCount: 0, // 条件变化数量
    };
  },
  computed: {
    // 业务 tab + 自定义视图；筛选按钮独立于 tablist
    newTabsList() {
      return [...this.tabsList, ...this.viewList];
    },
    // 业务页配置了附加筛选字段（如我的关注）时，需允许保存附加状态
    hasExtraFilterData() {
      return (this.extraFilterData || []).length > 0;
    },
    // 业务页传了 left-group（快捷搜）则筛选进 left-group；否则进 right-group
    hasLeftGroup() {
      const slot = this.$slots['left-group'];
      return !!(slot && slot.length);
    },
    // 视口能放下的每列条数（不超过 7），避免弹层内部纵向滚动
    filterItemsPerCol() {
      const fit = Math.floor((this.viewportHeight - FILTER_POPOVER_CHROME) / FILTER_ITEM_HEIGHT);
      return Math.min(FILTER_ITEMS_PER_COL, Math.max(1, fit));
    },
    // form 固定单列；tabs 仍按每列条数分列，最多 4 列
    filterColumnCount() {
      if (this.mode === 'form') {
        return 1;
      }
      const n = (this.queryList || []).filter((item) => item.show).length;
      const cols = Math.ceil(n / this.filterItemsPerCol) || 1;
      return Math.min(cols, FILTER_MAX_COLS);
    },
    // form 始终竖排单列；tabs 仅一列时竖排
    showFormVertical() {
      return this.mode === 'form' || this.filterColumnCount === 1;
    },
    // 列数 × 视口 24% 的内容宽（未封顶）
    filterContentWidth() {
      const percent = this.filterColumnCount * FILTER_COL_WIDTH_PERCENT;
      return Math.round(this.viewportWidth * percent / 100);
    },
    // tabs 最小宽度按列数兜底，避免多列表单超出弹层背景
    filterTabsMinWidth() {
      return Math.max(
        FILTER_FORM_MIN_WIDTH,
        this.filterColumnCount * FILTER_TAB_COL_MIN_WIDTH
      );
    },
    // tabs 最大=两列内容宽，超出才表单横滚
    filterTabsMaxWidth() {
      return Math.round(this.viewportWidth * FILTER_COL_WIDTH_PERCENT * FILTER_TABS_MAX_COLS / 100);
    },
    // 按模式计算弹层宽度，form 支持业务页独立设置下限
    popoverWidth() {
      const width = this.filterContentWidth;
      if (this.mode === 'form') {
        return Math.max(FILTER_FORM_MIN_WIDTH, this.formMinWidth, width);
      }
      const tabsMin = this.filterTabsMinWidth;
      const tabsMax = Math.max(tabsMin, this.filterTabsMaxWidth);
      return Math.min(Math.max(tabsMin, width), tabsMax);
    },
    // 弹层标题：{当前标签页名}·筛选；无标签时回退「筛选条件」
    filterTitle() {
      const current = (this.newTabsList || []).find(
        (item) => item.type === this.activeName && !item.isFilterBtn
      );
      if (current && current.name) {
        return `${current.name}·筛选`;
      }
      return '筛选条件';
    },
  },
  watch: {
    activeNameValue: {
      handler(newVal) {
        this.activeName = newVal
        this.getViewList(newVal)
      },
      immediate: true,
      deep: true,
    },
    queryList: {
      handler(newVal) {
        // 如果当前页面已保存过，取changeCount
        if (this.savedData.length > 0) {
          const item = this.savedData.find(item => item.viewName === this.activeNameValue)
          if (item) {
            this.$set(this, 'showChangeCount', item.changeCount)
          } else {
            this.$set(this, 'showChangeCount', 0)
          }
        }
      },
      deep: true,
      immediate: false,
    },
  },
  mounted() {
    window.addEventListener('resize', this.handleViewportResize);
    // 在app-main容器上添加点击事件监听器
    this.$nextTick(() => {
      const appMain = document.querySelector('.app-main')
      if (appMain) {
        appMain.addEventListener('click', this.handleClickOutside)
        this.appMainElement = appMain // 保存引用用于销毁时移除
      }
    })
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleViewportResize);
    // 移除事件监听器，防止内存泄漏
    if (this.appMainElement) {
      this.appMainElement.removeEventListener('click', this.handleClickOutside)
      this.appMainElement = null
    }
  },
  methods: {
    // 窗口变化时重算弹层 px 宽度
    handleViewportResize() {
      this.viewportWidth = window.innerWidth;
      this.viewportHeight = window.innerHeight;
    },
    // 真实离开 tab 时标记 isLeavingTab，供 tab-click 区分同 tab 再点
    handleBeforeLeave(activeName, oldActiveName) {
      this.oldActiveName = oldActiveName
      this.isLeavingTab = true
      return true;
    },
    // tab点击事件
    handleTabClick(tab) {
      // 如果点击的是筛选按钮，触发筛选事件
      // tab.type是为了兼容mode=form模式
      if (tab.name === 'filter_btn' || tab.type === 'filter_btn') {
        // this.isShowFilterContent = !this.isShowFilterContent;
        this.handleFilterClick()
        // 触发tab-click事件，传递给父组件
        this.$emit('tab-click', tab);
        return
      }
      // 再点当前已激活 tab：Element 仍触发 tab-click，但不走 before-leave，直接忽略避免列表刷新与 savedData 串写
      if (!this.isLeavingTab) {
        return
      }
      this.isLeavingTab = false
      // 切换前保存一下已有数据,回传最新数据
      this.saveNewData = true
      this.handleConfirm(this.updateData.query, this.updateData.newQueryList)
      // this.$refs.filterFormRef.handleConfirm()
      // 触发tab-click事件，传递给父组件
      this.$emit('tab-click', tab);
    },
    // 筛选按钮点击事件
    handleFilterClick() {
      this.isShowFilterContent = !this.isShowFilterContent
      this.$emit('filter-click');
    },
    // 关闭 tabs 模式筛选弹层
    closeTabsFilterPopover() {
      const popover = this.$refs.filterPopoverRef
      if (popover && typeof popover.doClose === 'function') {
        popover.doClose()
      }
    },
    // 筛选条件数量
    handleFilterCount(count) {
      this.filterCount = count === 0 ? '' : count;
    },
    // 取消并关闭筛选弹层
    handleCancel() {
      this.closeTabsFilterPopover()
      if (this.$refs.filterPopoverSingleRef && typeof this.$refs.filterPopoverSingleRef.doClose === 'function') {
        this.$refs.filterPopoverSingleRef.doClose()
      }
      this.isShowFilterContent = false;
    },
    // 重置
    handleReset(query, newQueryList) {
      this.$emit('reset', query, this.activeName, newQueryList);
    },
    // 查询：默认关掉筛选弹层；切页签保存草稿时不关
    handleConfirm(query, newQueryList, isClose = true) {
      // 如果是点击切换tab进入的该方法，则保存一下切换前的已填写数据
      if (this.saveNewData) {
        const index = this.savedData.findIndex(item => item.viewName === this.oldActiveName)
        // 每次离开都更新完整独立快照，避免旧字段配置或远程回显串入下一轮切换
        const snapshot = JSON.parse(JSON.stringify({
          viewName: this.oldActiveName,
          query,
          queryList: newQueryList,
          changeCount: this.updateData.changeCount,
          extraFilterData: this.extraFilterData,
        }))
        if (index !== -1) {
          this.$set(this.savedData, index, snapshot)
        } else {
          this.savedData.push(snapshot)
        }
        this.saveNewData = false
        this.$nextTick(() => {
          // 继续切换标签的点击操作
          const index = this.savedData.findIndex(item => item.viewName === this.activeName)
          if (index !== -1) {
            // // 切换到已有数据时，回显筛选条件数量
            // this.showChangeCount = this.filterCount
            // 已有数据，就回去父组件更新页面
            this.$emit('history-data', this.savedData, this.activeName)
          } else {
            const item = this.viewList.filter(item => item.viewName === this.activeName)
            if (item.length > 0) {
              // 点击的是自定义视图，调接口
              this.getCustomViewDetail(item[0].id)
            } else {
              // 点击的是默认视图，回去设置默认值
              this.$emit('history-data', this.savedData, this.activeName)
            }
          }
        })
      } else {
        if (isClose !== false) {
          this.handleCancel()
        }
        // 点击查询：把条件交回列表，并按 isClose 决定是否已关弹层
        this.$emit('confirm', query, this.activeName, newQueryList, isClose);
      }
    },
    // 序列化视图筛选数据，并把业务页附加字段合并进 filterData（同 field 以附加字段为准）
    buildFilterData(queryList) {
      const extra = this.extraFilterData || [];
      const extraFields = extra.map(item => item.field);
      const list = (queryList || []).filter(item => !extraFields.includes(item.field));
      return JSON.stringify([...list, ...extra]);
    },
    // 保存当前自定义视图，合并业务页附加筛选状态
    handleSave(query, newQueryList) {
      const view = this.viewList.find(item => item.viewName === this.activeName)
      let id = '';
      let sortOrder = ''
      if (view) {
        id = view.id
        sortOrder = view.sortOrder
      } else {
        this.$message.warning('公共视图的默认筛选条件不允许修改，请另存为新视图，在新视图上进行修改')
        return
      }
      // 保存时要把最新筛选条件内容更新到配置列表中
      const updateQueryList = newQueryList.map(item => {
        const index = Object.keys(query).find(key => key === item.field)
        if ((item.type == 'select' && item.multiple) || item.type === 'cascader') {
          item.resultArr = query[index]
        } else if (item.type == 'date' && item.dateType == 'daterange') {
          item.resultArr = query[index]
        } else if (item.type == 'radio' || item.type == 'switch') {
          const v = query[index]
          item.value = (v === '' || v === null || v === undefined) ? null : (item.type === 'switch' ? Boolean(v) : v)
        } else {
          item.value = query[index] === '' ? '' : query[index]
        }
        return item
      })
      const params = {
        id: id,
        viewName: this.activeName,
        filterData: this.buildFilterData(updateQueryList),
        sortOrder: sortOrder,
      }
      api.editCustomView(params).then(res => {
        if (res.code == 0) {
          this.$message.success('保存成功');
          this.closeTabsFilterPopover()
          this.isShowFilterContent = false;
          this.handleConfirm(query, updateQueryList)
        }
      }).finally(() => {
        this.getViewList(this.activeName)
        this.getCustomViewDetail(id)
      });
    },
    // 打开视图保存弹窗
    handleSaveOther(query, newQueryList) {
      if (this.viewList.length >= 5) {
        this.$message.warning('自定义视图最多添加5个');
        return
      }
      this.dialogType = 'add'
      this.query = query
      // 另存为时要把最新筛选条件内容更新到配置列表中
      this.newQueryList = newQueryList.map(item => {
        const index = Object.keys(this.query).find(key => key === item.field)
        if ((item.type == 'select' && item.multiple) || item.type === 'cascader') {
          item.resultArr = this.query[index]
        } else if (item.type == 'date' && item.dateType == 'daterange') {
          item.resultArr = this.query[index]
        } else if (item.type == 'radio' || item.type == 'switch') {
          const v = this.query[index]
          item.value = (v === '' || v === null || v === undefined) ? null : (item.type === 'switch' ? Boolean(v) : v)
        } else {
          item.value = this.query[index] === '' ? '' : this.query[index]
        }
        return item
      })
      this.showAddCustomView = true;
    },
    // 关闭视图弹窗
    handleCloseAddCustomView() {
      this.showAddCustomView = false;
      this.dialogType = 'close'
    },
    // 新增或编辑视图时一并保存业务页附加筛选状态
    handleAddCustomView(title) {
      if (this.query.id) {
        const params = {
          id: this.query.id,
          viewName: title,
          filterData: this.buildFilterData(this.newQueryList),
          sortOrder: this.query.sortOrder,
        }
        api.editCustomView(params).then(res => {
          if (res.code == 0) {
            this.$message.success('修改成功');
            this.showAddCustomView = false;
            // this.handleConfirm(this.query, this.newQueryList)
          }
        }).finally(() => {
          this.getViewList(title)
        });
      } else {
        const params = {
          viewName: title,
          routePath: this.$route.path,
          projectId: this.$route.params.id || '-1',
          filterData: this.buildFilterData(this.newQueryList),
          sortOrder: this.viewList.length,
        }
        api.addCustomView(params).then(res => {
          if (res.code == 0) {
            this.$message.success('保存成功');
            this.showAddCustomView = false;
            this.closeTabsFilterPopover()
            this.isShowFilterContent = false;
            const oldActiveName = this.activeName;
            // 先选中新增方案，再保存旧页签草稿并加载目标方案
            return this.getViewList(title).then(() => {
              this.oldActiveName = oldActiveName;
              this.saveNewData = true;
              this.handleConfirm(this.query, this.newQueryList);
            });
          }
        });
      }
    },
    // 重置
    handleRestore() {
      const item = this.viewList.filter(item => item.viewName === this.activeName)
      if (item.length > 0) {
        // 点击的是自定义视图，调接口
        this.getCustomViewDetail(item[0].id)
      } else {
        // 点击的是默认视图，回去设置默认值
        this.$emit('history-data', [], this.activeName)
      }
      // this.newQueryList = this.queryList
    },
    // 获取视图列表
    getViewList(title) {
      const params = {
        routePath: this.$route.path,
        projectId: this.$route.params.id || -1,
      }
      return api.getyCustomView(params).then(res => {
        if (res.code == 0) {
          res.body.forEach(item => {
            item.edit = true // 出现更多按钮
            item.type = item.viewName
            item.name = item.viewName
          })
          this.viewList = res.body.sort((a, b) => a.sortOrder - b.sortOrder)
          this.activeName = title || this.activeName
        } else {
          this.viewList = []
        }
      });
    },
    // 下拉菜单点击事件
    handleDropdownCommand(command, item) {
      if (command === 'edit') {
        this.handleEditView(item)
      } else if (command === 'delete') {
        this.handleDeleteView(item)
      }
    },
    // 修改视图
    handleEditView(item) {
      this.showAddCustomView = true
      this.query = item
      this.dialogType = 'edit'
    },
    // 删除视图
    handleDeleteView(item) {
      api.deleteCustomView(item.id).then(res => {
        if (res.code == 0) {
          this.$message.success('删除成功');
          this.getViewList(this.newTabsList[0].type)
        }
      });
    },
    // 获取视图详情
    getCustomViewDetail(id) {
      api.getCustomViewDetail(id).then(res => {
        if (res.code == 0) {
          const filterData = JSON.parse(res.body.filterData)
          this.$emit('get-query-list', filterData, this.activeName)
        }
      });
    },
    // 保存展开状态
    getExpandStatus() {
      this.$emit('get-expand-status', this.isShowFilterContent)
    },
    // 接收最新数据
    handleGetUpdateData(query, newQueryList, changeCount) {
      this.updateData.query = query
      this.updateData.newQueryList = newQueryList
      this.updateData.changeCount = changeCount
      this.updateData.activeName = this.activeName
      this.$emit('get-update-data', query, newQueryList, changeCount, this.activeName);
    },
    handleClickOutside(event) {
      // 获取 popover 内容区域
      const popperEl = document.querySelector('.filter-popover-group')
      // 获取筛选按钮
      const filterBtn = this.$el.querySelector('.filter-tab-item')
      // 获取弹窗区域
      const dialogEl = document.querySelector('.cc-dialog-wrap') || document.querySelector('.el-dialog__wrapper')
      // 如果点击在 popover 内容区域内，不关闭
      if (popperEl && popperEl.contains(event.target)) {
        return
      }
      // 如果点击在筛选按钮上，不关闭
      if (filterBtn && filterBtn.contains(event.target)) {
        return
      }
      // 如果点击在弹窗内，不关闭
      if (dialogEl && dialogEl.contains(event.target)) {
        return
      }
      // 其他情况关闭 popover
      this.isShowFilterContent = false
    },
    // 更新弹窗展开关闭状态
    toggleFilterContent(val) {
      this.$nextTick(() => {
        setTimeout(() => {
          this.$set(this, 'isShowFilterContent', val)
        }, 200)
      })
    }
  },
};
</script>
<style lang="scss" scoped>
.filter-view {
  width: 100%;
  box-sizing: border-box;
  background-color: #fff;
  border-radius: 4px;
  padding-bottom: 10px;
  &.has-no-tabs {
    padding-bottom: 0;
    .filter-header {
      border-bottom: none;
    }
  }
  // ::v-deep .el-tabs__header {
  //   margin-bottom: 10px;
  // }
  .filter-header {
    position: relative;
    padding-top: 10px;
    border-bottom: 1px solid #E4E7ED;
    .filter-tab-item {
      margin-left: 10px;
      padding: 0 10px;
      border-radius: 4px;
      &:hover {
        background-color: #f5f7fa;
      }
      .icon-shaixuan {
        vertical-align: middle;
      }
      .filter-count-badge {
        line-height: 1;
        vertical-align: baseline;
        ::v-deep .el-badge__content {
          border: 0;
          height: 14px;
          line-height: 14px;
          min-width: 14px;
          padding: 0 4px;
          font-size: 10px;
          top: 0;
          right: 0;
          transform: translate(50%, -50%);
        }
      }
    }
    .filter-header-tabs {
      display: flex;
      align-items: center;
      min-width: 0;
      max-width: calc(100% - 32%);

      .left-group {
        display: flex;
        align-items: center;
        margin: 0 0 0 20px;
        height: auto;

        ::v-deep .filter-input {
          margin-right: 0;
        }
      }
    }
    ::v-deep .el-tabs {
      flex: 0 1 auto;
      width: auto;
      max-width: calc(100% - 80px);
      min-width: 0;
    }
    ::v-deep .el-tabs--card > .el-tabs__header,
    ::v-deep .el-tabs__header.is-top {
      padding: 0 0 0 12px;
      margin-bottom: 0;
      width: auto;
      border-bottom: none;
    }
    ::v-deep .el-tabs__header .el-tabs__nav {
      border-radius: 4px;
    }
    ::v-deep .el-tabs__header .el-tabs__nav-wrap::after {
      padding: 0;
      width: 0;
    }
    ::v-deep .el-tabs__active-bar {
      height: 0;
    }
    ::v-deep .el-tabs__item.is-top {
      height: 40px;
      line-height: 40px;
      padding: 0 16px !important;
      color: #000;
      width: auto;
    }
    ::v-deep .el-tabs__item.is-top.is-active {
      color: #0c50a5;
      font-weight: 700;
      font-size: 14px;
    }
    ::v-deep .el-tabs__nav-prev {
      line-height: 40px;
    }
    ::v-deep .el-tabs__nav-next {
      line-height: 40px;
    }
    .filter-tab-item {
      display: inline-block;
      align-items: center;
      vertical-align: middle;
      flex-shrink: 0;
      height: 40px;
      line-height: 40px;
      cursor: pointer;
      .filter-text {
        font-size: 12px;
        margin-left: 4px;
      }
      .iconfont {
        font-size: 14px;
        vertical-align: middle;
      }
    }
    .is-btn-active{
      color: #409EFF;
    }
    ::v-deep .el-dropdown{
      line-height: 19px;
    }
    .more-btn{
      width: 14px;
      height: 14px;
      vertical-align: middle;
      margin-left:12px;
    }
  }
}
.right-group{
  position: absolute;
  top: 5px;
  right: 20px;
  text-align: right;
  min-width: 30%;
  height: 41px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  box-sizing: border-box;
  ::v-deep .el-button+.el-button{
    margin-left: 0px;
  }
  // form：无业务右按钮时不占位；有则贴右
  &.is-form-filter {
    position: static;
    top: auto;
    right: auto;
    min-width: 0;
    height: auto;
    margin: 5px 20px 5px auto;
    flex-shrink: 0;
  }
}
.left-group{
  margin-bottom:10px;
  margin-left:10px;
  height: 28px;
}
// form：有 left-group 则搜+筛选靠左；无则筛选在 right-group 贴右
.filter-header.is-form-mode {
  padding: 0;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
  box-sizing: border-box;

  .left-group {
    display: flex;
    align-items: center;
    margin: 5px 0 5px 20px;
    height: auto;
    min-height: 0;
    flex: 0 0 auto;

    ::v-deep .filter-input {
      margin-right: 0;
    }
  }
}
</style>

<!-- 全局样式块，用于处理 el-popover 等渲染到 body 下的组件 -->
<style lang="scss">
// 筛选内容
.el-popover{
  border-radius: 5px;
  box-shadow: rgb(235, 235, 237) 0px 4px 8px !important;
}
.filter-popover-group{
  .filter-warp{
    .filter-warp-header{
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #ebeef5;
      padding-bottom: 12px;
    }
    .title{
      font-size: 16px;
      font-weight: 700;
      color: #000;
    }
    .close-btn{
      cursor: pointer;
    }
    .filter-content{
      margin-top: 20px;
    }
  }
}
</style>
