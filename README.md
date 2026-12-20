English | [简体中文](README.zh-CN.md)

# RiftDesk

RiftDesk is a browser-based VNC client built on Nuxt 4. The UI, the WebSocket bridge and the RFB session run in one process, so no extra relay service is needed. It connects to any standard VNC server on Windows, Linux or macOS.

## Features

- **Single-process WebSocket → TCP bridge:** Nitro's `/ws` route accepts browser WebSocket connections and forwards binary RFB frames directly to the VNC server over TCP. The default target is `127.0.0.1:5900`; change the port in the console's Port field or with the `?port=` URL parameter. Servers running on ports other than 5900 work without code changes.
- **Direct clipboard passthrough:** copy text on your computer, click the remote desktop in the browser and press `Ctrl+V` / `Cmd+V`. No clipboard textarea or menu round-trip is needed.
- **UTF-8 / GBK:** the clipboard panel only exposes an encoding selector. Standard `ClientCutText` / `ServerCutText` use the selected encoding; the extended clipboard protocol remains UTF-8.
- **Extended clipboard ordering:** extended clipboard uses the asynchronous `Notify → Request → Provide` flow. RiftDesk waits until `Provide` has been sent before delivering the paste shortcut.
- **Remote-OS paste shortcuts:** RiftDesk reads VNC handshake signals to detect UltraVNC / Windows, Apple Remote Desktop / macOS and Linux, then sends `Ctrl+V` or `Cmd+V`. Unknown servers default to `Ctrl+V`. VNC is cross-platform; the VNC server's OS decides the shortcut.
- **Remote copy → local clipboard:** text copied on the VNC server is written to the controlling computer's clipboard. If the browser requires a user gesture, RiftDesk retries on the next click or keypress.
- **Image clipboard:** supports bidirectional images over the RFB Extended Clipboard `DIB` format (`CF_DIBV5`). Paste a local image with `Ctrl+V` to send it to the remote side; images copied remotely are written to the local clipboard. The VNC server must support the Extended Clipboard DIB format (for example UltraVNC).
- **Quality presets:** the console offers Smooth / Balanced / High presets that take effect during a connection and are saved in the browser. They map to the RFB `qualityLevel` and `compressionLevel` settings.
- **UI language:** switch between 中文 and English. The choice is stored in `localStorage` under `riftdesk.language`; Chinese is the default.
- **Dot cursor fallback:** when the server sends no cursor or a fully transparent cursor, RiftDesk shows a dot cursor. Enabled by default and switchable in the session panel.
- **Raycast / Tinycast clipboard switching:** clipboard synchronization uses a version token so a newer `paste` event invalidates stale in-flight focus reads.

## Run

The package manager is **Bun** (`bun@1.4.4`; `bun install` and `bun run build`). The production server runs the Nitro output with Node.js 22+. If Windows Firewall allows `bun.exe` inbound, Bun can also run the production server.

```bash
bun install
bun run dev
```

Open:

- Landing page: `http://localhost:3000/`
- VNC console: `http://localhost:3000/console`

Production build:

```bash
bun run build
PORT=3000 bun run start
```

`start` loads `.env` (copy `.env.example` to get started):

```bash
HOST=0.0.0.0
PORT=9000
VNC_HOST=127.0.0.1
VNC_PORT=5900
```

Note: on Windows, `node.exe` already has an inbound firewall rule in this environment. If you run the server with `bun.exe` instead, allow `bun.exe` inbound, otherwise remote clients cannot reach port 9000.

The legacy noVNC URL `http://localhost:9000/vnc.html` preserves query parameters and redirects to `/console`.

## Documentation

The VitePress documentation lives in [`docs/`](docs/index.md), with a Chinese edition in [`docs/zh/`](docs/zh/index.md).

```bash
bun run docs:dev      # local preview at http://localhost:5173
bun run docs:build    # static output in docs/.vitepress/dist
bun run docs:preview
```

## Hosts and ports

- Default target: `127.0.0.1:5900`.
- The console's **Host** and **Port** fields accept any VNC host and port (for example `5901` or `15900`). URL parameters such as `?host=192.168.1.20&port=5901` also work.
- Server defaults come from `VNC_HOST` and `VNC_PORT`; `/ws?host=...&port=...` overrides those defaults.
- No code changes are needed when the VNC server listens on a port other than 5900 — enter the actual port in the console.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Nuxt/Nitro listen port |
| `HOST` | `0.0.0.0` in `.env` | Nuxt/Nitro listen address |
| `VNC_HOST` | `127.0.0.1` | Default console target and fallback for `/ws` when `host` is omitted |
| `VNC_PORT` | `5900` | Default VNC port |
| `NUXT_PUBLIC_VNC_HOST` | build-time `VNC_HOST` | Override the browser default host |
| `NUXT_PUBLIC_VNC_PORT` | build-time `VNC_PORT` | Override the browser default port |

Console URL parameters:

```text
http://localhost:3000/console?host=127.0.0.1&port=5900&clipboard_encoding=gbk
```

Additional console parameters:
- `clipboard_encoding=gbk|utf-8`
- `quality=smooth|balanced|high`
- `showdotcursor=0|1`

WebSocket target:

```text
ws://localhost:3000/ws?host=127.0.0.1&port=5900
```

## Security

- `/ws` is a WebSocket-to-TCP forwarder. Anyone who can reach the port can connect to the hosts and ports it permits. For public deployments, add authentication, a reverse proxy and access controls, or bind only to an internal interface.
- Clipboard APIs require a secure context: `localhost` works directly; other origins must use HTTPS / `wss://`.
- If the browser refuses a silent write of remotely copied content, RiftDesk queues the write and retries on the next click or keypress.

## Project layout

- `app/pages/index.vue` — landing page (red / black / cream editorial visual direction with cut-paper angular panels, large type and comic-style layouts; no game assets or characters are used).
- `app/pages/console.vue` — console page.
- `app/components/RiftConsole.vue` — console component: connection form, clipboard encoding, quality, shortcuts, extra keys and remote canvas.
- `app/vnc/core/` — RFB client core ported from the `vince-whale/noVNC` fork (with this project's clipboard and OS detection changes), MPL 2.0.
- `server/routes/ws.ts` — Nitro WebSocket → TCP bridge.
- `public/assets/` — design system assets; `public/demo/remote-desktop.png` is the demo desktop image used in the console preview.

## License

- RiftDesk code: MIT (see `LICENSE`).
- noVNC core under `app/vnc/`: MPL 2.0 (see `app/vnc/LICENSE.txt` and `app/vnc/AUTHORS`).
