<template>
  <div class="filter-field-control" :class="{ 'is-compact': isCompact }">
    <div class="filter-field-control__widget">
      <template v-if="item.type === 'input'">
        <el-input
          :value="value"
          :placeholder="item.placeholder || '请输入'"
          :disabled="item.disabled"
          :readonly="item.readonly"
          clearable
          @input="handleInput"
          @clear="handleClear"
        />
      </template>
      <template v-else-if="item.type === 'select'">
        <el-select
          v-if="item.remote"
          :value="value"
          :placeholder="item.placeholder || '请选择'"
          :disabled="item.disabled"
          :readonly="item.readonly"
          :multiple="item.multiple"
          :collapse-tags="!!item.multiple && item.collapseTags !== false"
          :clearable="item.isClearable !== false"
          filterable
          remote
          :remote-method="handleRemoteMethod"
          @input="handleSelectInput"
          @change="handleSelectChange"
          @clear="handleClear"
        >
          <el-option
            v-for="opt in item.options"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
        <el-select
          v-else
          :value="value"
          :placeholder="item.placeholder || '请选择'"
          :disabled="item.disabled"
          :readonly="item.readonly"
          :multiple="item.multiple"
          :collapse-tags="!!item.multiple && item.collapseTags !== false"
          :clearable="item.isClearable !== false"
          :filterable="!!item.filterable"
          @input="handleSelectInput"
          @clear="handleClear"
        >
          <el-option
            v-for="opt in item.options"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </template>
      <template v-else-if="item.type === 'cascader'">
        <el-cascader
          popper-class="cascader-popover"
          :value="value"
          :placeholder="item.placeholder || '请选择'"
          :disabled="item.disabled"
          :readonly="item.readonly"
          :props="{ multiple: item.multiple, checkStrictly: false }"
          :collapse-tags="!!item.multiple && item.collapseTags !== false"
          :options="item.options"
          clearable
          @input="handleCascaderInput"
          @clear="handleClear"
        />
      </template>
      <leaf-module-cascader
        v-else-if="item.type === 'leaf-module'"
        :value="value"
        :project-id="projectId"
        :allow-disabled="!!item.allowDisabled"
        :disabled="!!item.disabled"
        :placeholder="item.placeholder || '请选择'"
        @input="emitInput"
      />
      <template v-else-if="item.type === 'date'">
        <el-date-picker
          :value="value"
          :placeholder="item.placeholder || '请选择'"
          :disabled="item.disabled"
          :readonly="item.readonly"
          :multiple="item.multiple"
          :type="item.dateType"
          :picker-options="item.pickerOptions"
          :format="dateFormat"
          :value-format="dateValueFormat"
          @input="handleDateInput"
          @clear="handleClear"
        />
      </template>
      <template v-else-if="item.type === 'radio'">
        <el-radio-group
          :value="value === '' || value === undefined ? null : value"
          :disabled="item.disabled"
          :readonly="item.readonly"
          @input="handleRadioInput"
        >
          <el-radio
            v-for="opt in item.options"
            :key="opt.value"
            :label="opt.value"
            :value="opt.value"
          >{{ opt.label }}</el-radio>
          <el-radio v-if="showRadioUnlimited" :label="null">不限</el-radio>
        </el-radio-group>
        <i
          v-if="showRadioClear"
          class="el-icon-circle-close filter-field-radio-clear"
          @click.stop="handleClear"
        />
      </template>
      <template v-else-if="item.type === 'switch'">
        <el-switch
          :value="value"
          :disabled="item.disabled"
          :readonly="item.readonly"
          @input="handleSwitchInput"
          @change="handleSwitchChange"
        />
      </template>
      <template v-else-if="item.type === 'checkbox'">
        <el-checkbox
          :value="value"
          :disabled="item.disabled"
          :readonly="item.readonly"
          @input="handleCheckboxInput"
        >{{ item.checkboxLabel }}</el-checkbox>
      </template>
    </div>
    <el-tooltip
      v-if="item.tip"
      effect="dark"
      :content="item.tip"
      placement="top"
    >
      <i class="el-icon-question filter-field-tip" />
    </el-tooltip>
  </div>
</template>

<script>
import LeafModuleCascader from '@/components/LeafModuleCascader.vue'
export default {
  name: 'FilterFieldControl',
  components: { LeafModuleCascader },
  props: {
    // 传入筛选弹层内尚未提交的项目，用于模块树即时联动
    projectId: { type: [String, Number], default: null },
    // 筛选项配置（含 type/options/tip 等）
    item: {
      type: Object,
      required: true,
    },
    // 当前字段值，由父级 query[field] 下发
    value: {
      required: true,
      validator(v) {
        return (
          v === null ||
          v === undefined ||
          typeof v === 'string' ||
          typeof v === 'number' ||
          typeof v === 'boolean' ||
          Array.isArray(v)
        );
      },
    },
  },
  computed: {
    dateFormat() {
      return (this.item && this.item.format) || 'yyyy-MM-dd';
    },
    dateValueFormat() {
      return (this.item && (this.item.valueFormat || this.item.format)) || 'yyyy-MM-dd';
    },
    // checkbox/radio/switch 紧凑排布，不拉伸占宽
    isCompact() {
      return ['checkbox', 'radio', 'switch'].includes(this.item && this.item.type);
    },
    // 可清空的二选一字段用「不限」表示空值，不改动业务选项配置
    showRadioUnlimited() {
      const item = this.item || {};
      return item.type === 'radio' && item.isClearable !== false &&
        Array.isArray(item.options) && item.options.length === 2 &&
        item.options.every(opt => opt.value !== null && opt.value !== undefined && opt.value !== '');
    },
    // 非二选一单选保留清除图标，二选一通过「不限」清空
    showRadioClear() {
      const item = this.item || {};
      if (item.type !== 'radio' || this.showRadioUnlimited || item.isClearable === false || item.disabled || item.readonly) {
        return false;
      }
      return this.value !== null && this.value !== undefined && this.value !== '';
    },
    // 多选/级联/日期范围按数组空值约定处理
    isArrayField() {
      const item = this.item || {};
      return (
        (item.type === 'select' && item.multiple) ||
        item.type === 'cascader' ||
        (item.type === 'date' && item.dateType === 'daterange')
      );
    },
  },
  methods: {
    // 按字段类型规范空值：标量 null、数组 []、checkbox 布尔
    normalizeEmitValue(val) {
      if (this.item && this.item.type === 'checkbox') {
        return Boolean(val);
      }
      if (this.isArrayField) {
        if (val === null || val === undefined || val === '') {
          return [];
        }
        return Array.isArray(val) ? val : [];
      }
      if (val === '' || val === undefined) {
        return null;
      }
      return val;
    },
    // 向外抛出规范后的 input
    emitInput(val) {
      this.$emit('input', this.normalizeEmitValue(val));
    },
    // 输入框：同步值并上抛数字过滤事件（空串先给 number-input，input 再规范为 null）
    handleInput(val) {
      this.$emit('number-input', val, this.item);
      this.emitInput(val);
    },
    // clearable 清空时统一走空值约定
    handleClear() {
      this.emitInput(this.isArrayField ? [] : null);
    },
    // 下拉选中/清空时同步 value
    handleSelectInput(val) {
      this.emitInput(val);
    },
    // 远程下拉 change，把规范后的值与 item 回传 Form
    handleSelectChange(val) {
      this.$emit('change', this.normalizeEmitValue(val), this.item);
    },
    // 远程搜索方法，冒泡给 Form.remoteSearch
    handleRemoteMethod(queryString) {
      this.$emit('remote-search', queryString, this.item);
    },
    // 级联选择同步
    handleCascaderInput(val) {
      this.emitInput(val);
    },
    // 日期选择同步（daterange 空值规范为 []）
    handleDateInput(val) {
      this.emitInput(val);
    },
    // 单选同步（空值规范为 null）
    handleRadioInput(val) {
      this.emitInput(val);
    },
    // 开关同步布尔值
    handleSwitchInput(val) {
      this.$emit('input', val);
    },
    // 开关变更回调冒泡给 Form
    handleSwitchChange() {
      this.$emit('switch-change', this.item);
    },
    // checkbox 仅布尔 true/false，不走 clearable/null
    handleCheckboxInput(val) {
      this.$emit('input', Boolean(val));
    },
  },
};
</script>

<style lang="scss" scoped>
.filter-field-control {
  display: flex;
  align-items: center;
  width: 100%;
  min-width: 0;

  &__widget {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    ::v-deep > .el-input,
    ::v-deep > .el-select,
    ::v-deep > .el-cascader,
    ::v-deep > .el-date-editor {
      width: 100%;
    }

    // 多选 collapse-tags：标签不换行，避免输入光标掉到第二行
    ::v-deep .el-select {
      .el-select__tags {
        flex-wrap: nowrap;
        overflow: hidden;
      }
      .el-select__tags > span {
        display: flex;
        min-width: 0;
        overflow: hidden;
      }
      .el-select__tags-text {
        display: inline-block;
        max-width: 90px;
        overflow: hidden;
        text-overflow: ellipsis;
        vertical-align: bottom;
      }
    }
  }

  // checkbox/radio/switch：按内容宽度，避免 width:100% 挤占 group 内输入框
  &.is-compact {
    width: auto;
    flex: none;

    .filter-field-control__widget {
      flex: none;
      width: auto;
    }

    // 紧凑单选组按选项内容占宽，避免挤占复合筛选项
    ::v-deep .el-radio-group {
      width: auto;
    }
  }
  .filter-field-radio-clear {
    margin-left: 8px;
    color: #c0c4cc;
    font-size: 14px;
    line-height: 1;
    cursor: pointer;
    flex: none;
  }
  .filter-field-radio-clear:hover {
    color: #909399;
  }
  .filter-field-tip {
    margin-left: 4px;
    color: #0c50a5;
    cursor: pointer;
  }
}
</style>
