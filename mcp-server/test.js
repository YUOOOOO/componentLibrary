import { readFileSync } from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'

// 在随机本地端口验证鉴权、协议握手、全部组件和文件边界
test('组件库 MCP 只读访问', async t => {
  process.env.PORT = '0'
  process.env.MCP_HOST = '127.0.0.1'
  process.env.MCP_TOKEN = randomBytes(32).toString('hex')
  const { listener } = await import('./server.js')
  t.after(() => listener.close())
  if (!listener.listening) await once(listener, 'listening')
  const url = new URL('http://127.0.0.1:' + listener.address().port + '/mcp')
  const headers = { Authorization: 'Bearer ' + process.env.MCP_TOKEN }
  assert.equal((await fetch(url)).status, 401)
  assert.equal((await fetch(url, { headers: { ...headers, Origin: 'https://example.org' } })).status, 403)
  assert.equal((await fetch(url, { headers })).status, 405)
  const client = new Client({ name: 'test', version: '1' })
  t.after(() => client.close())
  await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers } }))
  assert.deepEqual((await client.listTools()).tools.map(t => t.name).sort(), ['get_component', 'get_standard', 'search_components'])
  // 逐页核对真实文件，验证目录完整且未开放任意路径
  const readDoc = async args => client.callTool({ name: 'get_standard', arguments: args })
  const docs = JSON.parse((await readDoc({})).content[0].text)
  assert.deepEqual(docs.map(doc => doc.id).sort(), ["api","design","dialog","drawer","form","frontend","general","list","maintenance","mcp","selection","templates","validation"])
  for (const { id, file } of docs) {
    let offset = 0
    let text = ''
    do {
      const page = JSON.parse((await readDoc({ id, offset })).content[0].text)
      assert.equal(page.offset, text.length)
      text += page.text
      offset = page.nextOffset
      assert.ok(offset === null || offset > page.offset)
    } while (offset !== null)
    assert.equal(text, readFileSync(new URL('../docs/' + file, import.meta.url), 'utf8').replaceAll('\r\n', '\n'))
  }
  assert.equal((await readDoc({ id: 'list', offset: 999999 })).isError, true)
  assert.equal((await readDoc({ id: '../.env' })).isError, true)
  assert.equal((await readDoc({ id: 'general', offset: 999999 })).isError, true)
  const list = await client.callTool({ name: 'search_components', arguments: {} })
  const items = JSON.parse(list.content[0].text)
  assert.equal(items.length, 20)
  for (const { id, files } of items) {
    for (const file of files) {
      const response = await client.callTool({ name: 'get_component', arguments: { id, file } })
      assert.ok(JSON.parse(response.content[0].text).text.length)
    }
  }
  const invalid = await client.callTool({ name: 'get_component', arguments: { id: 'filter-view', file: '../.env' } })
  assert.equal(invalid.isError, true)
})
