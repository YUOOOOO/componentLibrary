<template>
  <section class="component-doc">
    <h1>{{ title }}</h1>
    <p class="component-doc__description">{{ description }}</p>
    <p class="component-doc__path">组件源码：<code>{{ componentPath }}</code></p>
    <demo-block :source="source"><slot /></demo-block>
  </section>
</template>

<script>
import DemoBlock from './DemoBlock.vue'

export default {
  name: 'ComponentDoc',
  components: { DemoBlock },
  props: {
    title: { type: String, required: true },
    description: { type: String, required: true },
    componentPath: { type: String, required: true },
    source: { type: String, required: true }
  }
}
</script>

<style scoped>
.component-doc { min-width: 0; }
.component-doc h1 { margin: 0 0 16px; font-size: 22px; }
.component-doc__description { line-height: 1.8; }
.component-doc__path { margin-bottom: 24px; color: #909399; overflow-wrap: anywhere; }
</style>
