<template>
  <div class="guide-layout">
    <article class="guide-content">
      <header class="guide-header">
        <h1>{{ guide.name }}</h1>
        <p>{{ guide.description }}</p>
      </header>
      <section v-for="section in guide.sections" :key="section.id" :ref="section.id" class="guide-panel">
        <h2>{{ section.title }}</h2>
        <p v-if="section.path" class="source-path">参考位置：<code>{{ section.path }}</code></p>
        <div v-if="section.rows" class="standard-table-wrap">
          <table class="standard-table">
            <thead><tr><th scope="col" class="number-column">条款编号</th><th scope="col">场景及规范要求</th></tr></thead>
            <tbody>
              <tr v-for="row in section.rows" :key="row.number">
                <td class="number-column">{{ row.number }}</td>
                <td class="standard-content">{{ row.content }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-for="(paragraph, index) in section.paragraphs" :key="index" class="guide-paragraph">{{ paragraph }}</p>
        <template v-if="section.example">
          <h3>使用示例</h3>
          <pre><code>{{ section.example }}</code></pre>
        </template>
      </section>
    </article>
    <aside class="guide-toc" aria-label="文档介绍目录">
      <h4>目录</h4>
      <button v-for="section in guide.sections" :key="section.id" type="button" @click="scrollToSection(section.id)">{{ section.title }}</button>
    </aside>
  </div>
</template>

<script>
export default {
  name: 'GuideDocument',
  props: {
    guide: { type: Object, required: true }
  },
  methods: {
    // 定位当前介绍页的章节，不改变应用的 hash 路由。
    scrollToSection(id) {
      this.$refs[id][0].scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
}
</script>

<style scoped lang="scss">
.guide-layout { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.guide-content { min-width: 0; }
.guide-header, .guide-panel { padding: 24px; margin-bottom: 20px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; scroll-margin-top: 20px; }
.guide-header { background: #ecf5ff; border-left: 4px solid #0c50a5; }
.guide-header h1 { margin: 0 0 12px; font-size: 24px; }
.guide-panel h2 { margin: 0 0 16px; font-size: 18px; }
.guide-panel h3 { font-size: 15px; }
.guide-header p, .guide-panel p { line-height: 1.9; font-size: 14px; }
  .guide-paragraph { white-space: pre-line; overflow-wrap: anywhere; }
.standard-table-wrap { max-width: 100%; overflow-x: auto; }
.standard-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 14px; line-height: 1.9; }
.standard-table th, .standard-table td { padding: 12px 16px; border: 1px solid #e4e7ed; vertical-align: top; text-align: left; }
.standard-table th { background: #f5f7fa; font-weight: 600; }
.standard-table .number-column { width: 72px; text-align: center; }
.standard-table tbody tr:nth-child(even) { background: #fafbfd; }
.standard-table tbody tr:hover { background: #f0f6ff; }
.standard-content { white-space: pre-line; overflow-wrap: anywhere; }
.source-path { color: #606266; overflow-wrap: anywhere; }
.guide-panel pre { padding: 16px; overflow-x: auto; background: #f5f7fa; line-height: 1.8; font-size: 13px; }
.guide-toc { position: sticky; top: 0; align-self: start; max-height: calc(100vh - 40px); overflow-y: auto; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.guide-toc h4 { margin: 0 0 12px; font-size: 14px; }
.guide-toc button { display: block; width: 100%; padding: 6px 0; border: 0; background: transparent; color: #606266; font-size: 13px; text-align: left; line-height: 1.6; cursor: pointer; }
.guide-toc button:hover { color: #0c50a5; }
.guide-toc button:focus-visible { outline: 2px solid #0c50a5; outline-offset: 2px; }
@media (max-width: 1024px) {
  .guide-layout { grid-template-columns: minmax(0, 1fr); }
  .guide-toc { position: static; max-height: none; order: -1; }
}
@media (max-width: 768px) { .guide-header, .guide-panel { padding: 16px; } }
</style>
