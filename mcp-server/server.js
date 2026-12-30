import { readFileSync, readdirSync } from 'node:fs'
import { timingSafeEqual } from 'node:crypto'
import express from 'express'
import { z } from 'zod'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'

const key = process.env.MCP_TOKEN
if (!key || key.length < 32) throw new Error('请配置至少 32 位的 MCP_TOKEN')
const expected = Buffer.from('Bearer ' + key)
const base = 'pages/componentLibrary'
const components = new Map()
// 只从固定清单加载规范，客户端不能传入磁盘路径
const standards = new Map()
for (const [id, file] of Object.entries({
  general: 'product/通用规范.md',
  design: 'product/设计规范.md',
  api: '组件接口.md',
  mcp: '组件库MCP接入指南.md',
  maintenance: '组件维护.md',
  frontend: 'standards/前端开发规范.md',
  selection: 'standards/组件选型规范.md',
  validation: 'standards/验证规范.md',
  templates: 'templates/页面模板说明.md',
  list: 'templates/标准列表模板.md',
  form: 'templates/表单模板.md',
  dialog: 'templates/弹窗模板.md',
  drawer: 'templates/抽屉模板.md'
})) {
  const text = readFileSync(new URL('../docs/' + file, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  standards.set(id, { file, text })
}

// 在启动时读取库内文件，客户端只能选择已登记的条目
function read(path) {
  return readFileSync(new URL('../src/' + path, import.meta.url), 'utf8')
}

const catalog = read(base + '/catalog.js')
for (const group of catalog.matchAll(/group:\s*'([^']+)'[\s\S]*?children:\s*\[([^\]]+)\]/g)) {
  for (const item of group[2].matchAll(/id:\s*'([\w-]+)',\s*name:\s*'([^']+)'/g)) {
    const [, id, name] = item
    const dir = base + '/entries/' + id
    const files = new Map()
    for (const file of readdirSync(new URL('../src/' + dir + '/', import.meta.url))) {
      if (/^[\w-]+\.(vue|md|js)$/.test(file)) files.set(file, read(dir + '/' + file))
    }
    const source = files.get('BasicDemo.vue')?.match(/import\s+\w+\s+from\s+['"]@\/(components\/[\w/-]+\.vue)['"]/)?.[1]
    if (!source || !files.has('index.vue') || components.has(id)) throw new Error('检查组件入口 ' + id)
    files.set('source', read(source))
    components.set(id, { summary: { id, name, group: group[1], source, files: [...files.keys()] }, files })
  }
}
if (!components.size || components.size !== (catalog.match(/\bid\s*:/g) || []).length) throw new Error('组件目录解析不完整')

// 返回兼容 MCP 客户端的文本结果
function result(text, isError = false) {
  return { content: [{ type: 'text', text }], isError }
}

// 每次请求使用独立的无状态服务，避免多个客户端共享会话
function createServer() {
  const server = new McpServer({ name: 'pmis-components', version: '1.1.0' })
  server.registerTool('search_components', {
    description: '按名称、分组或 ID 搜索组件，留空返回完整清单和可读文件名。',
    inputSchema: { query: z.string().max(100).default('') },
    annotations: { readOnlyHint: true }
  },
  // 查询仅匹配公开的组件目录字段
  async ({ query }) => {
    const matches = []
    for (const { summary } of components.values()) {
      const label = [summary.id, summary.group, summary.name].join(' ').toLowerCase()
      if (label.includes(query.trim().toLowerCase())) matches.push(summary)
    }
    return result(JSON.stringify(matches))
  })
  server.registerTool('get_component', {
    description: '按组件 ID 读取 index.vue 文档、BasicDemo.vue 示例、source 源码快照或目录列出的其他文件。offset 为字符偏移，返回 JSON 含 nextOffset，直至 null。',
    inputSchema: { id: z.string(), file: z.string().default('index.vue'), offset: z.number().int().nonnegative().default(0) },
    annotations: { readOnlyHint: true }
  },
  // 从内存清单分页返回指定内容，不接受任意磁盘路径
  async ({ id, file, offset }) => {
    const value = components.get(id)?.files.get(file)
    if (value === undefined || offset > value.length) return result('组件、文件或偏移无效', true)
    const end = offset + 12000
    return result(JSON.stringify({ id, file, offset, nextOffset: end < value.length ? end : null, text: value.slice(offset, end) }))
  })
  server.registerTool('get_standard', {
    description: '省略 id 返回共享规范目录。含产品规范、组件接口、开发与验证约定、页面模板。用 nextOffset 续读至 null。',
    inputSchema: { id: z.string().optional(), offset: z.number().int().nonnegative().default(0) },
    annotations: { readOnlyHint: true }
  },
  // 仅按已登记的规范 ID 查询目录或分页正文
  async ({ id, offset }) => {
    if (id === undefined) return result(JSON.stringify([...standards].map(([key, doc]) => ({ id: key, file: doc.file }))))
    const doc = standards.get(id)
    if (!doc || offset > doc.text.length) return result('规范或偏移无效', true)
    const end = offset + 6000
    return result(JSON.stringify({ id, file: doc.file, offset, nextOffset: end < doc.text.length ? end : null, text: doc.text.slice(offset, end) }))
  })
  return server
}

const app = express()
app.disable('x-powered-by')
// 仅允许持有令牌的非浏览器客户端访问
app.use('/mcp', (req, res, next) => {
  if (req.headers.origin) return res.sendStatus(403)
  const auth = Buffer.from(req.headers.authorization ?? '')
  if (auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
    return res.set('WWW-Authenticate', 'Bearer').sendStatus(401)
  }
  res.set('Cache-Control', 'no-store')
  next()
})
// 处理 Streamable HTTP 请求，响应关闭后释放传输资源
app.post('/mcp', express.json({ limit: '128kb' }), async (req, res) => {
  const server = createServer()
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true })
  res.once('close', () => server.close())
  await server.connect(transport)
  await transport.handleRequest(req, res, req.body)
})
// 无状态模式不提供独立事件流
app.all('/mcp', (req, res) => res.set('Allow', 'POST').sendStatus(405))
export const listener = app.listen(Number(process.env.PORT ?? 8787), process.env.MCP_HOST ?? '127.0.0.1')
