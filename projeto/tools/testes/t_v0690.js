/* EFCwork v0.6.90 · varredura versão 2 · Almoxarifado (ITENS 828 a 840), aprovados pelo Elias em 07/12/2026.
   Confere no app de verdade, com dados INVENTADOS (tools/visual/v0828/semear-alm.js): Painel e Calibração sem as caixinhas de número (os números
   no ícone de informação), aviso do Painel sem caixa, ícone próprio da calibração, números e listas das janelas sem caixinha, texto pequeno da
   janela na linha da situação, − e + quadrados, Lote numa linha, confirmar com a bolinha, Conversa com enviar de ícone e a ajuda no ícone,
   rótulos da janelinha com maiúscula e "Valor em estoque", textos sem "(s)".
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0690.js   (EFC_DIST=<pasta>; CEL=1 celular) */
const { chromium } = require('playwright');
const path = require('path');
const semear = require('../visual/v0828/semear-alm.js');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), CEL = !!process.env.CEL;
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const fim = async (b, er) => { await b.close(); if (er && er.length) { falhas++; console.log('  FALHA  erros no console: ' + er.slice(0, 3).join(' | ')); } console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' });
  const p = await ctx.newPage(); const er = [];
  p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto('file://' + path.join(DIST, 'index.html') + '?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(semear); await esp(p, 1200);
  const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 100); } };
  const vai = async h => { await fecha(); await p.evaluate(x => { location.hash = x; }, h); await esp(p, 800); await p.evaluate(() => window.scrollTo(0, 0)); await esp(p, 250); };
  const toca = async sel => { const el = await p.$(sel); if (!el) return false; if (CEL) await el.tap(); else await el.click(); await esp(p, 400); return true; };
  const info = () => p.evaluate(() => [...document.querySelectorAll('.cs-ct .ci-pn > div')].map(d => ({ rot: (d.querySelector('span') || {}).textContent || '', val: (d.querySelector('b') || {}).textContent || '', c: d.className })));
  console.log('Almoxarifado, varredura versão 2 (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => { const v = VERSAO.split('.').map(Number); return v[0] > 0 || v[1] > 6 || (v[1] === 6 && v[2] >= 90); }), 'versão 0.6.90 ou seguinte');

  /* 828 e 829 · Painel */
  await vai('#/almox/painel');
  conf(await p.evaluate(() => !document.querySelector('.cs-ct .al-kps') && !document.querySelector('.cs-ct .kps')), '828 Painel sem as caixinhas de número');
  conf(await toca('.cs-ct .ci-i'), '828 Painel tem o ícone de informação');
  let ls = await info();
  const acha = (l, r) => l.find(x => x.rot === r) || {};
  conf(acha(ls, 'Itens ativos').val === '12', '828 ícone: Itens ativos 12');
  conf(acha(ls, 'Pedem atenção').val === '5' && /wa/.test(acha(ls, 'Pedem atenção').c), '828 ícone: Pedem atenção 5, em amarelo');
  conf(acha(ls, 'Calibrações vencidas ou a vencer').val === '3' && /cr/.test(acha(ls, 'Calibrações vencidas ou a vencer').c), '828 ícone: Calibrações vencidas ou a vencer 3, em vermelho');
  conf(/^R\$ [\d.]+,\d\d$/.test(acha(ls, 'Valor em estoque').val) && /ci-tt/.test(acha(ls, 'Valor em estoque').c) && ls[ls.length - 1].rot === 'Valor em estoque', '828 ícone: Valor em estoque por último, só o valor');
  await p.keyboard.press('Escape'); await esp(p, 200);
  conf(await p.evaluate(() => !document.querySelector('.ci-pn')), '828 Esc fecha a janelinha');
  const av = await p.evaluate(() => { const a = document.querySelector('.cs-ct .al-aviso:not(.cg-av)'); if (!a) return null; const s = getComputedStyle(a); return { bw: s.borderTopWidth, bg: s.backgroundColor, t: a.textContent }; });
  conf(av && av.bw === '0px' && /rgba\(0, 0, 0, 0\)|transparent/.test(av.bg) && /lote vencendo/.test(av.t), '829 aviso do Painel sem caixa (só o letreiro)');

  /* 830 e 840 · Calibração */
  await vai('#/almox/calibracao');
  conf(await p.evaluate(() => !document.querySelector('.cs-ct .kps')), '830 Calibração sem as caixinhas de número');
  conf(await p.evaluate(() => /3 equipamentos precisam de calibração\./.test(document.querySelector('.cs-ct .vazio').textContent) && !/\(s\)/.test(document.querySelector('.cs-ct').textContent)), '840 "3 equipamentos precisam de calibração." sem "(s)"');
  await toca('.cs-ct .ci-i'); ls = await info();
  conf(acha(ls, 'Vencidas ou sem calibração').val === '2' && /cr/.test(acha(ls, 'Vencidas ou sem calibração').c), '830 ícone: Vencidas ou sem calibração 2, em vermelho');
  conf(acha(ls, 'A vencer em 60 dias').val === '1', '830 ícone: A vencer em 60 dias 1');
  conf(acha(ls, 'Solicitações em andamento').val === '0', '830 ícone: Solicitações em andamento 0');
  conf(acha(ls, 'Precisam e não estão em solicitação').val === '3', '830 ícone: Precisam e não estão em solicitação 3');
  conf(ls.some(x => /Solicitada → cotação/.test(x.rot)), '830 ícone: os passos da calibração continuam');
  await p.keyboard.press('Escape'); await esp(p, 200);

  /* 831 · ícone da calibração */
  const MED = await p.evaluate(() => ic('med'));
  conf(/M3\.5 17a8\.5/.test(MED) && !/M4\.2 4\.2l2\.1/.test(MED), '831 existe o ícone mostrador (med), diferente do sol');
  await vai('#/almox/equipamentos');
  conf(await p.evaluate(() => { const a = document.querySelector('.cs-ct a[href="#/almox/calibracao"] svg'); return !!a && /M3\.5 17a8\.5/.test(a.innerHTML); }), '831 botão Calibração com o mostrador');
  conf(await p.evaluate(() => ![...document.querySelectorAll('.cs-ct svg.ic')].some(s => /M4\.2 4\.2l2\.1/.test(s.innerHTML))), '831 nada parecido com o sol na tela de Equipamentos');
  await p.evaluate(() => alAbreEq('e1')); await esp(p, 700);
  conf(await p.evaluate(() => { const s = [...document.querySelectorAll('#gv svg.ic')]; return s.length && !s.some(x => /M4\.2 4\.2l2\.1/.test(x.innerHTML)) && /Pedir calibração/.test(document.querySelector('#gv .gv-pe').textContent); }), '831 janela do equipamento e Pedir calibração com o mostrador');
  conf(await p.evaluate(() => document.querySelector('#gv .gv-det') && document.querySelector('#gv .gv-det').textContent === 'Equipamento · EQ-01'), '833 "Equipamento · EQ-01" inteiro na linha da situação');

  /* 837 · Conversa */
  conf(await p.evaluate(() => { const b = document.querySelector('#gv [data-act="cv-env"]'); return !!b && !!b.querySelector('svg') && !/Enviar/.test(b.textContent) && b.getAttribute('aria-label') === 'Enviar'; }), '837 enviar é um botão de ícone');
  conf(await p.evaluate(() => { const b = document.querySelector('#gv [data-act="cv-env"]'), t = document.querySelector('#gv #cv-tx'); if (!b || !t) return false; const r1 = b.getBoundingClientRect(), r2 = t.getBoundingClientRect(); return Math.abs(r1.width - r1.height) <= 1 && r1.left >= r2.right && Math.abs(r1.bottom - r2.bottom) <= 2; }), '837 o botão fica ao lado do campo, quadrado');
  conf(await p.evaluate(() => { const g = document.querySelector('#gv'); return !/Ninguém mais está nesta conversa|Nenhuma mensagem ainda/.test(g.textContent) || [...g.querySelectorAll('.cv-aj')].every(x => x.hidden); }), '837 sem os textos de explicação na tela');
  await p.evaluate(() => { const c = document.querySelector('#gv .gv-corpo'); if (c) c.scrollTop = c.scrollHeight; }); await esp(p, 200);
  await toca('#gv [data-act="cv-aj"]');
  conf(await p.evaluate(() => { const a = document.querySelector('#gv .cv-aj'); return a && !a.hidden && a.getBoundingClientRect().height > 0 && /@/.test(a.textContent); }), '837 o ícone de informação mostra a explicação');
  await toca('#gv [data-act="cv-aj"]');
  conf(await p.evaluate(() => document.querySelector('#gv .cv-aj').hidden), '837 tocar de novo esconde a explicação');
  await p.fill('#gv #cv-tx', 'oi @'); await esp(p, 200);

  /* 832, 833, 838 · janela do material e da solicitação */
  await vai('#/almox/materiais'); await p.evaluate(() => alAbreItem('i6')); await esp(p, 700);
  conf(await p.evaluate(() => { const d = [...document.querySelectorAll('#gv .gv-kv > div')]; return d.length === 3 && d.every(x => getComputedStyle(x).borderTopWidth === '0px' && /rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(x).backgroundColor)) && getComputedStyle(d[1]).borderLeftWidth === '1px'; }), '832 números da janela sem caixinha, com a linha fina entre eles');
  conf(await p.evaluate(() => { const s = document.querySelector('#gv .gv-tx > small'), d = document.querySelector('#gv .gv-det'), h = document.querySelector('#gv .gv-tx h2'); return s && s.textContent === '' && d && d.textContent === 'Material · código MT-006' && d.getBoundingClientRect().top >= h.getBoundingClientRect().bottom - 1 && d.scrollWidth <= d.clientWidth + 1; }), '833 texto pequeno inteiro, embaixo do título');
  conf(await p.evaluate(() => { const l = document.querySelector('#gv .gv-lote'); if (!l) return false; const s = getComputedStyle(l); return s.borderLeftWidth === '0px' && s.borderBottomWidth === '1px'; }), '838 lotes em linhas com divisória, sem caixinha');
  await vai('#/almox/solicitacoes'); await p.evaluate(() => alAbreSol('s1')); await esp(p, 700);
  conf(await p.evaluate(() => { const l = [...document.querySelectorAll('#gv .gv-lote')]; return l.length === 2 && l.every(x => getComputedStyle(x).borderLeftWidth === '0px'); }), '838 itens da solicitação em linhas');
  conf(await p.evaluate(() => /^Solicitação/.test(document.querySelector('#gv .gv-det').textContent)), '833 "Solicitação · data" na linha da situação');

  /* 834, 835, 836 · formulário de saída */
  await vai('#/almox/materiais'); await p.evaluate(() => lcNovaSaida('i1')); await esp(p, 700);
  const ps = await p.evaluate(() => { const bs = [...document.querySelectorAll('#gv .fm-passo .bt.ic-so')].map(b => b.getBoundingClientRect()), c = document.querySelector('#gv .fm-passo').closest('.fm-c').getBoundingClientRect(), u = document.querySelector('#gv .fm-passo').getBoundingClientRect(); return { bs: bs.map(r => [Math.round(r.width), Math.round(r.height)]), cab: u.right <= c.right + 1 }; });
  conf(ps.bs.length === 2 && ps.bs.every(([w, h]) => Math.abs(w - h) <= 1 && h >= 34), '834 − e + quadrados, da altura do campo (' + JSON.stringify(ps.bs) + ')');
  conf(ps.cab, '834 a quantidade cabe no espaço dela (não invade o Lote)');
  const lt = await p.evaluate(() => { const f = document.querySelector('#gv .fm-fixo'), c = f && f.closest('.fm-c'); return f ? { t: f.textContent, h: f.getBoundingClientRect().height, dica: (c.querySelector('.fm-r small') || {}).textContent || '', bs: getComputedStyle(f).borderTopStyle } : null; });
  conf(lt && lt.t === 'L2400 · 7 L' && lt.bs === 'solid' && lt.h <= 44, '835 Lote numa linha: "L2400 · 7 L", borda igual aos campos');
  conf(lt && /^vence \d\d\/\d\d\/\d{4}$/.test(lt.dica), '835 a validade fica ao lado do nome do campo');
  conf(await p.evaluate(() => { const b = document.querySelector('#gv .gv-pe .bt.pr'); return !!b && !!b.querySelector('svg') && /Registrar saída/.test(b.textContent); }), '836 "Registrar saída" com a bolinha e o ícone');
  await vai('#/almox/materiais'); await p.evaluate(() => lcNovaEntrada('i2')); await esp(p, 700);
  conf(await p.evaluate(() => document.querySelector('#gv .gv-det').textContent === 'Entrada · 1 item'), '840 "Entrada · 1 item" (sem "item(ns)")');
  conf(await p.evaluate(() => !!document.querySelector('#gv .gv-pe .bt.pr svg')), '836 "Registrar entrada" com a bolinha e o ícone');

  /* 839 · janelinha de Materiais */
  await vai('#/almox/materiais'); await toca('.cs-ct .ci-i'); ls = await info();
  conf(ls[0] && ls[0].rot === 'Itens ativos', '839 "Itens ativos" com maiúscula');
  conf(acha(ls, 'Valor em estoque').val && !/em estoque/.test(acha(ls, 'Valor em estoque').val) && !ls.some(x => x.rot === 'Total'), '839 "Valor em estoque" em vez de "Total … em estoque"');
  await p.keyboard.press('Escape'); await esp(p, 200);

  /* sem rolar para o lado nas telas do Almoxarifado */
  for (const a of ['painel', 'materiais', 'movimentacoes', 'solicitacoes', 'equipamentos', 'calibracao', 'contagem']) { await vai('#/almox/' + a); conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado em ' + a); }
  await fim(b, er);
})();
