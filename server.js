import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';

const serve = sirv(fileURLToPath(new URL('./dist', import.meta.url)), {
  etag: true,
  single: true,
  setHeaders(res, pathname) {
    res.setHeader(
      'Cache-Control',
      pathname.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : pathname === '/' || pathname.endsWith('.html') || !pathname.includes('.')
          ? 'no-cache'
          : 'public, max-age=3600'
    );
  },
});

const port = Number(process.env.PORT) || 8080;
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

createServer((req, res) => {
  const pathname = (req.url || '/').split('?')[0];
  if (pathname === '/help' || pathname === '/help/') {
    res.writeHead(302, { Location: '/help/de.html' });
    res.end();
    return;
  }
  serve(req, res);
}).listen(port, host, () => {
  console.log(`Mathe-Fuchs server listening at http://localhost:${port}`);
});
