<template>
  <div class="module-doc">
    <main>
      <header class="panel">
        <h1>ModuleCascaderForm 模块选择</h1>
        <p>从模块树中选择单个模块，支持历史停用项回显、叶子节点限制、完整路径显示和角色前置校验。模块数据由调用页面提供，组件不自行请求接口。</p>
        <code>src/components/ModuleCascaderForm.vue</code>
      </header>
      <section id="module-demo" class="panel"><h2>Demo 演示</h2><basic-demo /></section>
      <section id="module-data" class="panel">
        <h2>模块树数据格式</h2>
        <p>originalModuleOptions 为树形数组。节点 id 唯一且非空，name 为显示名称，status 使用数字 1 表示启用，children 为子节点数组；无 children 或空数组表示叶子。</p>
        <pre v-pre>[{ id: 'mechanical', name: '机械模块', status: 1,
  children: [
    { id: 'frame', name: '机架', status: 1 },
    { id: 'old-frame', name: '旧版机架', status: 0 }
  ]
}]
// 历史回显：value = 'old-frame'
// selectedModuleIds = ['old-frame']</pre>
        <p>节点可选 value、label；存在时分别优先作为选项值和名称。建议 value 与 id 使用相同字符串，避免选择值与回显查找不一致。不要使用数字 0 作为 ID，源码的空值归一化会将它转换为空字符串。</p>
      </section>
      <section id="module-props" class="panel">
        <h2>参数说明</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>参数</th><th>类型</th><th>默认值</th><th>说明（均非 required）</th></tr></thead>
          <tbody><tr v-for="row in parameters" :key="row[0]"><td v-for="(cell, index) in row" :key="index">{{ cell }}</td></tr></tbody>
        </table></div>
      </section>
      <section id="module-events" class="panel">
        <h2>事件</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>事件</th><th>参数</th><th>说明</th></tr></thead>
          <tbody>
            <tr><td>input</td><td>value</td><td>供 v-model 更新单个模块 ID。清空值原样透传 Element UI，不在此组件内转为固定空值。</td></tr>
            <tr><td>change</td><td>value</td><td>选项改变时回传单个模块 ID，不回传节点对象或完整路径。</td></tr>
            <tr><td>role-required</td><td>无</td><td>roleSelected=false 且尝试展开时触发，随后收起下拉；此次不继续触发 visible-change(true)。</td></tr>
            <tr><td>visible-change</td><td>visible：Boolean</td><td>正常展开／收起时回传显示状态。</td></tr>
          </tbody>
        </table></div>
        <p>组件未提供自定义插槽；搜索和清空能力由内部 el-cascader 固定开启。</p>
      </section>
    </main>
    <aside class="toc"><h4>目录</h4><a href="#module-demo">Demo 演示</a><a href="#module-data">模块树数据格式</a><a href="#module-props">参数说明</a><a href="#module-events">事件</a></aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibraryModuleCascaderFormDoc',
  components: { BasicDemo },
  // 参数说明依据原组件分支编写，不将保留参数描述为有效数据源
  data() {
    return {
      parameters: [
        ['value', 'String / Number', "''", '当前选中的单个模块 ID，支持 v-model。emitPath=false，不返回路径数组。'],
        ['disabled', 'Boolean', 'false', '禁用整个选择器，保留已有值显示。'],
        ['placeholder', 'String', '请选择', '未选择模块时的提示文字。'],
        ['showAllLevels', 'Boolean', 'false', '是否显示选中项完整父子路径；不影响返回的模块 ID。'],
        ['leafOnly', 'Boolean', 'false', 'true 时保留完整树，只选叶子；Number(status)!==1 的节点及其后代禁用。false 时先严格按 status===1 过滤，再补齐已选停用项；有启用子节点的父节点不可选，并非所有父节点均可选。'],
        ['moduleOptions', 'Array', '[]', '源码保留声明，但没有读取，不参与实际渲染。请使用 originalModuleOptions。'],
        ['originalModuleOptions', 'Array', '[]', '实际模块树数据源，节点结构见上节。默认模式状态请使用数字 1，字符串 1 会被严格比较过滤。'],
        ['selectedModuleIds', 'Array', '[]', '默认模式按 ID 补回历史已选的停用节点及祖先链；停用项仍不可选择。这不是多选绑定，value 仍是单个 ID。leafOnly=true 不执行此补齐逻辑。'],
        ['roleSelected', 'Boolean', 'true', 'false 时尝试展开会触发 role-required 并收起下拉；调用方负责提示或角色选择。']
      ]
    }
  }
}
</script>

<style scoped>
.module-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.module-doc main { min-width: 0; }
.panel { background: #fff; padding: 24px; margin-bottom: 20px; border: 1px solid #e4e7ed; border-radius: 8px; scroll-margin-top: 20px; }
h1 { font-size: 24px; margin: 0 0 16px; }
h2 { font-size: 18px; margin: 0 0 20px; }
p { font-size: 14px; line-height: 1.9; color: #606266; }
pre { padding: 16px; background: #f6f8fa; overflow: auto; line-height: 1.8; }
.table-wrap { overflow-x: auto; }
table { width: 100%; min-width: 680px; border-collapse: collapse; font-size: 13px; line-height: 1.8; }
th, td { border: 1px solid #ebeef5; padding: 12px; text-align: left; vertical-align: top; }
th { background: #f5f7fa; }
.toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.toc h4 { margin: 0 0 12px; }
.toc a { display: block; padding: 6px 0; color: #606266; text-decoration: none; font-size: 13px; }
.toc a:hover { color: #0c50a5; }
@media (max-width: 1024px) { .module-doc { grid-template-columns: 1fr; } .toc { position: static; order: -1; } }
@media (max-width: 768px) { .panel { padding: 16px; } }
</style>
