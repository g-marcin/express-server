import { watch } from 'fs';
import { existsSync } from 'fs';
import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

type WSServer = WebSocketServer;
const clients = new Set<WebSocket>();

export function getHMRClientScript(port: number): string {
  return `
<script>
  (function() {
    const ws = new WebSocket('ws://localhost:${port}/__hmr');
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'reload') {
        if (data.path.endsWith('.css')) {
          const links = document.querySelectorAll('link[rel="stylesheet"]');
          links.forEach(link => {
            const href = link.getAttribute('href');
            link.setAttribute('href', href + '?t=' + Date.now());
          });
        } else {
          window.location.reload();
        }
      }
    };
    ws.onerror = () => console.log('HMR connection error');
  })();
</script>
`;
}

export function setupHMR(staticDir: string) {
  if (!existsSync(staticDir)) {
    console.error(`[HMR] Directory does not exist: ${staticDir}`);
    return;
  }
  
  watch(
    staticDir,
    { recursive: true },
    (eventType, filename) => {
      if (filename && (filename.endsWith('.html') || filename.endsWith('.css') || filename.endsWith('.js'))) {
        console.log(`[HMR] File changed: ${filename} (${eventType})`);
        const message = JSON.stringify({
          type: 'reload',
          path: '/' + filename.replace(/\\/g, '/')
        });
        let sentCount = 0;
        clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(message);
            sentCount++;
          }
        });
        console.log(`[HMR] Sent reload message to ${sentCount} client(s)`);
      }
    }
  ).on('error', (error) => {
    console.error('[HMR] File watcher error:', error);
  });
  
  console.log(`[HMR] Watching directory: ${staticDir}`);
}

export function setupHMRWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: '/__hmr' });
  
  wss.on('connection', (ws) => {
    console.log('[HMR] WebSocket client connected');
    clients.add(ws);
    ws.on('close', () => {
      console.log('[HMR] WebSocket client disconnected');
      clients.delete(ws);
    });
    ws.on('error', (error) => {
      console.error('[HMR] WebSocket error:', error);
    });
  });
  
  wss.on('error', (error) => {
    console.error('[HMR] WebSocket server error:', error);
  });
  
  console.log('[HMR] WebSocket server ready at /__hmr');
  return wss;
}

