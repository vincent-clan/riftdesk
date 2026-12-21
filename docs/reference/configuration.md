# Configuration

## Server environment variables

| Variable | Default | Description |
| --- | --- | --- |
| `HOST` | `0.0.0.0` in `.env` | Listen address for the Nuxt/Nitro server. Use `127.0.0.1` behind a local reverse proxy. |
| `PORT` | `3000` (`.env` uses `9000`) | HTTP and WebSocket listen port. |
| `VNC_HOST` | `127.0.0.1` | Default target host in the console and default `/ws` host when `host` is omitted. |
| `VNC_PORT` | `5900` | Default target port in the console and default `/ws` port when `port` is omitted. |
| `NUXT_PUBLIC_VNC_HOST` | value of `VNC_HOST` at build time | Public runtime config override for the default browser host. |
| `NUXT_PUBLIC_VNC_PORT` | value of `VNC_PORT` at build time | Public runtime config override for the default browser port. |
| `DOCS_BASE` | `/` | VitePress base path when building docs under a subpath. |

The browser-side defaults are resolved from Nuxt runtime config. Rebuild with the desired defaults or pass `?host=` / `?port=` at runtime.

## Console URL parameters

| Parameter | Accepted values | Description |
| --- | --- | --- |
| `host` | Hostname or IP | Pre-fills and connects to this VNC host. |
| `port` | `1`–`65535` | Pre-fills and connects to this VNC port. |
| `clipboard_encoding` | `utf-8`, `gbk` | Text clipboard encoding. Alias: `encoding`. |
| `quality` | `smooth`, `balanced`, `high` | Image quality and compression preset. |
| `showdotcursor` | `0`/`1`, `false`/`true`, `off`/`on` | Fallback dot cursor switch. |

Example:

```text
http://localhost:9000/console?host=127.0.0.1&port=5900&clipboard_encoding=gbk&quality=balanced&showdotcursor=1
```

## WebSocket bridge

The Nitro route `/ws` accepts a WebSocket connection and forwards binary frames to a TCP connection.

```text
ws://<riftdesk-host>:<port>/ws?host=<vnc-host>&port=<vnc-port>
```

Query parameters override the server defaults. The bridge is one-to-one: each browser WebSocket maps to one TCP socket.

## Legacy URLs

| Legacy path | Behavior |
| --- | --- |
| `/vnc.html` | `302` redirect to `/console` with the same query string. |
| `/vnc_lite.html` | `302` redirect to `/console` with the same query string. |

## Browser storage

| Key | Values |
| --- | --- |
| `riftdesk.language` | `zh` (default), `en` |
| `riftdesk.quality` | `smooth`, `balanced`, `high` |
| `riftdesk.clipboardEncoding` | `utf-8`, `gbk` |
| `riftdesk.showDotCursor` | `true`, `false` |
| `riftdesk.sidebarCollapsed` | `true`, `false` |

## Project scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Nuxt dev server on `127.0.0.1:3000`. |
| `bun run build` | Production Nuxt/Nitro build. |
| `bun run start` | Run the built Nitro server with `.env`. |
| `bun run docs:dev` | VitePress docs dev server. |
| `bun run docs:build` | Build static docs. |
| `bun run docs:preview` | Preview built docs. |
