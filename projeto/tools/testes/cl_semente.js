/* v0.6.88: cópia de varredura-coletas/ferramentas/semear.js (dados INVENTADOS, só para teste). */
/* Dados INVENTADOS para fotografar Coletas (nenhum dado real da fazenda): talhões TX, laboratório de teste,
   amostras em todas as situações, programações, bebedouros e coletas de água. Usado por cap.js (page.evaluate). */
module.exports = async function semear() {
  const ops = [], D = (col, id, dados) => ops.push({ col, tipo: 'set', id, dados });
  const hoje = hojeISO(), dia = n => addDias(hoje, n), velho = '2026-10-01T08:00:00.000Z';
  D('sv2_cfg', 'coletas', { labs: ['LAB TESTE', 'LAB AMOSTRA'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }, { nome: 'FOLHA', gera: ['FOLHA'], pontosPorHa: 2 }] });
  D('sv2_analises', 'a1', { nome: 'Solo completo', tipo: 'SOLO', lab: 'LAB TESTE', sigla: 'SC', valor: 85.9, ativo: true, criadoEm: velho });
  D('sv2_analises', 'a2', { nome: 'Foliar completa', tipo: 'FOLHA', lab: 'LAB TESTE', sigla: 'FC', valor: 73.26, ativo: true, criadoEm: velho });
  D('sv2_analises', 'a3', { nome: 'Microbiológica', tipo: 'AGUA', lab: 'LAB AMOSTRA', sigla: 'MIC', valor: 96, ativo: true, criadoEm: velho });
  const cod = i => 'TX' + String(i).padStart(3, '0') + 'TAI24';
  for (let i = 1; i <= 8; i++) D('sv2_talhoes', 'T' + i, { codigo: cod(i), ativo: true, hectares: 2 + i % 4, cultura: i % 2 ? 'MAMÃO' : 'ACEROLA', variedade: i % 2 ? 'Formosa' : 'Okinawa', criadoEm: velho });
  const base = (i, a) => ({ tipo: a === 'a1' ? 'SOLO' : 'FOLHA', talhao: cod(1 + i % 8), analiseId: a, analiseNome: a === 'a1' ? 'Solo completo' : 'Foliar completa', sigla: a === 'a1' ? 'SC' : 'FC', lab: 'LAB TESTE', valor: a === 'a1' ? 85.9 : 73.26, situacao: 'ativa', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'Pessoa Teste', coletor: 'Pessoa Teste', prof: '0-20' });
  let n = 0; const add = extra => { const i = n++; D('sv2_coletas', 'c' + i, Object.assign(base(i, i % 3 ? 'a1' : 'a2'), extra)); };
  for (let i = 0; i < 6; i++) add({ data: dia(-1 - i % 3) });                                   /* não enviadas */
  for (let i = 0; i < 5; i++) add({ data: dia(-6), enviado: true, envio: dia(-5), os: 'OS-' + (1200 + i) }); /* aguardando laudo */
  for (let i = 0; i < 5; i++) add({ data: dia(-40), enviado: true, envio: dia(-38), os: 'OS-' + (1100 + i) });  /* laudo atrasado */
  for (let i = 0; i < 4; i++) add({ data: dia(-30), enviado: true, envio: dia(-29), os: 'OS-' + (1000 + i), laudo: true, laudoEm: dia(-15), laudoPor: 'Pessoa Teste' }); /* laudo baixado */
  for (let i = 0; i < 3; i++) add({ data: dia(-60), enviado: true, envio: dia(-59), os: 'OS-' + (900 + i), laudo: true, laudoEm: dia(-45), compra: 'solicitado' }); /* encerradas */
  for (let i = 0; i < 6; i++) D('sv2_prog', 'g' + i, { tipo: i % 2 ? 'FOLHA' : 'SOLO', talhao: cod(1 + i), pontos: 12, data: dia(i - 1), situacao: 'ativa', criadoEm: velho, prof: '0-20' });
  const nomes = ['Packing', 'Refeitório', 'Oficina', 'Escritório'];
  for (let i = 1; i <= 4; i++) D('sv2_bebs', 'b' + i, { codigo: 'BR 0' + i, local: nomes[i - 1], situacao: 'ativo', descricao: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' });
  const ag = { hora: '08:00', analiseId: 'a3', analiseNome: 'Microbiológica', qtd: 1, coletor: 'Pessoa Teste', lab: 'LAB AMOSTRA', os: '', obs: '', situacao: 'ativa', valor: 96, agente: [], gravidade: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' };
  D('sv2_aguacol', 'w1', Object.assign({}, ag, { data: dia(-2), pontoRef: 'beb:b1', pontoNome: 'BR 01', bebIds: ['b1'], resultado: 'PENDENTE', envio: '' }));
  D('sv2_aguacol', 'w2', Object.assign({}, ag, { data: dia(-20), pontoRef: 'beb:b2', pontoNome: 'BR 02', bebIds: ['b2'], resultado: 'PENDENTE', envio: dia(-19), enviado: true }));
  D('sv2_aguacol', 'w3', Object.assign({}, ag, { data: dia(-35), pontoRef: 'beb:b3', pontoNome: 'BR 03', bebIds: ['b3'], resultado: 'CONFORME', envio: dia(-34), enviado: true, laudoEm: dia(-28) }));
  for (let i = 0; i < ops.length; i += 400) await Data.lote(ops.slice(i, i + 400));
  return ops.length;
};
