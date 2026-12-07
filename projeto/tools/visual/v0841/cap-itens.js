/* Fotos HOJE x PROPOSTA de cada ITEM (841 a 852) da área Documentos. App de verdade (v0.6.89 montado, igual ao no ar),
   dados INVENTADOS (semear-doc.js); a PROPOSTA é a maquete proposta-doc.css/js por cima, só nas fotos.
   Uso: NODE_PATH=$(npm root -g) node cap-itens.js <dist> <saida> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const semear = require(path.join(__dirname, 'semear-doc.js'));
const esp = (p, ms) => p.waitForTimeout(ms || 400);
/* item: [chave da maquete, cenas] */
const ITENS = {
  841: { n: ['841', '842'], cenas: ['docs', 'caixas', 'docsInfo'] }, 842: { n: ['842'], cenas: ['docsInfo'] }, 843: { n: ['843'], cenas: ['docs', 'cal'] }, 844: { n: ['844'], cenas: ['cal'] },
  845: { n: ['845'], cenas: ['imp'] }, 846: { n: ['846'], cenas: ['gvDoc'] }, 847: { n: ['847'], cenas: ['gvDoc', 'gvCaixa'] }, 848: { n: ['848'], cenas: ['gvDoc'] },
  849: { n: ['849'], cenas: ['fmLancar', 'fmNovo'] }, 850: { n: ['850'], cenas: ['gvImp'] }, 851: { n: ['851'], cenas: ['fmLancar'] }, 852: { n: ['852'], cenas: ['gvCaixa'] } };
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
    await p.addStyleTag({ path: path.join(__dirname, 'proposta-doc.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-doc.js') });
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape').catch(() => {}); await esp(p, 100); } };
    const vai = async hash => { await fecha(); await p.evaluate(() => { S.dcVista = {}; }); await p.evaluate(x => { location.hash = x; }, hash); await esp(p, 800); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 200); };
    const abreInfo = async () => { const el = await p.$('.cs-ct .ci-i'); if (!el) return erros.push('sem ícone de informação'); if (cel) await el.tap(); else await el.click(); await esp(p, 450); };
    const js = async (f, a) => { await p.evaluate(([f2, a2]) => window[f2](a2), [f, a]); await esp(p, 700); };
    const CENAS = {
      docs: async () => { await vai('#/documentos/documentos'); const t = await p.$('[data-act="dc-vista"][data-v="tab"]:not(.on)'); if (t) { await t.click(); await esp(p, 500); } }, caixas: async () => vai('#/documentos/caixas'), docsInfo: async () => { await vai('#/documentos/documentos'); await abreInfo(); },
      cal: async () => { await vai('#/documentos/documentos'); await p.click('[data-act="dc-vista"][data-v="cal"]'); await esp(p, 600); },
      imp: async () => vai('#/documentos/impressos'),
      gvDoc: async () => { await vai('#/documentos/documentos'); await js('dcAbreDoc', 'd1'); }, gvCaixa: async () => { await vai('#/documentos/caixas'); await js('dcAbreCaixa', 'c3'); },
      gvImp: async () => { await vai('#/documentos/impressos'); await js('ipAbre', 'ip2'); },
      fmLancar: async () => { await vai('#/documentos/documentos'); await js('dcAbreDoc', 'd1'); await p.click('#gv [data-act="dc-lancar"]'); await esp(p, 700); },
      fmNovo: async () => { await vai('#/documentos/documentos'); await p.click('[data-act="dc-novo"]'); await esp(p, 700); } };
    const foto = async (nome, cena) => {
      let clip; if (!cel && /^(gv|fm)/.test(cena)) { const r = await p.evaluate(() => { const g = document.getElementById('gv'); if (!g) return null; const x = g.getBoundingClientRect(); return { x: x.x, y: 0, width: x.width, height: innerHeight }; }); if (r) clip = { x: Math.max(0, r.x - 260), y: 0, width: Math.min(1280, r.width + 260), height: r.height }; }
      try { await p.screenshot({ path: path.join(OUT, nome + '-' + vp + '.png'), clip }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    for (const [num, it] of Object.entries(ITENS)) {
      const modos = [['h', []], ['n', it.n]];
      for (const [m, lig] of modos) { await p.evaluate(l => pcDoc(l), lig); await esp(p, 200);
        for (const c of it.cenas) { if (m === 'b' && c === 'painelInfo') continue; await CENAS[c](); await foto(num + '-' + m + '-' + c, c); } }
      await p.evaluate(() => pcDoc([]));
    }
    if (!cel) { await p.evaluate(() => csTrocaTema('claro')); await esp(p, 300);
      for (const [m, lig] of [['h', []], ['a', ['841', '842', '843']]]) { await p.evaluate(l => pcDoc(l), lig); await CENAS.docs(); await foto('claro-' + m + '-docs', 'docs'); }
      await p.evaluate(() => { pcDoc([]); csTrocaTema('escuro'); }); }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, 'erros.json'), JSON.stringify(erros, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10));
})();
