/* Fotos de Rateios (varredura versão 2, ITENS 1034 em diante). App de verdade montado, dados INVENTADOS (semear-rat.js).
   Uso: NODE_PATH=$(npm root -g) node cap-rat.js <dist> <saida> [prefixo]   (PROP=1 carrega proposta-rat.js) */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const pre = PRE || 'h';
const sem = require(path.join(__dirname, 'semear-rat.js')), esp = (p, ms) => p.waitForTimeout(ms || 500);
(async () => { const b = await chromium.launch({ args: ['--lang=pt-BR'] }); const er = [], info = {};
 for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) { const cel = vp === 'cel';
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, deviceScaleFactor: 2, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
  const p = await ctx.newPage(); p.on('pageerror', e => er.push(vp + ' ' + e.message)); await p.route(/gstatic|fonts\.g|tile/, r => r.abort());
  await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  if (process.env.PROP) { await p.addScriptTag({ path: path.join(__dirname, 'proposta-rat.js') }); }
  const foto = async (n, full) => { await p.mouse.move(2, 2); await p.screenshot({ path: path.join(OUT, pre + '-' + n + '-' + vp + '.png'), fullPage: !!full }); };
  const fecha = async () => { for (let k = 0; k < 4; k++) { await p.keyboard.press('Escape'); await esp(p, 150); } const ds = await p.$('text=Descartar'); if (ds) { await ds.click(); await esp(p, 300); } };
  const vai = async r => { await fecha(); await p.evaluate(r => { location.hash = '#/' + r; }, r); await esp(p, 900); };
  const clica = async (sel, n) => { const e = await p.$(sel); if (!e) { info[vp + ' ' + n] = 'sem ' + sel; return false; } try { await e.click({ timeout: 3000 }); } catch (x) { info[vp + ' ' + n] = 'não deu para tocar ' + sel; return false; } await esp(p, 800); return true; };
  const mede = async n => { info[vp + ' ' + n] = await p.evaluate(() => { const R = x => { const r = x.getBoundingClientRect(); return Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height); };
    return { h1: (document.querySelector('.cs-ph h1') || {}).textContent, bts: [...document.querySelectorAll('.cs-ct .bt')].slice(0, 12).map(x => (x.textContent.trim() || x.getAttribute('aria-label') || '').slice(0, 24) + ' ' + R(x)),
      lat: document.documentElement.scrollWidth > innerWidth + 1, vz: (document.querySelector('.vazio') || {}).textContent }; }); };
  await vai('rateios'); await foto('vazio'); await mede('vazio');
  await p.evaluate(sem); await esp(p, 700);
  await vai('rateios'); await foto('rt'); await foto('rt-tudo', true); await mede('rt');
  if (pre === 'n' && await clica('[data-act="tb-parte"]', 'parte')) { await foto('rt-pd'); await fecha(); await vai('rateios'); }
  if (pre === 'n') { await p.evaluate(() => { tbPdEscolhe('rt-lista', '*'); }); await esp(p, 500); await foto('rt-todos'); await p.evaluate(() => { tbPdEscolhe('rt-lista', 'pend'); }); await esp(p, 400); }
  if (await clica('.cs-ct .tb-t tbody tr', 'linha')) { await foto('rt-gv'); await fecha(); await vai('rateios'); }
  if (await clica('[data-act="rt-emitir"]', 'emitir')) { await foto('em'); await foto('em-tudo', true);
    if (pre === 'n') { if (await clica('#gv .rt-gh [data-act="fm-dica"]', 'os-dica')) await foto('em-os'); if (await clica('#gv .gv-cab [data-act="gv-aj"]', 'aj')) { await foto('em-aj'); await clica('#gv .gv-cab [data-act="gv-aj"]', 'aj2'); } }
    await p.evaluate(() => { S.fm.alvo = 'escolher'; gvDesenha(true); }); await esp(p, 500); await foto('em-esc');
    await p.evaluate(() => { S.fm.de = 'cal'; S.fm.alvo = 'todas'; S.fm.sel = {}; gvDesenha(true); }); await esp(p, 500); await foto('em-cal'); await fecha(); }
  await p.evaluate(() => csTrocaTema('escuro')); await esp(p, 400); await vai('rateios'); await foto('rt-esc'); await p.evaluate(() => csTrocaTema('claro')); await esp(p, 300);
  await ctx.close(); }
 fs.writeFileSync(path.join(OUT, pre + '-info.json'), JSON.stringify(info, null, 1)); console.log('erros', er.length, er.slice(0, 5)); await b.close(); })();
