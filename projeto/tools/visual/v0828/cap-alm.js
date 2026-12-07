/* Fotos do Almoxarifado (varredura versão 2, ITENS 828 em diante). App de verdade (v0.6.89 montado, igual ao no ar),
   dados INVENTADOS (semear-alm.js). Com PROP=1 põe a maquete proposta-alm.css/js por cima (só nas fotos).
   Uso: NODE_PATH=$(npm root -g) node cap-alm.js <dist> <saida> [prefixo] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const semear = require(path.join(__dirname, 'semear-alm.js')); const PROP = process.env.PROP === '1'; const pre = PRE || (PROP ? 'n' : 'h');
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const ABAS = ['painel', 'materiais', 'movimentacoes', 'solicitacoes', 'equipamentos', 'calibracao', 'contagem'];
(async () => {
  const b = await chromium.launch(); const erros = [], info = {};
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') erros.push(vp + ' console: ' + m.text().slice(0, 120)); });
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(semear); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    if (PROP) { await p.addStyleTag({ path: path.join(__dirname, 'proposta-alm.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-alm.js') }); await p.evaluate(() => pcAlm(true)); }
    const foto = async (nome, o) => { o = o || {}; try { await p.screenshot({ path: path.join(OUT, `${pre}-${nome}-${vp}.png`), fullPage: !!o.cheia, clip: o.clip }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape').catch(() => {}); await esp(p, 120); } };
    const vai = async hash => { await fecha(); await p.evaluate(h => { location.hash = h; }, hash); await esp(p, 900); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 250); };
    for (const a of ABAS) { await vai('#/almox/' + a); await foto(a); await foto(a + '-cheia', { cheia: true }); }
    /* gavetas (janelas laterais) */
    const gav = async (nome, fn, arg) => { await p.evaluate(([f, x]) => window[f](x), [fn, arg]); await esp(p, 700); await foto(nome); };
    await vai('#/almox/materiais'); await gav('gv-item', 'alAbreItem', 'i6');
    await vai('#/almox/movimentacoes'); await gav('gv-mov', 'alAbreMov', 'm12');
    await vai('#/almox/solicitacoes'); await gav('gv-sol', 'alAbreSol', 's1');
    await vai('#/almox/equipamentos'); await gav('gv-eq', 'alAbreEq', 'e1');
    /* formulários */
    await vai('#/almox/materiais'); await p.evaluate(() => lcNovaSaida('i1')); await esp(p, 700); await foto('fm-saida');
    await vai('#/almox/materiais'); await p.evaluate(() => lcNovaEntrada('i2')); await esp(p, 700); await foto('fm-entrada');
    await vai('#/almox/materiais'); await p.evaluate(() => lcNovaEntrada()); await esp(p, 700); await foto('fm-escolhe');
    await vai('#/almox/materiais'); await p.click('[data-act="lc-sol"]').catch(() => {});
    await vai('#/almox/solicitacoes'); await p.click('[data-act="lc-sol"]').catch(e => erros.push('sol ' + e.message.slice(0, 60))); await esp(p, 700); await foto('fm-sol');
    /* ícone de informação aberto (cabeçalho padrão) */
    await vai('#/almox/materiais'); const ii = await p.$('.cs-ct .ci-i'); if (ii) { await ii.click(); await esp(p, 400); await foto('info-mat'); }
    info[vp] = await p.evaluate(() => ({ larg: document.documentElement.scrollWidth, alt: document.documentElement.scrollHeight }));
    if (!cel) { await vai('#/almox/painel'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 400); await foto('painel-claro'); await vai('#/almox/materiais'); await foto('materiais-claro'); await p.evaluate(() => csTrocaTema('escuro')); }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, pre + '-info.json'), JSON.stringify({ erros, info }, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10)); console.log(JSON.stringify(info));
})();
