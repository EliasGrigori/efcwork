/* Cwork v0.6.69 · a abertura da família (ITENS 559 a 575, aprovados em 01/12): ícone C, Android no azul-noite, tela "Abrindo..."
   com a fusão com rastro no próprio HTML e a linha em espiral só se demorar. Escrito ANTES do código: na v0.6.68 tem de falhar.
   Uso: python3 tools/montar.py && DIST_ANTES=<dist da v0.6.68> NODE_PATH=$(npm root -g) node tools/testes/t_v0669.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.join(RAIZ, 'dist');
const MON = path.resolve(process.env.MON_DIR || path.join(RAIZ, '..', 'monitoramento'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const GPS = 'return new Promise(r => navigator.geolocation.getCurrentPosition(() => r("ok"), e => r("erro" + e.code), { timeout: 4000 }))';
const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
const pix = (f, x, y) => { const d = fs.readFileSync(f); const W = d.readUInt32BE(16), H = d.readUInt32BE(20); return { W, H }; };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const H = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'), MAN = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.webmanifest'), 'utf8'));
  conf(/<div id="app"[^>]*><p class="cs-pre">Abrindo o EFCwork/.test(H), 'continua o aviso "Abrindo o EFCwork… se não sair" antes de qualquer script');
  conf((H.match(/class="ab-sm"/g) || []).length === 16 && /class="ab-selo"/.test(H) && /class="ab-esp"/.test(H), 'a abertura está no HTML: os 4 símbolos com rastro, o selo e a linha em espiral');
  conf(/<b>EFCwork<\/b><span>Quality<\/span>/.test(H), 'com o nome EFCwork e "Quality"');
  conf(MAN.background_color === '#0b0d16' && MAN.theme_color === '#0b0d16', 'manifesto: a tela do Android no azul-noite (' + MAN.background_color + ')');
  const tam = { 'icon-192.png': 192, 'icon-512.png': 512, 'icon-maskable-512.png': 512, 'apple-touch-icon.png': 180 };
  conf(Object.keys(tam).every(f => { const p = pix(path.join(DIST, f)); return p.W === tam[f] && p.H === tam[f]; }), 'os 4 ícones novos nos tamanhos certos');
  const antes = process.env.DIST_ANTES && fs.existsSync(path.join(process.env.DIST_ANTES, 'icon-512.png')) ? fs.readFileSync(path.join(process.env.DIST_ANTES, 'icon-512.png')) : null;
  conf(!antes || !antes.equals(fs.readFileSync(path.join(DIST, 'icon-512.png'))), 'o ícone mudou (ícone C)');
  const b = await chromium.launch(); const er = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }); await c.route(/gstatic|fonts\.g/, r => r.abort());
  const p = await c.newPage(); p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) er.push(m.text()); });
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 1200);
  conf(await p.evaluate(() => !document.querySelector('#ab')), 'com o app pronto, a abertura sai');
  const mantem = await p.evaluate(() => { const app = document.querySelector('#app'); app.innerHTML = '<p class="cs-pre">x</p>' + document.createElement('div').outerHTML; const d = document.createElement('div'); d.className = 'ab'; d.id = 'ab'; d.dataset.marca = '1'; app.appendChild(d); const era = S.pronto; S.pronto = false; render(); const ok = !!document.querySelector('#ab[data-marca="1"]'); S.pronto = era; render(); return ok; });
  conf(mantem, 'enquanto carrega, o app não refaz a abertura (o movimento não recomeça)');
  await c.close();
  const c2 = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'reduce' }); await c2.route(/gstatic|fonts\.g/, r => r.abort()); await c2.route(/\.js$/, r => r.abort());
  const q = await c2.newPage(); await q.route(/efcwork\/?(\?.*)?$/, async r => { const res = await r.fetch(); let t = await res.text(); t = t.replace(/<script>[\s\S]*?<\/script>/g, ''); r.fulfill({ response: res, body: t }); });
  await q.goto(base + '/efcwork/?demo=1'); await esp(q, 300);
  const rm = await q.evaluate(() => ({ rd: getComputedStyle(document.querySelector('.ab-rd')).display, selo: getComputedStyle(document.querySelector('.ab-selo')).opacity, pre: +getComputedStyle(document.querySelector('#app>.cs-pre')).opacity }));
  conf(rm.rd === 'none' && rm.selo === '1', 'movimento reduzido: só o selo, parado');
  await c2.close();
  const c3 = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); await c3.route(/gstatic|fonts\.g/, r => r.abort());
  const z = await c3.newPage(); await z.route(/efcwork\/?(\?.*)?$/, async r => { const res = await r.fetch(); let t = await res.text(); t = t.replace(/<script>[\s\S]*?<\/script>/g, ''); r.fulfill({ response: res, body: t }); });
  await z.goto(base + '/efcwork/?demo=1'); await esp(z, 900);
  const m1 = await z.evaluate(() => ({ pre: +getComputedStyle(document.querySelector('#app>.cs-pre')).opacity, esp: +getComputedStyle(document.querySelector('.ab-esp')).opacity }));
  await esp(z, 1400); const m2 = await z.evaluate(() => +getComputedStyle(document.querySelector('.ab-esp')).opacity);
  conf(m1.esp === 0 && m2 > 0.5, 'a linha em espiral só aparece se ainda estiver carregando (0 aos 0,9 s; ' + m2.toFixed(2) + ' aos 2,3 s)');
  conf(m1.pre === 0, 'o aviso "se não sair desta tela" fica escondido no começo');
  await esp(z, 2600); conf(await z.evaluate(() => +getComputedStyle(document.querySelector('#app>.cs-pre')).opacity) > 0.9, 'e aparece se a abertura passar de 4 s');
  await c3.close();
  conf(er.length === 0, 'sem erro no console' + (er.length ? ': ' + er[0] : ''));
  await b.close(); srv.close(); console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\ntudo ok'); process.exit(falhas ? 1 : 0);
})();
