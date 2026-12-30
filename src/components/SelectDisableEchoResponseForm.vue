<template>
  <el-select
    :value="currentSelectValue"
    :disabled="disabled"
    :placeholder="placeholder"
    :clearable="clearable"
    :filterable="filterable"
    :multiple="multiple"
    :popper-class="mergedPopperClass"
    v-bind="$attrs"
    @change="handleChange"
  >
    <!-- 全选复选框选项 -->
    <el-option
      v-if="showSelectAll && multiple && enabledOptions.length > 0"
      class="select-all-option"
      :value="SELECT_ALL_KEY"
      :label="isAllSelected ? '取消全选' : '全选'"
    >
      <div class="select-all-content" @click.stop="handleSelectAllCheckbox">
        <el-checkbox
          :value="isAllSelected"
          :indeterminate="isIndeterminate"
        >
          {{ isAllSelected ? '取消全选' : '全选' }}
        </el-checkbox>
        <span class="select-all-count">{{ selectedOptionCount }}/{{ enabledOptions.length }}已选</span>
      </div>
    </el-option>

    <el-option
      v-for="item in echoOptions"
      :key="'echo-' + item.value"
      class="select-disable-echo-hidden-option"
      :label="item.label"
      :value="item.value"
      disabled
    />
    <el-option
      v-if="enabledOptions.length === 0"
      disabled
      label="暂无数据"
      value="-1000"
    />
    <el-option
      v-for="item in enabledOptions"
      :key="getOptionValue(item)"
      :label="getOptionLabel(item)"
      :value="getOptionValue(item)"
      :class="{ 'select-checkbox-option': showSelectAll && multiple }"
    >
      <template v-if="showSelectAll && multiple">
        <el-checkbox :value="isOptionSelected(item)" tabindex="-1" />
        <span>{{ getOptionLabel(item) }}</span>
      </template>
    </el-option>
  </el-select>
</template>

<script>
export default {
  name: 'SelectDisableEchoResponseForm',
  inheritAttrs: false,
  props: {
    value: {
      type: [String, Number, Array],
      default: '',
    },
    options: {
      type: Array,
      default: () => [],
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    placeholder: {
      type: String,
      default: '请选择',
    },
    clearable: {
      type: Boolean,
      default: true,
    },
    filterable: {
      type: Boolean,
      default: true,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    labelKey: {
      type: [String, Function],
      default: '',
    },
    valueKey: {
      type: [String, Function],
      default: '',
    },
    // 是否显示全选/取消全选功能（仅在 multiple=true 时生效）
    showSelectAll: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      echoOptions: [],
      currentSelectValue: '',
      SELECT_ALL_KEY: '__SELECT_ALL__',
    };
  },
  computed: {
    mergedPopperClass() {
      const customPopperClass = this.$attrs['popper-class'];
      return ['select-disable-echo-response-popper', customPopperClass].filter(Boolean).join(' ');
    },
    enabledOptions() {
      return this.options.filter((item) => !this.isOptionDisabled(item));
    },
    // 仅统计当前可选项中的已选数量，与全选范围一致
    selectedOptionCount() {
      return this.enabledOptions.filter(item => this.isOptionSelected(item)).length;
    },
    // 是否全选
    isAllSelected() {
      if (!this.multiple || this.enabledOptions.length === 0) return false;
      const currentValues = Array.isArray(this.value) ? this.value : [];
      const allValues = this.enabledOptions.map(item => String(this.getOptionValue(item)));
      return allValues.length > 0 && allValues.every(val => currentValues.map(v => String(v)).includes(val));
    },
    // 是否部分选中（半选状态）
    isIndeterminate() {
      if (!this.multiple || this.enabledOptions.length === 0) return false;
      const currentValues = Array.isArray(this.value) ? this.value : [];
      if (currentValues.length === 0) return false;
      const allValues = this.enabledOptions.map(item => String(this.getOptionValue(item)));
      const selectedCount = allValues.filter(val => currentValues.map(v => String(v)).includes(val)).length;
      return selectedCount > 0 && selectedCount < allValues.length;
    },
  },
  watch: {
    options: {
      handler() {
        this.syncEchoOption();
      },
      immediate: true,
    },
    value: {
      handler() {
        this.syncEchoOption();
      },
      immediate: true,
    },
  },
  methods: {
    // 按选项值判断勾选状态，兼容接口返回的数字和字符串类型
    isOptionSelected(item) {
      if (!this.multiple || !Array.isArray(this.currentSelectValue)) return false;
      return this.currentSelectValue.some(value => String(value) === String(this.getOptionValue(item)));
    },
    getOptionLabel(item) {
      if (typeof this.labelKey === 'function') return this.labelKey(item);
      if (this.labelKey) return item[this.labelKey];
      return item.reviewMinorType || item.name || '';
    },
    getOptionValue(item) {
      if (typeof this.valueKey === 'function') return this.valueKey(item);
      if (this.valueKey) return item[this.valueKey];
      return 'id' in item ? item.id : item.value;
    },
    isOptionDisabled(item) {
      if ('disabled' in item) return !!item.disabled;
      if ('enable' in item) return item.enable === false || item.enable === 0 || item.enable === '0';
      if ('status' in item) return Number(item.status) === 0;
      return false;
    },
    syncEchoOption() {
      this.currentSelectValue = this.value;

      if (this.options.length === 0) {
        this.echoOptions = [];
        return;
      }

      if (this.multiple) {
        const values = Array.isArray(this.value) ? this.value : [];
        this.echoOptions = values
          .map((val) => this.options.find((item) => String(this.getOptionValue(item)) === String(val)))
          .filter((item) => item && this.isOptionDisabled(item))
          .map((item) => ({ label: this.getOptionLabel(item), value: this.getOptionValue(item) }));
        return;
      }

      if (this.value === '' || this.value === null || this.value === undefined) {
        this.echoOptions = [];
        return;
      }

      const selected = this.options.find((item) => String(this.getOptionValue(item)) === String(this.value));
      if (selected && this.isOptionDisabled(selected)) {
        this.currentSelectValue = this.getOptionValue(selected);
        this.echoOptions = [{ label: this.getOptionLabel(selected), value: this.getOptionValue(selected) }];
      } else {
        if (selected) {
          this.currentSelectValue = this.getOptionValue(selected);
        }
        this.echoOptions = [];
      }
    },
    handleChange(value) {
      // 过滤掉全选标识
      const filteredValue = Array.isArray(value)
        ? value.filter(v => v !== this.SELECT_ALL_KEY)
        : value;

      this.echoOptions = [];
      this.currentSelectValue = filteredValue;
      this.$emit('input', filteredValue);
      this.$emit('change', filteredValue);
    },
    // 全选复选框点击
    handleSelectAllCheckbox() {
      if (this.disabled) return;
      if (this.isAllSelected) {
        // 取消全选
        this.handleChange([]);
      } else {
        // 全选
        const allValues = this.enabledOptions.map(item => this.getOptionValue(item));
        this.handleChange(allValues);
      }
    },
  },
};
</script>

<style lang="scss">
.select-disable-echo-response-popper .select-disable-echo-hidden-option {
  display: none !important;
}

.select-disable-echo-response-popper .el-select-dropdown__item.select-all-option {
  padding: 0;
  padding-right: 0 !important;
  border-bottom: 1px solid #e4e7ed;

  .select-all-content {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    width: 100%;
    gap: 16px;
    padding: 0 20px;
  }

  .select-all-count {
    position: absolute;
    right: 10px;
    top: 0;
    white-space: nowrap;
    color: #909399;
    font-size: 12px;
    font-weight: normal;
  }

  .el-checkbox {
    pointer-events: none;
    margin-right: 0;

    .el-checkbox__label {
      font-size: 14px !important;
      color: #666 !important;
      font-weight: normal !important;
    }
  }
}
.select-disable-echo-response-popper .select-checkbox-option {
  .el-checkbox {
    margin-right: 8px;
    pointer-events: none;
  }

  &::after {
    display: none;
  }
}
</style>
