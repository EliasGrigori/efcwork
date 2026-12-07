/* Fotos HOJE x PROPOSTA de cada ITEM (863 a 875) da área Qualidade. App de verdade (v0.6.92 montado, igual ao no ar),
   dados INVENTADOS (v0841/semear-doc.js + v0854/semear-partes.js + semear-qual.js); a PROPOSTA é a maquete proposta-qual.css/js, só nas fotos.
   Uso: NODE_PATH=$(npm root -g) node cap-itens.js <dist> <saida> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const V = path.join(__dirname, '..'), sDoc = require(V + '/v0841/semear-doc.js'), sPar = require(V + '/v0854/semear-partes.js'), sQual = require(path.join(__dirname, 'semear-qual.js'));
const esp = (p, ms) => p.waitForTimeout(ms || 400);
/* item: [itens ligados na PROPOSTA, cenas, só no celular?] */
const ITENS = {
  863: { n: ['863'], cenas: ['anp'] }, 864: { n: ['864'], cenas: ['bugs'] }, 865: { n: ['865'], cenas: ['ncInfo', 'anpInfo', 'trInfo'] }, 866: { n: ['866'], cenas: ['bugsCab'], cel: true },
  867: { n: ['867'], cenas: ['gvNcAp', 'gvBug'] }, 868: { n: ['868'], cenas: ['gvNcAp', 'gvNcAu'] }, 869: { n: ['869'], cenas: ['gvTreino'] }, 870: { n: ['870'], cenas: ['fmFolha'] },
  871: { n: ['871'], cenas: ['gvAnp'] }, 872: { n: ['872'], cenas: ['gvAnp'] }, 873: { n: ['873'], cenas: ['gvAnp'] }, 874: { n: ['874'], cenas: ['fmBug', 'fmAnp', 'fmTreino', 'fmFolha'] } };
(async () => {
  const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const erros = [];
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const cel = vp === 'cel';
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    await ctx.addInitScript(() => { for (const id of ['nq-lista', 'tr-lista', 'cv-lista']) localStorage.setItem('cw-tbparte-' + id, '"*"'); });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    p.on('pageerror', e => erros.push(vp + ': ' + e.message));
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    await p.evaluate(sDoc); await p.evaluate(sPar); await p.evaluate(sQual); await esp(p, 1500); await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 300);
    await p.addStyleTag({ path: path.join(__dirname, 'proposta-qual.css') }); await p.addScriptTag({ path: path.join(__dirname, 'proposta-qual.js') });
    const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape').catch(() => {}); await esp(p, 100); } };
    const vai = async hash => { await fecha(); await p.evaluate(x => { location.hash = x; }, hash); await esp(p, 800); await p.evaluate(() => scrollTo(0, 0)); await esp(p, 200); };
    const toca = async sel => { const el = await p.$(sel); if (!el) return erros.push('sem ' + sel); if (cel) await el.tap(); else await el.click(); await esp(p, 500); };
    const info = async h => { await vai(h); await toca('.cs-ct .ci-i'); if (!cel) { await p.mouse.move(1000, 790); await esp(p, 300); } }; /* sem a dica do mouse por cima */
    const js = async (f) => { await p.evaluate(f); await esp(p, 800); };
    const CENAS = {
      anp: () => vai('#/qualidade/analise'), bugs: () => vai('#/qualidade/bugs'),
      ncInfo: () => info('#/qualidade/nc'), anpInfo: () => info('#/qualidade/analise'), trInfo: () => info('#/qualidade/treinos'),
      trCab: () => vai('#/qualidade/treinos'), bugsCab: () => vai('#/qualidade/bugs'),
      gvNcAp: async () => { await vai('#/qualidade/nc'); await js(() => nqAbre('ap|apQ1')); }, gvNcAu: async () => { await vai('#/qualidade/nc'); await js(() => nqAbre('au|rq1|nq1')); },
      gvBug: async () => { await vai('#/qualidade/bugs'); await js(() => bsAbre('bq2')); }, gvTreino: async () => { await vai('#/qualidade/treinos'); await js(() => trAbre('t3')); },
      gvAnp: async () => { await vai('#/qualidade/analise'); await js(() => anAbrir({ t: 'anp', id: 'anq1' })); },
      fmFolha: async () => { await vai('#/qualidade/nc'); await toca('[data-act="nq-folha"]'); await esp(p, 300); },
      fmBug: async () => { await vai('#/qualidade/bugs'); await toca('[data-act="bs-novo"]'); await esp(p, 300); },
      fmAnp: async () => { await vai('#/qualidade/analise'); await toca('[data-act="anp-nova"]'); await esp(p, 300); },
      fmTreino: async () => { await vai('#/qualidade/treinos'); await toca('[data-act="tr-novo"]'); await esp(p, 300); } };
    const foto = async (nome, cena) => {
      let clip; if (!cel && /^(gv|fm)/.test(cena)) { const r = await p.evaluate(() => { const g = document.getElementById('gv'); if (!g) return null; const x = g.getBoundingClientRect(); return { x: x.x, width: x.width }; }); if (r) clip = { x: Math.max(0, r.x - 260), y: 0, width: Math.min(1280, r.width + 260), height: 820 }; }
      if (!cel && /Info$/.test(cena)) clip = { x: 240, y: 0, width: 700, height: 300 };
      try { await p.screenshot({ path: path.join(OUT, nome + '-' + vp + '.png'), clip }); } catch (e) { erros.push(nome + ' ' + e.message.slice(0, 80)); } };
    for (const [num, it] of Object.entries(ITENS)) {
      if (it.cel && !cel) continue;
      for (const [m, lig] of [['h', []], ['n', it.n]]) { await p.evaluate(l => pcQual(l), lig); await esp(p, 200);
        for (const c of it.cenas) { await CENAS[c](); await foto(num + '-' + m + '-' + c, c); } }
      await p.evaluate(() => pcQual([]));
    }
    /* animadas: tocar na aba aberta, a lista abre, escolher a outra parte (863 Concluídas; 864 Finalizados) */
    for (const [num, hash, parte] of [['863', '#/qualidade/analise', 'Concluídas'], ['864', '#/qualidade/bugs', 'Finalizados']]) {
      await p.evaluate(l => pcQual(l), [num]); await vai(hash); await p.evaluate(id => { delete S.tb[id]; localStorage.removeItem('cw-tbparte-' + id); render(); }, num === '863' ? 'anp-lista' : 'bs-todos'); await esp(p, 500);
      await foto(num + '-q0', 'lista'); await toca('.cs-ct .cs-abas a.on'); await esp(p, 300); await foto(num + '-q1', 'lista');
      const li = await p.evaluateHandle(t => [...document.querySelectorAll('.tb-pdd li')].find(x => x.querySelector('.tb-pd-t').textContent === t), parte);
      const el = li.asElement(); if (el) { if (cel) await el.tap(); else await el.click(); } else erros.push('sem parte ' + parte); await esp(p, 700); await foto(num + '-q2', 'lista');
      await p.evaluate(() => pcQual([]));
    }
    if (!cel) { await p.evaluate(() => csTrocaTema('claro')); await esp(p, 300);
      for (const [m, lig] of [['h', []], ['n', ['863', '864', '865']]]) { await p.evaluate(l => pcQual(l), lig); await CENAS.anp(); await foto('claro-' + m + '-anp', 'anp'); await CENAS.bugs(); await foto('claro-' + m + '-bugs', 'bugs'); await CENAS.gvAnp(); await foto('claro-' + m + '-gvanp', 'gvAnp'); }
      await p.evaluate(() => { pcQual([]); csTrocaTema('escuro'); }); }
    await ctx.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, 'erros.json'), JSON.stringify(erros, null, 1)); console.log('erros:', erros.length, erros.slice(0, 10));
})();
