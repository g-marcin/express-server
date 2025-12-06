import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { getHMRClientScript, setupHMR } from './hmr';
import { PORT } from './config';

const app = express();
const staticDir = path.resolve(__dirname, 'static');

app.get('/', (req: Request, res: Response) => {
  const indexPath = path.join(staticDir, 'index.html');
  let content = fs.readFileSync(indexPath, 'utf-8');
  content = content.replace('</body>', getHMRClientScript(PORT) + '</body>');
  res.send(content);
});

app.use(express.static(staticDir));

export function createServer() {
  setupHMR(staticDir);
  return app;
}

