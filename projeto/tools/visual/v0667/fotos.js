/* Cwork v0.6.67 · fotos da página de aprovação (modo demonstração; talhões e pessoas inventados).
   Uso: RAIZ=<pasta projeto> MON_DIR=<monitoramento> VER=antes|depois SAIDA=/tmp/f667 NODE_PATH=$(npm root -g) node fotos.js */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(process.env.RAIZ), DIST = path.join(RAIZ, 'dist'), MON = path.resolve(process.env.MON_DIR), VER = process.env.VER, OUT = process.env.SAIDA; fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const TILE = fs.existsSync('/tmp/tile.png') ? fs.readFileSync('/tmp/tile.png') : Buffer.alloc(0);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : ''; if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port; const b = await chromium.launch(); const W = (p, t) => p.waitForTimeout(t || 500);
  try {
    for (const [ap, vp] of [['pc', { width: 1280, height: 800 }], ['cel', { width: 390, height: 800 }]]) {
      const c = await b.newContext({ viewport: vp, isMobile: ap === 'cel', hasTouch: ap === 'cel', deviceScaleFactor: ap === 'cel' ? 2 : 1, serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547 } });
      await c.route(/arcgisonline\.com/, r => r.fulfill({ status: 200, contentType: 'image/png', body: TILE, headers: { 'Access-Control-Allow-Origin': '*' } })); await c.route(/gstatic|fonts\.g/, r => r.abort());
      const p = await c.newPage(); const foto = n => p.screenshot({ path: path.join(OUT, VER + '-' + ap + '-claro-' + n + '.png') });
      await p.goto(base + '/efcwork/?demo=1'); await W(p);
      await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234'); await p.click('[data-form="en-primeiro"] button[type=submit]'); await W(p, 900);
      await p.evaluate(async () => { for (const [c, h, cu] of [['TZ01', 4, 'ACEROLA'], ['TZ02', 2.5, 'GOIABA'], ['TZ03', 3.1, 'MAMAO']]) await Data.col('sv2_talhoes').set(c, { codigo: c, pivo: '', hectares: h, cultura: cu, variedade: '', ativo: true }); });
      await p.evaluate(() => { location.hash = '#/adm/pessoas'; }); await W(p, 900); await p.evaluate(() => pesNovo()); await W(p, 800);
      await p.evaluate(() => { const e = document.querySelector('.pes-ars'); if (e) e.scrollIntoView({ block: 'center' }); }); await W(p, 300); await foto('pessoa');
      await p.evaluate(() => { location.hash = '#/inicio'; }); await W(p, 600); await p.keyboard.press('Escape'); await W(p, 300);
      if (ap === 'cel') { await c.close(); continue; }
      await p.evaluate(() => jnAbrir('monitoramento')); await W(p, 3000);
      const fr = p.frames().find(f => /\/efcwork\/monitoramento\//.test(f.url())); if (fr) { await fr.evaluate(() => { if (typeof go === 'function') go('tals'); }).catch(() => {}); await W(p, 1500); }
      await foto('monitoramento-talhoes');
      await c.close();
    }
  } catch (e) { console.log('FALHA ' + e.message.split('\n')[0]); }
  await b.close(); srv.close(); console.log('fotos ' + VER + ' ok');
})();
