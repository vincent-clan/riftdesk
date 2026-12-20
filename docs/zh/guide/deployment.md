# 部署与 HTTPS

`bun run build` 之后，RiftDesk 作为普通 Node.js 服务运行。同一个 HTTP 端口既提供页面，也在 `/ws` 接受 WebSocket 升级。

## 环境变量文件

从 `.env.example` 创建 `.env`：

```bash
HOST=0.0.0.0
PORT=9000
VNC_HOST=127.0.0.1
VNC_PORT=5900
```

然后启动：

```bash
bun run start
```

`start` 脚本执行 `node --env-file=.env .output/server/index.mjs`。日志中的监听地址应显示为：

```text
Listening on http://0.0.0.0:9000
```

## HTTPS 与剪贴板 API

Async Clipboard API 仅在安全上下文中可用。远程浏览器访问时：

- 请为 RiftDesk 页面使用 `https://`，页面会自动使用 `wss://`。
- 本机通过 `http://localhost` 访问也属于安全上下文。
- 远程域名未启用 HTTPS 时，部分浏览器仍可通过 `paste` 事件完成本机粘贴；但远端剪贴板内容静默写入本机可能被限制，需要额外点击或按键，甚至不可用。

## 反向代理

如果由反向代理终止 TLS，需要同时转发普通 HTTP 请求和 `/ws` 的 WebSocket 升级。

### Nginx

```nginx
server {
    listen 443 ssl http2;
    server_name vnc.example.com;

    ssl_certificate     /etc/letsencrypt/live/vnc.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/vnc.example.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:9000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /ws {
        proxy_pass http://127.0.0.1:9000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }
}
```

### Caddy

```text
vnc.example.com {
    reverse_proxy 127.0.0.1:9000
}
```

Caddy 会自动转发 WebSocket 升级。

## Windows 服务注意事项

- 如果依赖已有的 `node.exe` 防火墙规则，请用 Node.js 22+ 运行 `bun run start`。
- 若直接用 `bun.exe` 启动，需要为 TCP 9000 端口和 `bun.exe` 添加入站放行规则。
- PowerShell 示例：

```powershell
$env:HOST = "0.0.0.0"
$env:PORT = "9000"
$env:VNC_HOST = "127.0.0.1"
$env:VNC_PORT = "5900"
bun run start
```

## 安全说明

`/ws` 会把 WebSocket 转发到请求中指定的 VNC TCP 目标。任何能够访问 RiftDesk 端口的人，都可以尝试连接该进程允许访问的目标。公网部署时建议：

- 将 RiftDesk 放在认证层、私有网络或 VPN 之后。
- 如有需要，在网络或代理层限制可连接的主机与端口。
- 终止 TLS，并让 VNC 服务本身只监听回环或受保护网卡。

## 文档构建

文档使用 VitePress 构建：

```bash
bun run docs:dev      # 本地预览，默认 http://localhost:5173
bun run docs:build    # 静态输出到 docs/.vitepress/dist
bun run docs:preview  # 预览生产构建
```

部署到子路径时，在构建前设置 `DOCS_BASE`：

```bash
DOCS_BASE=/riftdesk/ bun run docs:build
```
