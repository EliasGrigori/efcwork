/* Fotos da área Inspeções (varredura versão 2, ITENS 1017 em diante). App de verdade montado (igual ao no ar), dados INVENTADOS (semear-insp.js).
   Uso: NODE_PATH=$(npm root -g) node cap-insp.js <dist> <saida> [prefixo] */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const pre = PRE || 'h';
const sem = require(path.join(__dirname, 'semear-insp.js')), esp = (p, ms) => p.waitForTimeout(ms || 500);
(async () => { const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const er = [], info = {};
 for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) { const cel = vp === 'cel';
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
  const p = await ctx.newPage(); p.on('pageerror', e => er.push(vp + ' ' + e.message)); await p.route(/gstatic|fonts\.g|tile/, r => r.abort());
  await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900); await p.evaluate(sem); await esp(p, 500);
  if (process.env.PROP) await p.addScriptTag({ path: path.join(__dirname, 'proposta-insp.js') });
  const foto = async n => { await p.screenshot({ path: path.join(OUT, pre + '-' + n + '-' + vp + '.png') }); };
  const fecha = async () => { for (let k = 0; k < 4; k++) { await p.keyboard.press('Escape'); await esp(p, 150); } const ds = await p.$('text=Descartar'); if (ds) { await ds.click(); await esp(p, 300); } };
  const vai = async a => { await fecha(); await p.evaluate(a => { location.hash = '#/inspecoes/' + a; }, a); await esp(p, 1000); };
  const clica = async (sel, n) => { const e = await p.$(sel); if (!e) { info[vp + ' ' + n] = 'sem ' + sel; return false; } try { await e.click({ timeout: 3000 }); } catch (x) { info[vp + ' ' + n] = 'não deu para tocar ' + sel; return false; } await esp(p, 800); return true; };
  const medeLinha = async n => { info[vp + ' ' + n] = await p.evaluate(() => { const bts = [...document.querySelectorAll('.cs-acts .bt, .cs-acts button')].map(x => { const r = x.getBoundingClientRect(); return x.textContent.trim().slice(0, 18) + ':' + Math.round(r.top) + '/' + Math.round(r.height) + '/' + Math.round(r.width); });
    const legenda = [...document.querySelectorAll('.cs-ph p, .cs-ph small, .cs-pht > span')].map(x => x.textContent.trim().slice(0, 40)); return { bts, legenda, lat: document.documentElement.scrollWidth > innerWidth + 1, h1: (document.querySelector('.cs-ph h1') || {}).textContent }; }); };
  /* Cloro */
  await vai('cloro'); await foto('cloro'); await medeLinha('cloro');
  if (await clica('[data-act="cl-abre"]', 'cl-abre')) { await foto('cl-gv'); await fecha(); }
  await vai('cloro'); if (await clica('[data-act="cl-nova"]', 'cl-nova')) { await foto('cl-nova'); await fecha(); }
  await vai('cloro'); if (await clica('[data-act="cl-bebs"]', 'cl-bebs')) { await foto('cl-bebs'); await fecha(); }
  await vai('cloro'); if (await clica('[data-act="cl-locais"]', 'cl-locais')) { await foto('cl-locais'); await fecha(); }
  /* Apontamentos */
  await vai('apontamentos'); await foto('ap'); await medeLinha('ap');
  if (pre === 'n' && await clica('[data-act="tb-parte"]', 'ap-pd')) { await foto('ap-pd'); await fecha(); await vai('apontamentos'); }
  if (await clica('[data-act="ap-abre"], .tb tbody tr', 'ap-abre')) { await foto('ap-gv'); await fecha(); }
  await vai('apontamentos'); if (await clica('[data-act="ap-novo"]', 'ap-novo')) { await foto('ap-novo'); await fecha(); }
  await vai('apontamentos'); if (await clica('[data-act="ap-pareto"]', 'ap-pareto')) { await foto('ap-pareto'); await fecha(); }
  await vai('apontamentos'); if (await clica('[data-act="ap-setores"]', 'ap-setores')) { await foto('ap-setores'); await fecha(); }
  /* Auditoria */
  await vai('auditoria'); await foto('au'); await medeLinha('au');
  if (pre === 'n') { if (await clica('[data-act="tb-parte"]', 'au-pd')) { await foto('au-pd'); await fecha(); await vai('auditoria'); } if (await clica('[data-act="au-ag"]', 'au-ag')) { await foto('au-ag'); await fecha(); await vai('auditoria'); } }
  if (await clica('[data-act="au-rnc"], .tb tbody tr', 'au-rnc')) { await foto('au-rnc'); await medeLinha('au-rnc');
   if (await clica('#gv [data-act="au-nc"], .cs-ct [data-act="au-nc"]:not(.gv *)', 'au-nc')) { await foto('au-nc'); await fecha(); } }
  await vai('auditoria'); if (await clica('[data-act="au-abrir"]', 'au-abrir')) { await foto('au-abrir'); await fecha(); }
  await ctx.close(); }
 fs.writeFileSync(path.join(OUT, pre + '-info.json'), JSON.stringify(info, null, 1)); console.log('erros', er.length, er.slice(0, 5)); await b.close(); })();
