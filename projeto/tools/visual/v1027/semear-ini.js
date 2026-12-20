/* Dados INVENTADOS para a varredura versão 2 · Início (ITENS 1027 em diante). Só nomes e textos de teste; nenhum dado real.
   Datas contadas a partir de hoje. Roda dentro do app (?demo=1): await p.evaluate(require('.../semear-ini.js')). */
module.exports = async function semearIni() {
  const C = Data.col.bind(Data), h = hojeISO(), d = n => addDias(h, n), ts = new Date().toISOString(), eu = S.user;
  const tf = (id, titulo, prazo, extra) => C('sv2_tarefas').set(id, Object.assign({ titulo: titulo, descricao: '', respId: eu.id, respNome: eu.nome, prazo: prazo, hora: '', status: 'todo', repete: '', porId: eu.id, criadoPor: eu.id, criadoPorNome: eu.nome, criadoEm: ts, hist: [{ ts: ts, porNome: eu.nome, txt: 'Anotou a tarefa' }] }, extra || {}));
  await tf('t1', 'Tarefa de teste 1 (atrasada)', d(-2), { hora: '09:00' });
  await tf('t2', 'Tarefa de teste 2 (passada por outra pessoa)', d(-1), { porId: 'uB', criadoPor: 'uB', criadoPorNome: 'Pessoa Teste B' });
  await tf('t3', 'Tarefa de teste 3 (hoje, em andamento)', d(0), { hora: '14:00', status: 'doing' });
  await tf('t4', 'Rotina de teste 4 (toda semana)', d(0), { repete: 'semanal', serieId: 't4' });
  await tf('t5', 'Tarefa de teste 5 (próximos dias)', d(2));
  await tf('t6', 'Tarefa de teste 6 (próximos dias)', d(5), { hora: '08:30' });
  await tf('t7', 'Tarefa de teste 7 (mais adiante)', d(20));
  await tf('t8', 'Tarefa de teste 8 (sem prazo)', '');
  await tf('t9', 'Tarefa de teste 9 (para Pessoa Teste B)', d(1), { respId: 'uB', respNome: 'Pessoa Teste B', confere: true });
  /* Apontamentos: um urgente e dois em aberto (aparecem em Pede atenção) */
  const ap = (id, grav, st, obs) => C('sv2_apont').set(id, { data: d(0), hora: '07:40', categoria: 'epi', setor: 'Setor Teste', grav: grav, gravOrig: grav, status: st, obs: obs, porId: 'uB', porNome: 'Pessoa Teste B', criadoEm: ts });
  await ap('a1', 'urgente', 'aberto', 'Apontamento de teste 1'); await ap('a2', 'media', 'aberto', 'Apontamento de teste 2'); await ap('a3', 'baixa', 'andamento', 'Apontamento de teste 3');
  /* Próximas coletas: avulsas pendentes nos próximos dias */
  const pg = (id, n, tipo, talhao, coletor) => C('sv2_prog').set(id, { data: d(n), tipo: tipo, talhao: talhao, coletor: coletor, criadoEm: ts, porId: eu.id, porNome: eu.nome });
  await pg('p1', 0, 'SOLO', 'Talhão Teste 01', 'Pessoa Teste A'); await pg('p2', 1, 'FOLHA', 'Talhão Teste 02', 'Pessoa Teste A');
  await pg('p3', 3, 'FRUTO', 'Talhão Teste 03', ''); await pg('p4', 6, 'SOLO', 'Talhão Teste 04', 'Pessoa Teste C');
  /* Almoxarifado: uma solicitação pendente */
  await C('sv2_alm_sol').set('s1', { numero: 'SOL-TESTE-01', situacao: 'pendente', itens: [{ nome: 'Material de teste', qtd: 1 }], solicitanteId: 'uB', solicitanteNome: 'Pessoa Teste B', criadoEm: ts });
  return true;
};
