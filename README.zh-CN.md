[English](README.md) | 简体中文

# RiftDesk

RiftDesk 是一个基于 Nuxt 4 的浏览器 VNC 客户端：页面、WebSocket 桥接和 RFB 会话在同一个进程里完成，无需额外部署中继服务。只要远端是标准 VNC 服务端即可连接，不限制 Windows、Linux 或 macOS。

## 功能

- **单进程 WebSocket → TCP 桥接**：Nitro 的 `/ws` 路由接收浏览器的 WebSocket 连接，并把二进制 RFB 帧直接转发给 VNC 服务器的 TCP 端口（默认 `127.0.0.1:5900`）。端口可在控制台的 Port 字段或 `?port=` 参数中修改，不要求服务端固定开在 5900。
- **剪贴板透传**：本机复制文本后，点击远端页面并按 `Ctrl+V` / `Cmd+V` 即可直接粘贴，无需经过剪贴板输入框或菜单中转。
- **UTF-8 / GBK**：剪贴板面板只保留编码选择器。标准 `ClientCutText` / `ServerCutText` 按所选编码发送和解码，扩展剪贴板协议保持 UTF-8。
- **扩展剪贴板顺序处理**：扩展剪贴板采用 `Notify → Request → Provide` 异步流程；RiftDesk 会等 `Provide` 发送完成后再发送粘贴快捷键。
- **按被控端系统发送快捷键**：根据 VNC 握手信号识别 UltraVNC / Windows、Apple Remote Desktop / macOS、Linux，并发送 `Ctrl+V` 或 `Cmd+V`；无法识别时默认 `Ctrl+V`。VNC 本身跨平台，关键是服务端操作系统决定快捷键。
- **远端复制 → 本机剪贴板**：被控端复制的文本会写入控制端系统剪贴板；浏览器要求用户手势时，会在下一次点击或按键自动重试。
- **图片剪贴板**：基于 RFB Extended Clipboard 的 `DIB` 格式（`CF_DIBV5`）双向传输图片。本机图片通过 `Ctrl+V` 发往远端；远端复制的图片写入本机剪贴板。需要服务端支持 Extended Clipboard 的 DIB 格式（例如 UltraVNC）。
- **画质选项**：控制台提供「流畅 / 均衡 / 高清」三档画质预设，连接中即可切换并生效，同时保存到浏览器；对应调整 RFB 的 `qualityLevel` 与 `compressionLevel`。
- **界面语言**：中文 / English 切换，选择保存在 `localStorage`（`riftdesk.language`），默认中文。
- **点状光标兜底**：远端没有光标或光标透明时显示点状指针，默认开启，可在会话面板关闭。
- **Raycast / Tinycast 多剪贴板切换**：剪贴板同步带版本号，新的 `paste` 事件会让仍在进行中的旧读取失效。

## 运行

包管理器使用 **Bun**（当前 `bun@1.4.4`；`bun install` / `bun run build`）。生产启动默认用 Node.js 22+ 运行 Nitro 产物；如果 Windows 防火墙已放行 `bun.exe` 入站，也可以直接用 Bun 运行。

```bash
bun install
bun run dev
```

打开：

- 产品首页：`http://localhost:3000/`
- VNC 控制台：`http://localhost:3000/console`

生产构建：

```bash
bun run build
PORT=3000 bun run start
```

`start` 会读取 `.env`（可从 `.env.example` 复制）：

```bash
HOST=0.0.0.0
PORT=9000
VNC_HOST=127.0.0.1
VNC_PORT=5900
```

注意：Windows 防火墙对 `node.exe` 已有放行规则；若用 `bun.exe` 运行，需要手动允许 `bun.exe` 入站，否则远程无法访问 9000 端口。

旧版 noVNC 地址 `http://localhost:9000/vnc.html` 会保留查询参数并重定向到 `/console`。

## 文档

VitePress 文档源码位于 [`docs/`](docs/index.md)，中文版位于 [`docs/zh/`](docs/zh/index.md)。

```bash
bun run docs:dev      # 本地预览，默认 http://localhost:5173
bun run docs:build    # 静态输出到 docs/.vitepress/dist
bun run docs:preview
```

## 端口与目标地址

- 默认连接 `127.0.0.1:5900`。
- 控制台的 **Host** 和 **Port** 字段可填写任意 VNC 主机和端口（例如 `5901`、`15900`）；URL 参数 `?host=192.168.1.20&port=5901` 同样生效。
- 服务端默认值由 `VNC_HOST`、`VNC_PORT` 设置；`/ws?host=...&port=...` 会覆盖默认值。
- VNC 服务端监听非 5900 端口时不需要改代码，只需填写实际端口。

## 配置

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `PORT` | `3000` | Nuxt/Nitro 监听端口 |
| `HOST` | `.env` 中为 `0.0.0.0` | Nuxt/Nitro 监听地址 |
| `VNC_HOST` | `127.0.0.1` | 控制台默认目标，以及 `/ws` 未传 `host` 时的目标 |
| `VNC_PORT` | `5900` | 默认 VNC 端口 |
| `NUXT_PUBLIC_VNC_HOST` | 构建时的 `VNC_HOST` | 覆盖浏览器端默认 host |
| `NUXT_PUBLIC_VNC_PORT` | 构建时的 `VNC_PORT` | 覆盖浏览器端默认 port |

控制台 URL 参数：

```text
http://localhost:3000/console?host=127.0.0.1&port=5900&clipboard_encoding=gbk
```

其他控制台参数：
- `clipboard_encoding=gbk|utf-8`
- `quality=smooth|balanced|high`
- `showdotcursor=0|1`

`/ws` 目标：

```text
ws://localhost:3000/ws?host=127.0.0.1&port=5900
```

## 安全说明

- `/ws` 是一个 WebSocket 到 TCP 的转发器。任何能访问该端口的人都可以连接它所允许的主机和端口；公网部署时请加认证、反向代理和访问控制，或只监听内网地址。
- 剪贴板 API 需要安全上下文：`localhost` 可直接使用；其他域名请通过 HTTPS / `wss://` 提供服务。
- 远端复制写入本机剪贴板在浏览器拒绝静默写入时会排队，在下一次用户点击或按键时重试。

## 目录

- `app/pages/index.vue` — 产品首页（红 / 黑 / 米白的编辑式视觉方向，使用斜切纸片、大字号排版与漫画式分镜；不使用游戏素材或角色）。
- `app/pages/console.vue` — 控制台页面。
- `app/components/RiftConsole.vue` — 控制台组件：连接表单、剪贴板编码、画质、快捷键、按键与远程画布。
- `app/vnc/core/` — 移植自 noVNC fork `vince-whale/noVNC` 的 RFB 客户端核心（含本项目的剪贴板与系统识别修改），MPL 2.0。
- `server/routes/ws.ts` — Nitro WebSocket → TCP 桥接。
- `public/assets/` — 设计系统资源；`public/demo/remote-desktop.png` 为控制台首页预览用的演示桌面画面。

## 许可

- RiftDesk 自身代码：MIT（见 `LICENSE`）。
- `app/vnc/` 下的 noVNC 核心代码：MPL 2.0，见 `app/vnc/LICENSE.txt` 与 `app/vnc/AUTHORS`。
