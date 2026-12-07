/* Dados INVENTADOS para a varredura versão 2 · Qualidade (ITENS 863 em diante). Só nomes e textos de teste; nenhum dado real.
   Roda dentro do app (?demo=1), depois de v0841/semear-doc.js e v0854/semear-partes.js. */
module.exports = async function semearQual() {
  const C = Data.col.bind(Data), h = hojeISO(), ts = nowISO(), d = n => addDias(h, n), ag = n => new Date(Date.now() - n * 864e5).toISOString(), eu = S.user;
  const svg = (c1, c2) => 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="' + c1 + '"/><path d="M0 180 L100 100 L180 170 L240 130 L320 190 V240 H0Z" fill="' + c2 + '"/></svg>');
  /* apontamentos com NC */
  const ap = (id, dias, cat, setor, grav, obs, nc, extra) => C('sv2_apont').set(id, Object.assign({ data: d(-dias), hora: '08:10', criadoEm: ag(dias), porId: 'u-teste-1', porNome: 'Colaborador Teste', origem: 'rotina', categoria: cat, setor: setor, grav: grav, gravOrig: grav, gravHist: [], comunicado: true, obs: obs, fotos: [], fotosDepois: [], fotosOff: {}, status: 'aberto', hist: [], nc: nc }, extra || {}));
  const nc = (prazo, acao, fech) => Object.assign({ responsavel: 'Pessoa Teste A', prazo: prazo, acao: acao, abertaPorNome: eu.nome, ts: ts }, fech ? { fechada: true, fechadaEm: ts, fechadaPorNome: eu.nome, verificacao: fech } : {});
  await ap('apQ1', 12, 'acidente', 'Setor de teste 1', 'grave', 'Apontamento de teste 1', nc(d(-4), 'Ação de teste 1'));
  await ap('apQ2', 6, 'quimicos', 'Setor de teste 2', 'media', 'Apontamento de teste 2', nc(d(8), 'Ação de teste 2'));
  await ap('apQ3', 20, 'residuos', 'Setor de teste 3', 'baixa', 'Apontamento de teste 3', nc(d(-10), 'Ação de teste 3', 'Conferido no teste'), { status: 'resolvido', resolucao: { texto: 'Resolvido no teste', porNome: eu.nome, ts: ts } });
  /* auditoria interna enviada, com NCs */
  await C('sv2_rnc_foto').set('fq1', { rncId: 'rq1', ncId: 'x', papel: 'antes', dataUrl: svg('#9aa7b4', '#6f7d8c'), criadoEm: ts, porId: eu.id, marcas: [] });
  const D = [['Pessoa Teste A', 'estrutura', 'Local de teste 1', 'Não conformidade de teste 1', 'maior', [5, 4, 3]], ['Pessoa Teste B', 'estrutura', 'Local de teste 2', 'Não conformidade de teste 2', 'media', [3, 3, 4]],
    ['Pessoa Teste A', 'campo', 'Local de teste 3', 'Não conformidade de teste 3', 'media', [3, 2, 2]], ['', 'campo', 'Local de teste 4', 'Não conformidade de teste 4', 'baixa', null]];
  const ncs = D.map((x, i) => ({ id: 'nq' + (i + 1), n: i + 1, area: x[1], local: x[2], titulo: '', nc: x[3], leis: ['Requisito de teste ' + (i + 1)], lei: 'Requisito de teste ' + (i + 1), respId: '', respNome: x[0], ciente: i % 2 === 0, grav: x[4], obs: '', sug: i === 0 ? 'Sugestão de teste' : '', fotosAntes: i === 0 ? ['fq1'] : [], coresp: i === 1 ? [{ id: '', nome: 'Pessoa Teste A' }] : [], trat: x[4] === 'baixa' ? 'direta' : 'analise', criadoEm: ts, porId: eu.id, porNome: eu.nome }));
  ncs[0].ret = { res: 'resolvida', texto: 'Retorno de teste', ts: ag(2), porNome: eu.nome, fotosDepois: [] };
  await C('sv2_rnc').set('rq1', { numero: 'RNC-TESTE-01', tipo: 'Auditoria de teste', preparacao: '', auditorId: eu.id, auditorNome: eu.nome, acompanhante: '', data: d(-12), prazo: d(-3), prazoHist: [], ncs: ncs, situacao: 'enviada', enviadaEm: ag(9), criadoEm: ag(12), porId: eu.id, porNome: eu.nome });
  for (let i = 0; i < D.length; i++) { const g = D[i][5]; if (!g) continue; const c = auGutCalc(g[0], g[1], g[2]); await C('sv2_rnc_gut').set('nq' + (i + 1), { rid: 'rq1', ncId: 'nq' + (i + 1), g: g[0], u: g[1], t: g[2], gut: c.v, faixa: c.fx, cancelada: false, porId: eu.id, porNome: eu.nome, em: ts, hist: [] }); }
  /* análises de problema */
  const an = (id, n, o) => C('sv2_analise').set(id, Object.assign({ numero: 'ANP-' + h.slice(0, 4) + '-' + n, titulo: 'Problema de teste ' + n, descricao: 'Descrição de teste ' + n, local: 'Local de teste', data: d(-15), respId: eu.id, respNome: eu.nome, respHist: [], prazo: d(10),
    origem: 'recl', origemId: '', origemTxt: '', cliente: { nome: 'Cliente de teste', lote: 'Lote de teste', canal: 'E-mail' }, abertoPorId: eu.id, abertoPorNome: eu.nome, criadoEm: ag(15), situacao: 'aberta', contencao: null, porques: ['', '', '', '', ''], ishi: [], ishiPri: '', ishiV: 1, causa: '', m6: '',
    acoes: [], efic: null, eficHist: [], rev: 1, em: ts, porId: eu.id, porNome: eu.nome, hist: [{ ts: ag(15), porNome: eu.nome, rev: 1, o: 'abriu' }] }, o || {}));
  await an('anq1', '01', { porques: ['Porquê de teste 1', 'Porquê de teste 2', '', '', ''], causa: 'Causa de teste', acoes: [{ id: 'a1', oque: 'Ação de teste 1', quemId: eu.id, quemNome: eu.nome, quando: d(5), onde: 'Local de teste', porque: 'Teste', como: 'Teste', quanto: '', st: 'aberta', hist: [] }] });
  await an('anq2', '02', { origem: 'apont', origemId: 'apQ1', origemTxt: 'Apontamento de teste 1', cliente: null, prazo: d(-2) });
  await an('anq3', '03', { situacao: 'concluida', causa: 'Causa de teste', porques: ['Porquê de teste 1', 'Porquê de teste 2', 'Porquê de teste 3', '', ''], efic: { res: 'eficaz', texto: 'Eficácia de teste', data: d(-1), porId: eu.id, porNome: eu.nome, ts: ts } });
  await an('anq4', '04', { situacao: 'cancelada', cancEm: d(-3), cancPor: eu.nome, cancMotivo: 'Motivo de teste' });
  /* treinamento realizado com participantes de teste */
  await C('sv2_treinos').set('t3', { titulo: 'Treinamento de teste C', data: d(-10), situacao: 'realizado', instrutorNome: 'Pessoa Teste', local: 'Sala de teste', horas: 2, criadoEm: '2026-11-01T08:00:00.000Z',
    participantes: [{ nome: 'Pessoa Teste A', presente: true, eficaz: true }, { nome: 'Pessoa Teste B', presente: true, eficaz: null }, { nome: 'Pessoa Teste C', presente: false, eficaz: null }] });
  /* bugs e sugestões */
  const bg = (id, n, tipo, area, st, dias, extra) => C('sv2_bugs').set(id, Object.assign({ numero: n, tipo: tipo, area: area, titulo: (tipo === 'bug' ? 'Problema de teste ' : 'Sugestão de teste ') + n, descricao: 'Descrição de teste ' + n, foto: '', status: st, versao: 'EFCwork v0.6.92', tela: area + '/x', aparelho: 'celular · 390×844',
    porId: 'u-teste-1', porNome: 'Colaborador Teste', ts: ag(dias), hist: [{ ts: ag(dias), porNome: 'Colaborador Teste', status: 'novo', texto: 'Enviado' }] }, extra || {}));
  await bg('bq1', 1, 'bug', 'coletas', 'novo', 2); await bg('bq2', 2, 'sugestao', 'almox', 'analise', 5, { hist: [{ ts: ag(5), porNome: 'Colaborador Teste', status: 'novo', texto: 'Enviado' }, { ts: ag(4), porNome: eu.nome, status: 'analise', texto: 'Resposta de teste' }] });
  await bg('bq3', 3, 'bug', 'documentos', 'resolvido', 20, { versaoResolvido: 'EFCwork v0.6.90' }); await bg('bq4', 4, 'sugestao', 'inspecoes', 'naoprocede', 15);
  /* conversas */
  const m = (k, id, dias, por, nome, txt, men) => C('sv2_chat').set(k, { chave: id, ts: ag(dias), porId: por, porNome: nome, texto: txt, mencoes: men || [] });
  await m('cq1', 'doc:d1', 1, 'u-teste-1', 'Colaborador Teste', 'Mensagem de teste 1', [eu.id]); await m('cq2', 'treino:t3', 3, eu.id, eu.nome, 'Mensagem de teste 2');
  await m('cq3', 'apont:apQ1', 2, 'u-teste-1', 'Colaborador Teste', 'Mensagem de teste 3', [eu.id]); await m('cq4', 'doc:d7', 6, eu.id, eu.nome, 'Mensagem de teste 4');
  return true;
};
