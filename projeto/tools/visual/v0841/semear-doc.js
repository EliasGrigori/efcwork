/* Dados INVENTADOS para fotografar a área Documentos (nenhum documento real: só nomes de teste no catálogo, sem conteúdo).
   Usado por cap-doc.js (page.evaluate). */
module.exports = async function semearDoc() {
  const ops = [], D = (col, id, dados) => ops.push({ col, tipo: 'set', id, dados });
  const hoje = hojeISO(), dia = n => addDias(hoje, n), quem = 'Pessoa Teste';
  const doc = (id, o) => D('sv2_docs', id, Object.assign({ setor: 'Qualidade', responsavel: 'Pessoa Teste', criadoEm: '2026-09-01T08:00:00.000Z' }, o));
  doc('d1', { codigo: 'FOR-T01', titulo: 'Registro de teste A', tipo: 'FOR', periodo: 'MENSAL', ultimoBase: dia(-40) });
  doc('d2', { codigo: 'FOR-T02', titulo: 'Registro de teste B', tipo: 'FOR', periodo: 'SEMANAL', ultimoBase: dia(-3) });
  doc('d3', { codigo: 'FOR-T03', titulo: 'Registro de teste C', tipo: 'FOR', periodo: 'QUINZENAL', ultimoBase: dia(-8) });
  doc('d4', { codigo: 'OAB-T01', titulo: 'Registro de teste D', tipo: 'OAB', periodo: 'ANUAL', ultimoBase: dia(-300), setor: 'Packing' });
  doc('d5', { codigo: 'FOR-T04', titulo: 'Registro de teste E', tipo: 'FOR', periodo: 'MENSAL' });
  doc('d6', { codigo: 'REG-T01', titulo: 'Licença de teste A', tipo: 'REGULATORIO', periodo: 'ANUAL', vencimento: dia(10), setor: 'Administração' });
  doc('d7', { codigo: 'REG-T02', titulo: 'Licença de teste B', tipo: 'REGULATORIO', periodo: 'ANUAL', vencimento: dia(-5), setor: 'Administração' });
  doc('d8', { codigo: 'REG-T03', titulo: 'Licença de teste C', tipo: 'REGULATORIO', periodo: 'ANUAL', vencimento: dia(200) });
  doc('d9', { codigo: 'FOR-T05', titulo: 'Registro de teste F', tipo: 'FOR', periodo: 'MENSAL', desativado: true });
  const cx = (id, o) => D('sv2_caixas', id, Object.assign({ periodo: 'SEMESTRAL', criadoEm: '2026-09-01T08:00:00.000Z' }, o));
  cx('c1', { tag: 'CX 01', local: 'Escritório', ultimaBase: dia(-200) }); cx('c2', { tag: 'CX 02', local: 'Packing', ultimaBase: dia(-170) });
  cx('c3', { tag: 'CX 03', local: 'Refeitório', ultimaBase: dia(-30) }); cx('c4', { tag: 'CX 04', local: 'Galpão' });
  let n = 0; const lc = o => D('sv2_lanc', 'l' + (n++), Object.assign({ lancadoPor: 'x', lancadoPorNome: quem }, o));
  lc({ alvoTipo: 'doc', alvoId: 'd2', alvoNome: 'FOR-T02 · Registro de teste B', data: dia(-3), ts: new Date(Date.now() - 3 * 864e5).toISOString(), entreguePor: 'Colaborador Teste' });
  lc({ alvoTipo: 'doc', alvoId: 'd3', alvoNome: 'FOR-T03 · Registro de teste C', data: dia(-8), ts: new Date(Date.now() - 8 * 864e5).toISOString(), entreguePor: 'Colaborador Teste', obs: 'Entregue com atraso de um dia' });
  lc({ alvoTipo: 'caixa', alvoId: 'c3', alvoNome: 'CX 03 · Refeitório', data: dia(-30), ts: new Date(Date.now() - 30 * 864e5).toISOString() });
  lc({ alvoTipo: 'doc', alvoId: 'd1', alvoNome: 'FOR-T01 · Registro de teste A', data: dia(-40), ts: new Date(Date.now() - 40 * 864e5).toISOString(), entreguePor: 'Colaborador Teste', alterado: true });
  const ip = (id, o) => D('efd_docs', id, Object.assign({ v: 1, id: id, status: 'vigente', origem: 'efcwork', criadoPor: quem, alteradoPor: quem, alteradoEm: new Date(Date.now() - 864e5 * 5).toISOString(), rev: 1 }, o));
  ip('ip1', { codigo: 'IMP-T01', nome: 'Impresso de teste A', pastaNome: 'Fichas', tipo: 'pdf' });
  ip('ip2', { codigo: 'IMP-T02', nome: 'Impresso de teste B', pastaNome: 'Fichas', tipo: 'pdf', rev: 3 });
  ip('ip3', { codigo: '', nome: 'Link de teste', pastaNome: 'Formulários', tipo: 'link', url: 'https://example.com' });
  ip('ip4', { codigo: 'IMP-T03', nome: 'Impresso de teste C', pastaNome: 'Custódias', tipo: 'pdf', status: 'obsoleto' });
  for (let i = 0; i < ops.length; i += 400) await Data.lote(ops.slice(i, i + 400));
  return ops.length;
};
