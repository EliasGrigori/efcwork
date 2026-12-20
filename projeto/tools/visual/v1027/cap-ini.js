/* Fotos do Início (varredura versão 2, ITENS 1027 em diante). App de verdade montado (igual ao no ar), dados INVENTADOS (semear-ini.js).
   Uso: NODE_PATH=$(npm root -g) node cap-ini.js <dist> <saida> [prefixo]   (PROP=1 carrega proposta-ini.js) */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const pre = PRE || 'h';
const sem = require(path.join(__dirname, 'semear-ini.js')), esp = (p, ms) => p.waitForTimeout(ms || 500);
(async () => { const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const er = [], info = {};
 for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) { const cel = vp === 'cel';
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
  const p = await ctx.newPage(); p.on('pageerror', e => er.push(vp + ' ' + e.message)); await p.route(/gstatic|fonts\.g|tile/, r => r.abort());
  await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const prop = async () => { if (process.env.PROP) { await p.addScriptTag({ path: path.join(__dirname, 'proposta-ini.js') }); await p.evaluate(() => render()); await esp(p, 300); } };
  await prop();
  const foto = async (n, full) => { await p.mouse.move(2, 2); await p.screenshot({ path: path.join(OUT, pre + '-' + n + '-' + vp + '.png'), fullPage: !!full }); };
  const fecha = async () => { for (let k = 0; k < 4; k++) { await p.keyboard.press('Escape'); await esp(p, 150); } const ds = await p.$('text=Descartar'); if (ds) { await ds.click(); await esp(p, 300); } };
  const vai = async r => { await fecha(); await p.evaluate(r => { location.hash = '#/' + r; }, r); await esp(p, 900); };
  const clica = async (sel, n) => { const e = await p.$(sel); if (!e) { info[vp + ' ' + n] = 'sem ' + sel; return false; } try { await e.click({ timeout: 3000 }); } catch (x) { info[vp + ' ' + n] = 'não deu para tocar ' + sel; return false; } await esp(p, 800); return true; };
  const mede = async n => { info[vp + ' ' + n] = await p.evaluate(() => { const R = x => { const r = x.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); };
    return { h1: (document.querySelector('.cs-ph h1') || {}).textContent, bts: [...document.querySelectorAll('.cs-ph .bt, .cs-acts .bt')].map(x => x.textContent.trim().slice(0, 24) + ' ' + R(x)),
      meta: [...document.querySelectorAll('.cs-ph .cs-meta > *, .cs-ph p, .cs-ph small')].map(x => x.textContent.trim().slice(0, 40)), cx: [...document.querySelectorAll('.pn .hd em, .mo-atn, .mo-dia, .tf-gh em')].map(x => x.className + ':' + x.textContent.trim() + ' ' + getComputedStyle(x).backgroundColor + ' ' + getComputedStyle(x).borderTopWidth).slice(0, 12),
      lat: document.documentElement.scrollWidth > innerWidth + 1, alt: document.documentElement.scrollHeight }; }); };
  /* vazio (antes dos dados) */
  await vai('inicio'); await foto('vazio', true); await mede('vazio');
  await p.evaluate(sem); await esp(p, 500);
  for (const r of ['coletas/amostras', 'almox/materiais', 'inspecoes/apontamentos', 'almox/materiais', 'documentos', 'inspecoes/apontamentos', 'qualidade']) await vai(r);
  await vai('inicio'); await foto('ini'); await foto('ini-tudo', true); await mede('ini');
  for (const [sel, n] of [['.mo-at', 'pn-at'], ['.tf-pn', 'pn-tf'], ['.mo-px', 'pn-px']]) { const e = await p.$(sel); if (e) { await p.mouse.move(2, 2); await e.screenshot({ path: path.join(OUT, pre + '-' + n + '-' + vp + '.png') }); } }
  if (await clica('[data-act="tf-abre"][data-id="t3"]', 'tf-gv')) { await foto('tf-gv'); await fecha(); }
  await vai('inicio'); if (await clica('[data-act="tf-nova"]', 'tf-nova')) { await foto('tf-nova');
    await p.evaluate(() => { S.fm.repete = 'semanal'; gvDesenha(true); }); await esp(p, 500); await foto('tf-rep');
    if (await p.$('#gv [data-act="fm-dica"]')) { await p.click('#gv [data-act="fm-dica"]'); await esp(p, 300); await foto('tf-rep-ab'); } await fecha(); }
  await vai('inicio'); if (await clica('.tf-pn [data-dd="tf:ver"], .tf-pn .dd-b, .tf-pn button.dd', 'tf-ver')) { await foto('tf-ver'); await fecha(); }
  await vai('inicio'); await p.evaluate(() => { S.tfVer = 'passei'; render(); }); await esp(p, 400); await foto('tf-passei'); await p.evaluate(() => { S.tfVer = 'minhas'; render(); });
  await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 500); await vai('inicio'); await foto('ini-esc'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 300);
  if (cel) { await vai('inicio'); await p.evaluate(() => scrollTo(0, 500)); await esp(p, 500); await foto('ini-rola'); }
  await ctx.close(); }
 fs.writeFileSync(path.join(OUT, pre + '-info.json'), JSON.stringify(info, null, 1)); console.log('erros', er.length, er.slice(0, 5)); await b.close(); })();
