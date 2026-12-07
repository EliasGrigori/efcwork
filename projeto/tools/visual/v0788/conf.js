/* Fotos de conferência: HOJE (v0.6.87) x NOVO (v0.6.88), dados inventados.
   Uso: NODE_PATH=$(npm root -g) node conf.js <dist> <saida> <prefixo> [novo] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const semear = require('./semear.js');
const [DIST, OUT, PRE, NOVO] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const fecha = p => p.evaluate(() => { for (let i = 0; i < 4; i++) { if (S.fm) lcFim(); else if (S.gv) gvFecharSo(); } });
(async () => {
  const b = await chromium.launch(); const erros = [];
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: cel ? 2 : 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message));
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(semear); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    const foto = async (nome, clip) => { try { await p.screenshot({ path: path.join(OUT, `${PRE}-${nome}-${vp}.png`), ...(clip ? { clip } : {}) }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    const vai = async hash => { await fecha(p); await p.evaluate(h => { location.hash = h; }, hash); await esp(p, 900); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 200); };
    const tenta = async (nome, fn) => { try { await fn(); } catch (e) { erros.push(vp + ' ' + nome + ': ' + e.message.slice(0, 100)); } };

    await vai('#/coletas/agua'); await foto('agua');
    await vai('#/coletas/programacao'); await foto('prog');
    await vai('#/coletas/cadastros'); await foto('cad');
    await vai('#/coletas/amostras'); await foto('amostras');
    await tenta('topo', async () => { const s = await p.$('.tp-seta, .cs-meta button'); if (s) { await s.click(); await esp(p, 500); await foto('topo-aberto'); await p.evaluate(() => scrollTo(0, 120)); await esp(p, 300); await foto('topo-rola'); await p.keyboard.press('Escape'); await esp(p, 300); await p.evaluate(() => scrollTo(0, 0)); } });
    await vai('#/coletas/amostras'); await p.evaluate(() => scrollTo(0, 260)); await esp(p, 300); await foto('tabela');
    await vai('#/coletas/amostras'); await tenta('ficha', async () => { await p.evaluate(() => coAbre('c6')); await esp(p, 1100); await foto('ficha'); await fecha(p); });
    await vai('#/coletas/agua'); await tenta('gaveta', async () => { await p.click('.tb-t tbody tr[data-act]'); await esp(p, 800); await foto('gaveta'); await p.click('[data-act="ag-canc"]'); await esp(p, 800); await foto('cancelar'); await fecha(p); });
    await vai('#/coletas/amostras'); await tenta('busca', async () => { await p.evaluate(() => csBusca && csBusca()).catch(() => {}); const bs = await p.$('[data-act="cs-busca"]'); if (bs && await bs.isVisible()) await bs.click(); await esp(p, 600); await foto('busca'); await p.keyboard.press('Escape'); await esp(p, 300); });
    await vai('#/coletas/envio'); await tenta('lista', async () => { await p.click('.cs-acts .dd-b'); await esp(p, 400); await foto('lista'); await p.keyboard.press('Escape'); await esp(p, 300); });
    await vai('#/coletas/amostras'); await tenta('enviar', async () => { const a = p.locator('main button, #app button').filter({ hasText: /^\s*Enviar/ }).first(); if (await a.count()) { await a.click(); await esp(p, 900); await foto('enviar'); await fecha(p); } });
    await vai('#/almox/materiais'); await foto('etiquetas');
    await vai('#/coletas/agua'); await foto('agua-claro-pre'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 400); await foto('agua-claro'); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);

    if (NOVO) {
      // quadros animados (só o app novo mexe assim)
      await vai('#/coletas/amostras'); await tenta('abas', async () => { for (let i = 0; i < 4; i++) { const as = await p.$$('.cs-abas a'); const a = as[(i % 2) + 1]; if (a) { await a.click(); await esp(p, i === 0 ? 120 : 60); await foto('aba-q' + i); } } });
      await vai('#/coletas/envio'); await tenta('lista-q', async () => { await p.click('.cs-acts .dd-b'); await esp(p, 300); const li = await p.$$('.dd-l:not([hidden]) li'); const bx = await (await p.$('.dd-l:not([hidden])')).boundingBox(); const clip = { x: Math.max(0, bx.x - 20), y: Math.max(0, bx.y - 20), width: Math.min(w - Math.max(0, bx.x - 20), bx.width + 40), height: bx.height + 40 }; await li[0].hover(); await esp(p, 40); await foto('lista-q0', clip); await li[1].hover(); await esp(p, 60); await foto('lista-q1', clip); await esp(p, 160); await foto('lista-q2', clip); await p.keyboard.press('Escape'); });
      await vai('#/coletas/agua'); await tenta('segurar', async () => {
        await p.click('.tb-t tbody tr[data-act]'); await esp(p, 700); await p.click('[data-act="ag-canc"]'); await esp(p, 700);
        const bt = await p.$('.bt.sg'); await bt.scrollIntoViewIfNeeded(); const r = await bt.boundingBox();
        const clip = { x: Math.max(0, r.x - 20), y: r.y - 20, width: Math.min(w - Math.max(0, r.x - 20), r.width + 40), height: r.height + 40 };
        await foto('seg-q0', clip); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down();
        for (let i = 1; i <= 6; i++) { await esp(p, i === 1 ? 120 : 130); await foto('seg-q' + i, clip); }
        await esp(p, 330); await foto('seg-q7', clip); await esp(p, 250); await foto('seg-q8', clip); await p.mouse.up(); await esp(p, 600); await fecha(p);
      });
      await vai('#/coletas/amostras'); await tenta('colunas', async () => {
        const z = await p.$('.tb-t th[data-tbk] .tb-rz'); const bb = await z.boundingBox(); const tb = await (await p.$('.tb-t')).boundingBox();
        const clip = { x: Math.max(0, tb.x), y: Math.max(0, tb.y - 6), width: Math.min(w - Math.max(0, tb.x), tb.width), height: 150 };
        await foto('col-q0', clip);
        if (cel) { const c = await ctx.newCDPSession(p); const tp = async (t, x) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x, y: bb.y + 10 }] });
          await tp('touchStart', bb.x + 6); for (let i = 1; i <= 4; i++) { await tp('touchMove', bb.x + 6 - i * 30); await esp(p, 60); await foto('col-q' + i, clip); } await tp('touchEnd'); }
        else { await p.mouse.move(bb.x + 6, bb.y + 10); await p.mouse.down(); for (let i = 1; i <= 4; i++) { await p.mouse.move(bb.x + 6 - i * 40, bb.y + 10, { steps: 3 }); await esp(p, 60); await foto('col-q' + i, clip); } await p.mouse.up(); }
        await esp(p, 300); await foto('col-q5', clip);
        await p.evaluate(() => Store.set && Store.set('cw-larg', {}));
      });
    }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, PRE + '-erros.txt'), erros.join('\n')); console.log('erros:', erros.length, erros.slice(0, 8));
})();
