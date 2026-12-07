/* Dados INVENTADOS para fotografar o Almoxarifado (nenhum dado real da fazenda): materiais genéricos de laboratório,
   lotes, entradas e saídas, solicitações e equipamentos em todas as situações. Usado por cap-alm.js (page.evaluate). */
module.exports = async function semearAlm() {
  const ops = [], D = (col, id, dados) => ops.push({ col, tipo: 'set', id, dados });
  const hoje = hojeISO(), dia = n => addDias(hoje, n), velho = '2026-09-01T08:00:00.000Z', quem = 'Pessoa Teste';
  const itens = [
    ['i1', 'MT-001', 'Álcool 70%', 'Armário A', 'L', 4], ['i2', 'MT-002', 'Luva nitrílica M', 'Armário A', 'cx', 3],
    ['i3', 'MT-003', 'Papel-filtro qualitativo', 'Armário B', 'pct', 2], ['i4', 'MT-004', 'Saco plástico para amostra', 'Prateleira 1', 'pct', 5],
    ['i5', 'MT-005', 'Frasco estéril 250 mL', 'Prateleira 1', 'un', 40], ['i6', 'MT-006', 'Solução tampão pH 7', 'Geladeira', 'frasco', 2],
    ['i7', 'MT-007', 'Etiqueta adesiva', 'Prateleira 2', 'rolo', 3], ['i8', 'MT-008', 'Ponteira 1000 µL', 'Armário B', 'cx', 2],
    ['i9', 'MT-009', 'Detergente neutro', 'Prateleira 2', 'L', 2], ['i10', 'MT-010', 'Máscara descartável', 'Armário A', 'cx', 2],
    ['i11', 'MT-011', 'Água destilada', 'Prateleira 3', 'L', 10], ['i12', 'MT-012', 'Caixa térmica pequena', 'Depósito', 'un', 1]];
  itens.forEach(([id, codigo, nome, local, un, min]) => D('sv2_alm_itens', id, { codigo, nome, local, un, min, ativo: true, criadoEm: velho, criadoPor: 'x' }));
  /* entradas (lotes): qtd, preço, validade */
  const ent = [['i1', 12, 18.5, dia(200)], ['i2', 6, 42.9, dia(400)], ['i3', 1, 31.0, ''], ['i4', 9, 12.4, ''], ['i5', 120, 2.15, dia(-3)], ['i6', 4, 58.0, dia(18)],
    ['i7', 5, 22.0, ''], ['i8', 1, 64.0, ''], ['i9', 6, 9.9, dia(300)], ['i10', 4, 27.5, dia(500)], ['i11', 30, 3.2, ''], ['i12', 2, 89.0, '']];
  let n = 0; const mov = o => D('sv2_alm_mov', 'm' + (n++), Object.assign({ porNome: quem, por: 'x', criadoEm: velho }, o));
  ent.forEach(([it, q, p, v], k) => mov({ tipo: k % 3 ? 'entrada' : 'inicial', itemId: it, itemNome: itens.find(x => x[0] === it)[2], qtd: q, preco: p, validade: v, lote: 'L' + (2400 + k), data: dia(-50 + k), doc: k % 3 ? 'NF ' + (5100 + k) : '' }));
  /* saídas deste mês (o lote é a entrada do mesmo item) */
  const sai = [['i1', 3], ['i4', 4], ['i5', 30], ['i2', 2], ['i11', 12], ['i1', 2], ['i5', 25], ['i8', 1], ['i12', 2], ['i9', 1]];
  sai.forEach(([it, q], k) => { const e = ent.findIndex(x => x[0] === it); mov({ tipo: 'saida', itemId: it, itemNome: itens.find(x => x[0] === it)[2], qtd: q, preco: ent[e][2], lotRef: 'm' + e, lote: 'L' + (2400 + e), validade: ent[e][3], data: dia(-k), motivo: k % 2 ? 'Uso no laboratório' : 'Coleta de campo', criadoEm: new Date(Date.now() - k * 36e5).toISOString() }); });
  mov({ tipo: 'ajuste', itemId: 'i7', itemNome: 'Etiqueta adesiva', qtd: -1, preco: 22, lotRef: 'm6', lote: 'L2406', data: dia(-4), motivo: 'Avariado' });
  /* solicitações */
  D('sv2_alm_sol', 's1', { numero: 'SOL-0031', data: dia(-2), solicitante: quem, liberador: 'Líder Teste', previsao: dia(5), situacao: 'pendente', linhas: [{ itemId: 'i8', nome: 'Ponteira 1000 µL', qtd: 4 }, { itemId: 'i3', nome: 'Papel-filtro qualitativo', qtd: 3 }], criadoEm: velho });
  D('sv2_alm_sol', 's2', { numero: 'SOL-0030', data: dia(-9), solicitante: quem, liberador: 'Líder Teste', previsao: dia(-1), situacao: 'pendente', linhas: [{ itemId: 'i12', nome: 'Caixa térmica pequena', qtd: 2 }], criadoEm: velho });
  D('sv2_alm_sol', 's3', { numero: 'SOL-0029', data: dia(-20), solicitante: quem, liberador: 'Líder Teste', previsao: dia(-12), situacao: 'atendida', atendidaEm: dia(-12), atendidaPor: quem, linhas: [{ itemId: 'i5', nome: 'Frasco estéril 250 mL', qtd: 100 }], criadoEm: velho });
  D('sv2_alm_sol', 's4', { numero: 'SOL-0028', data: dia(-31), solicitante: quem, liberador: 'Líder Teste', situacao: 'cancelada', canceladaPor: quem, canceladaMotivo: 'Pedido em dobro', linhas: [{ itemId: 'i1', nome: 'Álcool 70%', qtd: 6 }], criadoEm: velho });
  /* equipamentos */
  const eq = (id, o) => D('sv2_alm_equip', id, Object.assign({ situacao: 'ativo', tipo: 'un', criadoEm: velho }, o));
  eq('e1', { tag: 'EQ-01', nome: 'Balança analítica', marca: 'Marca A', modelo: 'BA-200', local: 'Laboratório', precisaCal: true, cal: { ultima: addDias(hoje, -400), freqMeses: 12 } });
  eq('e2', { tag: 'EQ-02', nome: 'pHmetro de bancada', marca: 'Marca B', local: 'Laboratório', precisaCal: true, cal: { ultima: addDias(hoje, -330), freqMeses: 12 } });
  eq('e3', { tag: 'EQ-03', nome: 'Termômetro digital', marca: 'Marca C', local: 'Packing', precisaCal: true, cal: { ultima: addDias(hoje, -60), freqMeses: 12 } });
  eq('e4', { tag: 'EQ-04', nome: 'Estufa de secagem', marca: 'Marca A', local: 'Laboratório', precisaCal: true });
  eq('e5', { tag: 'EQ-05', nome: 'GPS de mão', marca: 'Marca D', local: 'Campo', situacao: 'manutencao', precisaCal: false });
  eq('e6', { tag: 'EQ-06', nome: 'Trado holandês', marca: 'Marca E', local: 'Depósito', precisaCal: false });
  eq('e7', { tag: 'VD-01', nome: 'Béquer 250 mL', tipo: 'qtd', qtdLocal: { Laboratório: 8 }, precisaCal: false });
  for (let i = 0; i < ops.length; i += 400) await Data.lote(ops.slice(i, i + 400));
  return ops.length;
};
