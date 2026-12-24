// Local preview server: `node serve.mjs [port]`. This computer only.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), 'site'), port = Number(process.argv[2]) || 4321;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  const send = (code, body, type, extra = {}) => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-cache', ...extra }); res.end(body); };
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = normalize(join(root, path));
    if (file !== root && !file.startsWith(root + sep)) return send(403, 'Forbidden', 'text/plain');
    const info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      if (!path.endsWith('/')) return send(301, '', 'text/plain', { Location: `${path}/` });
      file = join(file, 'index.html');
    }
    send(200, await readFile(file), types[extname(file)] || 'application/octet-stream');
  } catch {
    send(404, await readFile(join(root, '404.html')).catch(() => 'Not found'), types['.html']);
  }
}).listen(port, '127.0.0.1', () => console.log(`Rozelle Embroidery is at http://localhost:${port}/`));
