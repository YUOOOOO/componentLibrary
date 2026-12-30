# PMIS 独立组件库

从 PMIS 的 `src/pages/componentLibrary` 迁出，沿用 Vue 2.7.14、Element UI 与 Vue CLI 5。可以单独复制此目录安装运行，无需 PMIS 源码、菜单或框架子模块。

## 在线使用

打开 [组件库网页](https://pmis.yuchaoqun.com/) 查看示例。AI 客户端可通过 Streamable HTTP 连接 `https://pmis.yuchaoqun.com/mcp`，公开只读、免密，无需克隆组件库。

[查看 MCP 接入指南](docs/组件库MCP接入指南.md) 查看 Codex、Claude Code、Cursor、Oh My Pi、VS Code、Gemini CLI 和其他客户端的配置与验证方法。下方本地启动步骤仅供开发维护使用。

## 启动

```bash
cd componentLibrary
npm install
npm run dev
```

开发端口为 `3011`。生产构建使用 `npm run build`，输出到本项目 `dist/`。也可在侧栏 Preview 中选择此目录启动。

## 目录

- `src/pages/componentLibrary/`：迁移后的全部展示页面、目录、文档和示例。
- `src/components/`：示例所需的 PMIS 组件源码快照；主项目生产组件保留原位，供业务继续使用。
- `src/framework/src/`：示例用到的框架组件、插件、字典状态和样式快照，并非 Git 子模块。
- `src/router/`：独立路由，不加载 PMIS 业务页面；真实接口返回 401 时提示认证失效。
- `src/assets/`：示例所需样式、字体及图片。

`@` 与 `@frame` 均指向本项目内部。修改 PMIS 生产组件后，需显式同步对应快照；本项目不会自动读取外部源码。原始展示说明保留在 `src/pages/componentLibrary/README.md`，其中历史宿主注册方式以本文件为准。

## 后端与认证

纯本地示例可直接查看。项目搜索、模块树和筛选视图等仍请求真实后端，没有增加模拟接口。开发时参照 `.env.example` 创建 `.env.local`，配置 `VUE_APP_API_PROXY_TARGET`，或设置可跨域访问的 `VUE_APP_API_BASE_BASIC_URL`。

独立站点不自动共享 PMIS 站点的 sessionStorage 登录信息，也未复制业务登录页。接口示例需要在当前站点通过受信任的认证流程建立真实会话；不要把凭证写进配置、源码或版本库。未完成认证时，接口示例不能视为已联调通过。

## 文档维护

[通用规范](docs/product/通用规范.md)和[设计编号](docs/product/设计规范.md)在本仓库维护，入口见[跨项目文档](docs/README.md)。展示站里的产品规范数据是历史快照。展示站 guide-introductions.js 中的原宿主路径是历史示例。原 testing.md 对应共享 validation 和 PMIS 的开发与验证流程。当前接入一律按[文档目录](docs/README.md)与接入项目的入口核实。规范变更时需显式同步 `product-standard-content.js`。

## 离线回归

使用 Node.js 22 运行 `npm test`。测试检查组件目录、文档与示例模板，并使用模拟数据核对筛选、列设置和季度选择的事件。覆盖范围见 [组件库问题清单](docs/组件库问题清单.md)。
