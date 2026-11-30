/* fotos de antes e depois da v0.6.65 (botão da demonstração): OUT=<pasta> NOME=antes|depois EFC_DIST=<app> */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const OUT = process.env.OUT || '/tmp/f65', NOME = process.env.NOME || 'depois'; fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : ''; if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port; const b = await chromium.launch();
  for (const [w, h, ap] of [[1920, 1080, 'pc'], [390, 844, 'cel']]) for (const tema of ['claro', 'escuro']) {
    const cel = w < 900, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, serviceWorkers: 'block', timezoneId: 'America/Fortaleza' }); const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|googleapis/, r => r.abort());
    if (tema === 'escuro') await ctx.addInitScript(() => { try { localStorage.setItem('cw-tema', 'escuro'); } catch (e) {} });
    await p.goto(base + '/efcwork/'); await esp(p, 1500);
    await p.evaluate(() => { const e = document.querySelector('.en-bt'); if (e) e.scrollIntoView({ block: 'end' }); window.scrollTo(0, document.body.scrollHeight); }); await esp(p, 300);
    await p.screenshot({ path: path.join(OUT, NOME + '-1-entrar-' + ap + '-' + tema + '.png') });
    if (NOME === 'depois') {
      await p.click('[data-act="en-demo"]'); await esp(p, 2000);
      await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234'); await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 1200);
      if (cel) { await p.evaluate(() => { location.hash = '#/adm/sobre'; }); await esp(p, 900); }
      await p.evaluate(() => { [...document.querySelectorAll('[data-act="cs-sair-demo"]')].find(x => x.offsetParent).click(); }); await esp(p, 600);
      await p.screenshot({ path: path.join(OUT, NOME + '-2-sair-' + ap + '-' + tema + '.png') });
    }
    await ctx.close();
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
