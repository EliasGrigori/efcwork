/* EFCwork · suíte da v0.5 — área Documentos (Documentos com grupos, Tabela | Calendário, gaveta, Lançar entrega/limpeza, cadastro,
   desativar, mover de grupo, Caixas d’água, Histórico com correção). Dados fictícios (o repositório é público).
   Uso: node tools/testes/t_v050.js   (EFC_HOJE=2026-10-31 prova como se fosse outro dia) */
const { chromium } = require('playwright');
const path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..'), URL = 'file://' + path.join(RAIZ, 'dist', 'index.html') + '?demo=1';
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
async function abre(b, w, h) {
  const p = await (await b.newContext({ viewport: { width: w, height: h || 860 }, acceptDownloads: true, hasTouch: w < 600, isMobile: w < 600 })).newPage(); const er = []; p._er = er;
  if (process.env.EFC_HOJE) await p.clock.install({ time: new Date(process.env.EFC_HOJE + 'T10:00:00') });   /* o relógio anda, só começa noutro dia */
  p.on('pageerror', e => er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::|gstatic|fonts/.test(m.text())) er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await p.waitForTimeout(400);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await p.waitForTimeout(700);
  await p.evaluate(async () => {
    const h = hojeISO(), d = n => addDias(h, n), D = Data.col('sv2_docs'), C = Data.col('sv2_caixas');
    const doc = (id, codigo, titulo, tipo, setor, resp, periodo, ultimoBase, extra) => D.set(id, Object.assign({ codigo, titulo, tipo, setor, responsavel: resp, periodo, ultimoBase, vencimento: '', desativado: false, origem: 'teste' }, extra || {}));
    await doc('d1', 'FOR 0010', 'LIMPEZA PULVERIZADORES', 'FORMULARIO', 'MECANIZAÇÃO', 'ALEX', 'MENSAL', d(-40));      /* vencido há 10 d */
    await doc('d2', 'FOR 0084', 'VERIFICAÇÃO DE LIMPEZA PACKING HOUSE', 'FORMULARIO', 'CONT. QUALIDADE', 'ELIAS', 'SEMANAL', d(-3)); /* faltam 4 d */
    await doc('d3', 'OAB', 'COMANDA ADUBAÇÃO', 'FORMULARIO', 'AGRICOLA', 'IVANIA', 'QUINZENAL', d(-1));               /* faltam 14 d */
    await doc('d4', 'N/A', 'COTA DE CONSUMO MENSAL DE ÁGUA', 'FORMULARIO', 'AGRICOLA', 'N/A', 'MENSAL', '');             /* sem data */
    await doc('d5', 'LUBRASIL', 'ALVARÁ DE FUNCIONAMENTO', 'REGULATORIO', 'LUBRASIL', 'LU BRAZIL', 'ANUAL', d(-100));  /* em dia */
    await doc('d6', 'FOCUS AMB', 'LICENÇA SANITÁRIA MATRIZ', 'REGULATORIO', 'FOCUS', 'FOCUS', 'ANUAL', d(-300), { vencimento: d(20) }); /* em dia pela validade */
    await doc('d7', 'FOR 0099', 'ANTIGO CONTROLE', 'FORMULARIO', 'LIMPEZA', 'BEATRIZ', 'MENSAL', d(-5), { desativado: true });
    await doc('d8', 'FOR 0050', 'ABASTECIMENTO DE MÁQUINAS', 'FORMULARIO', 'MECANIZAÇÃO', 'ALEX', 'MENSAL', d(-5));   /* em dia (faltam 25 d) */
    const cx = (id, tag, local, periodo, ultimaBase) => C.set(id, { tag, tipo: 'Potável', local, periodo, ultimaBase, desativado: false, origem: 'teste' });
    await cx('c1', 'CXR10', 'Escritório', 'TRIMESTRAL', d(-100)); await cx('c2', 'CXR02', 'Oficina', 'TRIMESTRAL', d(-10)); await cx('c3', 'CXR01', 'Refeitório', 'SEMESTRAL', '');
    await Data.col('sv2_users').set('p2', { nome: 'Elias Florêncio', login: 'elias', perfil: 'principal', ativo: true });
  });
  await p.waitForTimeout(300);
  return p;
}
const vai = async (p, h) => { await p.evaluate(x => { location.hash = x; }, h); await p.waitForTimeout(450); };
const fm = async (p, campo, v) => { await p.fill('#gv [data-fm="' + campo + '"]', v); };
(async () => {
  const b = await chromium.launch();
  let p = await abre(b, 1366);
  console.log('Documentos — tabela:');
  await vai(p, '#/documentos/documentos');
  conf(await p.evaluate(() => document.querySelector('.cs-ph h1').textContent === 'Documentos' && !/está sendo refeita/.test(document.body.innerText)), 'a área Documentos abre de verdade (não é mais a tela de "em breve")');
  conf(await p.evaluate(async () => { const o = await (async () => { const i = document.querySelector('.cs-ph .ci-i'); if (!i) return {}; i.click(); await new Promise(r => setTimeout(r, 300)); const o = {}; document.querySelectorAll('.ci-pn > div').forEach(d => { const r = d.querySelector('span'), v = d.querySelector('b'); if (r) o[r.textContent] = v ? v.textContent : ''; }); hpFecha(); return o; })(); return !document.querySelector('.dc-kps') && o['Vencido'] === '1' && o['Vencem em 15 dias'] === '2' && o['Sem data'] === '1' && o['Em dia'] === '3'; }), 'números no ícone de informação (v0.6.91 ITEM 841): 1 vencido, 2 vencem em 15 dias, 1 sem data, 3 em dia (desativado fora da conta)');
  conf(await p.evaluate(() => (b => !!b && !!b.querySelector('.dc-vs') && !b.querySelector('.tb-cont'))(document.querySelector('[data-tb="dc-docs"] .tb-bar') || document.querySelector('.tb-bar-sobe'))), 'Tabela | Calendário fica no lugar da contagem');
  await p.evaluate(() => tbPdEscolhe('dc-docs', '*')); await p.waitForTimeout(250); /* v0.6.92 (ITEM 854): a tabela mostra uma parte por vez; em "Todos" fica como antes, com as faixas */
  const ordem = await p.evaluate(() => [...document.querySelectorAll('[data-tb="dc-docs"] tbody tr')].map(t => t.classList.contains('tb-gr') ? '#' + t.querySelector('b').textContent : t.children[1].textContent));
  conf(ordem.join('|') === '#Formulários|ABASTECIMENTO DE MÁQUINAS|COMANDA ADUBAÇÃO|COTA DE CONSUMO MENSAL DE ÁGUA|LIMPEZA PULVERIZADORES|VERIFICAÇÃO DE LIMPEZA PACKING HOUSE|#Regulatórios|ALVARÁ DE FUNCIONAMENTO|LICENÇA SANITÁRIA MATRIZ|#Desativados|ANTIGO CONTROLE', 'grupos Formulários (com OAB e N/A) · Regulatórios · Desativados, cada um em ordem alfabética');
  conf(await p.evaluate(() => /Formulários\s*5/.test(document.querySelector('tr.tb-gr').textContent)), 'o cabeçalho do grupo diz quantos há nele');
  conf(await p.evaluate(() => { const tr = [...document.querySelectorAll('[data-tb="dc-docs"] tbody tr')].find(t => /PULVERIZADORES/.test(t.textContent)); return !!tr.querySelector('.pill.cr') && /Vencido/.test(tr.textContent); }), 'vencido em vermelho; em dia sem cor');
  conf(await p.evaluate(() => { const tr = [...document.querySelectorAll('[data-tb="dc-docs"] tbody tr')].find(t => /LICENÇA SANITÁRIA/.test(t.textContent)); return /Validade/.test(tr.textContent); }), 'regulatório com validade mostra "Validade" no período');
  console.log('Gaveta, mover de grupo e lançar entrega:');
  await p.click('[data-tb="dc-docs"] tbody tr:has-text("PULVERIZADORES")'); await p.waitForTimeout(250);
  conf(await p.evaluate(() => { const g = document.getElementById('gv'); return !!g && /LIMPEZA PULVERIZADORES/.test(g.querySelector('h2').textContent) && /vencido há 10 d/.test(g.textContent) && !!g.querySelector('[data-act="dc-edita"]') && !!g.querySelector('.gv-lx') && !!g.querySelector('[data-act="dc-mover"]'); }), 'gaveta: dados, prazo, lápis, lixeira no canto e Mover de grupo');
  await p.click('#gv [data-act="dc-mover"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => /Mover para Regulatórios/.test(document.getElementById('cf').textContent)), 'mover pergunta antes');
  await p.click('#cf [data-act="cf-sim"]'); await p.waitForTimeout(350);
  conf(await p.evaluate(() => S.docs.find(d => d.id === 'd1').tipo === 'REGULATORIO' && /Regulatórios/.test(document.querySelector('#gv .dc-gp').textContent) && /Mover para Formulários/.test(document.querySelector('#gv .dc-gp').textContent)), 'moveu para Regulatórios e o botão agora volta para Formulários');
  await p.click('#gv [data-act="dc-mover"]'); await p.click('#cf [data-act="cf-sim"]'); await p.waitForTimeout(350);
  conf(await p.evaluate(() => S.docs.find(d => d.id === 'd1').tipo === 'FORMULARIO'), 'e volta para Formulários');
  await p.click('#gv [data-act="dc-lancar"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => /Lançar entrega/.test(document.querySelector('#gv h2').textContent) && document.querySelector('#gv [data-fm="quem"]').value === 'ALEX'), 'Lançar entrega abre com o responsável já sugerido');
  await p.click('#gv [data-act="dc-lanc-ok"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => /Informe a data/.test(document.querySelector('#gv .fm-msg').textContent)), 'sem data: pede a data');
  await fm(p, 'data', await p.evaluate(() => addDias(hojeISO(), -1))); await fm(p, 'quem', 'alex souza'); await fm(p, 'obs', 'folha com rasura');
  await p.click('#gv [data-act="dc-lanc-ok"]'); await p.waitForTimeout(500);
  conf(await p.evaluate(() => { const l = S.lanc.find(x => x.alvoId === 'd1'); return !!l && l.entreguePor === 'ALEX SOUZA' && l.entregueEm === hojeISO() && l.alvoTipo === 'doc' && l.data === addDias(hojeISO(), -1) && l.lancadoPorNome === 'Joana Silva'; }), 'gravou em sv2_lanc igual ao EFClaudian (entregue por, entregue em hoje, quem lançou)');
  conf(await p.evaluate(() => !!document.getElementById('gv') && /LIMPEZA PULVERIZADORES/.test(document.querySelector('#gv h2').textContent) && /ALEX SOUZA/.test(document.querySelector('#gv .dc-ul').textContent) && /Em dia/.test(document.querySelector('#gv .gv-cab').textContent)), 'volta para a gaveta do documento, já em dia e com a entrega na lista');
  await p.click('#gv [data-act="dc-lancar"]'); await p.waitForTimeout(150);
  await fm(p, 'data', await p.evaluate(() => addDias(hojeISO(), -1))); await p.click('#gv [data-act="dc-lanc-ok"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => /Já existe um lançamento/.test(document.querySelector('#gv .fm-msg').textContent)), 'não deixa lançar duas vezes a mesma data');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => !!document.getElementById('cf')), 'Esc com o formulário preenchido pergunta antes de descartar');
  await p.click('#cf [data-act="cf-sim"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !!document.getElementById('gv') && /LIMPEZA PULVERIZADORES/.test(document.querySelector('#gv h2').textContent)), 'descartar volta uma camada (para a gaveta do documento)');
  await p.keyboard.press('Escape'); await p.waitForTimeout(250);
  conf(await p.evaluate(() => !document.getElementById('gv')), 'Esc de novo fecha a gaveta');
  await p.click('[data-tb="dc-docs"] tbody tr:has-text("LICENÇA SANITÁRIA")'); await p.waitForTimeout(200); await p.click('#gv [data-act="dc-lancar"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => !!document.querySelector('#gv [data-fm="venc"]')), 'regulatório com validade: o Líder/Principal informa a nova validade na entrega');
  await p.keyboard.press('Escape'); await p.waitForTimeout(100); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  console.log('Cadastro, desativar e reativar:');
  await p.click('[data-act="dc-novo"]'); await p.waitForTimeout(200);
  await fm(p, 'codigo', 'for 0190'); await fm(p, 'titulo', 'registro de limpeza do laboratório'); await fm(p, 'setor', 'cont. qualidade'); await fm(p, 'responsavel', 'elias');
  await p.click('#gv .dd[data-dd="dc:periodo"] .dd-b'); await p.click('#gv .dd[data-dd="dc:periodo"] li[data-v="SEMANAL"]'); await p.waitForTimeout(100);
  await p.click('#gv [data-act="dc-cad-ok"]'); await p.waitForTimeout(500);
  conf(await p.evaluate(() => { const d = S.docs.find(x => x.codigo === 'FOR 0190'); return !!d && d.titulo === 'REGISTRO DE LIMPEZA DO LABORATÓRIO' && d.periodo === 'SEMANAL' && d.tipo === 'FORMULARIO' && d.desativado === false && d.ultimoBase === ''; }), 'Novo documento grava no formato do EFClaudian (maiúsculas, ultimoBase vazio)');
  conf(await p.evaluate(() => [...document.querySelectorAll('[data-tb="dc-docs"] tbody tr')].some(t => /REGISTRO DE LIMPEZA DO LABORATÓRIO/.test(t.textContent))), 'aparece na tabela');
  await p.click('[data-tb="dc-docs"] tbody tr:has-text("REGISTRO DE LIMPEZA DO LABORATÓRIO")'); await p.waitForTimeout(200);
  await p.click('#gv .gv-lx'); await p.waitForTimeout(150); await p.click('#gv [data-act="dc-desat-ok"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => /motivo/.test(document.querySelector('#gv .fm-msg').textContent)), 'desativar pede o motivo');
  await fm(p, 'motivo', 'cadastrado em duplicidade'); await p.click('#gv [data-act="dc-desat-ok"]'); await p.waitForTimeout(500);
  conf(await p.evaluate(() => S.docs.find(x => x.codigo === 'FOR 0190').desativado === true), 'desativou (nada apagado)');
  conf(await p.evaluate(() => { const g = [...document.querySelectorAll('[data-tb="dc-docs"] tbody tr')]; const i = g.findIndex(t => /Desativados/.test(t.textContent) && t.classList.contains('tb-gr')); return i > 0 && g.slice(i).some(t => /REGISTRO DE LIMPEZA DO LABORATÓRIO/.test(t.textContent)); }), 'foi para Desativados');
  conf(await p.evaluate(() => !!document.querySelector('#gv [data-act="dc-reativa"]') && !document.querySelector('#gv .gv-lx') && !document.querySelector('#gv [data-act="dc-lancar"]')), 'desativado: Reativar no lugar de Lançar, sem lixeira');
  await p.click('#gv [data-act="dc-reativa"]'); await p.waitForTimeout(400);
  conf(await p.evaluate(() => S.docs.find(x => x.codigo === 'FOR 0190').desativado === false), 'reativar');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  conf(await p.evaluate(async () => { const l = await new Promise(r => { const u = Data.col('sv2_audit').watch(x => { r(x); }, { order: 'ts', limit: 50 }); }); return ['lancar_entrega', 'criar_documento', 'desativar', 'ativar', 'alterar_documento'].every(a => l.some(x => x.acao === a)); }), 'tudo vai para a atividade (lançar, criar, desativar, reativar, mover)');
  console.log('Calendário:');
  await p.click('[data-act="dc-vista"][data-v="cal"]'); await p.waitForTimeout(250);
  conf(await p.evaluate(() => !!document.querySelector('.dc-dg') && !document.querySelector('[data-tb="dc-docs"]') && document.querySelector('.dc-vs button.on').textContent === 'Calendário'), 'Calendário no lugar da tabela');
  conf(await p.evaluate(() => document.querySelector('.dc-mh b').textContent === MESES[new Date().getMonth()] + ' de ' + new Date().getFullYear() && !!document.querySelector('.dc-d.hj')), 'abre no mês de hoje, com hoje marcado');
  /* perto do fim do mês o dia procurado é do mês seguinte: pode não estar na grade, e tocar nele muda o mês mostrado */
  const daqui4 = async () => { const k = await p.evaluate(() => addDias(hojeISO(), 4)), s = '.dc-d[data-d="' + k + '"]'; if (!(await p.$(s))) { await p.click('[data-act="dc-mes"][data-d="1"]'); await p.waitForTimeout(200); } return { k, s }; };
  const dia = await daqui4();
  conf(await p.evaluate(() => { const k = addDias(hojeISO(), 4); const c = document.querySelector('.dc-d[data-d="' + k + '"]'); return !!c && /FOR 0084/.test(c.textContent); }), 'o dia do vencimento mostra o código');
  await p.click(dia.s); await p.waitForTimeout(200);
  conf(await p.evaluate(() => /1 vence neste dia/.test(document.querySelector('.dc-lh').textContent) && /VERIFICAÇÃO DE LIMPEZA PACKING HOUSE/.test(document.querySelector('.dc-lst').textContent)), 'tocar no dia mostra o que vence nele');
  await p.click('[data-act="dc-mes"][data-d="1"]'); await p.waitForTimeout(200);
  /* "próximo" é contado a partir do mês na tela, que é o do dia tocado */
  conf(await p.evaluate(k => { const x = new Date(Number(k.slice(0, 4)), Number(k.slice(5, 7)), 1); return document.querySelector('.dc-mh b').textContent === MESES[x.getMonth()] + ' de ' + x.getFullYear() && !!document.querySelector('[data-act="dc-mes"][data-d="0"]'); }, dia.k), 'próximo mês, e aparece "Hoje" para voltar');
  await p.click('[data-act="dc-mes"][data-d="0"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !!document.querySelector('.dc-d.hj')), 'Hoje volta para o mês atual');
  await p.click((await daqui4()).s); await p.waitForTimeout(200);
  await p.click('.dc-lst .dc-li'); await p.waitForTimeout(250);
  conf(await p.evaluate(() => !!document.getElementById('gv')), 'tocar no documento da lista abre a gaveta');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.click('[data-act="dc-vista"][data-v="tab"]'); await p.waitForTimeout(200);
  console.log('Caixas d’água:');
  await vai(p, '#/documentos/caixas');
  conf(await p.evaluate(() => [...document.querySelectorAll('[data-tb="dc-cx"] tbody tr:not(.tb-gr)')].map(t => t.children[0].textContent).join(',') === 'CXR01,CXR02,CXR10'), 'ordem alfabética (CXR01, CXR02, CXR10)');
  conf(await p.evaluate(async () => { const o = await (async () => { const i = document.querySelector('.cs-ph .ci-i'); if (!i) return {}; i.click(); await new Promise(r => setTimeout(r, 300)); const o = {}; document.querySelectorAll('.ci-pn > div').forEach(d => { const r = d.querySelector('span'), v = d.querySelector('b'); if (r) o[r.textContent] = v ? v.textContent : ''; }); hpFecha(); return o; })(); return (o['Vencida'] || o['Vencidas']) && /vencido há 10 d/.test(document.querySelector('.tb[data-tb="dc-cx"]').textContent); }), 'caixa vencida com o prazo (v0.6.91: o número no ícone de informação)');
  await p.click('[data-tb="dc-cx"] tbody tr:has-text("CXR10")'); await p.waitForTimeout(200); await p.click('#gv [data-act="dc-lancar"]'); await p.waitForTimeout(150);
  conf(await p.evaluate(() => /Lançar limpeza/.test(document.querySelector('#gv h2').textContent) && document.querySelector('#gv [data-fm="data"]').value === hojeISO() && !document.querySelector('#gv [data-fm="quem"]')), 'Lançar limpeza já vem com a data de hoje e sem "quem entregou"');
  await p.click('#gv [data-act="dc-lanc-ok"]'); await p.waitForTimeout(500);
  conf(await p.evaluate(() => S.lanc.some(l => l.alvoTipo === 'caixa' && l.alvoId === 'c1' && l.data === hojeISO())), 'limpeza lançada');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  console.log('Histórico e correção:');
  await vai(p, '#/documentos/historico');
  conf(await p.evaluate(() => /CXR10/.test(document.querySelector('[data-tb="dc-hist"] tbody tr').textContent)), 'mais recente em cima (a limpeza lançada por último)');
  conf(await p.evaluate(() => !document.querySelector('[data-act="dc-novo"]') && !document.querySelector('.dc-kps')), 'sem botão de novo e sem caixas de números no histórico');
  await p.click('[data-tb="dc-hist"] tbody tr:has-text("PULVERIZADORES")'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => /ALEX SOUZA/.test(document.getElementById('gv').textContent) && /folha com rasura/.test(document.getElementById('gv').textContent) && /Corrigir/.test(document.querySelector('#gv [data-act="dc-corrigir"]').textContent)), 'lançamento: entregue por, observação e Corrigir (Principal)');
  await p.click('#gv [data-act="dc-corrigir"]'); await p.waitForTimeout(150);
  await fm(p, 'data', await p.evaluate(() => addDias(hojeISO(), -2))); await fm(p, 'motivo', 'data digitada errada');
  await p.click('#gv [data-act="dc-corr-ok"]'); await p.waitForTimeout(500);
  conf(await p.evaluate(() => { const l = S.lanc.find(x => x.alvoId === 'd1'); return l.alterado === true && l.data === addDias(hojeISO(), -2) && l.historico.length === 1 && l.historico[0].motivo === 'data digitada errada'; }), 'Principal corrige na hora: data nova, marcado alterado e histórico guardado');
  conf(await p.evaluate(() => /Correções aplicadas/.test(document.getElementById('gv').textContent) && /data digitada errada/.test(document.getElementById('gv').textContent)), 'a gaveta mostra a correção aplicada');
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => [...document.querySelectorAll('[data-tb="dc-hist"] tbody tr')].some(t => /PULVERIZADORES/.test(t.textContent) && /Corrigido/.test(t.textContent))), 'selo Corrigido na tabela');
  console.log('Colaborador:');
  await p.evaluate(() => { S.user.perfil = 'colaborador'; S.user.estrela = false; render(); }); await p.waitForTimeout(200);
  await p.click('[data-tb="dc-hist"] tbody tr:has-text("CXR10")'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => /Pedir correção/.test(document.querySelector('#gv [data-act="dc-corrigir"]').textContent)), 'colaborador vê "Pedir correção"');
  await p.click('#gv [data-act="dc-corrigir"]'); await p.waitForTimeout(150);
  await fm(p, 'obs', 'limpeza com cloro'); await fm(p, 'motivo', 'faltou a observação');
  await p.click('#gv [data-act="dc-corr-ok"]'); await p.waitForTimeout(600);
  const aid = await p.evaluate(() => { const a = S.aprov.find(x => x.tipo === 'corrigir_lancamento' && x.status === 'pendente'); return a ? a.id : ''; });
  conf(!!aid && await p.evaluate(id => { const a = S.aprov.find(x => x.id === id); return a.paraIds.indexOf('p2') >= 0 && a.payload.depois.obs === 'limpeza com cloro' && a.payload.antes.obs === ''; }, aid), 'o pedido vai para o superior em sv2_aprov, no formato do EFClaudian');
  conf(await p.evaluate(() => [...document.querySelectorAll('[data-tb="dc-hist"] tbody tr')].some(t => /CXR10/.test(t.textContent) && /Correção pendente/.test(t.textContent))), 'a linha mostra "Correção pendente"');
  await p.evaluate(() => { location.hash = '#/documentos/documentos'; }); await p.waitForTimeout(500);
  await p.evaluate(() => { S.user.perfil = 'colaborador'; S.user.estrela = false; render(); }); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !document.querySelector('[data-act="dc-novo"]')), 'colaborador não tem Novo documento');
  await p.click('[data-tb="dc-docs"] tbody tr:has-text("COMANDA ADUBAÇÃO")'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => !document.querySelector('#gv .gv-lx') && !document.querySelector('#gv [data-act="dc-edita"]') && !document.querySelector('#gv [data-act="dc-mover"]') && !!document.querySelector('#gv [data-act="dc-lancar"]')), 'colaborador: lança, mas sem lápis, lixeira e mover');
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  await p.evaluate(() => { S.user.perfil = 'principal'; render(); }); await p.waitForTimeout(200);
  const okDec = await p.evaluate(async id => { const r = await Aprov.decidir(id, true); return r; }, aid); await p.waitForTimeout(500);
  conf(okDec && await p.evaluate(() => { const l = S.lanc.find(x => x.alvoTipo === 'caixa' && x.alvoId === 'c1'); return l.obs === 'limpeza com cloro' && l.alterado === true && l.historico[0].pedidoPor === 'Joana Silva'; }), 'o superior aprova pelo sino e a correção é aplicada');
  console.log('Busca geral e Histórico do item:');
  await p.evaluate(() => bgAbrir()); await p.fill('#bg-q', 'pulverizadores'); await p.waitForTimeout(250);
  conf(await p.evaluate(() => [...document.querySelectorAll('#bg .bg-it')].some(x => /LIMPEZA PULVERIZADORES/.test(x.textContent))), 'a busca geral acha o documento');
  await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  conf(await p.evaluate(() => !!document.getElementById('gv') && /PULVERIZADORES/.test(document.querySelector('#gv h2').textContent)), 'Enter abre a gaveta do documento');
  await p.click('#gv [data-act="dc-hist"]'); await p.waitForTimeout(500);
  conf(await p.evaluate(() => location.hash === '#/documentos/historico' && [...document.querySelectorAll('[data-tb="dc-hist"] tbody tr')].every(t => /PULVERIZADORES/.test(t.textContent))), 'Histórico do item: abre o histórico já filtrado por ele');
  console.log('Data e hora no horário do aparelho:');
  conf(await p.evaluate(() => { const d = new Date(2026, 10, 8, 21, 52); return fmtDT(d.toISOString()) === '08/11/2026 21:52'; }), 'fmtDT usa a data local (21:52 de 08/11 não vira 09/11)');
  conf(p._er.length === 0, 'sem erros no console' + (p._er.length ? ': ' + p._er[0] : ''));
  await p.close();
  console.log('Celular 390 px:');
  p = await abre(b, 390, 844); await vai(p, '#/documentos/documentos');
  const m = await p.evaluate(() => ({ rola: document.documentElement.scrollWidth > innerWidth + 1, vs: Math.round(document.querySelector('.dc-vs').getBoundingClientRect().height), bt: Math.round(document.querySelector('[data-tb="dc-docs"] .tb-bar .ic-so').getBoundingClientRect().height) }));
  conf(!m.rola, 'não rola para o lado');
  conf(m.vs >= 40 && m.bt >= 40, 'toque confortável (' + m.vs + ', ' + m.bt + ' px)');
  await p.click('[data-act="dc-vista"][data-v="cal"]'); await p.waitForTimeout(200);
  conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && Math.round(document.querySelector('.dc-d').getBoundingClientRect().height) >= 44), 'calendário cabe na tela, dias com 44 px');
  await p.click('[data-act="dc-vista"][data-v="tab"]'); await p.waitForTimeout(150);
  await p.click('[data-tb="dc-docs"] tbody tr:has-text("PULVERIZADORES")'); await p.waitForTimeout(250);
  conf(await p.evaluate(() => { const g = document.getElementById('gv').getBoundingClientRect(); return g.width >= innerWidth - 1 && document.documentElement.scrollWidth <= innerWidth + 1; }), 'gaveta em tela cheia no celular');
  conf(p._er.length === 0, 'sem erros no console (celular)' + (p._er.length ? ': ' + p._er[0] : ''));
  await p.close(); await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
