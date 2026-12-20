# Getting started

RiftDesk is a browser VNC client built on **Nuxt 4**. The page, the WebSocket-to-TCP bridge and the RFB session are served by one process. It works with standard VNC servers on Windows, Linux and macOS.

## Requirements

- **Bun 1.4+** to install dependencies and build the project.
- **Node.js 22+** for the production server (Nitro output).
- A reachable VNC server. The default target is `127.0.0.1:5900`; any host and port can be entered in the console.

## Run locally

```bash
bun install
bun run dev
```

Open:

- Landing page: `http://localhost:3000/`
- VNC console: `http://localhost:3000/console`

In the console, enter the **Host** and **Port** of your VNC server, then select **Connect**. Authentication prompts appear in the browser when the server requests credentials.

## Production build

```bash
bun run build
bun run start
```

`bun run start` runs `node --env-file=.env .output/server/index.mjs` and loads `.env`. Copy `.env.example` to `.env` first if needed:

```bash
HOST=0.0.0.0
PORT=9000
VNC_HOST=127.0.0.1
VNC_PORT=5900
```

The service then listens on `0.0.0.0:9000`. Open `http://<server-ip>:9000/` from another machine.

::: tip Windows firewall
On Windows, `node.exe` normally has an inbound firewall rule. If you start the server with `bun.exe` instead, allow `bun.exe` inbound or remote clients cannot reach port 9000.
:::

## Connect to a non-default port

Port `5900` is only the default. Change it in any of these places:

1. The **Port** field in the console session panel.
2. The URL: `/console?host=192.168.1.20&port=5901`.
3. Server defaults: `VNC_HOST` and `VNC_PORT` in `.env`.

The `/ws` endpoint accepts `host` and `port` query parameters when you need a direct WebSocket target:

```text
ws://localhost:9000/ws?host=127.0.0.1&port=5901
```

## Legacy URL compatibility

Old links to `/vnc.html` or `/vnc_lite.html` keep their query string and redirect to `/console`. For example:

```text
http://localhost:9000/vnc.html?clipboard_encoding=gbk
```

redirects to:

```text
http://localhost:9000/console?clipboard_encoding=gbk
```

## Next steps

- [Clipboard guide](/guide/clipboard) — text, images, encoding and remote copy behavior.
- [Console and quality](/guide/console) — session fields, presets, shortcuts and URL parameters.
- [Deployment and HTTPS](/guide/deployment) — reverse proxy and secure-context requirements.
