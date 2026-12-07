/* EFCwork v0.6.88 · varredura "sem cara de IA" de Coletas (aprovada pelo Elias em 06/12/2026, ITENS 768 a 796).
   Confere as peças novas no app de verdade, com dados INVENTADOS (cl_semente.js): botões em pílula com relevo e bolinha,
   número na bolinha do canto, X avermelhado, relógio nos prazos da água, topo com o total inteiro e a janelinha abaixo da
   barra de cima, etiquetas com bolinha, abas com a peça, busca embaçada, destaque nas listas, segurar para confirmar com a
   ponta ondulada, linha do tempo fina, tabela afundada de ponta a ponta com largura de coluna, gaveta por cima no PC.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0688.js   (EFC_DIST=<pasta> testa outro app; CEL=1 celular; TELAS=<pasta> fotos) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const semear = require('./cl_semente.js');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), CEL = !!process.env.CEL, T = process.env.TELAS || '';
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome) => { if (T) { fs.mkdirSync(T, { recursive: true }); await esp(p, 300); await p.screenshot({ path: path.join(T, nome + (CEL ? '-cel' : '') + '.png') }); } };
const fim = async (b, n) => { await b.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1280, height: 860 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' });
  const p = await ctx.newPage(); const er = [];
  p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto('file://' + path.join(DIST, 'index.html') + '?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(semear); await esp(p, 1200);
  const vai = async h => { await p.evaluate(x => { location.hash = x; }, h); await esp(p, 800); };
  console.log('Varredura de Coletas (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => VERSAO) === '0.6.88', 'versão 0.6.88');
  const novo = await p.evaluate(() => typeof sgBotao === 'function' && typeof tpResume === 'function');
  conf(novo, 'existem as peças novas (segurar e topo)');
  if (!novo) return fim(b);

  for (const tema of ['claro', 'escuro']) {
    await p.evaluate(t => csTrocaTema(t), tema); await vai('#/coletas/agua');
    /* ITENS 782, 790, 791, 794 · Água: nomes curtos, número na bolinha do canto, relógio */
    const ag = await p.evaluate(() => {
      const q = s => document.querySelector('.cs-acts ' + s), cs = el => el && getComputedStyle(el);
      const env = q('[data-act="co-env"]'), pend = q('[data-act="ag-pend"]'), nova = q('[data-act="ag-nova"]'), cfg = q('[data-act="ag-cfg"]');
      const bots = [...document.querySelectorAll('.cs-acts>.bt')], alt = bots.map(x => Math.round(x.getBoundingClientRect().height)), topo = bots.map(x => Math.round(x.getBoundingClientRect().top));
      const bol = [...document.querySelectorAll('.cs-acts>.bt:not(.ic-so)>.ic')].map(x => Math.round(x.getBoundingClientRect().width));
      return { envTxt: env && env.textContent.trim(), envBdg: env && env.querySelector('.cs-bdg') && env.querySelector('.cs-bdg').textContent, envTit: env && (env.title || env.getAttribute('data-mo-tt')),
        pendIc: pend && pend.classList.contains('ic-so'), pendBdg: pend && !!pend.querySelector('.cs-bdg'), pendTit: pend && (pend.title || pend.getAttribute('data-mo-tt')),
        nova: nova && nova.textContent.trim(), novaTit: nova && (nova.title || nova.getAttribute('data-mo-tt')), rel: cfg && (() => { const d = document.createElement('div'); d.innerHTML = ic('relogio'); return cfg.querySelector('svg').innerHTML === d.firstChild.innerHTML; })(),
        raio: cs(nova) && parseFloat(cs(nova).borderTopLeftRadius), depois: cs(nova) && getComputedStyle(nova, '::after').display,
        bolIc: nova && getComputedStyle(nova.querySelector('.ic')).backgroundImage, alt: alt, topo: topo, bol: bol, sombra: cs(nova) && cs(nova).boxShadow,
        icSo: cs(cfg) && [parseFloat(cs(cfg).borderTopLeftRadius), cs(cfg).boxShadow] };
    });
    if (tema === 'claro') {
      conf(ag.envTxt === 'Enviar' + ag.envBdg && /^\d+$/.test(ag.envBdg || '') && /^Enviar \(\d+\)$/.test(ag.envTit), 'Água: "Enviar (n)" vira "Enviar" com o número na bolinha do canto (o inteiro no title)');
      conf(ag.pendIc && ag.pendBdg && /^Acompanhamento \(\d+\)$/.test(ag.pendTit), 'Água: Acompanhamento vira botão só de ícone com a bolinha do número');
      conf(ag.nova === 'Nova' && ag.novaTit === 'Nova coleta de água', 'Água: "Nova coleta de água" vira "Nova" (o nome inteiro no title)');
      conf(ag.rel, 'Prazos da água com o relógio (não a engrenagem)');
      conf(ag.raio >= 100 && ag.depois === 'none', 'botão principal em pílula e sem o reflexo que passa');
      conf(/gradient/.test(ag.bolIc), 'a bolinha do ícone do principal é dourada cheia');
      const H = CEL ? 40 : 34;
      conf(ag.alt.every(a => a === H), 'botões do topo com ' + H + ' px de altura (' + ag.alt.join(', ') + ')');
      conf(new Set(ag.topo).size === 1, 'botões do topo na mesma linha');
      conf(ag.bol.length > 1 && ag.bol.every(x => x === H - 10), 'bolinhas dos ícones de um tamanho só (' + ag.bol.join(', ') + ' px; folga de 4 px)');
      conf(ag.icSo[0] === 10 && ag.icSo[1] !== 'none', 'botão só de ícone com relevo (raio 10 e sombra)');
    }
    conf(ag.sombra && ag.sombra !== 'none', 'tema ' + tema + ': os botões têm o relevo');
    await foto(p, 'v0688-agua-' + tema);
  }
  await p.evaluate(() => csTrocaTema('claro'));

  /* ITENS 770, 792 · topo com o total inteiro e a janelinha */
  await vai('#/coletas/amostras');
  const tp = await p.evaluate(() => { const t = document.querySelector('.cs-meta .tp-tot'), s = document.querySelector('.tp-seta');
    return { tot: t && t.textContent, tit: t && t.title, seta: !!s, bola: !!(s && s.querySelector('i')), cx: s && getComputedStyle(s).backgroundColor,
      escondidos: [...document.querySelectorAll('.cs-meta.tp-res>:not(.tp-tot):not(.tp-seta)')].every(x => getComputedStyle(x).display === 'none') }; });
  conf(/^R\$ [\d.]+$/.test(tp.tot || '') && /,\d\d/.test(tp.tit || ''), 'topo: só o total inteiro, sem centavos (' + tp.tot + '; completo no title)');
  conf(tp.seta && tp.bola && tp.escondidos, 'topo: a setinha com a bolinha vermelha de atraso; os outros números escondidos');
  conf(tp.cx === 'rgba(0, 0, 0, 0)', 'topo: a setinha sem caixinha');
  await p.click('.tp-seta'); await esp(p, 300);
  const pn = await p.evaluate(() => { const x = document.querySelector('.tp-pn'); return x && { linhas: [...x.children].map(d => d.textContent), z: +getComputedStyle(x).zIndex, zt: document.querySelector('.cs-topo') ? +getComputedStyle(document.querySelector('.cs-topo')).zIndex : 15, cr: !!x.querySelector('.cr'), pos: getComputedStyle(x).position, cam: S.camadas.map(c => c.nome).join(',') }; });
  conf(pn && pn.linhas.some(l => /^Total/.test(l)) && pn.linhas.some(l => /atrasado/.test(l)) && pn.cr, 'janelinha: cada número (rótulo e valor, atraso em vermelho) e o total completo');
  conf(pn && pn.z < pn.zt && pn.pos === 'absolute', 'janelinha abaixo da barra de cima (z ' + (pn && pn.z) + ' < ' + (pn && pn.zt) + ') e presa ao topo da página');
  await foto(p, 'v0688-topo');
  await p.keyboard.press('Escape'); await esp(p, 400);
  conf(!(await p.evaluate(() => !!document.querySelector('.tp-pn'))), 'Esc fecha a janelinha (uma camada)');
  conf(await p.evaluate(() => location.hash === '#/coletas/amostras'), 'Esc não saiu da tela');
  await p.click('.tp-seta'); await esp(p, 250); await p.evaluate(() => render()); await esp(p, 250);
  conf(await p.evaluate(() => !!document.querySelector('.tp-pn')), 'a janelinha continua aberta quando a tela se redesenha');
  await p.click('.cs-ph h1'); await esp(p, 400);
  conf(!(await p.evaluate(() => !!document.querySelector('.tp-pn') || S.camadas.some(c => c.nome === 'topo'))), 'tocar fora fecha a janelinha');

  /* ITEM 771 · etiquetas com bolinha, sem fundo */
  const pill = await p.evaluate(() => { const x = document.querySelector('.cs-ct .pill.cr'); return x && [getComputedStyle(x).backgroundColor, getComputedStyle(x, '::before').width]; });
  conf(pill && pill[0] === 'rgba(0, 0, 0, 0)' && pill[1] === '8px', 'etiqueta "Atrasado" sem fundo e com a bolinha de 8 px');

  /* ITENS 778, 786, 795 · tabela */
  const tb = await p.evaluate(() => { const w = document.querySelector('.cs-ct .tb-w'), th = w.querySelector('th'), td = w.querySelector('tbody td'), ct = document.querySelector('.cs-ct');
    return { ml: getComputedStyle(w).marginLeft, raio: getComputedStyle(w).borderTopLeftRadius, sh: getComputedStyle(w).boxShadow, div: getComputedStyle(th).borderRightWidth + ' ' + getComputedStyle(td).borderRightWidth,
      esq: Math.round(w.getBoundingClientRect().left - ct.getBoundingClientRect().left), dir: Math.round(ct.getBoundingClientRect().right - w.getBoundingClientRect().right), pos: getComputedStyle(th).position, alca: w.querySelectorAll('th .tb-rz').length === w.querySelectorAll('th').length }; });
  conf(tb.esq === 0 && tb.dir === 0 && tb.raio === '0px', 'tabela de ponta a ponta (sem margem dos lados, sem raio)');
  conf(/inset/.test(tb.sh), 'tabela afundada (sombra por dentro)');
  conf(tb.div === '1px 1px', 'divisórias das colunas visíveis');
  conf(tb.pos === 'sticky' && tb.alca, 'cabeçalho continua congelado e cada coluna tem a alça de largura');
  const w = k => p.evaluate(k => Math.round(document.querySelector('.cs-ct .tb-t th[data-tbk="' + k + '"]').getBoundingClientRect().width), k);
  const k = await p.evaluate(() => document.querySelectorAll('.cs-ct .tb-t th[data-tbk]')[1].getAttribute('data-tbk'));
  const w0 = await w(k), z = await (await p.$('.cs-ct .tb-t th[data-tbk="' + k + '"] .tb-rz')).boundingBox();
  if (!CEL) { await p.mouse.move(z.x + 6, z.y + 8); await p.mouse.down(); await p.mouse.move(z.x - 30, z.y + 8, { steps: 4 }); await p.mouse.move(z.x - 400, z.y + 8, { steps: 4 }); await p.mouse.up(); }
  else { const c = await ctx.newCDPSession(p), tq = (t, x) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: t === 'touchEnd' ? [] : [{ x: x, y: z.y + 8 }] });
    await tq('touchStart', z.x + 6); for (let i = 1; i <= 8; i++) await tq('touchMove', z.x + 6 - i * 50); await tq('touchEnd'); }
  await esp(p, 300);
  const w1 = await w(k); conf(w0 > 48 && w1 === 48, 'arrastar a borda estreita a coluna até o mínimo de 48 px (' + w0 + ' → ' + w1 + ')');
  conf(await p.evaluate(() => !document.querySelector('.tb-mn') && !!document.querySelector('.cs-ct td.tb-cl')), 'o arrastar não abre o menu da coluna; o que não cabe ganha reticências');
  await p.evaluate(() => render()); await esp(p, 300);
  conf(await w(k) === 48, 'a largura fica guardada (depois de redesenhar a tela)');
  const z2 = await (await p.$('.cs-ct .tb-t th[data-tbk="' + k + '"] .tb-rz')).boundingBox();
  if (!CEL) await p.mouse.dblclick(z2.x + 6, z2.y + 8); else { await p.touchscreen.tap(z2.x + 6, z2.y + 8); await esp(p, 100); await p.touchscreen.tap(z2.x + 6, z2.y + 8); }
  await esp(p, 600); const w2 = await w(k);
  conf(w2 > 48 && !(await p.evaluate(() => !!document.querySelector('.tb-mn'))), 'dois ' + (CEL ? 'toques' : 'cliques') + ' deixam do tamanho do maior texto (' + w2 + ' px) sem abrir o menu');
  await p.click('.cs-ct .tb-t th[data-tbk="' + k + '"] .tb-thr'); await esp(p, 400);
  conf(await p.evaluate(() => !!document.querySelector('.tb-mn')), 'o menu da coluna continua abrindo pelo título');
  await p.keyboard.press('Escape'); await esp(p, 300);
  await p.evaluate(() => { Store.set('cw-larg', '{}'); render(); }); await esp(p, 300);

  /* ITEM 773 · abas internas com a peça que escorrega */
  const ab = await p.evaluate(() => { const a = document.querySelector('.cs-abas'), l = a.querySelector('.fz-linha'); return { bg: getComputedStyle(a).backgroundColor !== 'rgba(0, 0, 0, 0)', l: !!l, h: l && Math.round(l.getBoundingClientRect().height), on: Math.round(a.querySelector('a.on').getBoundingClientRect().height) }; });
  conf(ab.bg && ab.l && ab.h >= ab.on - 2, 'abas numa faixa; a aberta é uma peça clara da altura da aba');
  const x0 = await p.evaluate(() => document.querySelector('.cs-abas .fz-linha').getBoundingClientRect().left);
  await p.evaluate(() => { location.hash = '#/coletas/programacao'; }); await esp(p, 90);
  const xm = await p.evaluate(() => document.querySelector('.cs-abas .fz-linha').getBoundingClientRect().left); await esp(p, 500);
  const x1 = await p.evaluate(() => { const a = document.querySelector('.cs-abas a.on'), l = document.querySelector('.cs-abas .fz-linha'); return [l.getBoundingClientRect().left, a.getBoundingClientRect().left]; });
  conf(xm !== x0 && xm !== x1[0] && Math.abs(x1[0] - x1[1]) < 2, 'a peça escorrega da aba anterior até a nova');

  /* ITENS 775, 787 · lista de escolha */
  await vai('#/coletas/envio');
  await p.click('.cs-acts .dd-b'); await esp(p, 250); const lis = await p.$$('.dd-l:not([hidden]) li'); await lis[lis.length - 1].hover(); await esp(p, 250);
  const hl = await p.evaluate(() => { const u = document.querySelector('.dd-l:not([hidden])'), h = u.classList.contains('dd-hl') && getComputedStyle(u, '::before'), l = [...u.querySelectorAll('li')].pop(); return h && [parseFloat(h.top), l.offsetTop, h.boxShadow, getComputedStyle(document.querySelector('.dd-l:not([hidden]) li[aria-selected="true"] .ic')).color, getComputedStyle(document.documentElement).getPropertyValue('--a').trim()]; });
  conf(hl && hl[0] === hl[1] && hl[2] !== 'none' && await p.evaluate(() => [...document.querySelector('.dd-l:not([hidden])').children].every(x => x.tagName === 'LI')), 'lista: o destaque com relevo vai para o item apontado (sem elemento a mais na lista)');
  conf(hl && hl[3] && hl[4] && hl[3].replace(/\s/g, '') === ('rgb(' + parseInt(hl[4].slice(1, 3), 16) + ',' + parseInt(hl[4].slice(3, 5), 16) + ',' + parseInt(hl[4].slice(5, 7), 16) + ')'), 'lista: o visto do escolhido é dourado');
  await p.keyboard.press('Escape'); await esp(p, 300);

  /* ITEM 774 · busca */
  await p.evaluate(() => { const b2 = document.querySelector('[data-act="bg-abre"]'); if (b2) b2.click(); else if (typeof bgAbrir === 'function') bgAbrir(); }); await esp(p, 400);
  const bg = await p.evaluate(() => { const f = document.querySelector('.bg-fundo'); return f && (getComputedStyle(f).backdropFilter || getComputedStyle(f).webkitBackdropFilter); });
  conf(/blur\(8px\)/.test(bg || ''), 'busca com o fundo embaçado');
  await p.keyboard.press('Escape'); await esp(p, 400);

  /* ITENS 776, 788, 796 · segurar para confirmar: Cancelar a coleta de água */
  await vai('#/coletas/agua');
  await p.click('.cs-ct .tb-t tbody tr[data-act]'); await esp(p, 700);
  if (!CEL) { const gv = await p.evaluate(() => getComputedStyle(document.querySelector('.cs-ct')).paddingRight); conf(gv === '20px', 'PC: a gaveta abre por cima, a página não aperta'); }
  const x = await p.evaluate(() => { const bx = document.querySelector('#gv .gv-hd [data-act="gv-fecha"], #gv [data-act="gv-fecha"].ic-so'); return bx && [getComputedStyle(bx).color, getComputedStyle(document.documentElement).getPropertyValue('--cr').trim()]; });
  conf(x && x[0].replace(/\s/g, '') === 'rgb(' + parseInt(x[1].slice(1, 3), 16) + ',' + parseInt(x[1].slice(3, 5), 16) + ',' + parseInt(x[1].slice(5, 7), 16) + ')', 'o X de fechar é avermelhado');
  await p.click('#gv [data-act="ag-canc"]'); await esp(p, 600);
  const sg = await p.$('#gv .bt.sg');
  conf(!!sg && (await p.evaluate(() => document.querySelector('#gv .bt.sg').textContent.indexOf('Segure para cancelar') >= 0)), 'o botão diz "Segure para cancelar"');
  conf(await p.evaluate(() => { const c = [...document.querySelectorAll('#gv .gv-pe .bt')].find(x => /^Cancelar$/.test(x.textContent.trim())); return !!(c && c.querySelector('.ic-x')); }), 'o "Cancelar" de texto ganha o X na bolinha avermelhada');
  await p.fill('#gv textarea', 'motivo de teste'); await esp(p, 150);
  const canc = () => p.evaluate(() => (S.aguaCol || []).some(c => c.situacao === 'cancelada') || !!document.querySelector('.av'));
  const bb = await sg.boundingBox(), meio = [bb.x + bb.width / 2, bb.y + bb.height / 2];
  if (!CEL) await sg.click(); else await p.touchscreen.tap(meio[0], meio[1]);
  await esp(p, 400); conf(await p.evaluate(() => !!document.querySelector('#gv .bt.sg')) && !(await canc()), 'um toque sem segurar não cancela');
  const segura = async ms => { await p.mouse.move(meio[0], meio[1]); await p.mouse.down(); await esp(p, ms); };
  await segura(450);
  const meioT = await p.evaluate(() => { const b2 = document.querySelector('#gv .bt.sg'), cp = getComputedStyle(b2.querySelector('.sg-cor')).clipPath, xs = (cp.match(/[\d.]+px [\d.]+px/g) || []).map(s => parseFloat(s)); return { p: parseFloat(b2.style.getPropertyValue('--p')), xs: xs, ap: b2.classList.contains('sg-aperta'), esc: getComputedStyle(b2).transform }; });
  const borda = meioT.xs.slice(1, -1); const ondula = borda.length > 3 && Math.max(...borda) - Math.min(...borda) > 1;
  conf(meioT.p > .25 && meioT.p < .75 && meioT.ap, 'segurando: a cor enche aos poucos e o botão afunda (' + meioT.p.toFixed(2) + ')');
  conf(ondula, 'a ponta da cor é ondulada');
  const xs2 = await p.evaluate(() => (getComputedStyle(document.querySelector('#gv .bt.sg .sg-cor')).clipPath.match(/[\d.]+px [\d.]+px/g) || []).slice(1, 6).join());
  await esp(p, 60); const xs3 = await p.evaluate(() => (getComputedStyle(document.querySelector('#gv .bt.sg .sg-cor')).clipPath.match(/[\d.]+px [\d.]+px/g) || []).slice(1, 6).join());
  conf(xs2 !== xs3, 'a onda mexe enquanto enche');
  await p.mouse.up(); await esp(p, 450);
  conf(await p.evaluate(() => parseFloat(document.querySelector('#gv .bt.sg').style.getPropertyValue('--p')) < .05) && !(await canc()), 'soltou antes: a cor volta e nada acontece');
  await segura(1080);
  const ok1 = await p.evaluate(() => { const b2 = document.querySelector('#gv .bt.sg'); return b2 && b2.classList.contains('sg-ok'); });
  conf(ok1, 'ao completar 1 s: o botão sobe, cresce e mostra o anel');
  await foto(p, 'v0688-segurar');
  await esp(p, 300); conf(await p.evaluate(() => { const b2 = document.querySelector('#gv .bt.sg'); return !b2 || /Cancelada/.test(b2.textContent); }), 'o texto troca para "Cancelada"');
  await p.mouse.up(); await esp(p, 900);
  conf(await p.evaluate(() => /Cancelada/.test(document.querySelector('#gv') ? document.querySelector('#gv').textContent : '')), 'a coleta foi cancelada (a ficha mostra Cancelada)');
  await p.evaluate(() => gvFecharSo()); await esp(p, 300);

  /* ITEM 777 · linha do tempo da ficha da amostra */
  await vai('#/coletas/amostras'); await p.click('.cs-ct .tb-t tbody tr[data-act]'); await esp(p, 800);
  const tl = await p.evaluate(() => { const f = document.querySelector('#gv .cb-fluido'), t = document.querySelector('#gv .cb-tubo'); return f && [getComputedStyle(f).backgroundImage, getComputedStyle(f, '::after').display, Math.round(t.getBoundingClientRect().width)]; });
  conf(tl && tl[0] === 'none' && tl[1] === 'none' && tl[2] === 2, 'linha do tempo fina (2 px), sem degradê nem brilho');
  await p.evaluate(() => gvFecharSo()); await esp(p, 300);

  /* ITEM 781 · a lista do "Enviar amostras" não encolhe as linhas */
  await p.click('.cs-acts [data-act="co-env"]'); await esp(p, 800);
  const pk = await p.evaluate(() => { const l = document.querySelector('#gv .fm-pkl'); return l && [...l.children].every(c => getComputedStyle(c).flexShrink === '0'); });
  conf(pk, 'Enviar amostras: as linhas da lista não encolhem');
  await p.evaluate(() => { if (S.fm) lcFim(); gvFecharSo(); }); await esp(p, 300);

  /* ITEM 784 · celular: barra de baixo sem a bolha */
  if (CEL) { const bx = await p.evaluate(() => { const pl = document.querySelector('.mo-pl'), on = document.querySelector('.cs-baixo a.on .ic'); return [pl ? getComputedStyle(pl).display : 'none', on && getComputedStyle(on).boxShadow]; });
    conf(bx[0] === 'none' && bx[1] && bx[1] !== 'none', 'barra de baixo: sem a bolha; a área aberta com o quadradinho de relevo'); }

  /* ITEM 782 · nomes curtos na Programação */
  await vai('#/coletas/programacao');
  const pg = await p.evaluate(() => [...document.querySelectorAll('.cs-acts .bt')].map(x => x.textContent.trim() + '|' + (x.title || x.getAttribute('data-mo-tt') || '')));
  conf(pg.includes('Avulsa|Coleta avulsa') && pg.includes('Plano|Novo plano'), 'Programação: "Avulsa" e "Plano" (os nomes inteiros no title)' + (pg.includes('Avulsa|Coleta avulsa') ? '' : ': ' + pg.join(', ')));

  conf(!er.length, 'sem erro no console' + (er.length ? ': ' + er.slice(0, 3).join(' | ') : ''));
  fim(b);
})().catch(e => { console.error(e); process.exit(1); });
