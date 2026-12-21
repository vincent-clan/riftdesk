# Console and quality

The console at `/console` combines the connection form, clipboard controls, quality presets, shortcut keys and the remote canvas.

## Session panel

| Field | Purpose |
| --- | --- |
| **Host** | VNC server hostname or IP. Defaults to `VNC_HOST` (usually `127.0.0.1`). |
| **Port** | VNC server port. Defaults to `5900`; any port from 1 to 65535 works. |
| **Clipboard** | UTF-8 or GBK for standard cut text. |
| **Quality** | Smooth, Balanced or High preset. |
| **Password** | Optional password sent when the server requests VNC authentication. |
| **Shared session** | Allows the server to keep other clients connected. |
| **View only** | Shows the remote desktop without sending input to it. |
| **Show dot cursor** | Draws a fallback dot when the server sends no cursor or a transparent cursor. On by default. |

## Quality presets

Presets adjust the RFB `qualityLevel` and `compressionLevel` pseudo-encodings. They apply immediately when changed during a connection and are stored in `localStorage` under `riftdesk.quality`.

| Preset | `qualityLevel` | `compressionLevel` | Use it when |
| --- | --- | --- | --- |
| **Smooth (low quality)** | 2 | 4 | Bandwidth is tight or response needs to feel faster. |
| **Balanced** | 6 | 2 | Default for most LAN and remote sessions. |
| **High (high quality)** | 9 | 0 | Image fidelity matters more than bandwidth. |

Servers that ignore JPEG/quality pseudo-encodings still honor raw/RRE/Hextile behavior; the preset never changes the protocol version.

## Sidebar layout

Use the chevron button at the top right of the left panel to collapse it and give the remote canvas the full width. The expand button stays at the top left of the stage. The chosen state is saved in `localStorage` under `riftdesk.sidebarCollapsed`.

## Shortcuts and extra keys

- **Paste:** `Ctrl+V` or `Cmd+V` in the browser. RiftDesk detects the remote server OS from handshake hints and sends `Ctrl+V` on Windows/Linux or `Cmd+V` on macOS.
- **Extra keys:** on-screen `Ctrl`, `Alt`, `Meta`, `Tab`, `Esc`, `Del`, and `Ctrl + Alt + Del` for hosts that need the secure attention sequence.
- **Full screen:** toggles the console's stage full screen mode.
- **Modifier release:** disconnecting or pressing the paste shortcut releases stuck modifier state.

## URL parameters

Console settings can be set from the URL:

| Parameter | Values | Effect |
| --- | --- | --- |
| `host` | hostname or IP | Initial VNC host. |
| `port` | 1–65535 | Initial VNC port. |
| `clipboard_encoding` | `utf-8`, `gbk` | Clipboard encoding for standard cut text. `encoding` is an alias. |
| `quality` | `smooth`, `balanced`, `high` | Initial quality preset. |
| `showdotcursor` | `0`/`1`, `false`/`true`, `off`/`on` | Dot cursor fallback. |

Example:

```text
http://localhost:9000/console?host=192.168.1.20&port=5901&clipboard_encoding=gbk&quality=smooth
```

## Local settings

The console saves preferences in `localStorage`:

| Key | Values |
| --- | --- |
| `riftdesk.quality` | `smooth`, `balanced`, `high` |
| `riftdesk.clipboardEncoding` | `utf-8`, `gbk` |
| `riftdesk.showDotCursor` | `true`, `false` |
| `riftdesk.sidebarCollapsed` | `true`, `false` |
| `riftdesk.language` | `zh`, `en` |

The language switch in the console and landing page uses `riftdesk.language`, with Chinese as the default.

## Interface language

Use the **中文 / EN** switch in the landing page navigation, footer, or console top bar. The page updates its `<html lang>`, title and labels immediately; the choice persists across reloads.
