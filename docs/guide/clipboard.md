# Clipboard

RiftDesk keeps clipboard work out of a menu. Copy text or an image on your computer, click the remote desktop in the browser and paste with `Ctrl+V` or `Cmd+V` (on macOS, `Cmd+V` is also accepted locally).

## Direct paste flow

1. Copy text or an image locally.
2. Click or focus the remote desktop in the console.
3. Press `Ctrl+V` or `Cmd+V`.

RiftDesk sends the clipboard payload to the VNC server, waits for the extended clipboard handshake where the server requires one, then sends the paste shortcut.

### Automatic clipboard refresh

While a session is connected and the page is visible and focused, RiftDesk checks the browser clipboard about once every 0.8 seconds when clipboard read permission is available. A new image or text is sent to the remote clipboard without needing a window focus change or a paste shortcut. Images are deduplicated by content hash so the same clipboard image is not sent repeatedly. Focus, visibility and `paste` events still trigger an immediate sync, and a clipboard written by the remote side is not echoed back.

### Standard text clipboard

For standard RFB `ClientCutText` / `ServerCutText`, the **UTF-8 / GBK** selector in the clipboard panel decides the text encoding. Choose:

- **UTF-8** for modern VNC servers.
- **GBK** for legacy Windows VNC servers that use the Chinese code page.

The selector has no text box. It only changes the encoding; clipboard content always comes from your real clipboard.

### Extended clipboard ordering

UltraVNC-style servers use the RFB Extended Clipboard protocol:

1. The client sends `Notify` with the format it has.
2. The server replies with `Request`.
3. The client sends `Provide` with the data.
4. The paste key is delivered after `Provide` leaves the browser.

Without step 3, the server would paste its previous clipboard. RiftDesk waits for the handshake before sending the shortcut and uses a timeout fallback if the server does not reply.

## Image clipboard

RiftDesk supports images through the Extended Clipboard **DIB** format (`CF_DIBV5`).

- **Local to remote:** copy an image file or image pixels, then paste in the remote desktop. The browser's `paste` event is read as an image, converted to DIB, and sent with a Provide message when the server advertises DIB support.
- **Remote to local:** when the server sends a DIB Provide, RiftDesk converts it to PNG and writes it to the controlling computer's clipboard.

Requirements and limits:

- The VNC server must advertise Extended Clipboard DIB support, for example UltraVNC.
- Images are sent as bitmap data, not as file paths. Large screenshots can be much larger than text and may need a fast link.
- If the server does not support image clipboard, the console reports that image clipboard is unsupported.

## Remote copy to local clipboard

Text and images copied on the VNC server are written to the controlling computer's clipboard. Clipboard APIs require a secure context:

- `http://localhost` works directly.
- Other origins must use **HTTPS** so the page can call the clipboard API and serve `wss://`.

If the browser refuses a silent write because it needs a user gesture, RiftDesk queues the value and retries on the next click or keypress.

## Raycast and Tinycast multi-clipboard switching

Clipboard synchronization uses a version token. A new `paste` event invalidates any older asynchronous focus read that is still in flight. Selecting a different clipboard history item in Raycast or Tinycast and then pasting sends the newly selected item, not the previous one.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Remote pastes old text | Use `Ctrl+F5` to load the current console bundle; check the clipboard panel encoding matches the server. |
| Chinese text is garbled | Switch between **UTF-8** and **GBK**. Legacy Windows servers usually need GBK. |
| Paste key arrives before content | Confirm the server supports Extended Clipboard; RiftDesk waits for the Provide step. |
| Image paste does nothing | Confirm the server advertises Extended Clipboard DIB support. |
| Remote copy does not update local clipboard | Use `localhost` or HTTPS, then click or press a key once to authorize the queued write. |
| Remote OS shows the wrong shortcut | Unknown servers default to `Ctrl+V`. Some servers expose weak handshake hints; enter the port and server details manually and use the correct shortcut. |
