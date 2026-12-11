import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('dist');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.xml': 'application/xml', '.txt': 'text/plain' };

createServer(async (request, response) => {
  let file;
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const route = pathname.replace(/\/$/, '') || '/index';
    file = resolve(root, '.' + route + (extname(route) ? '' : '.html'));
    if (!file.startsWith(root + sep)) throw new Error('Invalid path');
    const content = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
    response.end(content);
  } catch {
    response.writeHead(404, { 'Content-Type': mime['.html'] });
    response.end(await readFile(resolve(root, '404.html')).catch(() => 'Run npm run build first.'));
  }
}).listen(Number(process.env.PORT || 3000), '127.0.0.1', () => {
  console.log('Corelynk preview at http://127.0.0.1:' + (process.env.PORT || 3000));
});
