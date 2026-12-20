/* EFCwork v0.6.102 · Rateios, varredura versão 2 (ITENS 1034 a 1038), aprovados pelo Elias em 20/12/2026.
   App de verdade (?demo=1) com dados INVENTADOS (tools/visual/v1034/semear-rat.js: só nomes e textos de teste). PC e celular.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v06102.js   (EFC_DIST=<pasta>) */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist');
const sem = require(path.join(RAIZ, 'tools', 'visual', 'v1034', 'semear-rat.js'));
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
(async () => {
  const b = await chromium.launch();
  for (const cel of [false, true]) { const q = cel ? ' (celular)' : ' (PC)';
    const ctx = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true });
    const p = await ctx.newPage(); const er = [];
    p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
    await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    await p.goto('file://' + path.join(DIST, 'index.html') + '?demo=1'); await esp(p, 600);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    if (!cel) conf(await p.evaluate(() => VERSAO.localeCompare('0.6.102', 'en', { numeric: true }) >= 0), 'versão 0.6.102 ou seguinte');
    await p.evaluate(sem); await esp(p, 500);
    const vai = async r => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 120); } const d = await p.$('text=Descartar'); if (d) { await d.click(); await esp(p, 300); } await p.evaluate(r => { location.hash = '#/' + r; }, r); await esp(p, 900); };
    const ids = () => p.evaluate(() => [...document.querySelectorAll('.cs-ct .tb-t tbody tr[data-id]')].map(e => e.dataset.id));
    await vai('rateios');
    conf(await p.evaluate(() => (document.querySelector('.cs-ph h1') || {}).textContent.trim().startsWith('Rateios')), 'ITEM 1038: o nome da página é "Rateios"' + q);
    const bt = await p.evaluate(() => { const a = document.querySelector('.cs-ct [data-act="tb-parte"]'); return a ? a.textContent.trim() : null; });
    conf(bt === 'Pendentes', 'ITEM 1034: o botão das partes no começo da barra abre em Pendentes (' + bt + ')' + q);
    let l = await ids(); conf(l.length === 6 && l.indexOf('c:c4') < 0 && l.indexOf('c:c6') < 0, 'ITEM 1034: Pendentes mostra só as 6 pendentes' + q);
    await p.click('.cs-ct [data-act="tb-parte"]'); await esp(p, 400);
    const li = await p.evaluate(() => [...document.querySelectorAll('.tb-pdd li')].map(x => x.textContent.trim()));
    conf(li.length === 4 && /Pendentes6/.test(li[0]) && /Com solicitação3/.test(li[1]) && /Canceladas1/.test(li[2]) && /Todos10/.test(li[3]), 'ITEM 1034: a lista tem as 3 partes e Todos com os números ' + JSON.stringify(li) + q);
    await p.click('.tb-pdd li[data-v="canc"]'); await esp(p, 500);
    l = await ids(); conf(l.length === 1 && l[0] === 'c:c6', 'ITEM 1034: Canceladas mostra só a cancelada' + q);
    await vai('inicio'); await vai('rateios');
    conf(await p.evaluate(() => document.querySelector('.cs-ct [data-act="tb-parte"]').textContent.trim()) === 'Canceladas', 'ITEM 1034: volta na última parte escolhida' + q);
    await p.evaluate(() => tbPdEscolhe('rt-lista', '*')); await esp(p, 400); l = await ids(); conf(l.length === 10, 'ITEM 1034: Todos mostra as 10 linhas como antes' + q);
    conf(await p.evaluate(() => !(TB['rt-lista'].filtros || []).some(f => f.k === 'si')), 'ITEM 1034: o filtro Situação saiu' + q);
    await p.evaluate(() => tbPdEscolhe('rt-lista', 'pend')); await esp(p, 400);
    /* Emitir */
    await p.click('[data-act="rt-emitir"]'); await esp(p, 700);
    const f1 = await p.evaluate(() => { const g = document.getElementById('gv'), h = [...g.querySelectorAll('.gv-h')].find(x => /O\.S das remessas/.test(x.textContent)), d = h && h.nextElementSibling;
      return { av: [...g.querySelectorAll('.fm-av')].map(x => x.textContent), ico: !!(h && h.querySelector('[data-act="fm-dica"]')), esc: !!d && d.classList.contains('fm-dica') && d.hidden && /remessas ainda estão sem O\.S/.test(d.textContent), aj: !!g.querySelector('.gv-cab [data-act="gv-aj"]'), ajTx: (g.querySelector('.gv-aj') || {}).textContent || '' }; });
    conf(f1.ico && f1.esc, 'ITEM 1035: a nota da O.S fica atrás do ícone ao lado do passo 3' + q);
    conf(!f1.av.some(t => /remessa|Com a solicitação emitida/.test(t)), 'ITEM 1035 e 1036: as notas não ficam mais no corpo' + q);
    conf(f1.aj && /as amostras ficam encerradas/.test(f1.ajTx), 'ITEM 1036: a nota do fim no ícone ao lado do título' + q);
    await p.click('#gv .gv-h [data-act="fm-dica"]'); await esp(p, 200);
    conf(await p.evaluate(() => { const d = [...document.querySelectorAll('#gv .fm-dica')].find(x => /remessas/.test(x.textContent)); return !!d && !d.hidden; }), 'ITEM 1035: tocar no ícone mostra a nota' + q);
    await p.click('#gv .gv-h [data-act="fm-dica"]'); await esp(p, 200);
    conf(await p.evaluate(() => [...document.querySelectorAll('#gv .fm-dica')].find(x => /remessas/.test(x.textContent)).hidden), 'ITEM 1035: tocar de novo esconde' + q);
    await p.evaluate(() => { S.fm.de = 'cal'; S.fm.alvo = 'todas'; S.fm.sel = {}; gvDesenha(true); }); await esp(p, 400);
    conf(await p.evaluate(() => /a calibração fica encerrada/.test((document.querySelector('#gv .gv-aj') || {}).textContent || '')), 'ITEM 1036: na Calibração, a nota dela no ícone' + q);
    await p.evaluate(() => { S.fm.de = 'ca'; S.fm.alvo = 'escolher'; S.fm.sel = {}; gvDesenha(true); }); await esp(p, 400);
    const r = await p.evaluate(() => { const it = [...document.querySelectorAll('#gv .rt-pkl .fm-pki')].find(x => /Talhão Teste 03/.test(x.textContent)); if (!it) return null; const b = it.querySelector('b'); return { inteiro: b.scrollWidth <= b.clientWidth + 1, ws: getComputedStyle(b).whiteSpace }; });
    conf(r && (cel ? r.inteiro && r.ws === 'normal' : r.ws === 'nowrap'), 'ITEM 1037: ' + (cel ? 'no celular, o nome inteiro' : 'no PC não muda') + ' ' + JSON.stringify(r));
    conf(er.length === 0, 'sem erros na página' + q + (er.length ? ' ' + er.slice(0, 3).join(' | ') : ''));
    await ctx.close();
  }
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})();
