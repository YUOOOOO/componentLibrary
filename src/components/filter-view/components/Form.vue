<template>
  <div>
    <el-form :model="query" :label-width="formLabelWidth" :inline="true" ref="filterForm" class="filter-form" :class="filterFormClass">
      <div class="filter-form-cols" :style="formColsStyle">
        <div
          v-for="(colItems, colIndex) in formColumns"
          :key="'col-' + colIndex"
          class="filter-form-col"
        >
          <template v-for="(item) in colItems">
            <el-form-item
              v-if="item.type === 'group'"
              :key="'g-' + item.field"
              :label="item.fieldName"
              :class="{ 'is-span-2': item.span === 2 }"
            >
              <div class="group-children">
                <template v-for="(child, idx) in normalizeGroupChildren(item)">
                  <span
                    v-if="child.type === 'separator'"
                    :key="'sep-' + item.field + '-' + idx"
                    class="group-separator"
                  >{{ child.text || '~' }}</span>
                  <filter-field-control
                    v-else
                    :key="child.field || ('child-' + idx)"
                    :item="child"
                    :value="query[child.field]"
                    :project-id="filterProjectId"
                    :style="groupChildStyle(child)"
                    @input="(v) => $set(query, child.field, v)"
                    @remote-search="remoteSearch"
                    @change="handleChange"
                    @switch-change="handleSwitchChange"
                    @number-input="handleNumberInput"
                  />
                </template>
              </div>
            </el-form-item>
            <el-form-item
              v-else
              :key="item.field"
              :label="item.fieldName"
              :prop="item.field"
              :class="{ 'is-span-2': item.span === 2 }"
            >
              <filter-field-control
                :item="item"
                :value="query[item.field]"
                :project-id="filterProjectId"
                @input="(v) => $set(query, item.field, v)"
                @remote-search="remoteSearch"
                @change="handleChange"
                @switch-change="handleSwitchChange"
                @number-input="handleNumberInput"
              />
            </el-form-item>
          </template>
        </div>
      </div>
      <slot name="form-item"></slot>
    </el-form>
    <div class="filter-btn-group" :class="{ 'is-single-col': showFormVertical && mode !== 'form' }">
      <template v-if="mode === 'tabs'">
        <div class="filter-scheme">
          <span class="filter-scheme-label">筛选方案</span>
          <el-tooltip
            effect="dark"
            content="保存当前筛选条件为独立页签，后续可直接切换查看"
            placement="top"
          >
            <i class="el-icon-question filter-scheme-tip" />
          </el-tooltip>
          <div class="filter-scheme-actions">
            <el-button
              v-if="changeCount > 0 || showChangeCount > 0 || hasExtraFilterData"
              v-bind="singleColBtnBind"
              @click="handleSave"
            >保存</el-button>
            <el-button v-bind="singleColBtnBind" @click.stop="handleSaveOther">另存为</el-button>
            <el-button v-bind="singleColBtnBind" @click="handleRestore">还原</el-button>
          </div>
        </div>
        <span class="filter-btn-divider" />
      </template>
      <div class="filter-btn-actions">
        <el-button v-bind="singleColBtnBind" @click="handleCancel">取消</el-button>
        <el-button v-bind="singleColBtnBind" @click="handleReset">重置</el-button>
        <el-button v-bind="singleColBtnBind" type="primary" @click="handleConfirm">查询</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { get } from '@frame/utils/http.js';
import FilterFieldControl from './FilterFieldControl.vue';

// 每列默认最多 7 项，先填满左列再进下一列；父级可按视口高度下调
const FILTER_ITEMS_PER_COL = 7;
// 按字段隔离请求，避免慢响应覆盖后续精确匹配或清空操作。
const latestSearch = new WeakMap();

export default {
  name: 'FilterForm',
  components: {
    FilterFieldControl,
  },
  props: {
    // 筛选条件配置列表
    queryList: {
      type: Array,
      default: () => [],
    },
    // 模式，tabs是tab页模式，form是按钮模式
    mode: {
      type: String,
      default: 'tabs',
    },
    // 是否实时更新父组件数据
    alwaysUpdate: {
      type: Boolean,
      default: false,
    },
    // 是否显示垂直布局
    showFormVertical: {
      type: Boolean,
      default: false,
    },
    // 弹层列数，与 itemsPerCol 一起竖向切分
    columnCount: {
      type: Number,
      default: 2,
    },
    // 每列条数（父级按页面高度计算）
    itemsPerCol: {
      type: Number,
      default: FILTER_ITEMS_PER_COL,
    },
    // 外部传入的已筛选条件数量，用于控制保存/另存为/还原按钮的显示
    showChangeCount: {
      type: Number,
      default: 0,
    },
    // 业务页是否配置了附加筛选字段（如我的关注）；有则可保存附加状态
    hasExtraFilterData: {
      type: Boolean,
      default: false,
    },
    // 业务页单独指定 label 宽；空则沿用竖排 100px / 多列 140px
    labelWidth: {
      type: String,
      default: '',
    },
    // 列数 × 视口 24% 未封顶宽；tabs 超出弹层宽时列容器按此出横向滚动
    contentWidth: {
      type: Number,
      default: 0,
    },
    // 当前弹层宽（tabs 上限为两列内容宽）
    popoverWidth: {
      type: Number,
      default: 0,
    },
  },
  data() {
    return {
      query: {}, // 存储表单数据的对象
      newQueryList: [], // 内部处理后的 queryList，包含默认值和合并的属性
      // 字段选项的默认配置
      fieldOptions: {
        fieldName: '', // 字段显示名称
        field: '', // 字段对应数据模型的键
        type: '', // 组件类型 (input, select, cascader, date, radio, switch)
        value: '', // 默认值
        fileldType: '', // 字段数据类型 (未被使用，可考虑移除或扩展)
        validate: false, // 是否需要验证 (未被使用，可考虑移除或扩展)
        dateType: 'date', // 日期组件类型 (date, daterange等)
        multiple: false, // 是否多选 (select, cascader)
        pickerOptions: [], // 日期选择器的额外配置
        render: () => {}, // 自定义渲染函数 (未被使用，可考虑移除或扩展)
        options: [], // 下拉、单选、级联的选项
        remote: false, // select 是否开启远程搜索
        url: '', // 远程搜索的URL
        placeholder: '', // 输入框或选择器的占位文本
        maxLength: 0, // 输入框最大长度 (未被使用，可考虑移除或扩展)
        readonly: false, // 是否只读
        disabled: false, // 是否禁用
        show: true, // 是否显示该表单项
      },
      markModified: false, // 标记开关是否修改过
    };
  },
  computed: {
    // 模块树只接受单个项目；多选项目名称不能直接传数组
    filterProjectId() {
      const projectId = this.query && this.query.projectId;
      if (Array.isArray(projectId)) {
        return projectId.length === 1 ? projectId[0] : null;
      }
      return projectId === '' || projectId === undefined ? null : projectId;
    },
    // 表单 class：仅一列时走竖排 label；tabs 内容宽超出弹层时横向滚动
    filterFormClass() {
      return {
        'filter-form-vertical': this.showFormVertical,
        'is-form-mode': this.mode === 'form',
        'is-h-scroll': this.needHScroll,
      };
    },
    needHScroll() {
      const cap = Number(this.popoverWidth);
      return this.mode !== 'form' && cap > 0 && Number(this.contentWidth) > cap;
    },
    formColsStyle() {
      if (!this.needHScroll) {
        return {};
      }
      return { minWidth: `${this.contentWidth}px` };
    },
    // 业务页可覆盖 label 宽（问题评审长文案）
    formLabelWidth() {
      if (this.labelWidth) {
        return this.labelWidth;
      }
      return this.showFormVertical ? '100px' : '140px';
    },
    // tabs 单列弹层底栏用 mini 防溢出；form 模式跟全部项目一致用默认 small
    singleColBtnBind() {
      if (this.mode === 'form') {
        return {};
      }
      return this.showFormVertical ? { size: 'mini' } : {};
    },
    // 按每列 itemsPerCol 竖向切分；列数跟父级 columnCount 对齐，最后一列吃余数
    formColumns() {
      const items = (this.newQueryList || []).filter((item) => item.show);
      const colCount = Math.max(1, Number(this.columnCount) || 1);
      const perCol = Math.max(1, Number(this.itemsPerCol) || FILTER_ITEMS_PER_COL);
      const columns = [];
      for (let i = 0; i < colCount; i++) {
        const start = i * perCol;
        const end = i === colCount - 1 ? items.length : start + perCol;
        columns.push(items.slice(start, end));
      }
      return columns;
    },
    // 计算筛选条件变化数量（基于 flatten 后的字段，避免 group 错位）
    changeCount() {
      const base = this.flattenQueryItems(this.queryList);
      const curr = this.flattenQueryItems(this.newQueryList);
      const currMap = {};
      curr.forEach((item) => {
        if (item && item.field) {
          currMap[item.field] = item;
        }
      });
      let count = 0;
      base.forEach((item) => {
        const newItem = currMap[item.field];
        if (!newItem) return;
        if (this.isArrayField(item)) {
          // 数组类型：JSON 字符串比较
          if (JSON.stringify(item.resultArr || []) !== JSON.stringify(newItem.resultArr || [])) {
            count++;
          }
        } else if (item.type === 'checkbox' || item.type === 'switch') {
          // checkbox/switch：按布尔比较
          if (Boolean(item.value) !== Boolean(newItem.value)) {
            count++;
          }
        } else if (item.type === 'radio') {
          // radio：空串与 null 视为同一空值
          const oldVal = item.value === '' ? null : item.value;
          const newVal = newItem.value === '' ? null : newItem.value;
          if (oldVal !== newVal) {
            count++;
          }
        } else {
          // input/date 等标量：空串与 null 视为同一空值
          const oldVal = item.value === '' ? null : item.value;
          const newVal = newItem.value === '' ? null : newItem.value;
          if (oldVal !== newVal) {
            count++;
          }
        }
      });
      // 项目A切换到项目B，B再切换回A，queryList变成了项目A编辑后的，导致count=0，但是实际showChangeCount是有值的，所以需要返回showChangeCount的值
      return this.showChangeCount > 0 ? this.showChangeCount : count;
    },
  },
  watch: {
    queryList: {
      // 监听 queryList 变化，按空值约定初始化 query 与内部 newQueryList
      handler(newVal) {
        if (newVal.length > 0) {
          const newQueryList = [];
          const newQuery = {};
          newVal.forEach((item) => {
            const mergedItem = { ...this.fieldOptions, ...item }; // 合并默认配置

            // group：只初始化 children，父 field 不写入 query
            if (item.type === 'group') {
              const mergedChildren = (item.children || []).map((child) => {
                const mergedChild = { ...this.fieldOptions, ...child };
                if (child.type !== 'separator') {
                  this.applyRemoteEchoOptions(mergedChild, child);
                  newQuery[child.field] = this.resolveInitialValue(mergedChild);
                }
                return mergedChild;
              });
              newQueryList.push({ ...mergedItem, children: mergedChildren });
              return;
            }

            newQueryList.push(mergedItem);
            newQuery[item.field] = this.resolveInitialValue(mergedItem);
            this.applyRemoteEchoOptions(mergedItem, item);
          });
          this.$set(this, 'query', newQuery); // 更新 query 对象
          this.$set(this, 'newQueryList', newQueryList); // 更新内部 queryList
        }
      },
      deep: true,
      immediate: true,
    },
    query: {
      // 监听 query 变化：统计非空数量，并按 alwaysUpdate 回写 newQueryList
      handler(newVal) {
        const count = this.handleNotEmptyCount(newVal);
        this.$emit('filter-count', count); // 发送非空字段数量给父组件

        // 如果设置了 alwaysUpdate，则实时回传最新数据给父组件
        if (this.alwaysUpdate) {
          const updatedQueryList = JSON.parse(JSON.stringify(this.newQueryList));
          updatedQueryList.forEach((item) => {
            // group：只回写 children 字段
            if (item.type === 'group') {
              (item.children || []).forEach((child) => {
                if (child && child.type !== 'separator') {
                  this.syncItemValueFromQuery(child, newVal);
                }
              });
              return;
            }
            this.syncItemValueFromQuery(item, newVal);
          });
          this.$set(this, 'newQueryList', updatedQueryList);
          this.$emit('get-update-data', this.query, updatedQueryList, this.changeCount);
        }
      },
      deep: true, // 深度监听
      immediate: true, // 立即执行
    },
  },
  methods: {
    // group 子项宽度：widthPercent 按内容区百分比；未配则输入类吃剩余宽、compact 自适应
    groupChildStyle(child) {
      if (!child || child.widthPercent === null || child.widthPercent === undefined || child.widthPercent === '') {
        return null;
      }
      const pct = Number(child.widthPercent);
      if (!Number.isFinite(pct) || pct <= 0) {
        return null;
      }
      return {
        flex: `0 0 ${pct}%`,
        width: `${pct}%`,
        maxWidth: `${pct}%`,
      };
    },

    // group 子项：配置了 separator（含 ''）时在控件之间插入分隔符；空串默认 '~'
    normalizeGroupChildren(item) {
      const children = (item && item.children) || [];
      if (!item || item.separator == null) {
        return children;
      }
      if (children.some((child) => child && child.type === 'separator')) {
        return children;
      }
      const text = item.separator === '' ? '~' : item.separator;
      const out = [];
      children.forEach((child, index) => {
        if (index > 0) {
          out.push({ type: 'separator', text });
        }
        out.push(child);
      });
      return out;
    },
    // 判断字段是否为数组空值约定（多选/级联/日期范围）
    isArrayField(item) {
      return (
        (item.type === 'select' && item.multiple) ||
        item.type === 'cascader' ||
        (item.type === 'date' && item.dateType === 'daterange')
      );
    },

    // 按字段类型返回空值：数组 []、checkbox false、其余标量 null
    emptyValueFor(item) {
      if (this.isArrayField(item)) return [];
      if (item.type === 'checkbox') return false;
      return null;
    },

    // 根据配置解析初始化值（优先 item.value/resultArr；空标量→null，checkbox→false）
    resolveInitialValue(item) {
      if (this.isArrayField(item)) {
        return item.resultArr || [];
      }
      if (item.type === 'checkbox') {
        if (item.value === '' || item.value === null || item.value === undefined) {
          return false;
        }
        return Boolean(item.value);
      }
      // 标量：''/undefined → null；保留 null/false/0 等
      if (item.value === '' || item.value === undefined) {
        return null;
      }
      if (item.type === 'switch') {
        return item.value === null ? null : Boolean(item.value);
      }
      // radio/input/select/date：保留原值
      return item.value;
    },

    // 展开 group.children，供 init/reset/count 共用；跳过 separator
    flattenQueryItems(list = [], visibleOnly = false) {
      const out = [];
      list.forEach((item) => {
        if (visibleOnly && item && item.show === false) return;
        if (item && item.type === 'group' && Array.isArray(item.children)) {
          item.children.forEach((child) => {
            if (child && child.type !== 'separator') {
              if (visibleOnly && child.show === false) return;
              out.push(child);
            }
          });
        } else if (item && item.type !== 'group' && item.type !== 'separator') {
          out.push(item);
        }
      });
      return out;
    },

    // 按当前值合并回显选项，外部快捷选择优先，避免旧项目名称覆盖新选择
    applyRemoteEchoOptions(mergedItem, rawItem) {
      if (!(rawItem && rawItem.remote) && !(mergedItem && mergedItem.remote)) {
        return;
      }
      // 查找分组子项已有的回显数据
      const findItem = (list) => {
        for (const item of list || []) {
          if (item.field === mergedItem.field) return item;
          if (item.type === 'group') {
            const child = findItem(item.children);
            if (child) return child;
          }
        }
        return null;
      };
      const existingItem = findItem(this.newQueryList);
      const values = mergedItem.multiple ? (mergedItem.resultArr || []) : [mergedItem.value];
      const candidates = [
        ...((rawItem && rawItem.remoteEchoOptions) || []),
        ...((rawItem && rawItem.options) || []),
        ...((existingItem && existingItem.remoteEchoOptions) || []),
        ...((existingItem && existingItem.options) || []),
      ];
      const echoOpts = values.filter(value => value !== null && value !== undefined && value !== '')
        .map(value => {
          const option = candidates.find(item => String(item.value) === String(value));
          return option ? { ...option, value } : null;
        }).filter(Boolean);
      mergedItem.remoteEchoOptions = echoOpts;
      if (echoOpts.length > 0) {
        mergedItem.options = [...echoOpts, ...(mergedItem.options || []).filter(item =>
          !echoOpts.some(option => String(option.value) === String(item.value)))];
      }
    },

    // 将 query 当前值回写到筛选项的 value/resultArr（空标量写 null）
    syncItemValueFromQuery(item, queryMap) {
      const currentValue = queryMap[item.field];
      if (this.isArrayField(item)) {
        item.resultArr = Array.isArray(currentValue) ? currentValue : [];
      } else if (item.type === 'checkbox') {
        item.value = Boolean(currentValue);
      } else if (item.type === 'switch') {
        item.value = (currentValue === '' || currentValue === null || currentValue === undefined)
          ? null
          : Boolean(currentValue);
      } else {
        item.value = (currentValue === '' || currentValue === null || currentValue === undefined)
          ? null
          : currentValue;
      }
    },

    // 取消操作，通知父组件
    handleCancel() {
      this.$emit('cancel');
    },

    // 重置表单：一律空值（多选 []，checkbox false，其余 null）；进页默认值仍走 value/resultArr
    handleReset() {
      this.flattenQueryItems(this.newQueryList).forEach((item) => {
        const next = this.emptyValueFor(item);
        this.$set(this.query, item.field, next);
        if (this.isArrayField(item)) {
          this.$set(item, 'resultArr', Array.isArray(next) ? next.slice() : []);
        } else {
          this.$set(item, 'value', next);
        }
      });
      this.$emit('reset', this.query, this.newQueryList);
    },

    // 查询：把当前表单和 queryList 交给父组件
    handleConfirm() {
      this.$emit('confirm', this.query, this.newQueryList);
    },

    // 保存操作，通知父组件
    handleSave() {
      this.$emit('save', this.query, this.newQueryList);
    },

    // 另存为操作，通知父组件
    handleSaveOther() {
      this.$emit('save-other', this.query, this.newQueryList);
    },

    // 还原操作，将表单数据还原到初始的 queryList 状态
    handleRestore() {
      // const restoredQueryList = JSON.parse(JSON.stringify(this.queryList)); // 深拷贝初始 queryList
      // const restoredQuery = {};
      // restoredQueryList.forEach((item) => {
      //   // 根据字段类型还原对应的值
      //   if (
      //     (item.type === 'select' && item.multiple) ||
      //     item.type === 'cascader' ||
      //     (item.type === 'date' && item.dateType === 'daterange')
      //   ) {
      //     restoredQuery[item.field] = item.resultArr || [];
      //   } else if (item.type === 'radio' || item.type === 'switch') {
      //     restoredQuery[item.field] = item.value === '' ? '' : Boolean(item.value);
      //   } else {
      //     restoredQuery[item.field] = item.value || '';
      //   }
      // });
      // this.$set(this, 'query', restoredQuery); // 更新 query 对象
      // this.$emit('confirm', restoredQuery, restoredQueryList, false); // 通知父组件已还原
      this.$emit('restore')
    },

    /**
     * 计算非空字段的数量
     * @param {object} query 当前表单数据
     * @returns {number} 非空字段数量
     */
    handleNotEmptyCount(query) {
      const fieldItems = this.flattenQueryItems(
        this.newQueryList.length ? this.newQueryList : this.queryList,
        true,
      );
      // switch/checkbox 的 false 不计入已筛选条件
      const falseAsEmptyFields = fieldItems
        .filter((item) => item.type === 'switch' || item.type === 'checkbox')
        .map((item) => item.field);

      let notEmptyCount = 0;
      fieldItems.forEach((item) => {
        if (!item || !item.field) return;
        const val = query[item.field];
        if (falseAsEmptyFields.includes(item.field) && val === false) return;
        // null/undefined/''/[] 视为空
        if (val === null || val === undefined) return;
        if (typeof val === 'string' && val.trim() === '') return;
        if (Array.isArray(val) && val.length === 0) return;
        notEmptyCount += 1;
      });
      return notEmptyCount;
    },

    /**
     * 远程搜索方法，用于 el-select 的 remote 模式
     * @param {string} queryString 查询字符串
     * @param {object} item 当前筛选条件配置项
     */
    // 精确关键词优先展示配置选项，其余输入按接口远程搜索。
    remoteSearch(queryString, item) {
      const request = Symbol();
      latestSearch.set(item, request);
      if (item.remoteExactOptions && Object.prototype.hasOwnProperty.call(item.remoteExactOptions, queryString)) {
        item.options = item.remoteExactOptions[queryString].map(option => ({ ...option }));
        return;
      }
      if (queryString !== '') {
        // 调用后端接口进行模糊搜索
        return get(item.url + queryString).then((res) => {
          if (latestSearch.get(item) !== request) return;
          if (res.code === 0 && res.body) {
            const rawList = Array.isArray(res.body)
              ? res.body
              : (Array.isArray(res.body.list) ? res.body.list : [])
            const mapped = rawList.map((option) => {
              if (item.field === 'projectId') {
                return {
                  label: `【${option.projectNo}】${option[item.formatRemote.label]}`,
                  value: option[item.formatRemote.value],
                }
              } else if (item.url && item.url.includes('UserExtend/simple/search')) {
                // 人员的下拉选项需要传姓名时，根据formatRemote的值来回显
                if (item.formatRemote && item.formatRemote.label) {
                  return {
                    label: `${option.name}(${option.empSn})`,
                    value: option[item.formatRemote.value],
                  }
                }
                // 人员的下拉选项增加工号
                return {
                  label: `${option.name}(${option.empSn})`,
                  value: option.id,
                }
              }
              return {
                label: option[item.formatRemote.label],
                value: option[item.formatRemote.value],
              }
            })
            const seen = new Set()
            item.options = mapped.filter((opt) => {
              if (opt.value === undefined || opt.value === null || seen.has(opt.value)) return false
              seen.add(opt.value)
              return true
            })
          } else {
            item.options = [];
          }
        });
      } else {
        item.options = []; // 查询字符串为空时清空选项
      }
    },

    /**
     * 远程下拉选择回调，处理选中的值和回显选项
     * @param {Array|string} val 选中的值
     * @param {object} item 当前筛选条件配置项
     */
    handleChange(val, item) {
      // 特定逻辑：如果项目选择为空，则关闭“包含子项目”开关
      if (item.field === 'projectId' && Array.isArray(val) && val.length === 0 && this.query.isIncludeSubProject) {
        this.$set(this.query, 'isIncludeSubProject', false);
      }
      this.$set(this.query, item.field, val); // 更新表单数据

      // 保存已选中的选项，用于回显
      let echoOptions = [];
      // 远程搜索 + 单选：val 为字符串/数字
      if (item.remote && !item.multiple) {
        if (val !== '' && val !== null && val !== undefined) {
          const selectedOption = item.options.find((opt) => opt.value === val);
          if (selectedOption) {
            echoOptions = [selectedOption];
          }
        }
      } else if (Array.isArray(val)) {
        // 远程搜索 + 多选：val 为数组
        if (val.length > 0) {
          echoOptions = val
            .map((selectValue) => item.options.find((opt) => opt.value === selectValue))
            .filter(Boolean);
        }
      } else {
        // 非远程单选
        if (val !== '' && val !== null && val !== undefined) {
          const selectedOption = item.options.find((opt) => opt.value === val);
          if (selectedOption) {
            echoOptions = [selectedOption];
          }
        }
      }

      // 同时回写分组子项，确保项目选项随确认事件一起传出
      const saveEchoOptions = (list) => {
        (list || []).forEach((listItem) => {
          if (listItem.type === 'group') {
            saveEchoOptions(listItem.children);
          } else if (listItem.field === item.field) {
            this.$set(listItem, 'remoteEchoOptions', echoOptions);
          }
        });
      };
      saveEchoOptions(this.newQueryList);
    },

    // 数字输入过滤：在 @input 写入后用 nextTick 纠正，避免与 FilterFieldControl 的 input 双写冲突
    handleNumberInput(val, item) {
      // 如果是数字类型输入，过滤非数字字符
      if (item.inputType === 'number') {
        const filtered = String(val == null ? '' : val).replace(/[^0-9]/g, '');
        if (filtered !== String(val == null ? '' : val)) {
          // 等本轮 @input 写完后再纠正为纯数字（空则对齐控制层 null）
          this.$nextTick(() => {
            this.$set(this.query, item.field, filtered === '' ? null : filtered);
          });
        }
      }
    },

    /**
     * 开关组件改变事件处理
     * @param {object} item 当前筛选条件配置项
     */
    handleSwitchChange(item) {
      // 特定逻辑：如果“项目ID”为空，且当前开关是“isIncludeSubProject”，则给出警告并强制关闭开关
      if (this.query.projectId && this.query.projectId.length === 0 && item.field === 'isIncludeSubProject') {
        this.$message.warning('请先选择项目');
        this.$set(this.query, item.field, false); // 强制设置为 false
      } else {
        this.markModified = true;
      }
    },
  },
};
</script>
<style lang="scss" scoped>
.filter-form{
  display: flex;
  flex-wrap: wrap;
  column-gap: 16px;
  overflow: visible;
  &.is-form-mode {
    overflow-x: visible;
  }
  &.is-h-scroll {
    overflow-x: auto;
    overflow-y: hidden;
  }
  .filter-form-cols {
    display: flex;
    column-gap: 16px;
    width: 100%;
  }
  .filter-form-col {
    flex: 1;
    min-width: 0;
  }
  ::v-deep .el-form-item{
    width: 100%;
    margin-right: 0;
    display: flex;
    flex-direction: row;
    align-items: center;
    float: left;
    &.is-span-2 {
      width: 100%;
    }
  }
  ::v-deep .el-form-item__label{
    text-align: left;
    white-space: nowrap;
    padding-top: 0;
    line-height: 32px;
    height: 32px;
  }
  ::v-deep .el-form-item__content{
    flex: 1;
    line-height: 32px;
    .el-select,
    .el-input,
    .el-input__inner,
    .el-radio-group{
      width: 100%;
    }
    .el-select {
      .el-input__suffix,
      .el-input__suffix-inner {
        display: inline-flex;
        align-items: center;
        height: 100%;
      }
      .el-input__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
    }
    .el-radio-group {
      display: inline-flex;
      align-items: center;
      height: 32px;
    }
    .el-radio {
      display: inline-flex;
      align-items: center;
      height: 32px;
      line-height: 32px;
      margin-top: 0;
    }
  }
  .group-children {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-width: 0;
    > .filter-field-control {
      flex: 1 1 auto;
      min-width: 0;
      &.is-compact {
        flex: 0 0 auto;
        width: auto;
      }
    }
    .group-separator {
      flex: none;
      color: #606266;
      line-height: 1;
      user-select: none;
    }
  }
}
::v-deep .el-cascader{
  width: 100%;
}
    .filter-btn-group{
      width: 100% !important;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 12px;
      margin-bottom: 20px;
      padding-top: 12px;
      border-top: 1px solid #ebeef5;
    }
    .filter-scheme {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: none;
      .filter-scheme-label {
        color: #606266;
        font-size: 14px;
        line-height: 1;
      }
      .filter-scheme-tip {
        color: #0c50a5;
        cursor: pointer;
        font-size: 14px;
      }
    }
    .filter-btn-divider {
      flex: none;
      width: 1px;
      height: 16px;
      background-color: #dcdfe6;
      margin: 0 20px;
    }
    .filter-btn-actions {
      flex: none;
    }
    .filter-btn-group.is-single-col {
      .filter-scheme {
        gap: 4px;
        .filter-scheme-label {
          font-size: 12px;
        }
      }
      .filter-btn-divider {
        margin: 0 6px;
      }
      .filter-scheme-actions,
      .filter-btn-actions {
        ::v-deep .el-button {
          padding: 4px 6px;
        }
        ::v-deep .el-button + .el-button {
          margin-left: 4px;
        }
      }
    }
.filter-form-vertical{
  max-height: 400px;
  overflow-x: hidden !important;
  overflow-y: auto;
  scrollbar-gutter: stable;
  ::v-deep .el-form-item{
    width: 100%;
  }
  .filter-form-cols,
  .filter-form-col {
    min-width: 0;
    max-width: 100%;
  }
}
</style>
