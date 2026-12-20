/* Dados INVENTADOS para a varredura versão 2 · Rateios (ITENS 1034 em diante). Só nomes e textos de teste; nenhum dado real.
   Datas contadas a partir de hoje. Roda dentro do app (?demo=1): await p.evaluate(require('.../semear-rat.js')). */
module.exports = async function semearRat() {
  const C = Data.col.bind(Data), h = hojeISO(), d = n => addDias(h, n), ts = new Date().toISOString(), eu = S.user;
  await C('sv2_analises').set('an1', { nome: 'Análise de teste A', tipo: 'SOLO', valor: 85, ativo: true });
  await C('sv2_analises').set('an2', { nome: 'Análise de teste B', tipo: 'FOLHA', valor: 120, ativo: true });
  /* Campo: enviadas (pendentes e com solicitação) e uma cancelada */
  const co = (id, tipo, talhao, envio, lab, an, valor, extra) => C('sv2_coletas').set(id, Object.assign({ tipo: tipo, talhao: talhao, data: addDias(envio, -1), envio: envio, lab: lab, analiseId: an[0], analiseNome: an[1], valor: valor, situacao: 'enviada', criadoEm: ts, porId: eu.id, porNome: eu.nome }, extra || {}));
  const A = ['an1', 'Análise de teste A'], B = ['an2', 'Análise de teste B'];
  await co('c1', 'SOLO', 'Talhão Teste 01', d(-3), 'Laboratório Teste A', A, 85);
  await co('c2', 'SOLO', 'Talhão Teste 02', d(-3), 'Laboratório Teste A', A, 85);
  await co('c3', 'FOLHA', 'Talhão Teste 03 com o nome bem comprido para ver o corte', d(-10), 'Laboratório Teste B', B, 120, { os: 'OS-TESTE-11' });
  await co('c4', 'FOLHA', 'Talhão Teste 04', d(-40), 'Laboratório Teste B', B, 120, { os: 'OS-TESTE-07', compra: 'solicitado', pedidoSankhya: '9001', dataSolicitacao: d(-30), solicitadoPor: eu.id, solicitadoPorNome: 'Pessoa Teste', nf: 'NF-TESTE-1' });
  await co('c5', 'SOLO', 'Talhão Teste 05', d(-40), 'Laboratório Teste A', A, 85, { os: 'OS-TESTE-07', compra: 'solicitado', pedidoSankhya: '9001', dataSolicitacao: d(-30), solicitadoPor: eu.id, solicitadoPorNome: 'Pessoa Teste', nf: 'NF-TESTE-1' });
  await co('c6', 'FRUTA', 'Talhão Teste 06', d(-15), 'Laboratório Teste A', A, 95, { situacao: 'cancelada', enviado: true });
  /* Água */
  await C('sv2_aguacol').set('w1', { pontoNome: 'Ponto de água Teste 1', data: d(-5), envio: d(-4), lab: 'Laboratório Teste C', analiseNome: 'Análise de água teste', valor: 60, qtd: 2, situacao: 'enviada', criadoEm: ts });
  await C('sv2_aguacol').set('w2', { pontoNome: 'Ponto de água Teste 2', data: d(-35), envio: d(-34), lab: 'Laboratório Teste C', analiseNome: 'Análise de água teste', valor: 60, qtd: 1, situacao: 'enviada', os: 'OS-TESTE-03', compra: 'solicitado', pedidoSankhya: '9000', dataSolicitacao: d(-33), solicitadoPorNome: 'Pessoa Teste', nf: 'NF-TESTE-0', criadoEm: ts });
  /* Calibração: uma solicitação com dois equipamentos com valor */
  await C('sv2_alm_equip').set('e1', { tag: 'EQ-T01', nome: 'Equipamento de teste 1', situacao: 'ativo', local: 'Local Teste A' });
  await C('sv2_alm_equip').set('e2', { tag: 'EQ-T02', nome: 'Equipamento de teste 2', situacao: 'ativo', local: 'Local Teste A' });
  await C('sv2_alm_cal').set('k1', { numero: 'CAL-TESTE-01', prestador: 'Prestador Teste', situacao: 'cotacao', cotacaoEm: d(-6), criadoEm: ts, itens: [{ equipId: 'e1', tag: 'EQ-T01', nome: 'Equipamento de teste 1', valor: 210 }, { equipId: 'e2', tag: 'EQ-T02', nome: 'Equipamento de teste 2', valor: 180 }] });
  return true;
};
