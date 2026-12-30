<template>
  <el-cascader
    ref="moduleCascader"
    :value="value"
    :disabled="disabled"
    :options="enabledModuleOptions"
    :props="cascaderProps"
    :show-all-levels="showAllLevels"
    :placeholder="placeholder"
    popper-class="module-cascader-popper"
    clearable
    filterable
    @input="handleInput"
    @change="handleChange"
    @visible-change="handleVisibleChange"
  />
</template>

<script>
export default {
  name: 'ModuleCascaderForm',
  props: {
    value: {
      type: [String, Number],
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '请选择'
    },
    // 默认保持机台管理等现有页面的选择方式；宽表明细可显示完整路径并限制叶子选择。
    showAllLevels: { type: Boolean, default: false },
    leafOnly: { type: Boolean, default: false },
    moduleOptions: {
      type: Array,
      default: function() {
        return [];
      }
    },
    originalModuleOptions: {
      type: Array,
      default: function() {
        return [];
      }
    },
    selectedModuleIds: {
      type: Array,
      default: function() {
        return [];
      }
    },
    roleSelected: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      displayModuleOptions: []
    };
  },
  computed: {
    cascaderProps() {
      return {
        emitPath: false,
        checkStrictly: !this.leafOnly,
        leaf: 'leaf'
      };
    },
    enabledModuleOptions() {
      if (this.leafOnly) return this.buildLeafModuleOptions(this.originalModuleOptions);
      if (this.displayModuleOptions && this.displayModuleOptions.length > 0) {
        return this.displayModuleOptions;
      }
      return this.filterEnabledModuleOptions(this.originalModuleOptions);
    }
  },
  watch: {
    originalModuleOptions: {
      handler() {
        this.buildModuleOptionsForDisplay(this.selectedModuleIds);
      },
      immediate: true,
      deep: true
    },
    selectedModuleIds: {
      handler(newVal) {
        this.buildModuleOptionsForDisplay(newVal);
      },
      deep: true
    }
  },
  methods: {
    buildLeafModuleOptions(nodes, ancestorsEnabled = true) {
      return (nodes || []).map((node) => {
        const enabled = ancestorsEnabled && Number(node.status) === 1;
        const children = this.buildLeafModuleOptions(node.children, enabled);
        return {
          ...node,
          value: node.value || this.normalizeModuleId(node.id),
          label: node.label || node.name || '',
          disabled: !enabled,
          leaf: children.length === 0,
          children: children.length ? children : undefined,
        };
      });
    },
    handleInput(val) {
      this.$emit('input', val);
    },
    handleChange(val) {
      this.$emit('change', val);
    },
    handleVisibleChange(visible) {
      if (visible && !this.roleSelected) {
        this.$emit('role-required');
        this.$nextTick(() => {
          if (this.$refs.moduleCascader) {
            this.$refs.moduleCascader.dropDownVisible = false;
          }
        });
        return;
      }
      this.$emit('visible-change', visible);
    },
    normalizeModuleId(value) {
      return String(value || '');
    },
    filterEnabledModuleOptions(treeData) {
      return (treeData || []).reduce((result, node) => {
        if (node.status !== 1) {
          return result;
        }
        const normalizedId = this.normalizeModuleId(node.id || node.value);
        const nextNode = {
          ...node,
          id: normalizedId,
          value: node.value || normalizedId,
          name: node.name || node.label || '',
          label: node.label || node.name || ''
        };
        if (Array.isArray(nextNode.children) && nextNode.children.length === 0) {
          delete nextNode.children;
        }
        if (Array.isArray(node.children) && node.children.length > 0) {
          const enabledChildren = this.filterEnabledModuleOptions(node.children);
          if (enabledChildren.length > 0) {
            nextNode.children = enabledChildren;
          } else {
            delete nextNode.children;
          }
        }
        result.push(nextNode);
        return result;
      }, []);
    },
    flattenTree(treeData) {
      const result = [];
      function traverse(node, parentId) {
        const { children, ...rest } = node;
        const flatNode = { ...rest, parentTagId: parentId || '0' };
        result.push(flatNode);
        if (children && children.length) {
          children.forEach((child) => traverse(child, node.id));
        }
      }
      (treeData || []).forEach((root) => traverse(root, '0'));
      return result;
    },
    buildModuleOptionsForDisplay(moduleIds) {
      if (this.leafOnly) return;
      const normalizeId = (value) => this.normalizeModuleId(value);
      const enabledOptions = JSON.parse(
        JSON.stringify(this.filterEnabledModuleOptions(this.originalModuleOptions))
      );

      const allModuleMap = new Map(
        this.flattenTree(this.originalModuleOptions || [])
          .map((item) => [normalizeId(item.id || item.value), item])
          .filter(([id]) => id)
      );

      const findInTree = (nodes, targetId) => {
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];
          const nodeId = normalizeId(node.id || node.value);
          if (nodeId === targetId) {
            return node;
          }
          if (Array.isArray(node.children) && node.children.length > 0) {
            const found = findInTree(node.children, targetId);
            if (found) {
              return found;
            }
          }
        }
        return null;
      };

      const buildChain = (targetId) => {
        const chain = [];
        let current = allModuleMap.get(targetId);
        while (current) {
          chain.unshift(current);
          const parentId = normalizeId(current.parentTagId || current.parentId);
          if (!parentId || parentId === '0') {
            break;
          }
          current = allModuleMap.get(parentId);
        }
        return chain;
      };

      const uniqueIds = Array.from(new Set((moduleIds || []).map(normalizeId).filter(Boolean)));

      uniqueIds.forEach((moduleId) => {
        const selectedNode = allModuleMap.get(moduleId);
        if (!selectedNode) {
          return;
        }
        if (findInTree(enabledOptions, moduleId)) {
          return;
        }

        const chain = buildChain(moduleId);
        if (chain.length === 0) {
          return;
        }

        let currentLevel = enabledOptions;
        for (let i = 0; i < chain.length; i++) {
          const chainNode = chain[i];
          const chainNodeId = normalizeId(chainNode.id || chainNode.value);
          let existing = findInTree(currentLevel, chainNodeId);

          if (!existing) {
            existing = {
              ...chainNode,
              id: chainNodeId,
              value: chainNode.value || chainNodeId,
              name: chainNode.name || chainNode.label || '',
              label: chainNode.label || chainNode.name || '',
              disabled: false
            };
            if (i < chain.length - 1) {
              existing.children = [];
            } else {
              existing.leaf = true;
              existing.disabled = Number(chainNode.status) !== 1;
              delete existing.children;
            }
            currentLevel.push(existing);
          } else if (i === chain.length - 1) {
            existing.disabled = Number(chainNode.status) !== 1;
            existing.leaf = true;
          }

          if (i < chain.length - 1) {
            if (!Array.isArray(existing.children)) {
              existing.children = [];
            }
            currentLevel = existing.children;
          }
        }
      });

      const markSelectableNodes = (nodes) => {
        nodes.forEach((node) => {
          if (Number(node.status) !== 1) {
            node.disabled = true;
          }
          if (Array.isArray(node.children) && node.children.length > 0) {
            const hasEnabledChild = node.children.some(
              (child) => Number(child.status) === 1
            );
            if (hasEnabledChild) {
              node.disabled = true;
            }
            markSelectableNodes(node.children);
          }
        });
      };
      markSelectableNodes(enabledOptions);

      this.displayModuleOptions = enabledOptions;
    }
  }
};
</script>

<style lang="scss">
/* 下拉挂到 body，不能写 scoped。列宽固定，避免面板被撑满视口 */
.module-cascader-popper.el-cascader__dropdown {
  width: max-content !important;
  min-width: 0 !important;

  .el-cascader-panel {
    width: max-content !important;
  }

  .el-cascader-menu {
    flex: 0 0 180px !important;
    width: 180px !important;
    min-width: 180px !important;
    max-width: 180px !important;
  }

  .el-scrollbar__wrap {
    overflow-x: hidden !important;
  }
}
</style>
