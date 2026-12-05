/* Fotos extras: lista do Dia aberta até o Domingo, e Início › Áreas (linha de Relatórios). Uso: node cap2.js <dist> <saida> <prefixo> */
const { chromium } = require('playwright'); const path = require('path');
const [DIST, OUT, PRE] = process.argv.slice(2); const esp = (p, ms) => p.waitForTimeout(ms || 400);
(async () => {
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(() => { location.hash = '#/inicio'; }); await esp(p, 900);
  const li = await p.$('a.ini-li[href="#/relatorios"]'); if (li) { await li.scrollIntoViewIfNeeded(); await esp(p, 300); await li.screenshot({ path: path.join(OUT, PRE + '-relat-cel.png') }); } else console.log('sem a linha de Relatórios');
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 900);
  const nv = await p.$('.ag-novo'); if (nv) { await nv.click(); await esp(p, 700);
    const bt = await p.$('#gv [data-dd="pj:dia"] .dd-b'); await bt.scrollIntoViewIfNeeded(); await bt.click(); await esp(p, 500);
    const ul = await p.$('#gv [data-dd="pj:dia"] .dd-l'); await p.evaluate(u => { u.scrollTop = u.scrollHeight; const l = u.lastElementChild; if (l) l.scrollIntoView({ block: 'end' }); }, ul); await esp(p, 300);
    await ul.screenshot({ path: path.join(OUT, PRE + '-dialista-cel.png') }); }
  await b.close();
})();
