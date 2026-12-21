# 配置项

## 服务端环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `HOST` | `.env` 中为 `0.0.0.0` | Nuxt/Nitro 监听地址；放在本地反向代理后可设为 `127.0.0.1`。 |
| `PORT` | `3000`（`.env` 使用 `9000`） | HTTP 与 WebSocket 监听端口。 |
| `VNC_HOST` | `127.0.0.1` | 控制台默认目标主机；`/ws` 未传 `host` 时的默认值。 |
| `VNC_PORT` | `5900` | 控制台默认目标端口；`/ws` 未传 `port` 时的默认值。 |
| `NUXT_PUBLIC_VNC_HOST` | 构建时的 `VNC_HOST` | 公开运行时配置，覆盖浏览器端默认 host。 |
| `NUXT_PUBLIC_VNC_PORT` | 构建时的 `VNC_PORT` | 公开运行时配置，覆盖浏览器端默认 port。 |
| `DOCS_BASE` | `/` | VitePress 部署在子路径时的 base 路径。 |

浏览器端默认值来自 Nuxt runtime config；如需改变默认值，请使用目标值重新构建，或在运行时传入 `?host=` / `?port=`。

## 控制台 URL 参数

| 参数 | 可选值 | 说明 |
| --- | --- | --- |
| `host` | 主机名或 IP | 预填并连接该 VNC 主机。 |
| `port` | `1`–`65535` | 预填并连接该 VNC 端口。 |
| `clipboard_encoding` | `utf-8`、`gbk` | 文本剪贴板编码；别名为 `encoding`。 |
| `quality` | `smooth`、`balanced`、`high` | 画质与压缩档位。 |
| `showdotcursor` | `0`/`1`、`false`/`true`、`off`/`on` | 点状光标兜底开关。 |

示例：

```text
http://localhost:9000/console?host=127.0.0.1&port=5900&clipboard_encoding=gbk&quality=balanced&showdotcursor=1
```

## WebSocket 桥接

Nitro 的 `/ws` 路由接受 WebSocket 连接，并转发二进制帧到 TCP 连接：

```text
ws://<riftdesk-host>:<port>/ws?host=<vnc-host>&port=<vnc-port>
```

查询参数会覆盖服务端默认值。桥接为一对一：每个浏览器 WebSocket 对应一个 TCP 连接。

## 旧地址

| 旧路径 | 行为 |
| --- | --- |
| `/vnc.html` | `302` 重定向到 `/console`，保留查询参数。 |
| `/vnc_lite.html` | `302` 重定向到 `/console`，保留查询参数。 |

## 浏览器存储

| Key | 值 |
| --- | --- |
| `riftdesk.language` | `zh`（默认）、`en` |
| `riftdesk.quality` | `smooth`、`balanced`、`high` |
| `riftdesk.clipboardEncoding` | `utf-8`、`gbk` |
| `riftdesk.showDotCursor` | `true`、`false` |
| `riftdesk.sidebarCollapsed` | `true`、`false` |

## 项目脚本

| 命令 | 用途 |
| --- | --- |
| `bun run dev` | Nuxt 开发服务器，`127.0.0.1:3000`。 |
| `bun run build` | 构建生产版 Nuxt/Nitro。 |
| `bun run start` | 读取 `.env` 启动 Nitro 产物。 |
| `bun run docs:dev` | 启动 VitePress 文档开发服务器。 |
| `bun run docs:build` | 构建静态文档。 |
| `bun run docs:preview` | 预览已构建文档。 |
