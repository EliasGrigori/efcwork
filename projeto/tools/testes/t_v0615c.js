/* EFCwork · suíte da v0.6.15 (parte 2 aprovada em 14/11 12:50): ITEM 16 esqueleto, 17 gota, 18 sino;
   pedidos do Elias nos comentários: rolagem só na tabela com o cabeçalho congelado (PC; trocado na v0.6.89 pelo congelamento em dois níveis), total sem caixas, título entra também ao trocar de aba.
   Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0615c.js */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..'), URL = 'file://' + path.join(RAIZ, 'dist', 'index.html') + '?demo=1';
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
async function entra(b, w, h) {
  const cel = w < 600, p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza' })).newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await p.waitForTimeout(500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await p.waitForTimeout(700);
  await p.evaluate(async () => { const C = Data.col.bind(Data), h = hojeISO(); await C('sv2_cfg').set('coletas', { labs: ['IBRA'] });
    for (let i = 0; i < 40; i++) await C('sv2_coletas').set('c' + i, { tipo: i % 2 ? 'SOLO' : 'FOLHA', data: addDias(h, -i), talhao: 'RU' + (10 + i % 9) + 'TAI24', analiseNome: 'Análise ' + i, lab: 'IBRA', valor: 100 + i, situacao: 'ativa', coletor: 'Equipe A', criadoEm: nowISO() }); });
  await p.waitForTimeout(400); return p;
}
(async () => {
  const b = await chromium.launch();
  const p = await entra(b, 1280, 800);
  console.log('ITEM 16 · esqueleto');
  conf(await p.evaluate(() => S._carga === 0), 'depois que tudo carregou, nada fica "carregando" (S._carga = 0)');
  await p.evaluate(() => { location.hash = '#/coletas/amostras'; }); await p.waitForTimeout(700);
  await p.evaluate(() => { S._guard = S.coletas; S.coletas = []; S._carga++; render(); });
  let e = await p.evaluate(() => ({ esq: document.querySelectorAll('tr.tb-esq').length, vz: !!document.querySelector('.tb-vz'), cont: document.querySelector('.tb-cont').textContent, pe: '', tot: document.querySelector('.cs-meta .tb-tp') ? 'visivel' : 'hidden' }));
  conf(e.esq === 6 && !e.vz, 'enquanto a lista não chegou: 6 linhas do esqueleto e nada de "Nada encontrado."');
  conf(e.cont === 'Carregando…' && e.tot === 'hidden', 'o contador diz "Carregando…" e o selo do total não aparece (v0.6.15: sem rodapé)');
  await p.evaluate(() => { S.coletas = S._guard; S._carga--; render(); });
  e = await p.evaluate(() => ({ esq: document.querySelectorAll('tr.tb-esq').length, l: document.querySelectorAll('.tb-t tbody tr[data-act]').length }));
  conf(e.esq === 0 && e.l > 0, 'quando os dados chegam, o esqueleto sai e as linhas aparecem');
  await p.evaluate(() => { const g = S.coletas; S.coletas = []; render(); S._t = g; });
  conf(await p.evaluate(() => !!document.querySelector('.tb-vz') && !document.querySelector('tr.tb-esq')), 'lista que chegou vazia continua dizendo "Nada encontrado." (sem esqueleto)');
  await p.evaluate(() => { S.coletas = S._t; render(); });
  /* v0.6.89 (ITENS 821 a 827, aprovados em 07/12/2026): a rolagem só na tabela foi trocada pelo congelamento em dois níveis:
     o topo (nome, botões, abas) fica parado, a página rola abaixo das abas e o título das colunas fica preso embaixo delas. */
  console.log('Congelamento em dois níveis (PC, v0.6.89)');
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => { const w = document.querySelector('.cs-ct .tb-w'), cab = document.querySelector('.cs-main > .cs-ct > .hp-cab'); return { dentro: w.scrollHeight > w.clientHeight + 2 || !!w.style.maxHeight, pag: document.documentElement.scrollHeight - innerHeight, fixa: !!cab && getComputedStyle(cab).position === 'sticky', velha: document.documentElement.classList.contains('pag-fixa') }; });
  conf(!r.dentro && r.pag > 0 && !r.velha, 'a tabela não rola por dentro: a página rola inteira (' + r.pag + ' px)');
  conf(r.fixa, 'nome, botões e abas ficam parados no alto');
  const th = await p.evaluate(async () => { const ab = document.querySelector('.hp-in').getBoundingClientRect().bottom; scrollTo(0, 400); await new Promise(r => setTimeout(r, 400)); const c = document.querySelector('.hp-th.on'), lin = document.querySelector('.hp-in').getBoundingClientRect().bottom; return { rol: scrollY, preso: !!c, enc: c ? Math.abs(c.getBoundingClientRect().top - lin) : 99 }; });
  conf(th.rol > 0 && th.preso && th.enc < 1, 'rolando a página, o título das colunas fica preso logo abaixo das abas');
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  console.log('Total sem caixas');
  const t = await p.evaluate(() => { const m = document.querySelector('.cs-meta .tb-tp'), o = document.querySelector('.cs-meta .cs-pl:not(.tb-tp)'); return { tem: !!m, fs: m && getComputedStyle(m).fontSize, fo: o ? getComputedStyle(o).fontSize : (m && getComputedStyle(m).fontSize), velho: !!document.querySelector('.tb-tots') }; });
  conf(t.tem && !t.velho, 'v0.6.15: o total saiu da barra e virou selo do cabeçalho');
  conf(t.fs === t.fo, 'o selo do total tem a mesma letra das outras pílulas do cabeçalho (' + t.fs + ')');
  console.log('ITEM 17 · gota e ITEM 18 · sino (CSS)');
  const css = await p.evaluate(() => { const s = [...document.styleSheets].flatMap(x => { try { return [...x.cssRules]; } catch (e) { return []; } }).map(r => r.cssText).join('\n'); return { gota: /cb-fluido::after\s*\{[^}]*animation:[^;]*cbBrilho[^;]*\b1\b/.test(s) && !/cbBrilho[^;]*\b2;/.test(s), sino: /\.fz-li\s*\{[^}]*min\(var\(--i\), 5\)/.test(s) }; });
  conf(css.gota, 'gota: o brilho passa uma vez só');
  conf(css.sino, 'sino: a sequência para no 6º aviso');
  console.log('Título entra também ao trocar de aba');
  await p.evaluate(() => { location.hash = '#/inspecoes/cloro'; }); await p.waitForTimeout(1600);
  const tt = await p.evaluate(async () => { document.querySelector('.cs-abas a[href="#/inspecoes/apontamentos"]').click(); await new Promise(r => setTimeout(r, 120)); const h = document.querySelector('.cs-ph h1'); return { fz: h.classList.contains('fz-tt'), sp: h.querySelectorAll('span').length }; });
  conf(tt.fz && tt.sp > 0, 'Cloro → Apontamentos: o título entra letra por letra, como entre áreas');
  await p.waitForTimeout(1500);
  conf(await p.evaluate(() => { const h = document.querySelector('.cs-ph h1'); return !h.classList.contains('fz-tt') && h.textContent === 'Apontamentos'; }), 'depois o título volta a ser texto simples');
  const igual = await p.evaluate(async () => { render(); await new Promise(r => setTimeout(r, 60)); return document.querySelector('.cs-ph h1').classList.contains('fz-tt'); });
  conf(!igual, 'redesenho sem trocar de aba não anima o título');
  conf(p._er.length === 0, 'sem erro de JavaScript no PC' + (p._er.length ? ': ' + p._er[0] : ''));
  await p.context().close();
  console.log('Celular');
  const c = await entra(b, 390, 844);
  await c.evaluate(() => { location.hash = '#/coletas/amostras'; }); await c.waitForTimeout(700);
  conf(await c.evaluate(() => !document.querySelector('.cs-ct .tb-w').style.maxHeight), 'no celular a página rola como antes (tabela sem altura própria)');
  conf(await c.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nada rola para o lado');
  conf(c._er.length === 0, 'sem erro de JavaScript no celular');
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas');
  process.exit(falhas ? 1 : 0);
})();
