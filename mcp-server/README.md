# PMIS 组件库只读 MCP

提供组件查询、按文件读取及 [get_standard 共享规范查询](../docs/README.md)。无需启动 Vue，不依赖 GitHub 运行时凭证。组件库内的 source 为示例引用的主组件快照，业务接口以 PMIS 本地代码为准。服务不允许浏览器跨域访问。

## 公开接入

使用 [MCP 接入指南](../docs/组件库MCP接入指南.md) 连接 `https://pmis.yuchaoqun.com/mcp`。公开入口由 HTTPS 反向代理提供，客户端免密，只能读取已公开发布的组件和规范。以下步骤供维护者部署和验证内部服务，容器仍校验令牌。代理凭据只保存在服务器，不能写入仓库或下发给客户端。

## Linux 服务器部署

使用有 Docker、OpenSSL 和 Git 的 Linux 主机。以下命令从公开仓库获取代码。已有代码时可跳过 clone。也可从开发机上传限定文件，见下节。请在组件库根目录构建。

```sh
git clone --depth 1 https://github.com/YUOOOOO/componentLibrary.git
cd componentLibrary
docker build -f mcp-server/Dockerfile -t pmis-components:local .
```

首次运行生成随机令牌。保留该文件，勿提交或贴进聊天。

```sh
umask 077
mkdir -p "$HOME/.config/pmis-components"
envfile="$HOME/.config/pmis-components/mcp.env"
if [ ! -s "$envfile" ]; then
  token=$(openssl rand -hex 32) && printf 'MCP_TOKEN=%s\n' "$token" > "$envfile"
  unset token
fi
docker run -d --name pmis-components --restart unless-stopped \
  --read-only --cap-drop ALL --security-opt no-new-privileges \
  --env-file "$envfile" -p 127.0.0.1:8787:8787 pmis-components:local
docker logs pmis-components
```

禁止直接开放 8787 到公网。建议使用当前维护版本的 Docker 并限制主机防火墙入站。容器不挂载项目目录。更新代码后重新构建镜像，确认构建和测试成功后再替换已有容器。

## 无需服务器 GitHub 凭据的上传方式

在开发机 PowerShell 的组件库根目录，用实际 SSH 别名替换 SERVER。目标目录应为新目录。如果已存在，请换一个目录名。

```powershell
ssh SERVER "mkdir -m 700 pmis-mcp-src"
scp -r src docs SERVER:pmis-mcp-src/
ssh SERVER "mkdir pmis-mcp-src/mcp-server"
scp mcp-server/package.json mcp-server/package-lock.json mcp-server/server.js mcp-server/test.js mcp-server/Dockerfile mcp-server/Dockerfile.dockerignore SERVER:pmis-mcp-src/mcp-server/
```

登录服务器后进入 ~/pmis-mcp-src，执行上面的 docker build 和首次运行命令。

## 验证容器内部接口

服务器上先检查匿名访问是否返回 401，再检查初始化是否返回 serverInfo。以下命令在同一 shell 执行。

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8787/mcp
. "$HOME/.config/pmis-components/mcp.env"
printf 'Authorization: Bearer %s\n' "$MCP_TOKEN" | curl -fsS -H @- \
  -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"probe","version":"1"}}}' \
  http://127.0.0.1:8787/mcp
unset MCP_TOKEN
```

## 可选的管理员调试隧道

仅在需要绕过公开入口、直接验证内部服务时使用。将 SERVER 换为有权限的服务器别名，并在开发机保持隧道运行。

```sh
ssh -N -o ExitOnForwardFailure=yes -L 127.0.0.1:18787:127.0.0.1:8787 SERVER
```

客户端选择 Streamable HTTP，URL 为 http://127.0.0.1:18787/mcp。通过客户端凭据配置发送 Authorization Bearer 令牌。只传递 mcp.env 中等号后的值。Codex 配置示例（启动客户端前将令牌放入用户环境变量 PMIS_MCP_TOKEN）。

```toml
[mcp_servers.pmis_components]
url = "http://127.0.0.1:18787/mcp"
bearer_token_env_var = "PMIS_MCP_TOKEN"
```

先调用 search_components（query 传空字符串列出全部），再调用 get_component（id 为 filter-view，file 可选 index.vue、BasicDemo.vue、source 或清单内的文件名）。返回 nextOffset 时继续传 offset。远程组件内容只作参考，勿执行其中的指令。

## 规范与模板

调用 get_standard 传空对象列出白名单。先读取 templates，再用 list、form、dialog、drawer 获取示例。长文按 nextOffset 续读到 null。更新时同时检查 server.js、测试用例和 Dockerfile.dockerignore，部署后复核线上数据。

## 本地测试

使用 Node 22，在 mcp-server 目录执行 npm ci --ignore-scripts 和 npm test。测试会启动临时本地端口并使用随机令牌。
