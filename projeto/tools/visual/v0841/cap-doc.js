/* Fotos da área Documentos (varredura versão 2, ITENS 841 em diante). App de verdade (v0.6.89 montado, igual ao no ar),
   dados INVENTADOS (semear-doc.js). Com PROP=1 põe a maquete proposta-doc.css/js por cima (só nas fotos).
   Uso: NODE_PATH=$(npm root -g) node cap-alm.js <dist> <saida> [prefixo] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const semear = require(path.join(__dirname, 'semear-doc.js')); const PROP = process.env.PROP === '1'; const pre = PRE || (PROP ? 'n' : 'h');
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const ABAS = ['documentos', 'caixas', 'historico', 'impressos'];
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const erros = [], info = {};
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(vp + ' console: ' + m.text().slice(0, 120)); });
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(semear); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    if (PROP) { await p.addStyleTag({ path: path.join(__dirname, 'proposta-doc.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-doc.js') }); await p.evaluate(() => pcDoc(true)); }
    const foto = async (nome, o) => { o = o || {}; try { await p.screenshot({ path: path.join(OUT, `${pre}-${nome}-${vp}.png`), fullPage: !!o.cheia, clip: o.clip }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape').catch(() => {}); await esp(p, 120); } };
    const vai = async hash => { await fecha(); await p.evaluate(h => { location.hash = h; }, hash); await esp(p, 900); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 250); };
    for (const a of ABAS) { await vai('#/documentos/' + a); await foto(a); await foto(a + '-cheia', { cheia: true }); }
    await vai('#/documentos/documentos'); await p.click('[data-act="dc-vista"][data-v="cal"]').catch(e => erros.push('cal ' + e.message.slice(0, 60))); await esp(p, 600); await foto('calendario');
    await p.click('[data-act="dc-vista"][data-v="tab"]').catch(() => {}); await esp(p, 300);
    const gav = async (nome, fn, arg) => { await p.evaluate(([f, x]) => window[f](x), [fn, arg]); await esp(p, 700); await foto(nome); };
    await vai('#/documentos/documentos'); await gav('gv-doc', 'dcAbreDoc', 'd1'); await p.click('#gv [data-act="dc-lancar"]').catch(e => erros.push('lancar ' + e.message.slice(0, 60))); await esp(p, 700); await foto('fm-lancar');
    await vai('#/documentos/documentos'); await gav('gv-reg', 'dcAbreDoc', 'd7');
    await vai('#/documentos/documentos'); await p.click('[data-act="dc-novo"]').catch(e => erros.push('novo ' + e.message.slice(0, 60))); await esp(p, 700); await foto('fm-novo');
    await vai('#/documentos/caixas'); await gav('gv-caixa', 'dcAbreCaixa', 'c3');
    await vai('#/documentos/historico'); await gav('gv-lanc', 'dcAbreLanc', 'l1');
    await vai('#/documentos/impressos'); await gav('gv-imp', 'ipAbre', 'ip2');
    await vai('#/documentos/impressos'); await p.click('[data-act="ip-importar"]').catch(e => erros.push('importar ' + e.message.slice(0, 60))); await esp(p, 700); await foto('fm-importar');
    await vai('#/documentos/documentos'); const ii = await p.$('.cs-ct .ci-i'); if (ii) { if (cel) await ii.tap(); else await ii.click(); await esp(p, 400); await foto('info-docs'); }
    info[vp] = await p.evaluate(() => ({ larg: document.documentElement.scrollWidth, alt: document.documentElement.scrollHeight }));
    if (!cel) { await vai('#/documentos/documentos'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 400); await foto('documentos-claro'); await vai('#/documentos/impressos'); await foto('impressos-claro'); await p.evaluate(() => csTrocaTema('escuro')); }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, pre + '-info.json'), JSON.stringify({ erros, info }, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10)); console.log(JSON.stringify(info));
})();
