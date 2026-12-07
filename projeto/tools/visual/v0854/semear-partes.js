/* Dados INVENTADOS extras para as fotos da lista suspensa das partes (ITENS 854 em diante): uma caixa desativada, treinamentos nas 3 situações
   e duas pessoas de teste (uma bloqueada). Roda depois de semear-doc.js (v0841). Nenhum dado real. */
module.exports = async function semearPartes() {
  const ops = [], D = (col, id, dados) => ops.push({ col, tipo: 'set', id, dados }), hoje = hojeISO(), dia = n => addDias(hoje, n);
  D('sv2_caixas', 'c5', { tag: 'CX 05', local: 'Depósito', periodo: 'SEMESTRAL', desativado: true, criadoEm: '2026-09-01T08:00:00.000Z' });
  const tr = (id, o) => D('sv2_treinos', id, Object.assign({ instrutorNome: 'Pessoa Teste', local: 'Sala de teste', horas: 2, participantes: [], criadoEm: '2026-11-01T08:00:00.000Z' }, o));
  tr('t1', { titulo: 'Treinamento de teste A', data: dia(5), situacao: 'programado' }); tr('t2', { titulo: 'Treinamento de teste B', data: dia(12), situacao: 'programado' });
  tr('t3', { titulo: 'Treinamento de teste C', data: dia(-10), situacao: 'realizado' }); tr('t4', { titulo: 'Treinamento de teste D', data: dia(-20), situacao: 'cancelado', canceladoMotivo: 'Teste' });
  D('sv2_users', 'u-teste-1', { nome: 'Colaborador Teste', login: 'colaborador.teste', perfil: 'colaborador', ativo: true, criadoEm: '2026-10-01T08:00:00.000Z' });
  D('sv2_users', 'u-teste-2', { nome: 'Antigo Teste', login: 'antigo.teste', perfil: 'colaborador', ativo: false, bloqueado: true, criadoEm: '2026-10-01T08:00:00.000Z' });
  await Data.lote(ops); return ops.length;
};
