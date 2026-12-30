<template>
  <div class="demo-block">
    <div class="demo-content">
      <slot></slot>
    </div>

    <div v-if="showCode" class="demo-source">
      <pre><code>{{ source }}</code></pre>
    </div>

    <div class="demo-actions">
      <el-button size="small" type="text" @click="showCode = !showCode">
        {{ showCode ? '隐藏代码' : '展开代码' }}
        <i :class="showCode ? 'el-icon-arrow-up' : 'el-icon-arrow-down'"></i>
      </el-button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DemoBlock',
  props: {
    // 源码字符串
    source: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      showCode: false
    }
  }
}
</script>

<style scoped lang="scss">
.demo-block {
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 24px;
}

.demo-content {
  padding: 24px;
  background: #fff;
}

.demo-source {
  padding: 16px;
  background: #f5f7fa;
  border-top: 1px solid #e4e7ed;
  overflow-x: auto;

  pre {
    margin: 0;

    code {
      font-family: 'Courier New', Consolas, monospace;
      font-size: 12px;
      line-height: 1.6;
      color: #303133;
      white-space: pre;
    }
  }
}

.demo-actions {
  padding: 8px 16px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  text-align: center;
}
</style>
