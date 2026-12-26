import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');

const app = express();
app.disable('x-powered-by');

// Serve immutable hashed assets with long cache headers
app.use(
  '/assets',
  express.static(path.join(distDir, 'assets'), {
    immutable: true,
    maxAge: '365d',
  })
);

// Serve remaining static files (manifest, icons)
app.use(
  express.static(distDir, {
    index: false,
    maxAge: '1h',
  })
);

// SPA fallback with no-cache so deployments take effect immediately
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(distDir, 'index.html'));
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(port, host, () => {
  console.log(`Mathe-Fuchs server listening at http://localhost:${port}`);
});
