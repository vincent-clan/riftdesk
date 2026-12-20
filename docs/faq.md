# FAQ

## Do I need to install a separate relay or VNC proxy?

No. RiftDesk's Nuxt server includes the WebSocket-to-TCP bridge at `/ws`. Run one server process and open `/console`.

## Which operating systems are supported?

Any standard VNC server on Windows, Linux or macOS. RiftDesk is a browser client and bridge; the remote server decides the desktop platform. The console reads handshake hints to choose `Ctrl+V` on Windows/Linux or `Cmd+V` on macOS.

## Does it work on a port other than 5900?

Yes. Enter the actual port in the console's **Port** field or pass `?port=5901`. Server defaults can be set with `VNC_PORT`. No code changes are required.

## Why is there no clipboard text box?

Clipboard content comes directly from your real computer clipboard. The panel only selects the encoding for standard text cut messages. Copy on your computer, click the remote desktop and press `Ctrl+V` / `Cmd+V`.

## How do I fix garbled Chinese text?

Switch the clipboard encoding between **UTF-8** and **GBK**. Legacy Windows VNC servers often expect GBK; modern servers usually use UTF-8. Extended clipboard messages always use UTF-8.

## Why does a remote paste use old clipboard content?

Extended clipboard is asynchronous. RiftDesk waits for `Provide` before sending the paste shortcut; if a server stalls, a timeout fallback sends the key. Also hard-refresh the page (`Ctrl+F5`) after upgrading and confirm the server supports Extended Clipboard. When switching clipboard history items with Raycast or Tinycast, the newest `paste` event invalidates stale focus reads.

## Can I paste images?

Yes, with a VNC server that supports the RFB Extended Clipboard DIB format (for example UltraVNC). Local images are converted to DIB and sent as Provide; remote DIB images are converted to PNG for the local clipboard. Images are not transferred as file paths.

## Why didn't remote copy update my local clipboard?

Clipboard APIs require a secure context. Use `https://` (or `http://localhost`). If the browser blocks a silent write, click the page or press a key once; RiftDesk retries the queued write. Some browsers require a direct user gesture for image writes.

## Why is there a dot cursor?

Some VNC servers do not send cursor updates or send a transparent cursor. RiftDesk draws a dot cursor as a fallback. It is enabled by default and can be turned off in the session panel or with `?showdotcursor=0`.

## How does quality selection work?

The **Quality** selector applies RFB quality and compression pseudo-encodings:

| Preset | qualityLevel | compressionLevel |
| --- | --- | --- |
| Smooth | 2 | 4 |
| Balanced | 6 | 2 |
| High | 9 | 0 |

It can be changed while connected and persists in `localStorage`.

## Can I switch the UI language?

Yes. Use the **中文 / EN** switch on the landing page or console. The choice is stored in `localStorage` under `riftdesk.language`. The default is Chinese.

## Where is the source code?

`https://github.com/vincent-clan/riftdesk` — the repository includes the Nuxt app, VNC core, tests, README and this VitePress documentation.
