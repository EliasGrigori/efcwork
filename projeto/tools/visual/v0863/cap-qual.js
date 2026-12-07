/* Fotos da área Qualidade (varredura versão 2, ITENS 863 em diante). App de verdade (v0.6.92 montado, igual ao no ar),
   dados INVENTADOS (v0841/semear-doc.js + v0854/semear-partes.js + semear-qual.js). Com PROP=1 põe a maquete proposta-qual.css/js por cima.
   Uso: NODE_PATH=$(npm root -g) node cap-qual.js <dist> <saida> [prefixo] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const V = path.join(__dirname, '..'), sDoc = require(V + '/v0841/semear-doc.js'), sPar = require(V + '/v0854/semear-partes.js'), sQual = require(path.join(__dirname, 'semear-qual.js'));
const PROP = process.env.PROP === '1'; const pre = PRE || (PROP ? 'n' : 'h'); const esp = (p, ms) => p.waitForTimeout(ms || 400);
const ABAS = ['nc', 'analise', 'treinos', 'conversas', 'bugs'];
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const erros = [], info = {};
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    await ctx.addInitScript(() => { for (const id of ['nq-lista', 'tr-lista', 'cv-lista']) localStorage.setItem('cw-tbparte-' + id, '"*"'); });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) erros.push(vp + ' console: ' + m.text().slice(0, 120)); });
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(sDoc); await p.evaluate(sPar); await p.evaluate(sQual); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    if (PROP) { await p.addStyleTag({ path: path.join(__dirname, 'proposta-qual.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-qual.js') }); await p.evaluate(() => pcQual(true)); }
    const foto = async (nome, o) => { o = o || {}; try { await p.screenshot({ path: path.join(OUT, `${pre}-${nome}-${vp}.png`), fullPage: !!o.cheia }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape').catch(() => {}); await esp(p, 120); } };
    const vai = async hash => { await fecha(); await p.evaluate(h => { location.hash = h; }, hash); await esp(p, 900); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 250); };
    const js = async (nome, code) => { try { await p.evaluate(code); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } await esp(p, 800); await foto(nome); };
    const clica = async (nome, sel) => { try { await p.click(sel, { timeout: 4000 }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 60)); } await esp(p, 800); await foto(nome); };
    for (const a of ABAS) { await vai('#/qualidade/' + a); await foto(a); await foto(a + '-cheia', { cheia: true });
      const ii = await p.$('.cs-ct .ci-i'); if (ii) { if (cel) await ii.tap(); else await ii.click(); await esp(p, 400); await foto(a + '-info'); } }
    await vai('#/qualidade/nc'); await js('gv-nc-ap', () => nqAbre('ap|apQ1'));
    await vai('#/qualidade/nc'); await js('gv-nc-au', () => nqAbre('au|rq1|nq1'));
    await vai('#/qualidade/nc'); await clica('fm-folha', '[data-act="nq-folha"]');
    await vai('#/qualidade/analise'); await js('gv-anp', () => anAbrir({ t: 'anp', id: 'anq1' }));
    await vai('#/qualidade/analise'); await clica('fm-anp-nova', '[data-act="anp-nova"]');
    await vai('#/qualidade/analise'); await clica('analise-dd', '.cs-ct [data-dd="anp:f"] .dd-b');
    await vai('#/qualidade/treinos'); await js('gv-treino', () => trAbre('t3'));
    await vai('#/qualidade/treinos'); await clica('fm-treino-novo', '[data-act="tr-novo"]');
    await vai('#/qualidade/conversas'); await js('gv-conversa', () => cvAbrir('doc:d1'));
    await vai('#/qualidade/bugs'); await js('gv-bug', () => bsAbre('bq2'));
    await vai('#/qualidade/bugs'); await clica('fm-bug-novo', '[data-act="bs-novo"]');
    await vai('#/qualidade/bugs'); await clica('bugs-fin', '[data-act="bs-fin"]');
    info[vp] = await p.evaluate(() => ({ larg: document.documentElement.scrollWidth }));
    if (!cel) { await p.evaluate(() => csTrocaTema('claro')); await esp(p, 400); for (const a of ABAS) { await vai('#/qualidade/' + a); await foto(a + '-claro'); } await p.evaluate(() => csTrocaTema('escuro')); }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, pre + '-info.json'), JSON.stringify({ erros, info }, null, 1)); console.log('erros:', erros.length, erros.slice(0, 12)); console.log(JSON.stringify(info));
})();
