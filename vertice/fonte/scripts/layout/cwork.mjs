/* Vértice Docs v0.6.229 — abre o Vértice dentro do Cwork DE VERDADE (o index.html deste repositório, na demonstração dele, sem nuvem),
   como o Elias usa: a faixa de abas do Cwork no alto e o Vértice num quadro. Só lê o Cwork; nada dele muda. Dados inventados.
   const c = await abrirNoCwork({ w, h, toque, tema }); c.p = página do Cwork; c.f = quadro do Vértice; c.fechar() */
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, resolve, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
export async function servirCwork(vertice) {
  const VD = resolve(vertice || join(RAIZ, 'vertice/fonte/dist'));
  const srv = createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]);
    let f = u.startsWith('/efcwork/vertice/') ? join(VD, u.slice(17)) : u.startsWith('/efcwork/') ? join(process.env.CWORK_DIR || RAIZ, u.slice(9)) : '' /* CWORK_DIR: testar com um Cwork ainda não publicado (projeto/dist) */;
    if (f && (f.endsWith(sep) || (existsSync(f) && statSync(f).isDirectory()))) f = join(f, 'index.html');
    if (!f || !existsSync(f)) { r.writeHead(404); return r.end('nada'); }
    r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); createReadStream(f).pipe(r);
  });
  await new Promise((ok) => srv.listen(0, ok));
  return { base: 'http://localhost:' + srv.address().port + '/efcwork/', fechar: () => srv.close() };
}
export const quadros = (p) => p.frames().filter((f) => f !== p.mainFrame() && /\/efcwork\/vertice\//.test(f.url()));
export async function abrirNoCwork({ w = 1366, h = 768, toque = false, tema = '', escala = 1, vertice = process.env.VERTICE_DIR || '', rota = '', antes = null } = {}) {
  const srv = await servirCwork(vertice), nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: escala, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', reducedMotion: 'reduce', acceptDownloads: true, ...(toque ? { hasTouch: true, isMobile: true } : {}) });
  await ctx.route(/gstatic|fonts\.g|googleapis/, (r) => r.abort());
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => { window.__imprimiu = (window.__imprimiu || 0) + 1; }; }); if (antes) await ctx.addInitScript(antes);
  const p = await ctx.newPage(), erros = []; p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) erros.push(m.text()); });
  await p.goto(srv.base + '?demo=1'); await p.waitForSelector('#en-nome');
  for (const [k, v] of [['nome', 'Pessoa de Teste'], ['login', 'pessoa.teste'], ['senha', 'senha1234'], ['senha2', 'senha1234']]) await p.fill('#en-' + k, v);
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await p.waitForTimeout(900);
  if (tema) await p.evaluate((t) => csTrocaTema(t), tema);
  const abrir = async (r = '', nova = false) => { const n = quadros(p).length; await p.evaluate(([x, y]) => jnAbrir('docs', x, y), [r, nova]); for (let i = 0; i < 60; i++) { await p.waitForTimeout(200); const q = quadros(p); const f = nova || !n ? q[q.length - 1] : q.find((z) => z.url().includes(r)); if (f && (nova ? q.length > n : true) && await f.$('.wk-main, .menu, .int-topo, main').catch(() => null)) { await p.waitForTimeout(500); return f; } } throw new Error('o Vértice não abriu dentro do Cwork'); };
  const f = await abrir(rota);
  return { p, f, ctx, erros, abrir, base: srv.base, fechar: async () => { await nav.close(); srv.fechar(); } };
}
