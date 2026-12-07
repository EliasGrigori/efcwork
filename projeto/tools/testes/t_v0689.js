/* EFCwork v0.6.89 · cabeçalho padrão (ITENS 813 a 820) e congelamento em dois níveis (ITENS 821 a 827), aprovados pelo Elias em 07/12/2026.
   Confere no app de verdade, com dados INVENTADOS (cl_semente.js): sem legenda embaixo do nome; o que ela avisava fica atrás do ícone de informação;
   botões sempre na linha de baixo do nome, à direita, na mesma altura; abas na mesma altura em todas as abas; topo parado e só o que está abaixo
   das abas rola; título das colunas preso embaixo das abas; ferramentas da tabela somem ao rolar; no celular o caminho some e o nome encolhe;
   menu da coluna abre embaixo do título preso; Esc fecha o painel do ícone uma camada por vez.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0689.js   (EFC_DIST=<pasta>; CEL=1 celular; TELAS=<pasta> fotos) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const semear = require('./cl_semente.js');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), CEL = !!process.env.CEL, T = process.env.TELAS || '';
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome) => { if (T) { fs.mkdirSync(T, { recursive: true }); await esp(p, 300); await p.screenshot({ path: path.join(T, nome + (CEL ? '-cel' : '') + '.png') }); } };
const fim = async (b, er) => { await b.close(); if (er && er.length) { falhas++; console.log('  FALHA  erros no console: ' + er.slice(0, 3).join(' | ')); } console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1280, height: 760 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' });
  const p = await ctx.newPage(); const er = [];
  p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto('file://' + path.join(DIST, 'index.html') + '?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(semear); await esp(p, 1200);
  const vai = async h => { await p.evaluate(x => { location.hash = x; }, h); await esp(p, 800); await p.evaluate(() => window.scrollTo(0, 0)); await esp(p, 250); };
  console.log('Cabeçalho padrão e congelamento (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => { const v = VERSAO.split('.').map(Number); return v[0] > 0 || v[1] > 6 || (v[1] === 6 && v[2] >= 89); }), 'versão 0.6.89 ou seguinte');
  conf(await p.evaluate(() => typeof hpRectTh === 'function' && typeof hpPoe === 'function'), 'existe o módulo do cabeçalho padrão');

  /* geometria do cabeçalho de uma tela */
  const geo = () => p.evaluate(() => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), l: Math.round(b.left), r: Math.round(b.right), h: Math.round(b.height), vis: getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' }; };
    const bots = [...document.querySelectorAll('.cs-ct .cs-ph .cs-acts > *')].filter(x => getComputedStyle(x).display !== 'none').map(x => { const b = x.getBoundingClientRect(); return { t: Math.round(b.top), h: Math.round(b.height), r: Math.round(b.right) }; });
    const abas = document.querySelector('.cs-ct .cs-abas'), ab = abas ? abas.getBoundingClientRect() : null;
    return { h1: r('.cs-ct .cs-ph h1'), acts: r('.cs-ct .cs-ph .cs-acts'), meta: r('.cs-ct .cs-ph .cs-meta'), lg: r('.cs-ct .cs-ph .pg-lg'), ci: r('.cs-ct .cs-ph .ci-i'), bots, abasTop: ab ? Math.round(ab.top) : null, abasH: ab ? Math.round(ab.height) : null, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
  });

  for (const tema of ['claro', 'escuro']) {
    await p.evaluate(t => csTrocaTema(t), tema);
    const telas = ['#/coletas/agua', '#/coletas/amostras', '#/coletas/programacao', '#/coletas/envio', '#/coletas/cadastros'];
    const abasY = [];
    for (const h of telas) {
      await vai(h); const g = await geo(); const nome = h.split('/').pop() + ' (' + tema + ')';
      conf(!g.meta || !g.meta.vis || g.meta.h === 0, nome + ': sem legenda embaixo do nome');
      conf(!g.lg || !g.lg.vis, nome + ': sem legenda solta ao lado do nome');
      if (g.bots.length) {
        const todos = g.bots.every(x => Math.abs(x.t - g.bots[0].t) <= 1), baixo = g.h1 && g.bots[0].t >= g.h1.b - 2;
        conf(todos, nome + ': botões na mesma linha');
        conf(baixo, nome + ': botões na linha logo abaixo do nome');
        const dir = g.acts && Math.abs(Math.max(...g.bots.map(x => x.r)) - (CEL ? g.cw - 16 : g.acts.r)) <= 24;
        conf(dir, nome + ': botões encostados à direita');
        const alt = g.bots.filter(x => x.h > 20).map(x => x.h); conf(alt.every(x => Math.abs(x - alt[0]) <= 1), nome + ': botões com a mesma altura');
      }
      conf(g.sw <= g.cw + 1, nome + ': sem rolagem para o lado');
      if (g.abasTop !== null) abasY.push(g.abasTop);
      if (tema === 'escuro') await foto(p, 'cab-' + h.split('/').pop());
    }
    conf(abasY.length >= 3 && abasY.every(y => Math.abs(y - abasY[0]) <= 2), 'abas de Coletas na mesma altura em todas as telas (' + tema + '): ' + abasY.join(','));
  }

  /* ícone de informação e painel */
  await p.evaluate(t => csTrocaTema(t), 'claro'); await vai('#/coletas/agua');
  const temIc = await p.evaluate(() => !!document.querySelector('.cs-ct .cs-ph .ci-i'));
  if (temIc) {
    await p.click('.cs-ct .cs-ph .ci-i'); await esp(p, 400);
    conf(await p.evaluate(() => !!document.querySelector('.ci-pn')), 'o ícone abre o painel com o aviso');
    await foto(p, 'cab-painel');
    await p.keyboard.press('Escape'); await esp(p, 350);
    conf(await p.evaluate(() => !document.querySelector('.ci-pn') && location.hash === '#/coletas/agua'), 'Esc fecha só o painel, sem sair da tela');
  } else conf(true, 'Água sem aviso para mostrar (nenhum ícone)');

  /* congelamento nível 1: topo parado, só o de baixo rola */
  await vai('#/coletas/amostras');
  const alt = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  conf(alt > 200, 'a página da tabela rola inteira (sobram ' + alt + ' px para rolar)');
  conf(await p.evaluate(() => { const w = document.querySelector('.cs-ct .tb-w'); return !w || w.scrollHeight <= w.clientHeight + 2; }), 'a tabela não rola por dentro');
  const antes = await p.evaluate(() => { const h = document.querySelector('.hp-cab .cs-ph h1'), a = document.querySelector('.hp-cab .cs-abas'); return { h: h && Math.round(h.getBoundingClientRect().top), a: a && Math.round(a.getBoundingClientRect().top) }; });
  await p.evaluate(() => window.scrollTo(0, 420)); await esp(p, 500);
  const dep = await p.evaluate(() => {
    const h = document.querySelector('.hp-cab .cs-ph h1'), a = document.querySelector('.hp-cab .cs-abas') || document.querySelector('.hp-cab .cs-abas-l'), bc = document.querySelector('.hp-cab .cs-bc'), ac = document.querySelector('.hp-cab .cs-acts');
    const b = x => x && Math.round(x.getBoundingClientRect().bottom), vis = x => x && getComputedStyle(x).opacity !== '0' && x.getBoundingClientRect().height > 2;
    return { hTop: h && Math.round(h.getBoundingClientRect().top), aBot: b(a), acts: !!ac && ac.getBoundingClientRect().height > 10, bc: !!vis(bc), rolou: document.documentElement.classList.contains('hp-rolou'), th: !!document.querySelector('.hp-th.on'), fer: (() => { const f = document.querySelector('.cs-ct .cs-fer, .cs-ct .tb-bar'); return f ? Math.round(f.getBoundingClientRect().bottom) : null; })() };
  });
  conf(dep.acts, 'botões continuam à vista depois de rolar');
  conf(dep.rolou, 'a página entra no modo rolado (topo parado)');
  conf(CEL ? !dep.bc : true, CEL ? 'no celular o caminho some ao rolar' : 'no PC o caminho fica como está');
  conf(dep.hTop !== null && antes.h !== null && (CEL ? dep.hTop <= antes.h : Math.abs(dep.hTop - antes.h) <= 2), 'o nome fica no alto' + (CEL ? ' (encolhido no celular)' : ' no mesmo lugar'));
  conf(dep.th, 'o título das colunas ficou preso embaixo das abas');
  conf(dep.fer === null || dep.fer < 0 || dep.fer < dep.aBot + 2, 'as ferramentas da tabela (+, colunas, planilha, imprimir) saíram de cena');
  await foto(p, 'cong-rolado');

  /* menu da coluna abre embaixo do título preso (toque de verdade na seta do título preso) */
  const seta = await p.$('.hp-th.on .tb-hm');
  conf(!!seta, 'o título preso tem a seta do menu da coluna');
  if (seta) { if (CEL) await seta.tap(); else await seta.click(); }
  await esp(p, 500);
  const pos = await p.evaluate(() => { const m = document.querySelector('.tb-mn'), c = document.querySelector('.hp-th.on'); return { menu: m ? Math.round(m.getBoundingClientRect().top) : null, th: c ? Math.round(c.getBoundingClientRect().bottom) : (document.querySelector('.hp-in') ? Math.round(document.querySelector('.hp-in').getBoundingClientRect().bottom) : 0) }; });
  conf(pos.menu !== null, 'tocar na seta do título preso abre o menu da coluna');
  conf(pos.menu !== null && (CEL || pos.menu >= pos.th - 4), CEL ? 'no celular o menu abre como folha de baixo' : 'o menu abre embaixo do título preso, sem cortar (menu ' + pos.menu + ', título ' + pos.th + ')');
  await foto(p, 'cong-menu');
  await p.keyboard.press('Escape'); await esp(p, 350);
  conf(await p.evaluate(() => !document.querySelector('.tb-mn') && location.hash === '#/coletas/amostras'), 'Esc fecha só o menu, sem sair da tela');

  /* voltar ao alto: tudo volta ao tamanho cheio */
  await p.evaluate(() => window.scrollTo(0, 0)); await esp(p, 500);
  conf(await p.evaluate(() => !document.documentElement.classList.contains('hp-rolou') && !document.querySelector('.hp-th.on')), 'no alto da página o topo volta inteiro e o título preso some');

  /* outras páginas também têm o topo parado */
  for (const h of ['#/inicio', '#/almoxarifado/materiais', '#/documentos', '#/pessoas']) {
    await vai(h);
    const ok1 = await p.evaluate(() => { const c = document.querySelector('.cs-main > .cs-ct > .hp-cab'); return c ? getComputedStyle(c).position === 'sticky' : null; });
    conf(ok1 !== false, h + ': topo parado (sticky) ou página sem cabeçalho');
    const g = await geo(); conf(g.sw <= g.cw + 1, h + ': sem rolagem para o lado');
  }

  fim(b, er);
})().catch(e => { console.error(e); process.exit(2); });
