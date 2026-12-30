<template>
  <article class="mcp-guide">
    <header>
      <h1>MCP 接入</h1>
      <p>让 AI 在开发和评审时查阅已发布的组件、示例、规范与页面模板。无需克隆仓库或安装 GitHub CLI。</p>
    </header>
    <section class="endpoint">
      <div class="endpoint-title">
        <h2>连接地址</h2>
        <span>Streamable HTTP</span><span>公开只读 · 免密</span>
      </div>
      <div class="address">
        <code>{{ endpoint }}</code>
        <button type="button" @click="copy(endpoint)"><i class="el-icon-copy-document"></i> 复制地址</button>
      </div>
      <p>服务名为 <code>pmis_components</code>。其他支持远程 MCP 的客户端可直接填写上方地址，鉴权选择“无”。</p>
    </section>
    <section>
      <h2>配置 AI Agent</h2>
      <p>选择客户端和一种接入方式。修改前先备份，已有配置只需合并对应服务，保留其他设置。</p>
      <div class="clients" role="group" aria-label="选择 AI Agent">
        <button v-for="(client, i) in clients" :key="client.name" type="button"
          :aria-pressed="i === selected" @click="selectClient(i)">{{ client.name }}</button>
      </div>
      <div v-if="client.methods.length > 1" class="switch" role="group" aria-label="配置方式">
        <button v-for="(item, i) in client.methods" :key="item.label" type="button"
          :aria-pressed="i === methodIndex" @click="methodIndex = i">{{ item.label }}</button>
      </div>
      <div aria-live="polite">
        <p>{{ method.tip }}</p>
        <div class="snippet">
          <pre><code>{{ method.code }}</code></pre>
          <button type="button" @click="copy(method.code)"><i class="el-icon-copy-document"></i> 复制{{ method.action }}</button>
        </div>
        <p class="check"><i class="el-icon-circle-check"></i> {{ client.check }}</p>
      </div>
    </section>
    <section>
      <h2>验证连接</h2>
      <p>新建会话，发送以下消息，确认三个工具都返回了结果。项目技能的自动触发需单独验证。</p>
      <div class="snippet prompt">
        <pre>{{ prompt }}</pre>
        <button type="button" @click="copy(prompt)"><i class="el-icon-copy-document"></i> 复制提示词</button>
      </div>
      <div class="tool" v-for="tool in tools" :key="tool.name">
        <code>{{ tool.name }}</code><span>{{ tool.use }}</span>
      </div>
      <p>文件从 <code>offset: 0</code> 开始读取，使用返回的 <code>nextOffset</code> 继续，直到值为 <code>null</code>。</p>
    </section>
    <section>
      <h2>规范与页面模板</h2>
      <p>调用 <code>get_standard</code> 传入 <code>{}</code> 查看实时目录。先读 <code>templates</code>，再按需读取 <code>list</code>、<code>form</code>、<code>dialog</code> 或 <code>drawer</code>。本指南的 ID 为 <code>mcp</code>。</p>
      <a href="https://github.com/YUOOOOO/componentLibrary/tree/main/docs/templates" target="_blank" rel="noopener">查看页面模板 <i class="el-icon-top-right"></i></a>
      <a href="https://github.com/YUOOOOO/componentLibrary/blob/main/docs/组件库MCP接入指南.md" target="_blank" rel="noopener">完整接入指南 <i class="el-icon-top-right"></i></a>
    </section>
    <section>
      <h2>常见问题</h2>
      <p><strong>浏览器显示 405</strong>　接口使用 POST 请求，请在 MCP 客户端验证。组件示例可从左侧导航打开。</p>
      <p><strong>只看到两个工具</strong>　核对地址末尾的 <code>/mcp</code>，刷新工具列表并在新会话中复测 <code>get_standard</code>。</p>
      <p>服务只提供公开内容，不能写入、提交或发布。不要发送凭据、业务数据或私有源码。</p>
    </section>
  </article>
</template>

<script>
import guide from '../../../../docs/组件库MCP接入指南.md'

// 网页和只读服务使用同一份 Markdown 中的配置与验证示例。
const source = guide.replace(/\r\n/g, '\n')
const endpoint = source.match(/^url = "([^"]+)"/m)[1]
const prompt = source.match(/^> (.+)$/m)[1]
// 每个三级标题对应一个客户端，按原文顺序提取可复制的配置块。
const section = source.split('## 配置 AI Agent\n')[1].split('\n## 验证连接')[0]
const clients = section.split(/^### /m).slice(1).map(parseClient)

// 保留各客户端的字段格式、路径和独立验证说明。
function parseClient(block) {
  const name = block.split('\n')[0]
  const check = block.match(/^验证方式：(.+)$/m)[1]
  const methods = []
  const snippets = /^([^\n]+)\n\n```(sh|toml|json|text)\n([\s\S]+?)\n```/gm
  let match
  while ((match = snippets.exec(block))) {
    const [, tip, lang, code] = match
    const action = { sh: '命令', toml: '配置', json: '配置', text: '地址' }[lang]
    const label = name === 'VS Code' ? ['Copilot 项目', '编辑器工作区'][methods.length]
      : lang === 'sh' ? '命令行' : '配置文件'
    methods.push({ label, action, tip, code })
  }
  return { name, check, methods }
}

export default {
  name: 'McpGuide',
  // 每次打开时默认展示命令行接入方式。
  data() {
    return {
      endpoint, prompt, clients, selected: 0, methodIndex: 0,
      tools: [
        { name: 'search_components', use: '按名称或分组查找组件，空查询列出完整目录。' },
        { name: 'get_component', use: '读取 index.vue 文档、BasicDemo.vue 示例或 source 主文件快照。' },
        { name: 'get_standard', use: '按 ID 读取共享规范和页面模板。' }
      ]
    }
  },
  computed: {
    // 获取所选客户端的配置和检查步骤。
    client() {
      return this.clients[this.selected]
    },
    // 保证复制内容和选中的配置方式一致。
    method() {
      return this.client.methods[this.methodIndex]
    }
  },
  methods: {
    // 切换客户端后从该客户端的第一种配置方式开始。
    selectClient(index) {
      this.selected = index
      this.methodIndex = 0
    },
    // 浏览器限制剪贴板时保留可手动选择的原文。
    async copy(text) {
      try {
        await this.$copyText(text)
        this.$message.success('已复制')
      } catch {
        this.$message.warning('复制失败，请选中文字后手动复制')
      }
    }
  }
}
</script>

<style scoped lang="scss">
.mcp-guide {
  max-width: 960px;
  margin: 0 auto;
  color: #505a72;
  line-height: 1.8;
  overflow-wrap: anywhere;
  h1, h2, strong { color: #191d33; }
  h1 { margin: 0; font-size: 32px; line-height: 1.4; }
  h2 { margin: 0; font-size: 20px; }
  p { margin: 8px 0 0; }
  section { border-top: 1px solid #e7e9f1; margin-top: 26px; padding-top: 22px; }
  code, pre { font: 13px/1.8 Consolas, monospace; }
  code, a { color: #4e40c9; }
  a { display: inline-block; margin: 10px 16px 0 0; }
  button { font: inherit; font-size: 13px; cursor: pointer; border-radius: 6px; padding: 5px 12px; background: white; border: 1px solid #d9dcef; color: #4e40c9; flex: none; }
  button:hover { background: #eeeaff; }
  button:focus-visible { outline: 2px solid #5848dc; outline-offset: 2px; }
  .endpoint { background: #f5f5ff; border: 1px solid #e1dffc; padding: 20px; border-radius: 12px; }
  .endpoint-title, .address, .snippet, .switch { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .endpoint-title span { font-size: 12px; color: #545a7a; }
  .address, .snippet { margin-top: 12px; justify-content: space-between; padding: 12px 16px; border-radius: 8px; }
  .address { border: 1px solid #e1dffc; background: white; }
  .address code { font-size: 15px; color: #282549; }
  .address button, .switch button[aria-pressed="true"] { background: #5545d4; color: white; border-color: #5545d4; }
  .address button:hover { background: #4634b9; }
  .clients { display: flex; gap: 4px 12px; flex-wrap: wrap; margin: 14px 0; border-bottom: 1px solid #e7e9f1; }
  .clients button { border: none; background: transparent; color: #505a72; border-bottom: 3px solid transparent; padding: 7px 6px; border-radius: 0; font-weight: 600; font-size: 14px; }
  .clients button:hover, .clients button[aria-pressed="true"] { color: #5140cd; background: #f6f5ff; }
  .clients button[aria-pressed="true"] { border-color: #5545d4; }
  .switch { margin-top: 14px; }
  .check { font-size: 13px; }
  .check i { color: #1c8161; font-size: 16px; vertical-align: middle; }
  .snippet { background: #20243a; color: #eef0ff; }
  pre { margin: 0; flex: 1 1 70%; min-width: 0; white-space: pre-wrap; overflow-wrap: anywhere; color: inherit; }
  pre code { color: inherit; }
  .prompt { background: #f5f6fa; color: #3a4058; margin-bottom: 12px; }
  .prompt pre { font: inherit; }
  .tool { display: grid; grid-template-columns: 170px 1fr; gap: 6px; padding: 9px 0; border-bottom: 1px solid #eef0f6; }
  @media (max-width: 620px) {
    h1 { font-size: 26px; }
    .tool { grid-template-columns: 1fr; }
    .endpoint { padding: 14px; }
    .snippet pre { flex-basis: 100%; }
  }
}
</style>
