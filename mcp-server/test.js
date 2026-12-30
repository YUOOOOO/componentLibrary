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
  assert.equal((await client.listTools()).tools.length, 2)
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
