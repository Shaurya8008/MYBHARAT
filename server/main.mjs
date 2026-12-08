import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApi } from './api.mjs';
import { databaseOptions, openDatabase } from './database.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const options = databaseOptions(root);
if (process.env.PILOT_REQUIRE_DATABASE === 'true' && !options.url) {
  throw new Error('DATABASE_URL is required for the hosted pilot.');
}
const secure = process.env.PILOT_SECURE_COOKIES === 'true';
const demoLogin = !process.env.PILOT_PASSWORD;
const database = await openDatabase(options);
const api = createApi(Promise.resolve(database), { secure, demoLogin });
const dist = resolve(root, 'dist');
const contentTypes = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

const server = createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  void api(req, res, async () => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const asset = resolve(dist, '.' + pathname);
      if (!['GET', 'HEAD'].includes(req.method) || (asset !== dist && !asset.startsWith(dist + sep))) {
        res.writeHead(404).end();
        return;
      }
      const file = (await stat(asset).catch(() => null))?.isFile() ? asset
        : !extname(pathname) ? resolve(dist, 'index.html') : null;
      if (!file || !(await stat(file).catch(() => null))?.isFile()) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader('Content-Type', (contentTypes[extname(file)] || 'application/octet-stream') + '; charset=utf-8');
      res.setHeader('Cache-Control', file.startsWith(resolve(dist, 'assets') + sep) ? 'public, max-age=31536000, immutable' : 'no-cache');
      if (req.method === 'HEAD') res.end();
      else createReadStream(file).on('error', () => res.destroy()).pipe(res);
    } catch {
      res.writeHead(400).end();
    }
  });
});
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => console.log('Sanjeevani Grid · http://' + host + ':' + port));
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close(() => void database.close()));
