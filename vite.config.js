import { cpSync, createReadStream, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const modelsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets/character');

function sendModel(req, res, next) {
  const rel = decodeURIComponent((req.url || '/').split('?')[0]);
  const file = path.normalize(path.join(modelsDir, rel));
  if (!file.startsWith(modelsDir) || !existsSync(file) || statSync(file).isDirectory()) {
    next();
    return;
  }
  res.setHeader('Content-Type', file.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream');
  createReadStream(file).pipe(res);
}

function serveModels() {
  return {
    name: 'serve-models',
    configureServer(server) {
      server.middlewares.use('/models', sendModel);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/models', sendModel);
    },
    closeBundle() {
      cpSync(modelsDir, path.resolve('dist/models'), { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), serveModels()],
  server: { host: true, port: 5173 },
});
