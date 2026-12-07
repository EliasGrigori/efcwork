/* Fotos HOJE x PROPOSTA de cada ITEM (828 a 840) do Almoxarifado. App de verdade (v0.6.89 montado, igual ao no ar),
   dados INVENTADOS (semear-alm.js); a PROPOSTA é a maquete proposta-alm.css/js por cima, só nas fotos.
   Uso: NODE_PATH=$(npm root -g) node cap-itens.js <dist> <saida> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const semear = require(path.join(__dirname, 'semear-alm.js'));
const esp = (p, ms) => p.waitForTimeout(ms || 400);
/* item: [chave da maquete, cenas] */
const ITENS = {
  828: { a: '828a', b: '828b', cenas: ['painel', 'painelInfo'] }, 829: { n: '829', cenas: ['painel'] }, 830: { n: '830', cenas: ['cal', 'calInfo'] },
  831: { n: '831', cenas: ['equip', 'gvEq'] }, 832: { n: '832', cenas: ['gvItem'] }, 833: { n: '833', cenas: ['gvItem', 'gvSol'] }, 834: { n: '834', cenas: ['fmSaida'] },
  835: { n: '835', cenas: ['fmSaida'] }, 836: { n: '836', cenas: ['fmSaida', 'fmEnt'] }, 837: { n: '837', cenas: ['gvEqCv'] }, 838: { n: '838', cenas: ['gvSol', 'gvItem'] },
  839: { n: '839', cenas: ['matInfo'] }, 840: { n: '840', cenas: ['fmEnt', 'cal'] } };
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const erros = [];
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message));
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(semear); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    await p.addStyleTag({ path: path.join(__dirname, 'proposta-alm.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-alm.js') });
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape').catch(() => {}); await esp(p, 100); } };
    const vai = async hash => { await fecha(); await p.evaluate(x => { location.hash = x; }, hash); await esp(p, 800); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 200); };
    const abreInfo = async () => { const el = await p.$('.cs-ct .ci-i'); if (!el) return erros.push('sem ícone de informação'); if (cel) await el.tap(); else await el.click(); await esp(p, 450); };
    const js = async (f, a) => { await p.evaluate(([f2, a2]) => window[f2](a2), [f, a]); await esp(p, 700); };
    const CENAS = {
      painel: async () => vai('#/almox/painel'), painelInfo: async () => { await vai('#/almox/painel'); await abreInfo(); },
      cal: async () => vai('#/almox/calibracao'), calInfo: async () => { await vai('#/almox/calibracao'); await abreInfo(); },
      equip: async () => vai('#/almox/equipamentos'), gvEq: async () => { await vai('#/almox/equipamentos'); await js('alAbreEq', 'e1'); },
      gvEqCv: async () => { await vai('#/almox/equipamentos'); await js('alAbreEq', 'e1'); await p.evaluate(() => { const c = document.querySelector('#gv .gv-corpo'); c.scrollTop = c.scrollHeight; }); await esp(p, 300); },
      gvItem: async () => { await vai('#/almox/materiais'); await js('alAbreItem', 'i6'); }, gvSol: async () => { await vai('#/almox/solicitacoes'); await js('alAbreSol', 's1'); },
      fmSaida: async () => { await vai('#/almox/materiais'); await js('lcNovaSaida', 'i1'); }, fmEnt: async () => { await vai('#/almox/materiais'); await js('lcNovaEntrada', 'i2'); },
      matInfo: async () => { await vai('#/almox/materiais'); await abreInfo(); } };
    const foto = async (nome, cena) => {
      let clip; if (!cel && /^(gv|fm)/.test(cena)) { const r = await p.evaluate(() => { const g = document.getElementById('gv'); if (!g) return null; const x = g.getBoundingClientRect(); return { x: x.x, y: 0, width: x.width, height: innerHeight }; }); if (r) clip = { x: Math.max(0, r.x - 260), y: 0, width: Math.min(1280, r.width + 260), height: r.height }; }
      try { await p.screenshot({ path: path.join(OUT, nome + '-' + vp + '.png'), clip }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    for (const [num, it] of Object.entries(ITENS)) {
      const modos = [['h', []]].concat(it.n ? [['n', [it.n]]] : [['a', [it.a]], ['b', [it.b]]]);
      for (const [m, lig] of modos) { await p.evaluate(l => pcAlm(l), lig); await esp(p, 200);
        for (const c of it.cenas) { if (m === 'b' && c === 'painelInfo') continue; await CENAS[c](); await foto(num + '-' + m + '-' + c, c); } }
      await p.evaluate(() => pcAlm([]));
    }
    if (!cel) { await p.evaluate(() => csTrocaTema('claro')); await esp(p, 300);
      for (const [m, lig] of [['h', []], ['a', ['828a', '829']]]) { await p.evaluate(l => pcAlm(l), lig); await CENAS.painel(); await foto('claro-' + m + '-painel', 'painel'); }
      await p.evaluate(() => { pcAlm([]); csTrocaTema('escuro'); }); }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, 'erros.json'), JSON.stringify(erros, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10));
})();
