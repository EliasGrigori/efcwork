/* Dados INVENTADOS para a varredura versão 2 · Inspeções (ITENS 1017 em diante). Só nomes e textos de teste; nenhum dado real.
   Datas contadas a partir de hoje. Roda dentro do app (?demo=1): await p.evaluate(require('.../semear-insp.js')). */
module.exports = async function semearInsp() {
  const C = Data.col.bind(Data), h = hojeISO(), d = n => addDias(h, n), ts = new Date().toISOString(), eu = S.user;
  const svg = (c1, c2) => 'data:image/svg+xml;base64,' + btoa('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="' + c1 + '"/><path d="M0 180 L100 100 L180 170 L240 130 L320 190 V240 H0Z" fill="' + c2 + '"/></svg>');
  /* Cloro: 5 bebedouros ativos em 3 locais, 1 caixa, 1 cadastro pendente */
  const B = [['b1', 'BT 01', 'Local Teste A'], ['b2', 'BT 02', 'Local Teste A'], ['b3', 'BT 03', 'Local Teste B'], ['b4', 'BT 04', 'Local Teste B'], ['b5', 'BT 05', 'Local Teste C']];
  for (const b of B) await C('sv2_bebs').set(b[0], { codigo: b[1], local: b[2], tipo: 'bebedouro', situacao: 'ativo', ativoDesde: d(-60) + 'T08:00:00' });
  await C('sv2_bebs').set('b6', { codigo: 'BT 06', local: 'Local Teste C', tipo: 'bebedouro', situacao: 'pendente', criadoPor: 'uX', criadoPorNome: 'Pessoa Teste B', criadoEm: ts });
  const cl = (id, dia, hora, b, v, extra) => C('sv2_cloro').set(id, Object.assign({ data: dia, hora: hora, pontoTipo: 'beb', pontoId: b[0], pontoNome: b[1], local: b[2], valor: v, situacao: v < 0.2 || v > 2 ? 'aberto' : 'ok', lancadoPor: 'uA', lancadoPorNome: 'Pessoa Teste A', ts: new Date(dia + 'T' + hora + ':00').toISOString() }, extra || {}));
  let k = 0;
  for (let n = 6; n >= 1; n--) for (const b of B) { if (n === 1 && b[0] === 'b5') continue; k++; await cl('c' + k, d(-n), '07:' + String(10 + (k % 40)).padStart(2, '0'), b, [0.8, 1.1, 0.6, 1.4, 0.9][k % 5]); }
  await cl('cx1', d(0), '07:20', B[2], 0.12); await cl('cx2', d(0), '07:35', B[3], 2.4); await cl('cx3', d(0), '07:50', B[0], 1.2);
  await C('sv2_cloro').set('cx4', { data: d(-1), hora: '08:10', pontoTipo: 'caixa', pontoId: 'cxa', pontoNome: 'CX 01', local: 'Caixa Teste', valor: 3.1, lancadoPor: 'uA', lancadoPorNome: 'Pessoa Teste A', ts: new Date(d(-1) + 'T08:10:00').toISOString() });
  /* Apontamentos: semana atual e anteriores, todas as gravidades e situações */
  const ap = (id, data, hora, cat, setor, grav, st, obs, extra) => C('sv2_apont').set(id, Object.assign({ data: data, hora: hora, categoria: cat, setor: setor, grav: grav, gravOrig: grav, status: st, obs: obs, porId: 'uB', porNome: 'Pessoa Teste B', criadoEm: data + 'T' + hora + ':00' }, extra || {}));
  await ap('a1', d(0), '07:40', 'acidente', 'Packing House', 'urgente', 'aberto', 'Apontamento de teste 1: piso molhado na entrada', { nc: { responsavel: 'Pessoa Teste C', prazo: d(-1), acao: 'Ação de teste 1', abertaPor: 'uB', abertaPorNome: 'Pessoa Teste B', ts: ts } });
  await ap('a2', d(0), '10:15', 'epi', 'Campo', 'media', 'andamento', 'Apontamento de teste 2: sem luva');
  await ap('a3', d(-1), '15:30', 'residuos', 'Refeitório', 'baixa', 'resolvido', 'Apontamento de teste 3: lixo fora da lixeira');
  await ap('a4', d(-2), '08:00', 'quimicos', 'Almoxarifado', 'grave', 'aberto', 'Apontamento de teste 4: frasco sem tampa');
  await ap('a5', d(-3), '09:20', 'estrutura', 'Oficina', 'media', 'nao_procede', 'Apontamento de teste 5: placa solta');
  await ap('a6', d(-12), '08:00', 'estrutura', 'Campo', 'baixa', 'aberto', 'Apontamento de teste 6: de outra semana');
  /* Auditoria interna: uma RNC registrando e uma fechada */
  const F = [svg('#9aa7b4', '#6f7d8c'), svg('#b9a88a', '#8c7a5c')];
  for (let i = 0; i < F.length; i++) await C('sv2_rnc_foto').set('rf' + i, { rncId: 'r1', ncId: 'x', papel: 'antes', dataUrl: F[i], criadoEm: ts, porId: eu.id, marcas: [] });
  const D = [['Pessoa Teste A', 'estrutura', 'Local Teste A', 'Não conformidade de teste 1', 'maior', [5, 4, 3]], ['Pessoa Teste A', 'estrutura', 'Local Teste B', 'Não conformidade de teste 2', 'media', [3, 3, 4]],
    ['Pessoa Teste B', 'campo', 'Local Teste C', 'Não conformidade de teste 3', 'media', [3, 2, 2]], ['Pessoa Teste C', 'campo', 'Local Teste C', 'Não conformidade de teste 4', 'baixa', null]];
  const ncs = D.map((x, i) => ({ id: 'n' + (i + 1), n: i + 1, area: x[1], local: x[2], titulo: '', nc: x[3], leis: ['Requisito de teste ' + (i + 1)], lei: 'Requisito de teste ' + (i + 1), respId: '', respNome: x[0], ciente: i % 2 === 0, grav: x[4], obs: '', sug: '', fotosAntes: i < 2 ? ['rf' + i] : [], coresp: [], trat: x[4] === 'baixa' ? 'direta' : 'analise', criadoEm: ts, porId: eu.id, porNome: eu.nome }));
  await C('sv2_rnc').set('r1', { numero: 'RNC-TESTE-01', tipo: 'Global G.A.P.', preparacao: '', auditorId: eu.id, auditorNome: eu.nome, acompanhante: 'Pessoa Teste B', data: h, prazo: d(9), prazoHist: [], ncs: ncs, situacao: 'registro', criadoEm: ts, porId: eu.id, porNome: eu.nome });
  for (let i = 0; i < D.length; i++) { const g = D[i][5]; if (!g) continue; const c = auGutCalc(g[0], g[1], g[2]); await C('sv2_rnc_gut').set('n' + (i + 1), { rid: 'r1', ncId: 'n' + (i + 1), g: g[0], u: g[1], t: g[2], gut: c.v, faixa: c.fx, cancelada: false, porId: eu.id, porNome: eu.nome, em: ts }); }
  await C('sv2_rnc').set('r2', { numero: 'RNC-TESTE-00', tipo: 'Ecocert Orgânico', auditorId: eu.id, auditorNome: eu.nome, data: d(-40), prazo: d(-30), prazoHist: [], ncs: [Object.assign({}, ncs[3], { id: 'm1', n: 1 })], situacao: 'fechada', criadoEm: new Date(Date.now() - 40 * 864e5).toISOString(), porId: eu.id, porNome: eu.nome });
  return true;
};
