<template>
  <div class="echo-doc">
    <main>
      <header class="panel"><h1>SelectDisableEcho 禁用项回显</h1><p>在下拉选择中保留历史禁用项的名称，同时只允许选择当前启用的选项。支持单选、多选、自定义字段映射和启用项全选。</p><code>src/components/SelectDisableEchoResponseForm.vue</code></header>
      <section id="echo-demo" class="panel"><h2>Demo 演示</h2><basic-demo /></section>
      <section id="echo-data" class="panel">
        <h2>选项数据与禁用规则</h2>
        <pre v-pre>[
  { id: 'a', name: '可选类型', status: 1 },
  { id: 'old', name: '历史类型', status: 0 }
]
// 单选 value: 'old'；多选 value: ['a', 'old']
// 使用 label/value 数据时，传 label-key="label" value-key="value"。</pre>
        <p>禁用判定按字段是否存在依次选择：disabled → enable → status，不会同时合并判断。</p>
        <ul>
          <li>存在 disabled：取 Boolean(disabled)，因此字符串 'false' 也会被当作禁用。</li>
          <li>否则存在 enable：false、0、'0' 表示禁用。</li>
          <li>否则存在 status：Number(status) === 0 表示禁用。</li>
          <li>三个字段都不存在：默认可选。</li>
        </ul>
        <p>禁用项需保留在 options 中才能匹配名称。组件通过隐藏的禁用 option 回显，不在菜单中展示成可点的灰色选项。匹配已选值时会转换为字符串比较；选项值应唯一，且不要使用内部全选标识 __SELECT_ALL__。</p>
        <p>多选全选会用所有启用值替换原数组，不保留历史禁用值；取消全选会回传空数组。选项为空时下拉显示“暂无数据”。</p>
      </section>
      <section id="echo-mapping" class="panel">
        <h2>自定义字段映射</h2>
        <p>字段映射用于告诉组件：选项中的哪个字段作为显示名称，哪个字段作为选中值。当接口数据不是默认的 name/id 结构时，无需修改数据，只要指定 labelKey 和 valueKey。</p>
        <pre v-pre>// 原始选项数据
options: [
  { code: 'A01', title: '研发岗位' },
  { code: 'A02', title: '测试岗位' }
]

&lt;select-disable-echo-response-form
  v-model="selectedCode"
  :options="options"
  label-key="title"
  value-key="code"
/&gt;</pre>
        <p>在这个例子中，label-key="title" 让下拉框显示“研发岗位”；value-key="code" 让选中后的 selectedCode 得到 'A01'，而不是显示名称。</p>
        <ul>
          <li>不传 labelKey：优先取 reviewMinorType，其次取 name，最后为空字符串；不会自动读取 label。</li>
          <li>不传 valueKey：存在 id 字段就取 id，否则取 value；id 存在但为空时，不会回退到 value。</li>
          <li>数据是 label/value 格式时，设置 label-key="label"、value-key="value"。</li>
          <li>两个参数也支持函数，接收完整选项对象并返回名称或选中值。</li>
        </ul>
        <p>字段映射只决定“显示什么、选中后返回什么”，不改变禁用判定、历史回显或全选规则。上方 Demo 的“自定义字段映射”场景使用 title/code 字段，并通过 enable 标识禁用状态。</p>
      </section>
      <section id="echo-props" class="panel"><h2>参数说明</h2><div class="table-wrap"><table><thead><tr><th>参数</th><th>类型／默认值</th><th>说明</th></tr></thead><tbody><tr v-for="row in parameters" :key="row[0]"><td v-for="(cell, index) in row" :key="index">{{ cell }}</td></tr></tbody></table></div></section>
      <section id="echo-events" class="panel"><h2>事件与属性透传</h2><div class="table-wrap"><table><thead><tr><th>事件</th><th>参数</th><th>说明</th></tr></thead><tbody><tr><td>input</td><td>单选值或多选数组</td><td>用于 v-model；从内部选择操作回传当前值。</td></tr><tr><td>change</td><td>与 input 相同</td><td>在 input 之后触发，包括选择、清空、全选与取消全选。多选数组会过滤内部全选标识。</td></tr></tbody></table></div><p>组件设置 inheritAttrs=false，通过 v-bind="$attrs" 将额外属性传给内部 el-select，例如 size、collapse-tags。外部 popper-class 会与内置类名合并。</p><p>组件没有 v-on="$listeners"，未显式转发 clear、visible-change 等 Element UI 事件，也没有自定义插槽，不应在说明中当作已支持功能。value/options 的 watch 为非 deep，原地修改选项的禁用字段后建议替换 options 数组以触发回显同步。</p></section>
    </main>
    <aside class="toc"><h4>目录</h4><a href="#echo-demo">Demo 演示</a><a href="#echo-data">选项数据与禁用规则</a><a href="#echo-mapping">自定义字段映射</a><a href="#echo-props">参数说明</a><a href="#echo-events">事件与属性透传</a></aside>
  </div>
</template>

<script>
import BasicDemo from './BasicDemo.vue'

export default {
  name: 'LibrarySelectDisableEchoDoc',
  components: { BasicDemo },
  // 描述原组件全部公开参数，区分默认字段与显式字段映射
  data() {
    return {
      parameters: [
        ['value', "String / Number / Array；''", '当前选中值，支持 v-model。单选传标量，多选传数组。'],
        ['options', 'Array；[]', '包含启用项和需要回显的禁用项的完整列表；每项应有可解析的唯一值与名称。'],
        ['disabled', 'Boolean；false', '禁用整个选择器；全选处理也会检查此参数。'],
        ['placeholder', 'String；请选择', '未选中时显示的提示文字。'],
        ['clearable', 'Boolean；true', '是否允许清空。单选清空通常回传空字符串，多选为空数组；组件不另行规范为空值 null。'],
        ['filterable', 'Boolean；true', '允许在当前启用选项中输入关键词筛选，不发起远程请求。'],
        ['multiple', 'Boolean；false', '是否多选；true 时 value 应为数组。'],
        ['labelKey', "String / Function；''", '非空字符串取 item[labelKey]；函数接收整个 item 并返回名称。默认依次取 reviewMinorType、name、空字符串；不默认读取 label。'],
        ['valueKey', "String / Function；''", '非空字符串取 item[valueKey]；函数接收整个 item 并返回值。默认只要存在 id 字段就取 id，否则取 value；id 存在但为空时不回退。'],
        ['showSelectAll', 'Boolean；false', '仅 multiple=true 且存在启用选项时显示全选行。已选计数和全选状态仅统计启用项，操作会替换或清空整个选择数组。']
      ]
    }
  }
}
</script>

<style scoped>
.echo-doc { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 20px; max-width: 1400px; margin: 0 auto; color: #303133; }
.echo-doc main { min-width: 0; }
.panel { border: 1px solid #e4e7ed; border-radius: 8px; background: #fff; padding: 24px; margin-bottom: 20px; scroll-margin-top: 20px; }
h1 { font-size: 24px; margin: 0 0 16px; }
h2 { font-size: 18px; margin: 0 0 20px; }
p, li { font-size: 14px; line-height: 1.9; color: #606266; }
pre { padding: 16px; background: #f6f8fa; overflow-x: auto; line-height: 1.8; }
.table-wrap { overflow-x: auto; }
table { width: 100%; min-width: 680px; border-collapse: collapse; font-size: 13px; line-height: 1.8; }
th, td { padding: 12px; border: 1px solid #ebeef5; vertical-align: top; text-align: left; }
th { background: #f5f7fa; }
.toc { position: sticky; top: 20px; align-self: start; padding: 16px; background: #fff; border: 1px solid #e4e7ed; border-radius: 8px; }
.toc h4 { margin: 0 0 12px; }
.toc a { display: block; padding: 6px 0; font-size: 13px; text-decoration: none; color: #606266; }
.toc a:hover { color: #0c50a5; }
@media (max-width: 1024px) { .echo-doc { grid-template-columns: 1fr; } .toc { position: static; order: -1; } }
@media (max-width: 768px) { .panel { padding: 16px; } }
</style>
