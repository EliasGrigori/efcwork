/* Cwork v0.6.68 · fotos da tela de entrar (demonstração). Uso: DIST=<dist> VER=antes|depois SAIDA=/tmp/f668 NODE_PATH=$(npm root -g) node fotos.js */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), http = require('http');
const DIST = path.resolve(process.env.DIST), VER = process.env.VER, OUT = process.env.SAIDA; fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : ''; if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port; const b = await chromium.launch();
  for (const [ap, vp] of [['pc', { width: 1280, height: 800 }], ['cel', { width: 390, height: 844 }]]) for (const tema of ['claro', 'escuro']) {
    const c = await b.newContext({ viewport: vp, isMobile: ap === 'cel', hasTouch: ap === 'cel', deviceScaleFactor: ap === 'cel' ? 2 : 1, serviceWorkers: 'block', colorScheme: tema === 'escuro' ? 'dark' : 'light' });
    await c.route(/gstatic|fonts\.g/, r => r.abort()); const p = await c.newPage();
    await p.goto(base + '/efcwork/?demo=1'); await p.waitForTimeout(600);
    if (tema === 'escuro') { await p.evaluate(() => { if (typeof csTrocaTema === 'function') csTrocaTema('escuro'); }); await p.waitForTimeout(400); }
    await p.waitForTimeout(2600); await p.screenshot({ path: path.join(OUT, VER + '-' + ap + '-' + tema + '-entrar.png') }); await c.close();
  }
  await b.close(); srv.close(); console.log('fotos ' + VER + ' ok');
})();
