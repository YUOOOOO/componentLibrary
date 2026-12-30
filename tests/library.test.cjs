const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const compiler = require('vue-template-compiler')
const babel = require('@babel/core')
const read = path => fs.readFileSync(path, 'utf8')

// 仅加载组件脚本，显式注入离线依赖，不发出业务请求。
function load(path, mocks = {}) {
  const source = path.endsWith('.vue') ? compiler.parseComponent(read(path)).script.content : read(path)
  const { code } = babel.transformSync(source, {
    babelrc: false, configFile: false, plugins: ['@babel/plugin-transform-modules-commonjs']
  })
  const exports = {}
  new Function('exports', 'require', code)(exports, name => {
    assert.ok(Object.hasOwn(mocks, name), name)
    return mocks[name]
  })
  return exports.default
}

test('目录与全部文档、示例一一对应，模板可编译', () => {
  const base = 'src/pages/componentLibrary/'
  const ids = load(base + 'catalog.js').flatMap(group => group.children.map(item => item.id))
  assert.deepEqual(ids.sort(), fs.readdirSync(base + 'entries').sort())
  for (const id of ids) {
    for (const file of ['index.vue', 'BasicDemo.vue']) {
      const path = base + 'entries/' + id + '/' + file
      const template = compiler.parseComponent(read(path)).template.content
      assert.deepEqual(compiler.compile(template).errors, [], path)
    }
  }
})

test('接入页的地址、配置与验证示例来自已发布的指南', () => {
  const path = 'src/pages/componentLibrary/components/McpGuide.vue'
  const template = compiler.parseComponent(read(path)).template.content
  assert.deepEqual(compiler.compile(template).errors, [])
  const guide = read('docs/组件库MCP接入指南.md')
  const component = load(path, { '../../../../docs/组件库MCP接入指南.md': guide })
  const { endpoint, prompt, clients } = component.data()
  assert.deepEqual(clients.map(item => item.name), ['Codex', 'Claude Code', 'Cursor', 'Oh My Pi', 'VS Code', 'Gemini CLI', '其他客户端'])
  assert.deepEqual(clients.map(item => item.methods.length), [2, 2, 1, 1, 2, 1, 1])
  const { methods } = clients[0]
  assert.equal(endpoint, 'https://pmis.yuchaoqun.com/mcp')
  assert.equal(methods[0].code.split('\n')[0], 'codex mcp add pmis_components --url ' + endpoint)
  assert.equal(methods[1].code, '[mcp_servers.pmis_components]\nurl = "' + endpoint + '"')
  assert.match(prompt, /filter-view/)
  for (const client of clients) {
    assert.ok(client.check && client.check.length > 5)
    for (const method of client.methods) {
      assert.ok(method.tip && method.code.includes(endpoint), client.name)
    }
  }
  const config = (i, j = 0) => JSON.parse(clients[i].methods[j].code)
  const http = { type: 'http', url: endpoint }
  assert.match(clients[1].methods[0].code, /claude mcp add --transport http pmis_components/)
  assert.deepEqual(config(1, 1).mcpServers.pmis_components, http)
  assert.deepEqual(config(2).mcpServers.pmis_components, { url: endpoint })
  assert.deepEqual(config(3).mcpServers.pmis_components, http)
  assert.deepEqual(config(4).mcpServers.pmis_components, { ...http, tools: ['search_components', 'get_component', 'get_standard'] })
  assert.deepEqual(config(4, 1).servers.pmis_components, http)
  assert.deepEqual(config(5).mcpServers.pmis_components, { httpUrl: endpoint })
  assert.equal(clients[6].methods[0].code, endpoint)
})

function form(get) {
  const component = load('src/components/filter-view/components/Form.vue', {
    '@frame/utils/http.js': { get }, './FilterFieldControl.vue': {}
  })
  return { ...component.methods, query: {}, newQueryList: [],
    $set(obj, key, value) { obj[key] = value },
    $emit(...args) { this.event = args }
  }
}
const field = () => ({
  field: 'model', type: 'select', remote: true, url: '/search/',
  formatRemote: { label: 'name', value: 'id' },
  remoteExactOptions: { '/': [{ label: '无需机型', value: 0 }] }
})

test('精确匹配不请求接口，分组回显、计数和确认保留数字 0', () => {
  const vm = form(() => assert.fail('unexpected request'))
  const item = field()
  vm.newQueryList = [{ type: 'group', children: [item] }]
  vm.remoteSearch('/', item)
  vm.handleChange(item.options[0].value, item)
  vm.handleConfirm()
  assert.equal(vm.handleNotEmptyCount(vm.query), 1)
  assert.equal(vm.event[0], 'confirm')
  assert.equal(vm.event[1].model, 0)
  assert.equal(vm.event[2][0].children[0].remoteEchoOptions[0].value, 0)
  vm.handleChange('', item)
  assert.equal(vm.handleNotEmptyCount(vm.query), 0)
  assert.deepEqual(item.remoteEchoOptions, [])
})

test('旧请求不能覆盖精确匹配、清空或新搜索，字段互不干扰', async () => {
  const pending = []
  const vm = form(() => new Promise(resolve => pending.push(resolve)))
  const item = field()
  const other = { ...field(), field: 'other' }
  const response = id => ({ code: 0, body: { list: [{ id, name: 'A' }, { id, name: 'B' }] } })
  for (const next of ['/', '', 'new']) {
    const slow = vm.remoteSearch('old', item)
    const independent = vm.remoteSearch('other', other)
    const current = vm.remoteSearch(next, item)
    pending[0](response(99))
    pending[1](response(2))
    if (next === 'new') pending[2](response(3))
    await Promise.all([slow, independent, current])
    assert.deepEqual(item.options.map(o => o.value), next === '/' ? [0] : next ? [3] : [])
    assert.deepEqual(other.options, [{ label: 'A', value: 2 }])
    pending.length = 0
  }
})

test('关闭列持久化时 get-data 回传选中列及路由', () => {
  const component = load('src/components/TableColumn.vue')
  const vm = { ...component.methods, save: false, checkedList: ['分类'], colType: 'table',
    tableColumn: [{ label: '名称', show: true }, { label: '分类', show: true }],
    $route: { params: { id: '42' }, path: '/demo', fullPath: '/demo?q=1' },
    $emit(...args) { this.event = args }
  }
  vm.handleCheckColumnChange(false, vm.tableColumn[0], 0)
  assert.equal(vm.tableColumn[0].show, false)
  assert.deepEqual(vm.event, ['get-data', { projectId: '42', path: '/demo', fullPath: '/demo?q=1',
    show: false, dataList: [{ label: '分类', show: true }], checkedList: ['分类'], type: 'table' }])
})

test('分组重置和实时回写保留开关空值、显式关闭和多选空数组', () => {
  const vm = form()
  const toggle = { type: 'switch', field: 'notify', value: true }
  const fields = [toggle, { type: 'checkbox', field: 'child' }, { type: 'select', multiple: true, field: 'ids' }]
  vm.newQueryList = [{ type: 'group', children: fields }]
  vm.handleReset()
  assert.equal(vm.event[0], 'reset')
  assert.deepEqual(vm.query, { notify: null, child: false, ids: [] })
  fields.forEach(item => vm.syncItemValueFromQuery(item, vm.query))
  assert.equal(toggle.value, null)
  assert.equal(vm.handleNotEmptyCount(vm.query), 0)
  vm.syncItemValueFromQuery(toggle, { notify: false })
  assert.equal(toggle.value, false)
})

test('季度选择四个日期范围及清空事件', () => {
  const component = load('src/components/Quarter.vue', {
    moment: require('moment'), 'element-ui/src/utils/clickoutside': {}
  })
  const events = []
  const vm = { ...component.methods, $emit(...args) { events.push(args) } }
  const ranges = [['01-01', '03-31'], ['04-01', '06-30'], ['07-01', '09-30'], ['10-01', '12-31']]
  ranges.forEach((dates, index) => {
    vm.updateFromProps(2024, index + 1)
    const range = dates.map(date => '2024-' + date)
    assert.deepEqual(events.splice(0), [['input', range], ['change', range, 2024, index + 1]])
  })
  vm.clearSelection()
  assert.deepEqual(events, [['input', null], ['change', null, null, null]])
})
