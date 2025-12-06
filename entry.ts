import { createServer } from './server';
import { PORT } from './config';
import { setupHMRWebSocket } from './hmr';
import { gracefulShutdown } from './gracefulShutdown';
import { createServer as createHttpServer } from 'http';

function main() {
  const app = createServer();
  const server = createHttpServer(app);
  
  setupHMRWebSocket(server);
  gracefulShutdown(server);
  
  server.listen(PORT, () => {
    console.log(`listen on port ${PORT}`);
  });
}

main();
