import { defineWebSocketHandler } from 'h3';
import net from 'node:net';

const sockets = new WeakMap<object, net.Socket>();

function parseTarget(url: string) {
  const parsed = new URL(url, 'http://localhost');
  const host = parsed.searchParams.get('host') || process.env.VNC_HOST || '127.0.0.1';
  const rawPort = parsed.searchParams.get('port') || process.env.VNC_PORT || '5900';
  const port = Number(rawPort);
  if (!host || /\s/.test(host) || host.length > 253) {
    throw new Error('Invalid VNC host');
  }
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid VNC port');
  }
  return { host, port };
}

export default defineWebSocketHandler({
  open(peer) {
    let target: { host: string; port: number };
    try {
      target = parseTarget(peer.request.url);
    } catch {
      peer.close(1008, 'Invalid VNC target');
      return;
    }

    const socket = net.createConnection({ host: target.host, port: target.port });
    sockets.set(peer, socket);

    socket.setNoDelay(true);
    socket.on('data', (chunk) => {
      try {
        peer.send(new Uint8Array(chunk));
      } catch {
        socket.destroy();
      }
    });
    socket.on('close', () => {
      sockets.delete(peer);
      try { peer.close(1000, 'VNC target closed'); } catch { /* already closed */ }
    });
    socket.on('error', () => {
      sockets.delete(peer);
      try { peer.close(1011, 'VNC target unreachable'); } catch { /* already closed */ }
    });
  },
  message(peer, message) {
    const socket = sockets.get(peer);
    if (!socket || socket.destroyed) return;
    socket.write(Buffer.from(message.uint8Array()));
  },
  close(peer) {
    const socket = sockets.get(peer);
    sockets.delete(peer);
    socket?.destroy();
  },
  error(peer) {
    const socket = sockets.get(peer);
    sockets.delete(peer);
    socket?.destroy();
  },
});
