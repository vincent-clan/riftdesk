# Deployment and HTTPS

RiftDesk runs as a normal Node.js server after `bun run build`. The same HTTP port serves the UI and accepts WebSocket upgrades at `/ws`.

## Environment file

Create `.env` from `.env.example`:

```bash
HOST=0.0.0.0
PORT=9000
VNC_HOST=127.0.0.1
VNC_PORT=5900
```

Then start:

```bash
bun run start
```

The `start` script runs `node --env-file=.env .output/server/index.mjs`. The log line confirms the listen address:

```text
Listening on http://0.0.0.0:9000
```

## HTTPS and clipboard APIs

The Async Clipboard API is only available in secure contexts. For remote browser access:

- Use `https://` for the RiftDesk page, which makes the WebSocket `wss://` automatically.
- A local browser on `http://localhost` also counts as a secure context.
- Without HTTPS on a remote origin, local paste events can still work through the `paste` event path in many browsers, but silent writes of remote clipboard content may require a click or keypress, or may be unavailable.

## Reverse proxy

If a reverse proxy terminates TLS, forward both normal HTTP requests and WebSocket upgrades to the RiftDesk port.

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

Caddy forwards WebSocket upgrades automatically.

## Windows service notes

- Use Node.js 22+ for `bun run start` if you rely on the existing `node.exe` firewall rule.
- To use `bun.exe` directly, add an inbound firewall allow rule for TCP 9000 and the Bun executable.
- In PowerShell:

```powershell
$env:HOST = "0.0.0.0"
$env:PORT = "9000"
$env:VNC_HOST = "127.0.0.1"
$env:VNC_PORT = "5900"
bun run start
```

## Security

`/ws` forwards a WebSocket to the requested VNC TCP endpoint. Anyone who can reach the RiftDesk port can attempt to reach targets permitted by that process. For public deployments:

- Put RiftDesk behind authentication or a private network / VPN.
- Restrict allowed host and port targets at the network or proxy layer if needed.
- Terminate TLS and keep the VNC service itself bound to loopback or a protected interface.

## Docs build

The documentation is built with VitePress:

```bash
bun run docs:dev      # local preview, default http://localhost:5173
bun run docs:build    # static output in docs/.vitepress/dist
bun run docs:preview  # preview the production docs build
```

To host under a subpath, set `DOCS_BASE` before building:

```bash
DOCS_BASE=/riftdesk/ bun run docs:build
```
