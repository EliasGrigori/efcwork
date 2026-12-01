/* Fotos da abertura nos apps montados (scripts do app desligados, para a abertura ficar na tela). Uso: SAIDA=/tmp/fab NODE_PATH=$(npm root -g) node fotos.js */
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const OUT = process.env.SAIDA; fs.mkdirSync(OUT, { recursive: true });
const APPS = { cw: '/home/claude/efcwork/projeto/dist', mon: '/home/claude/mon/m/dist' };
const MIME = { '.html': 'text/html; charset=utf-8', '.png': 'image/png' };
(async () => {
  const s = http.createServer((q, r) => { const u = q.url.split('?')[0], [_, app, ...resto] = u.split('/'); const d = APPS[app]; let f = d ? path.join(d, resto.join('/') || 'index.html') : ''; if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    let body = fs.readFileSync(f); if (f.endsWith('.html')) body = body.toString().replace(/<script>/g, '<script type="text/plain">').replace(/<script src[^>]*><\/script>/g, '');
    r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(body); });
  await new Promise(o => s.listen(0, o)); const base = 'http://localhost:' + s.address().port; const b = await chromium.launch();
  for (const app of ['cw', 'mon']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await c.route(/fonts\./, r => r.abort()); const p = await c.newPage();
    const t0 = Date.now(); await p.goto(base + '/' + app + '/index.html', { waitUntil: 'domcontentloaded' });
    for (const ms of (app === 'cw' ? [300, 700, 1400, 2600] : [1400])) { const w = ms - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await p.screenshot({ path: path.join(OUT, app + '-' + ms + '.png') }); }
    await c.close();
  }
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const p = await c.newPage();
  for (const [nome, ic] of [['android-depois', base + '/cw/icon-512.png']]) { await p.setContent('<body style="margin:0;background:#0b0d16;height:844px;display:flex;align-items:center;justify-content:center"><img src="' + ic + '" style="width:192px;height:192px"></body>'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, nome + '.png') }); }
  await p.setContent('<body style="margin:0;background:#121524;height:844px;display:flex;align-items:center;justify-content:center"><img src="data:image/png;base64,' + fs.readFileSync('/tmp/ic_antes_cw/icon-512.png').toString('base64') + '" style="width:192px;height:192px"></body>'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'android-antes.png') });
  await b.close(); s.close(); console.log('fotos ok');
})();
