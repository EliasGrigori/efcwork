/* EFCwork v0.6.93 · varredura versão 2 · Qualidade (ITENS 863 a 875), aprovados pelo Elias em 07/12/2026, com os pedidos dos comentários
   (865: a janelinha do ícone dentro da tela e toda linha com número; 867: "Gravidade").
   Confere no app de verdade, com dados INVENTADOS (v0841/semear-doc.js + v0854/semear-partes.js + v0863/semear-qual.js: só nomes de teste).
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0693.js   (EFC_DIST=<pasta>; CEL=1 celular) */
const { chromium } = require('playwright');
const path = require('path');
const V = path.join(__dirname, '..', 'visual'), sDoc = require(V + '/v0841/semear-doc.js'), sPar = require(V + '/v0854/semear-partes.js'), sQual = require(V + '/v0863/semear-qual.js');
const RAIZ = path.resolve(__dirname, '..', '..');
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), CEL = !!process.env.CEL, LW = CEL ? 390 : 1280;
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
  await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  await p.evaluate(sDoc); await esp(p, 400); await p.evaluate(sPar); await esp(p, 400); await p.evaluate(sQual); await esp(p, 1200);
  const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 100); } };
  const vai = async h => { await fecha(); await p.evaluate(x => { location.hash = x; }, h); await esp(p, 800); await p.evaluate(() => window.scrollTo(0, 0)); await esp(p, 250); };
  const toca = async sel => { const el = await p.$(sel); if (!el) return false; if (CEL) await el.tap(); else await el.click(); await esp(p, 450); return true; };
  const linhas = id => p.evaluate(x => { const t = document.querySelector('.tb[data-tb="' + x + '"]'); return t ? t.querySelectorAll('tbody tr[data-act="tb-lin"]').length : -1; }, id);
  const lista = async () => { await toca('.cs-ct .cs-abas a.on'); const l = await p.evaluate(() => [...document.querySelectorAll('.tb-pdd li')].map(li => li.querySelector('.tb-pd-t').textContent + ' ' + li.querySelector('.tb-pd-n').textContent + (li.querySelector('.tb-pd-bl') ? '*' : ''))); return l.join(' | '); };
  const escolhe = async t => { const h = await p.evaluateHandle(x => [...document.querySelectorAll('.tb-pdd li')].find(li => li.querySelector('.tb-pd-t').textContent === x), t); const el = h.asElement(); if (el) { if (CEL) await el.tap(); else await el.click(); } await esp(p, 600); };
  const aba = () => p.evaluate(() => { const a = document.querySelector('.cs-ct .cs-abas a.on'); return a ? a.firstChild.nodeValue : ''; });
  const painel = async h => { await vai(h); await toca('.cs-ct .ci-i'); return p.evaluate(() => { const pn = document.querySelector('.ci-pn'); if (!pn) return null; const r = pn.getBoundingClientRect();
    return { l: [...pn.children].map(d => ({ rot: (d.querySelector('span') || {}).textContent, val: (d.querySelector('b') || {}).textContent || '', c: d.className })), dentro: r.left >= 0 && r.right <= document.documentElement.clientWidth }; }); };
  const txt = l => (l || []).map(x => x.rot + ' ' + x.val).join(' | ');
  console.log('Qualidade, varredura versão 2 (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => VERSAO.localeCompare('0.6.93', 'en', { numeric: true }) >= 0), 'versão 0.6.93 ou seguinte');

  /* 863 */
  await vai('#/qualidade/analise');
  conf(await p.evaluate(() => !!document.querySelector('.cs-ct .tb[data-tbpd="anp-lista"]') && !document.querySelector('.anp-li') && !document.querySelector('[data-dd="anp:f"]')), '863 Análise de problemas na tabela padrão (sem cartões e sem o filtro separado)');
  conf(await aba() === 'Em aberto' && await linhas('anp-lista') === 2, '863 a aba mostra "Em aberto" e a tabela as 2 em aberto');
  conf(await p.evaluate(() => [...document.querySelectorAll('.tb[data-tb="anp-lista"] thead th')].map(t => t.textContent.trim()).join(',')) === 'Nº,Problema,Origem,Responsável,Prazo,Análise,Ações,Situação', '863 colunas Nº, Problema, Origem, Responsável, Prazo, Análise, Ações, Situação');
  let l = await lista(); conf(l === 'Em aberto 2* | Concluídas 1 | Canceladas 1 | Todos 4', '863 partes Em aberto (bolinha do prazo vencido), Concluídas, Canceladas e Todos (' + l + ')');
  await escolhe('Concluídas'); conf(await aba() === 'Concluídas' && await linhas('anp-lista') === 1, '863 Concluídas mostra a concluída');
  await toca('.tb[data-tb="anp-lista"] tbody tr[data-act="tb-lin"]'); conf(await p.evaluate(() => /ANP-\d{4}-03/.test((document.querySelector('#gv h2') || {}).textContent || '')), '863 tocar na linha abre a análise');
  await vai('#/qualidade/analise'); await lista(); await escolhe('Em aberto');

  /* 864 */
  await vai('#/qualidade/bugs');
  conf(await p.evaluate(() => document.querySelector('.cs-ph h1').textContent === 'Bugs e sugestões' && !document.querySelector('[data-act="bs-fin"]')), '864 sem o botão de Finalizados e sem "· Finalizados" no nome');
  conf(await aba() === 'Em aberto' && await linhas('bs-lista') === 2, '864 a aba mostra "Em aberto" com os 2 em aberto');
  l = await lista(); conf(l === 'Em aberto 2* | Finalizados 2 | Todos 4', '864 partes Em aberto (bolinha do novo para ver), Finalizados e Todos (' + l + ')');
  await escolhe('Finalizados'); conf(await aba() === 'Finalizados' && await linhas('bs-lista') === 2, '864 Finalizados mostra os 2 finalizados');
  await lista(); await escolhe('Em aberto');
  if (CEL) conf(await p.evaluate(() => { const bar = document.querySelector('.cs-ct .cs-abas'), a = bar.querySelector('a.on'), rb = bar.getBoundingClientRect(), ra = a.getBoundingClientRect(); return ra.left >= rb.left - 1 && ra.right <= rb.right + 1; }), '864 no celular a aba aberta (com a parte) aparece na faixa');

  /* 865 */
  let pn = await painel('#/qualidade/nc');
  conf(pn && txt(pn.l) === 'Em aberto 5 | Vencidas 4 | Fechadas 2' && /cr/.test(pn.l[1].c), '865 NC: Em aberto, Vencidas (vermelho) e Fechadas, um por linha (' + txt(pn && pn.l) + ')');
  conf(pn && pn.dentro, '865 a janelinha fica dentro da tela');
  pn = await painel('#/qualidade/analise');
  conf(pn && txt(pn.l) === 'Em aberto 2 | Com prazo vencido 1 | Total 4', '865 Análise: Em aberto, Com prazo vencido e Total (' + txt(pn && pn.l) + ')');
  conf(pn && pn.dentro, '865 a janelinha da Análise dentro da tela');
  pn = await painel('#/qualidade/treinos'); const ano = await p.evaluate(() => hojeISO().slice(0, 4));
  conf(pn && txt(pn.l) === 'Programados 2 | Realizados em ' + ano + ' 1 | Horas em ' + ano + ' 2 h', '865 Treinamentos: Programados, Realizados e Horas, cada um na sua linha (' + txt(pn && pn.l) + ')');
  pn = await painel('#/qualidade/bugs');
  conf(pn && pn.l.every(x => x.val !== ''), '865 Bugs: toda linha com o seu número (' + txt(pn && pn.l) + ')');
  for (const h of ['#/qualidade/nc', '#/qualidade/analise', '#/qualidade/treinos', '#/qualidade/bugs', '#/qualidade/conversas', '#/documentos/documentos']) { pn = await painel(h); if (pn) conf(pn.dentro && pn.l.every(x => x.val !== ''), '865 ' + h + ': janelinha dentro da tela e com os números'); }

  /* 866 */
  await vai('#/qualidade/bugs');
  const bb = await p.evaluate(() => { const b = document.querySelector('.cs-ct [data-act="bs-novo"]').getBoundingClientRect(); return { w: Math.round(b.width), r: Math.round(b.right) }; });
  conf(bb.w < LW * 0.6 && bb.r > LW - 40, '866 Reportar ou sugerir com a largura do nome, à direita (' + JSON.stringify(bb) + ')');

  /* 867 e 868 */
  await vai('#/qualidade/nc'); await p.evaluate(() => nqAbre('ap|apQ1')); await esp(p, 700);
  const pe = await p.evaluate(() => { const bs = [...document.querySelectorAll('#gv .ap-pe .bt')], pe = document.querySelector('#gv .ap-pe').getBoundingClientRect(); return { n: bs.map(b => b.textContent.trim()), w: bs.map(b => Math.round(b.getBoundingClientRect().width)), pew: Math.round(pe.width), pr: Math.round(document.querySelector('#gv .ap-pe .bt.pr').getBoundingClientRect().right), per: Math.round(pe.right), h: bs.map(b => Math.round(b.getBoundingClientRect().height)) }; });
  conf(pe.n.join(',') === 'Não procede,Gravidade,Fechar NC,Resolver', '867 o botão se chama "Gravidade" (' + pe.n.join(', ') + ')');
  conf(pe.w.every(w => w < pe.pew * 0.45) && pe.h.every(h => h === pe.h[0]), '867 cada botão com a largura do nome, mesma altura (' + pe.w.join(',') + ' de ' + pe.pew + ')');
  conf(Math.abs(pe.pr - pe.per) <= 1, '867 o principal (Resolver) encostado à direita');
  const det = await p.evaluate(() => { const d = document.querySelector('#gv .gv-tx>.gv-det'), a = d.previousElementSibling; const desce = d.getBoundingClientRect().top > a.getBoundingClientRect().top + 6; return { desce, antes: getComputedStyle(d, '::before').content }; });
  conf(!det.desce || det.antes === 'none' || det.antes === 'normal', '868 o texto pequeno que desce de linha não começa com "·" (' + JSON.stringify(det) + ')');
  await vai('#/qualidade/bugs'); await p.evaluate(() => bsAbre('bq2')); await esp(p, 700);
  const pb = await p.evaluate(() => [...document.querySelectorAll('#gv .ap-pe .bt')].map(b => Math.round(b.getBoundingClientRect().width)));
  conf(pb.length === 2 && pb.every(w => w < LW * 0.45), '867 relato de Bugs: botões com a largura do nome (' + pb.join(',') + ')');

  /* 869 */
  await vai('#/qualidade/treinos'); await p.evaluate(() => trAbre('t3')); await esp(p, 700);
  const rp = await p.evaluate(() => { const dt = [...document.querySelectorAll('#gv .gv-fl dt')].find(x => x.textContent === 'Registrado por'); return dt ? dt.nextElementSibling.textContent : null; });
  conf(rp === '01/11/2026', '869 "Registrado por" sem o nome mostra só a data (' + rp + ')');

  /* 870 e 874 (Folha) */
  await vai('#/qualidade/nc'); await toca('[data-act="nq-folha"]');
  const fo = await p.evaluate(() => { const s = document.querySelector('#gv [data-dd="nq:sit"] .dd-b span'); return { t: s.textContent, cabe: s.scrollWidth <= s.clientWidth + 1, av: !!document.querySelector('#gv .gv-corpo .fm-av') }; });
  conf(fo.t === 'Abertas e vencidas' && fo.cabe, '870 "Abertas e vencidas" inteiro, sem corte');
  conf(!fo.av, '874 Folha por pessoa sem o texto de explicação embaixo dos campos');

  /* 871, 872, 873 */
  await vai('#/qualidade/analise'); await p.evaluate(() => anAbrir({ t: 'anp', id: 'anq1' })); await esp(p, 800);
  conf(await p.evaluate(() => { const c = getComputedStyle(document.querySelector('#gv .au-cfn')); return c.borderTopWidth === '0px' && /rgba\(0, 0, 0, 0\)/.test(c.backgroundColor); }), '871 o quadro do problema sem caixa');
  const pd = await p.evaluate(() => { const ds = [...document.querySelectorAll('#gv .an-pdca>div')]; return { tops: ds.map(d => Math.round(d.getBoundingClientRect().top)), small: ds.every(d => getComputedStyle(d.querySelector('small')).display === 'none'), borda: getComputedStyle(ds[0]).borderTopWidth, larg: document.querySelector('#gv .an-pdca').scrollWidth <= document.querySelector('#gv .an-pdca').clientWidth + 1 }; });
  conf(pd.tops.length === 4 && pd.tops.every(t => t === pd.tops[0]) && pd.small && pd.borda === '0px' && pd.larg, '872 P D C A numa linha, sem caixinhas e sem o texto pequeno, cabendo (' + JSON.stringify(pd) + ')');
  const fa = await p.evaluate(() => { const f = document.querySelector('#gv .an-falta'), aj = document.querySelector('#gv .an-aj'); return { cls: f && f.className, t: f && f.textContent, esc: aj && aj.hidden, velho: [...document.querySelectorAll('#gv .fm-av')].some(a => /A análise pede/.test(a.textContent)) }; });
  conf(fa.cls === 'an-falta wa' && /^Falta: /.test(fa.t) && fa.esc && !fa.velho, '873 só "Falta: ..." em amarelo; o que a análise pede escondido (' + fa.t + ')');
  await toca('#gv .an-falta .ci-i'); conf(await p.evaluate(() => { const aj = document.querySelector('#gv .an-aj'); return !aj.hidden && /A análise pede/.test(aj.textContent); }), '873 o ícone de informação mostra o que a análise pede');

  /* 874 */
  for (const [nome, ir, sel, frase] of [['Reportar ou sugerir', '#/qualidade/bugs', '[data-act="bs-novo"]', /O app anota sozinho a versão/], ['Nova análise', '#/qualidade/analise', '[data-act="anp-nova"]', /Só o responsável escreve/], ['Novo treinamento', '#/qualidade/treinos', '[data-act="tr-novo"]', /lista de presença sai vazia/]]) {
    await vai(ir); await toca(sel);
    const r = await p.evaluate(fr => { const c = document.querySelector('#gv .gv-corpo'), aj = document.querySelector('#gv .gv-aj'); const vis = [...c.querySelectorAll('.fm-av, small, p')].filter(x => !x.closest('.gv-aj') && x.offsetParent).some(x => new RegExp(fr).test(x.textContent)); return { icone: !!document.querySelector('#gv .gv-tx h2 .gv-aj-b'), esc: aj && aj.hidden, vis }; }, frase.source);
    conf(r.icone && r.esc && !r.vis, '874 ' + nome + ': a explicação sai de baixo dos campos e fica atrás do ícone ao lado do nome');
    await toca('#gv .gv-aj-b'); conf(await p.evaluate(fr => { const aj = document.querySelector('#gv .gv-aj'); return !aj.hidden && new RegExp(fr).test(aj.textContent); }, frase.source), '874 ' + nome + ': o ícone mostra a explicação');
  }

  for (const h of ['#/qualidade/nc', '#/qualidade/analise', '#/qualidade/treinos', '#/qualidade/conversas', '#/qualidade/bugs']) { await vai(h); conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado em ' + h); }
  await fim(b, er);
})();
