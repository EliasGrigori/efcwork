/* Cwork v0.6.68 · o fundo da tela de entrar ganha os quatro símbolos da família (efeito da opção 2, escolhido em 01/12 18:08):
   grandes, dourados e apagados, atrás de tudo; entram uma vez; a caixa, os campos e os botões NÃO mudam.
   Escrito ANTES do código: na v0.6.67 tem de falhar. Uso: python3 tools/montar.py && DIST_ANTES=<dist da v0.6.67> NODE_PATH=$(npm root -g) node tools/testes/t_v0668.js */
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
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch(); const er = [];
  const abre = async (vp, tema, reduz) => {
    const c = await b.newContext({ viewport: vp, isMobile: vp.width < 500, hasTouch: vp.width < 500, serviceWorkers: 'block', colorScheme: tema === 'escuro' ? 'dark' : 'light', reducedMotion: reduz ? 'reduce' : 'no-preference' });
    await c.route(/gstatic|fonts\.g/, r => r.abort()); const p = await c.newPage();
    p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) er.push(m.text()); });
    await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
    if (tema === 'escuro') { await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300); }
    await esp(p, 1500); return { c, p };
  };
  const fam = p => p.evaluate(() => { const f = document.querySelector('.en .en-familia'); if (!f) return null; const cx = document.querySelector('.en-caixa'), lado = document.querySelector('.en-lado'), z = e => +getComputedStyle(e).zIndex || 0;
    const sims = [...f.children]; return { n: sims.length, svg: sims.every(s => s.querySelector('svg')), aria: f.getAttribute('aria-hidden'), pe: getComputedStyle(f).pointerEvents, zf: z(f), zl: z(lado), zft: document.querySelector('.en-ft') ? z(document.querySelector('.en-ft')) : 99,
      vezes: sims.map(s => getComputedStyle(s).animationIterationCount), anim: sims.map(s => getComputedStyle(s).animationName), op: sims.map(s => +getComputedStyle(s).opacity), lateral: document.documentElement.scrollWidth > innerWidth + 1, caixa: cx ? cx.outerHTML.length : 0 }; });
  for (const [ap, vp] of [['PC', { width: 1280, height: 800 }], ['celular', { width: 390, height: 844 }]]) for (const tema of ['claro', 'escuro']) {
    const { c, p } = await abre(vp, tema); const r = await fam(p);
    conf(!!r && r.n === 4 && r.svg, ap + ' ' + tema + ' · os quatro símbolos da família no fundo da tela de entrar');
    if (r) {
      conf(r.aria === 'true' && r.pe === 'none', ap + ' ' + tema + ' · são só enfeite: escondidos do leitor de tela e não pegam o toque');
      conf(r.zf < r.zl && r.zf < r.zft, ap + ' ' + tema + ' · ficam atrás da caixa e da foto (z ' + r.zf + ' < ' + r.zl + ' e ' + r.zft + ')');
      conf(r.vezes.every(v => v === '1'), ap + ' ' + tema + ' · o movimento toca uma vez só (' + r.vezes.join(',') + ')');
      conf(r.op.every(o => o > 0.05 && o <= 0.2), ap + ' ' + tema + ' · apagados, como fundo (opacidade ' + r.op.map(o => o.toFixed(2)).join(', ') + ')');
      conf(!r.lateral, ap + ' ' + tema + ' · sem rolagem para o lado');
    }
    await c.close();
  }
  { const { c, p } = await abre({ width: 390, height: 844 }, 'claro', true); const r = await fam(p);
    conf(!!r && r.anim.every(a => a === 'none') && r.op.every(o => o > 0.05), 'movimento reduzido: aparecem parados'); await c.close(); }
  /* a caixa não muda: o mesmo HTML da v0.6.67 (DIST_ANTES) */
  if (process.env.DIST_ANTES) {
    const pega = async d => { const s2 = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(d, u.slice(8)); if (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory())) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise(o => s2.listen(0, o));
      const c = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }); await c.route(/gstatic|fonts\.g/, r => r.abort()); const p = await c.newPage(); await p.goto('http://localhost:' + s2.address().port + '/efcwork/?demo=1'); await esp(p, 900);
      const h = await p.evaluate(() => document.querySelector('.en-caixa').outerHTML.replace(/0\.6\.\d+/g, 'V')); await c.close(); s2.close(); return h; };
    const a = await pega(path.resolve(process.env.DIST_ANTES)), d = await pega(DIST);
    conf(a === d, 'a caixa de entrar (campos, textos, botões) é a mesma da v0.6.67');
  }
  conf(er.length === 0, 'sem erro no console' + (er.length ? ': ' + er[0] : ''));
  await b.close(); srv.close(); console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\ntudo ok'); process.exit(falhas ? 1 : 0);
})();
