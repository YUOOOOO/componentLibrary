<template>
  <div class="component-doc">
    <section class="component-doc__content">
      <header class="component-doc__panel">
        <h1>VxeCustomColumnExport 导出列</h1>
        <p>读取 VXE 表格当前列，生成导出列配置并通过 export 事件交给调用方。组件只提供导出按钮和列配置提取，不负责列选择弹窗、数据导出或文件下载。</p>
        <code>src/components/VxeCustomColumnExport.vue</code>
      </header>

      <section id="demo" class="component-doc__panel">
        <h2>Demo 演示</h2>
        <basic-demo />
        <p>示例使用真实 VXE 表格与自定义列工具栏，仅展示列配置，不请求后端或生成文件。默认排除 action 操作列。隐藏列后重新点击导出，即可观察结果变化。</p>
      </section>

      <section id="rules" class="component-doc__panel">
        <h2>接入方式与列提取规则</h2>
        <p>通过 getTable 返回当前表格实例（例如 this.$refs.table），或通过 tableRef 传入已获取的实例。推荐 getTable，避免首次渲染时 ref 尚未就绪。两者同时传入时优先调用 getTable；即使返回空值，也不会回退到 tableRef。</p>
        <p>组件优先读取 table.getColumns()，没有该方法时读取 table.visibleColumn。只保留存在 field 或 property、visible 不为 false 且字段不在 excludeFields 中的列。排除字段按转换前的原字段名精确匹配，自定义 excludeFields 会替换默认数组，若仍需排除操作列，应保留 action。</p>
        <p>分组标题使用“-”连接，例如本示例的“项目属性-分类”。标题优先取 getTitle()，否则依次取 title、own.title、label；叶子列没有标题时使用字段名。</p>
        <p>实际文件生成由调用方监听 export 后自行处理。本示例只演示组件现有能力，不代表已对接业务导出接口。</p>
      </section>

      <section id="format" class="component-doc__panel">
        <h2>列配置数据格式</h2>
        <div class="component-doc__table">
          <table>
            <thead><tr><th>字段</th><th>类型</th><th>说明</th></tr></thead>
            <tbody>
              <tr><td>fieldName</td><td>String</td><td>field 或 property 转大驼峰形式，例如 project_name → ProjectName、category → Category。</td></tr>
              <tr><td>displayName</td><td>String</td><td>包含父级分组标题的列名，例如“项目属性-分类”。</td></tr>
              <tr><td>width</td><td>Number</td><td>当前源码固定返回 0，表示导出文件自适应宽度，不读取表格实际列宽。</td></tr>
              <tr><td>order</td><td>Number</td><td>过滤后按返回的列顺序重新编号，从 0 开始。</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="params" class="component-doc__panel">
        <h2>参数说明</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>参数</th>
                <th>类型</th>
                <th>必填</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>tableRef</td>
                <td>Object</td>
                <td>否</td>
                <td>null</td>
                <td>表格引用对象</td>
              </tr>
              <tr>
                <td>getTable</td>
                <td>Function</td>
                <td>否</td>
                <td>null</td>
                <td>获取表格实例的方法</td>
              </tr>
              <tr>
                <td>buttonText</td>
                <td>String</td>
                <td>否</td>
                <td>'导出'</td>
                <td>按钮文本</td>
              </tr>
              <tr>
                <td>buttonType</td>
                <td>String</td>
                <td>否</td>
                <td>'primary'</td>
                <td>按钮类型</td>
              </tr>
              <tr>
                <td>buttonSize</td>
                <td>String</td>
                <td>否</td>
                <td>'mini'</td>
                <td>按钮尺寸</td>
              </tr>
              <tr>
                <td>excludeFields</td>
                <td>Array</td>
                <td>否</td>
                <td>['action']</td>
                <td>排除的字段列表</td>
              </tr>
              <tr>
                <td>disabled</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>是否禁用</td>
              </tr>
              <tr>
                <td>renderButton</td>
                <td>Boolean</td>
                <td>否</td>
                <td>true</td>
                <td>是否渲染按钮</td>
              </tr>
              <tr>
                <td>loading</td>
                <td>Boolean</td>
                <td>否</td>
                <td>false</td>
                <td>加载状态</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="events" class="component-doc__panel">
        <h2>事件</h2>
        <div class="component-doc__table">
          <table>
            <thead>
              <tr>
                <th>事件名</th>
                <th>说明</th>
                <th>回调参数</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>export</td>
                <td>导出列配置</td>
                <td>列配置数组 [{ fieldName, displayName, width, order }]</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </section>

    <aside class="component-doc__toc">
      <h4>目录</h4>
      <a href="#demo">Demo 演示</a>
      <a href="#rules">接入方式与列提取规则</a>
      <a href="#format">列配置数据格式</a>
      <a href="#params">参数说明</a>
      <a href="#events">事件</a>
    </aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryVxeCustomColumnExportDemo',
  components: { BasicDemo }
}
</script>

<style scoped lang="scss">
.component-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.component-doc__content { min-width: 0; }
.component-doc__toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; max-height: calc(100vh - 40px); overflow-y: auto; }
.component-doc__toc h4 { margin: 0 0 12px; font-size: 14px; }
.component-doc__toc a { display: block; padding: 6px 0; color: #606266; font-size: 13px; text-decoration: none; line-height: 1.6; }
.component-doc__toc a:hover { color: #0c50a5; }
.component-doc__panel { padding: 24px; margin-bottom: 20px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; scroll-margin-top: 20px; }
.component-doc h1 { margin: 0 0 16px; font-size: 24px; }
.component-doc h2 { margin: 0 0 20px; font-size: 18px; }
.component-doc p { font-size: 14px; line-height: 1.9; color: #606266; }
.component-doc code { padding: 2px 6px; background: #f6f8fa; border: 1px solid #ebeef5; border-radius: 3px; font-size: 13px; }
.component-doc__table { overflow-x: auto; }
.component-doc table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 13px; line-height: 1.9; }
.component-doc th, .component-doc td { border: 1px solid #ebeef5; padding: 12px 14px; vertical-align: top; text-align: left; white-space: pre-line; overflow-wrap: anywhere; }
.component-doc th { background: #f5f7fa; }
.component-doc td:first-child { font-family: monospace; color: #0c50a5; }
@media (max-width: 1024px) {
  .component-doc { grid-template-columns: 1fr; }
  .component-doc__toc { position: static; max-height: none; order: -1; }
}
@media (max-width: 768px) { .component-doc__panel { padding: 16px; } }
</style>
