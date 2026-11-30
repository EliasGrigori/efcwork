/* fotos da v0.6.66 refeita (ITEM 483 reprovado: o Monitoramento no menu principal, igual ao Vértice; ITEM 484: tema do Cwork):
   OUT=<pasta> NOME=antes|depois EFC_DIST=<app> MON_DIR=<pasta monitoramento/> NODE_PATH=$(npm root -g) node fotos.js */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const MON = path.resolve(process.env.MON_DIR || path.join(RAIZ, '..', 'monitoramento'));
const OUT = process.env.OUT || '/tmp/f66', NOME = process.env.NOME || 'depois'; fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : ''; if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port; const b = await chromium.launch();
  for (const [w, h, ap] of [[1600, 900, 'pc'], [390, 844, 'cel']]) for (const tema of ['claro', 'escuro']) {
    const cel = w < 900, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, serviceWorkers: 'block', timezoneId: 'America/Fortaleza', permissions: ['geolocation'], geolocation: { latitude: -5.27, longitude: -38.15 } }); const p = await ctx.newPage();
    await p.route(/gstatic|fonts\.g|googleapis|arcgis|openstreetmap/, r => r.abort());
    if (tema === 'escuro') await ctx.addInitScript(() => { try { localStorage.setItem('cw-tema', 'escuro'); } catch (e) {} });
    await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
    await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 1000);
    if (cel) { await p.click('[data-act="cs-menu"]'); await esp(p, 600); }
    const nav = await p.$('aside'); const bx = await nav.boundingBox();
    const gh = await p.$('.cs-gh'); if (gh) await gh.scrollIntoViewIfNeeded(); await esp(p, 300);
    if (cel) await p.screenshot({ path: path.join(OUT, NOME + '-' + ap + '-' + tema + '-menu.png') });
    else await p.screenshot({ path: path.join(OUT, NOME + '-' + ap + '-' + tema + '-menu.png'), clip: { x: 0, y: 0, width: Math.min(bx.width + 40, w), height: h } });
    const it = await p.$('.cs-nav a[href="#/monitoramento"]');
    if (NOME === 'depois' && it) {
      const filme = false;
      const t0 = Date.now(); await it.click();
      if (filme) for (const ms of [40, 150, 350, 700, 1500]) { const falta = ms - (Date.now() - t0); if (falta > 0) await p.waitForTimeout(falta); await p.screenshot({ path: path.join(OUT, 'quadro-' + String(ms).padStart(4, '0') + '.png') }); }
      await esp(p, 2200);
      await p.screenshot({ path: path.join(OUT, NOME + '-' + ap + '-' + tema + '-janela.png') });
      if (!cel && tema === 'claro') { /* o tema trocando junto: volta ao Cwork, troca o tema, volta ao Monitoramento */
        await p.evaluate(() => jnIr('efcwork')); await esp(p, 500);
        await p.screenshot({ path: path.join(OUT, 'tema-1-cwork-claro.png') });
        await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 600);
        await p.screenshot({ path: path.join(OUT, 'tema-2-cwork-escuro.png') });
        await p.evaluate(() => jnIr('monitoramento')); await esp(p, 700);
        await p.screenshot({ path: path.join(OUT, 'tema-3-monitoramento-escuro.png') });
        const fr = p.frames().find(f => /monitoramento/.test(f.url())); const bt = fr && await fr.$('[data-act=tema]');
        if (bt) { const bx = await bt.boundingBox(); await p.screenshot({ path: path.join(OUT, 'tema-4-botao.png'), clip: { x: Math.max(0, bx.x - 260), y: Math.max(0, bx.y - 30), width: 340, height: 110 } }); }
        await p.evaluate(() => csTrocaTema('claro')); await esp(p, 600);
        await p.screenshot({ path: path.join(OUT, 'tema-5-monitoramento-claro.png') });
      }
    }
    await ctx.close();
  }
  await b.close(); srv.close(); console.log('fotos em ' + OUT);
})();
