# 快速开始

RiftDesk 是一个基于 **Nuxt 4** 的浏览器 VNC 客户端。页面、WebSocket 到 TCP 桥接以及 RFB 会话都由同一个进程提供，可连接 Windows、Linux 或 macOS 上的标准 VNC 服务端。

## 环境要求

- 使用 **Bun 1.4+** 安装依赖与构建项目。
- 生产服务使用 **Node.js 22+** 运行 Nitro 产物。
- 一个可访问的 VNC 服务端。默认目标为 `127.0.0.1:5900`，控制台可填写任意主机和端口。

## 本地运行

```bash
bun install
bun run dev
```

打开：

- 产品首页：`http://localhost:3000/`
- VNC 控制台：`http://localhost:3000/console`

在控制台填写 VNC 服务器的 **Host** 和 **Port**，点击 **连接**。服务端要求认证时，浏览器会弹出密码或凭据输入框。

## 生产构建

```bash
bun run build
bun run start
```

`bun run start` 实际执行 `node --env-file=.env .output/server/index.mjs`，并读取 `.env`。首次使用可从 `.env.example` 复制：

```bash
HOST=0.0.0.0
PORT=9000
VNC_HOST=127.0.0.1
VNC_PORT=5900
```

服务会监听 `0.0.0.0:9000`，其他机器可通过 `http://<服务器 IP>:9000/` 访问。

::: tip Windows 防火墙
Windows 上 `node.exe` 通常已有入站放行规则。如果改用 `bun.exe` 启动服务，需要为 `bun.exe` 放行入站，否则远程无法访问 9000 端口。
:::

## 连接非默认端口

`5900` 只是默认值。可通过以下任意方式修改：

1. 控制台会话面板的 **Port** 字段。
2. URL 参数：`/console?host=192.168.1.20&port=5901`。
3. 服务端默认值：`.env` 中的 `VNC_HOST` 与 `VNC_PORT`。

如果需要直接指定 WebSocket 目标，`/ws` 同样接受 `host` 与 `port` 参数：

```text
ws://localhost:9000/ws?host=127.0.0.1&port=5901
```

## 旧地址兼容

旧版 `/vnc.html` 或 `/vnc_lite.html` 链接会保留查询参数并重定向到 `/console`：

```text
http://localhost:9000/vnc.html?clipboard_encoding=gbk
```

会跳转到：

```text
http://localhost:9000/console?clipboard_encoding=gbk
```

## 下一步

- [剪贴板指南](/zh/guide/clipboard) — 文本、图片、编码与远端复制回写。
- [控制台与画质](/zh/guide/console) — 会话字段、画质档位、快捷键与 URL 参数。
- [部署与 HTTPS](/zh/guide/deployment) — 反向代理与安全上下文要求。
