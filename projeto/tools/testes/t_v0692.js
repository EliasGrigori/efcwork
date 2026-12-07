/* EFCwork v0.6.92 · uma parte por vez nas tabelas com partes (ITENS 854 a 862), aprovados pelo Elias em 07/12/2026.
   Confere no app de verdade, com dados INVENTADOS (tools/visual/v0841/semear-doc.js + v0854/semear-partes.js; NC e conversas de teste
   postas só na memória da página): a tabela mostra só a parte escolhida; a aba mostra o nome da parte com a setinha; tocar na aba aberta
   abre a lista (número, bolinha vermelha onde há vencido ou não lida, visto na escolhida, "Todos" no fim); Esc, voltar e tocar fora fecham
   só a lista; "Todos" mostra como antes; a escolha fica neste aparelho e volta ao entrar de novo; vale nas 7 tabelas.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0692.js   (EFC_DIST=<pasta>; CEL=1 celular) */
const { chromium } = require('playwright');
const path = require('path');
const semear = require('../visual/v0841/semear-doc.js');
const semearPartes = require('../visual/v0854/semear-partes.js');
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
  await p.evaluate(semear); await esp(p, 600); await p.evaluate(semearPartes); await esp(p, 1200);
  const fecha = async () => { for (let k = 0; k < 3; k++) { await p.keyboard.press('Escape'); await esp(p, 100); } };
  const vai = async h => { await fecha(); await p.evaluate(x => { location.hash = x; }, h); await esp(p, 800); await p.evaluate(() => window.scrollTo(0, 0)); await esp(p, 250); };
  const toca = async sel => { const el = await p.$(sel); if (!el) return false; if (CEL) await el.tap(); else await el.click(); await esp(p, 450); return true; };
  /* o que a tela mostra: a aba aberta, as linhas, as faixas das partes e a lista */
  const ve = () => p.evaluate(() => {
    const a = document.querySelector('.cs-ct .cs-abas a.on'), tb = document.querySelector('.cs-ct .tb[data-tbpd]'), d = document.querySelector('.tb-pdd .dd-l:not([hidden])');
    const lis = d ? [...d.querySelectorAll('li')].map(li => ({ t: li.querySelector('.tb-pd-t').textContent, n: li.querySelector('.tb-pd-n').textContent, bl: !!li.querySelector('.tb-pd-bl'), vs: !!li.querySelector('svg.ic'), sel: li.getAttribute('aria-selected') === 'true' })) : null;
    return { aba: a ? (a.firstChild && a.firstChild.nodeType === 3 ? a.firstChild.nodeValue : a.textContent) : '', seta: !!(a && a.querySelector('.tb-ps')), act: a && a.getAttribute('data-act'),
      linhas: tb ? tb.querySelectorAll('tbody tr[data-act="tb-lin"]').length : -1, faixas: tb ? tb.querySelectorAll('tbody tr.tb-gr').length : -1, h1: (document.querySelector('.cs-ph h1') || {}).textContent, lis: lis,
      cam: S.camadas.map(c => c.nome).join(','), gv: !!document.querySelector('#gv') };
  });
  const abre = async () => { await toca('.cs-ct .cs-abas a.on'); return ve(); };
  const escolhe = async t => { const h = await p.evaluateHandle(x => [...document.querySelectorAll('.tb-pdd li')].find(li => li.querySelector('.tb-pd-t').textContent === x), t); const el = h.asElement(); if (!el) return false; if (CEL) await el.tap(); else await el.click(); await esp(p, 700); return true; };
  const nomes = l => (l || []).map(x => x.t + ' ' + x.n).join(' | ');
  console.log('Uma parte por vez (' + (CEL ? 'celular' : 'PC') + '):');
  conf(await p.evaluate(() => VERSAO.localeCompare('0.6.92', 'en', { numeric: true }) >= 0), 'versão 0.6.92 ou seguinte'); /* v0.6.93: não envelhece a cada versão */

  /* 854 · Documentos abre na primeira parte (nada guardado ainda) */
  await vai('#/documentos/documentos'); let v = await ve();
  conf(v.aba === 'Formulários' && v.seta && v.act === 'tb-parte', '854 a aba mostra "Formulários" com a setinha (' + v.aba + ')');
  conf(v.h1 === 'Documentos', '854 o nome da página continua "Documentos"');
  conf(v.linhas === 5 && v.faixas === 0, '854 a tabela só com os 5 formulários, sem as faixas das partes (' + v.linhas + ' linhas, ' + v.faixas + ' faixas)');
  conf(await p.evaluate(() => /^5 documentos$/.test((document.querySelector('.cs-ct .tb-cont') || { textContent: '5 documentos' }).textContent.trim())), '854 a conta é da parte, sem "de 9"');

  /* 855 · tocar na aba aberta abre a lista */
  v = await abre();
  conf(v.lis && nomes(v.lis) === 'Formulários 5 | Regulatórios 3 | Desativados 1 | Todos 9', '855 lista com o número de cada parte e Todos no fim (' + nomes(v.lis) + ')');
  conf(v.lis && v.lis[0].bl && v.lis[1].bl && !v.lis[2].bl && !v.lis[3].bl, '855 bolinha vermelha onde há vencido (Formulários e Regulatórios)');
  conf(v.lis && v.lis[0].vs && v.lis[0].sel && !v.lis[1].vs, '855 o visto na parte escolhida');
  conf(v.cam === 'tbparte', '855 a lista é uma camada (o voltar fecha só ela)');
  const pos = await p.evaluate(() => { const a = document.querySelector('.cs-ct .cs-abas a.on').getBoundingClientRect(), d = document.querySelector('.tb-pdd').getBoundingClientRect(); return { a: Math.round(a.bottom), d: Math.round(d.top), dl: Math.round(d.left), dr: Math.round(d.right) }; });
  conf(pos.d >= pos.a && pos.d - pos.a <= 10 && pos.dl >= 0 && pos.dr <= (CEL ? 390 : 1280), '855 a lista nasce logo abaixo da aba, dentro da tela (' + JSON.stringify(pos) + ')');
  await p.keyboard.press('Escape'); await esp(p, 400); v = await ve();
  conf(!v.lis && v.aba === 'Formulários' && v.linhas === 5, '855 Esc fecha sem trocar');
  await esp(p, 300); conf((await ve()).cam === '', '855 depois do Esc não sobra camada');
  v = await abre(); conf(!!v.lis, '855 abre de novo');
  await toca('.cs-ct .tb tbody tr[data-act="tb-lin"]:last-of-type'); v = await ve(); /* a última linha: a de cima fica embaixo da lista */
  conf(!v.lis && !v.gv && v.linhas === 5, '855 tocar fora (numa linha) só fecha a lista, não abre o documento');
  await esp(p, 300);
  v = await abre(); await toca('.cs-ct .cs-abas a[href="#/documentos/caixas"]'); v = await ve();
  conf(!v.lis && v.aba === 'Formulários', '855 tocar noutra aba com a lista aberta só fecha a lista');
  await esp(p, 300);
  v = await abre(); await p.evaluate(() => history.back()); await esp(p, 500); v = await ve();
  conf(!v.lis && v.aba === 'Formulários', '855 o voltar do celular fecha só a lista');
  conf(await p.evaluate(() => location.hash) === '#/documentos/documentos', '855 continua em Documentos depois do voltar');
  v = await abre(); await escolhe('Regulatórios'); v = await ve();
  conf(v.aba === 'Regulatórios' && v.linhas === 3 && v.faixas === 0 && !v.lis, '855 escolher Regulatórios troca a tabela e fecha a lista (' + v.aba + ', ' + v.linhas + ')');
  await esp(p, 400); conf((await ve()).cam === '', '855 depois de escolher não sobra camada');

  /* 856 · Todos */
  v = await abre(); await escolhe('Todos'); v = await ve();
  conf(v.aba === 'Todos' && v.linhas === 9 && v.faixas === 3, '856 Todos mostra como antes: 9 linhas com as 3 faixas das partes');
  v = await abre(); conf(v.lis && v.lis[3].sel && v.lis[3].vs, '856 o visto em Todos');
  await p.keyboard.press('Escape'); await esp(p, 400);

  /* 857 · volta na última parte, guardada neste aparelho */
  v = await abre(); await escolhe('Regulatórios');
  await vai('#/documentos/caixas'); await vai('#/documentos/documentos'); v = await ve();
  conf(v.aba === 'Regulatórios' && v.linhas === 3, '857 saiu e voltou: continua em Regulatórios');
  conf(await p.evaluate(() => localStorage.getItem('cw-tbparte-dc-docs')) === '"R"', '857 a escolha fica guardada neste aparelho');
  await p.evaluate(() => { delete S.tb['dc-docs']; render(); }); await esp(p, 500); v = await ve();
  conf(v.aba === 'Regulatórios', '857 abrindo o app de novo (estado apagado da memória) lê a escolha guardada');

  /* 858 · Caixas d'água */
  await vai('#/documentos/caixas'); v = await ve();
  conf(v.aba === 'Ativas' && v.linhas === 4 && v.faixas === 0, '858 Caixas d’água abre em Ativas, 4 caixas (' + v.aba + ', ' + v.linhas + ')');
  v = await abre(); conf(v.lis && nomes(v.lis) === 'Ativas 4 | Desativadas 1 | Todos 5' && v.lis[0].bl && !v.lis[1].bl, '858 lista: Ativas (com vencida) e Desativadas (' + nomes(v.lis) + ')');
  await escolhe('Todos'); v = await ve(); conf(v.linhas === 5 && v.faixas === 1, '858 Todos: como antes (as ativas sem faixa e a faixa Desativadas)');
  v = await abre(); await escolhe('Ativas');

  /* 859 · Impressos */
  await vai('#/documentos/impressos'); v = await ve();
  const ipOrdem = await p.evaluate(() => TB['ip-docs'].grupos.ordem.map(x => x[1]));
  v = await abre();
  conf(v.lis && v.lis.length === ipOrdem.length + 1 && v.lis[v.lis.length - 2].t === 'Obsoletos' && v.lis[v.lis.length - 1].t === 'Todos', '859 Impressos: uma parte por pasta, Obsoletos e Todos (' + nomes(v.lis) + ')');
  conf(v.aba === v.lis[0].t, '859 abre na primeira pasta (' + v.aba + ')');
  await p.keyboard.press('Escape'); await esp(p, 300);

  /* 860 · Treinamentos */
  await vai('#/qualidade/treinos'); v = await ve();
  conf(v.aba === 'Programados' && v.linhas === 2, '860 Treinamentos abre em Programados (' + v.aba + ', ' + v.linhas + ')');
  v = await abre(); conf(v.lis && nomes(v.lis) === 'Programados 2 | Realizados 1 | Cancelados 1 | Todos 4', '860 lista: Programados, Realizados, Cancelados (' + nomes(v.lis) + ')');
  await p.keyboard.press('Escape'); await esp(p, 300);
  await p.evaluate(() => trPessoa('Pessoa Teste')); await esp(p, 500); v = await ve();
  conf(v.linhas === 4 && v.aba === 'Todos', '860 "ver os treinamentos de uma pessoa" procura em todas as partes');
  conf(await p.evaluate(() => localStorage.getItem('cw-tbparte-tr-lista')) === null, '860 e não muda a escolha guardada');
  await p.evaluate(() => { tbEstado('tr-lista').busca = ''; delete S.tb['tr-lista']; render(); }); await esp(p, 300);

  /* 861 · Pessoas */
  await vai('#/adm/pessoas'); v = await ve();
  conf(v.aba === 'Com acesso', '861 Pessoas abre em Com acesso (' + v.aba + ')');
  v = await abre(); conf(v.lis && v.lis.map(x => x.t).join('|') === 'Com acesso|Bloqueados|Todos' && v.lis[1].n === '1', '861 lista: Com acesso, Bloqueados (1) e Todos (' + nomes(v.lis) + ')');
  await escolhe('Bloqueados'); v = await ve(); conf(v.aba === 'Bloqueados' && v.linhas === 1, '861 Bloqueados mostra só o bloqueado');

  /* 862 · Não conformidades e Conversas (dados só na memória da página, nomes de teste) */
  await p.evaluate(() => { const hj = hojeISO(); S.apont = [
    { id: 'apx1', data: addDias(hj, -30), categoria: 'outro', setor: 'Setor de teste', grav: 'media', nc: { prazo: addDias(hj, -3), responsavel: 'Pessoa Teste' } },
    { id: 'apx2', data: addDias(hj, -10), categoria: 'outro', setor: 'Setor de teste', grav: 'media', nc: { prazo: addDias(hj, 20), responsavel: 'Pessoa Teste' } }]; });
  await vai('#/qualidade/nc'); v = await ve();
  const sits = await p.evaluate(() => nqItens().map(x => x.sit).join(','));
  conf(v.aba === 'Vencidas' && v.linhas === 1, '862 Não conformidades abre em Vencidas (' + v.aba + ', ' + v.linhas + ' · ' + sits + ')');
  v = await abre(); conf(v.lis && nomes(v.lis) === 'Vencidas 1 | Abertas 1 | Fechadas 0 | Todos 2' && v.lis[0].bl && !v.lis[1].bl, '862 lista das NCs com a bolinha nas Vencidas (' + nomes(v.lis) + ')');
  await p.keyboard.press('Escape'); await esp(p, 300);
  await p.evaluate(() => { const me = S.user.id, hj = new Date().toISOString(); S.chat = [
    { chave: 'teste:a', ts: hj, porId: 'u-teste-1', porNome: 'Colaborador Teste', texto: 'Mensagem de teste', mencoes: [me] },
    { chave: 'teste:b', ts: hj, porId: me, porNome: 'Joana Silva', texto: 'Mensagem de teste' },
    { chave: 'teste:c', ts: hj, porId: me, porNome: 'Joana Silva', texto: 'Outra mensagem de teste' }]; });
  await vai('#/qualidade/conversas'); v = await ve();
  conf(v.aba === 'Não lidas' && v.linhas === 1, '862 Conversas abre em Não lidas (' + v.aba + ', ' + v.linhas + ')');
  v = await abre(); conf(v.lis && nomes(v.lis) === 'Não lidas 1 | Lidas 2 | Todos 3' && v.lis[0].bl && !v.lis[1].bl, '862 lista das conversas com a bolinha nas Não lidas (' + nomes(v.lis) + ')');
  await p.keyboard.press('Escape'); await esp(p, 300);

  /* tabela sem partes não muda; sem rolar para o lado */
  await vai('#/almox/materiais'); v = await ve();
  conf(v.act !== 'tb-parte' && !v.seta, 'tabela sem partes: a aba fica como era');
  for (const h of ['#/documentos/documentos', '#/documentos/caixas', '#/documentos/impressos', '#/qualidade/treinos', '#/adm/pessoas']) {
    await vai(h); await abre(); conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'sem rolar para o lado com a lista aberta em ' + h); await p.keyboard.press('Escape'); await esp(p, 250); }
  await fim(b, er);
})();
