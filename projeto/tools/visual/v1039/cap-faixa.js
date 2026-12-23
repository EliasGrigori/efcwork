/* Fotos da página de aprovação dos ITENS 1039 a 1041. Uso: node cap-faixa.js <dist> <saida> <prefixo> (dados inventados, ?demo=1) */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [DIST, OUT, PRE] = process.argv.slice(2), VD = path.resolve(__dirname, '..', '..', '..', '..', 'vertice');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); let f = u.startsWith('/efcwork/vertice/') ? path.join(VD, u.slice(17)) : u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port, b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  for (const [q, w, h, cel, tema] of [['pc', 1180, 700, false, ''], ['esc', 1180, 700, false, 'escuro'], ['cel', 390, 760, true, '']]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: cel ? 2 : 1, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }), p = await ctx.newPage(), esp = ms => p.waitForTimeout(ms), foto = n => p.screenshot({ path: path.join(OUT, PRE + '-' + n + '-' + q + '.png') });
    await p.route(/gstatic|fonts\.g/, r => r.abort()); await p.goto(base + '/efcwork/?demo=1'); await esp(600);
    for (const [k, v] of [['nome', 'Pessoa de Teste'], ['login', 'pessoa.teste'], ['senha', 'senha1234'], ['senha2', 'senha1234']]) await p.fill('#en-' + k, v);
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(1000); if (tema) await p.evaluate(t => csTrocaTema(t), tema);
    await p.evaluate(() => jnAbrir('docs')); await esp(2000); const f = p.frames().find(x => /\/efcwork\/vertice\//.test(x.url())); await f.waitForSelector('main, .wk-main');
    await f.evaluate(() => { location.hash = '#/planilha'; }); await esp(700); await f.locator('[data-novo="planilha"]').first().click(); await esp(1800);
    const cap = () => f.evaluate(() => document.querySelector('.pl-cap').focus());
    await cap(); for (const [a, c, d] of [['Produto', 'Quantidade', 'Preço'], ['Exemplo A', '120', '3,50'], ['Exemplo B', '80', '4,20'], ['Exemplo C', '45', '6,00']]) { for (const t of [a, c, d]) { await p.keyboard.type(t); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); await esp(120); await p.keyboard.press('Home'); }
    await esp(900); await cap(); await p.keyboard.press('Control+1'); await esp(900); await foto('faixa');
    await f.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))); await esp(700);
    await p.evaluate(() => jnFechar('docs')); await esp(600); await foto('fechar'); await p.click('#cf [data-act="cf-nao"]'); await esp(400);
    if (cel) { /* ITEM 1042: volta ao EFCwork, abre o Vértice de novo, abre uma janela e usa o Voltar */
      await p.evaluate(() => jnIr('efcwork')); await esp(500); await p.evaluate(() => jnAbrir('docs')); await esp(700);
      await cap(); await p.keyboard.press('Control+1'); await esp(800); await foto('volta0'); await p.evaluate(() => history.back()); await esp(900); await foto('volta1'); console.log('voltar:', await p.evaluate(() => S.jnAtiva), await f.locator('.janela').count()); await p.evaluate(() => jnAbrir('docs')); await esp(500); if (await f.locator('.janela').count()) { await f.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))); await esp(500); } }
    await foto('arq'); await p.evaluate(() => document.querySelector('#jn .jn-aw.on .jn-ab').focus()); await p.keyboard.press('Escape'); await esp(1000); if (await p.evaluate(() => S.jnAtiva) === 'efcwork') { await foto('fio'); await p.evaluate(() => jnMostra(true)); await esp(400); } await foto('esc1');
    console.log(PRE, q, await p.evaluate(() => S.jnAtiva), f.url().split('#')[1]); await ctx.close();
  }
  await b.close(); srv.close();
})();
