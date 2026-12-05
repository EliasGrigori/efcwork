/* Vértice Docs (v0.6.138): servidor de arquivos que vive só enquanto o teste roda (em primeiro plano, sem servidor solto).
   Uso: const { url, fechar } = await servir('/caminho/da/pasta'); ... fechar(); */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.wasm': 'application/wasm', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'text/xml', '.jpg': 'image/jpeg', '.gif': 'image/gif' };
export function servir(pasta, porta = 0) {
  const srv = createServer(async (req, res) => {
    try {
      let cam = normalize(decodeURIComponent(req.url.split('?')[0].split('#')[0])).replace(/^(\.\.[/\\])+/, '');
      let arq = join(pasta, cam);
      if ((await stat(arq).catch(() => null))?.isDirectory()) arq = join(arq, 'index.html');
      const d = await readFile(arq);
      res.writeHead(200, { 'content-type': TIPOS[extname(arq)] || 'application/octet-stream' }); res.end(d);
    } catch { res.writeHead(404); res.end('nao achei'); }
  });
  return new Promise((ok) => srv.listen(porta, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${srv.address().port}/`, fechar: () => srv.close() })));
}
