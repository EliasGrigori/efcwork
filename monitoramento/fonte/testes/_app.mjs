/* Ajuda dos testes do app: serve a pasta montada e abre o Monitoramento no modo de demonstração.
   O satélite vira um quadro liso (a rede do teste não alcança o ArcGIS) e as letras do Google não carregam. */
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from 'playwright';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const QUADRO = fs.readFileSync(path.join(RAIZ, 'testes/quadro.png'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
export async function servir(pasta = process.env.DIST || path.join(RAIZ, 'dist')) {
  const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(pasta, u === '/' ? 'index.html' : u);
    if (!f.startsWith(pasta) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(o => s.listen(0, '127.0.0.1', o)); return { url: 'http://127.0.0.1:' + s.address().port + '/', fechar: () => s.close() };
}
export async function navegador() { return chromium.launch(); }
export async function contexto(b, op = {}) {
  const c = await b.newContext(Object.assign({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1, hasTouch: true, serviceWorkers: 'block' }, op));
  await c.route(/arcgisonline\.com/, r => r.fulfill({ status: 200, contentType: 'image/png', body: QUADRO, headers: { 'Access-Control-Allow-Origin': '*' } }));
  await c.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  return c;
}
/* abre o app; erros de página e do console (fora as letras do Google, que o teste bloqueia) vão para p.erros */
export async function abrir(c, url, q = '?hoje=2026-11-19') {
  const p = await c.newPage(); p.erros = [];
  p.on('pageerror', e => p.erros.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.|ERR_FAILED|ERR_TUNNEL/.test(m.text() + (m.location().url || ''))) p.erros.push('console: ' + m.text()); });
  await p.goto(url + q); await p.waitForSelector('.mon-area'); await p.waitForTimeout(1200); return p;
}
/* põe o GPS no centro da área e espera o app firmar a posição */
export async function noCentro(c, p, areaId, dLat = 0, dLon = 0) {
  const cen = await p.evaluate(a => Geo.centro(area(a).poly), areaId);
  for (let i = 0; i < 4; i++) { await c.setGeolocation({ latitude: cen[0] + dLat + i * 1e-6, longitude: cen[1] + dLon, accuracy: 4 }); await p.waitForTimeout(350); }
  return cen;
}
export function teste(nome, f) { return { nome, f }; }
export function confere(cond, msg) { if (!cond) throw new Error(msg); }
