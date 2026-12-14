/* v0.6.197 (etapa 0.8.9, R51): Estatísticas da Pasta de Trabalho e a altura que o texto girado pede. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estatisticasPasta } from '../../src/planilha/estatisticasPasta.js';
import { alturaGirada, alturasParaGirar } from '../../src/planilha/alturaGirada.js';
import { normalizarPlanilha, planilhaVazia } from '../../src/planilha/modelo.js';
import { PorId } from '../../src/nucleo/comandos.js';
import { DESCRICAO as DICAS } from '../../src/nucleo/dicas.js';

test('Estatísticas: planilha atual e pasta inteira, como no Excel', () => {
  const c = normalizarPlanilha(planilhaVazia()); const id = c.ordem[0];
  c.ordem.push('a2'); c.abas.a2 = { id: 'a2', nome: 'Resumo', cel: { A1: { v: 'Total' }, B1: { f: 'SOMA(Planilha1!B2:B3)', v: 9 } }, com: { A1: { t: 'ver' } } };
  Object.assign(c.abas[id].cel, { B2: { v: 4 }, B3: { v: 5 }, D7: { v: 'Caixas' }, C9: { s: 1 } });
  c.abas[id].objs = [{ id: 'g1', tipo: 'grafico' }, { id: 'i1', tipo: 'imagem' }, { id: 'f1', tipo: 'forma' }, { id: 'f2', tipo: 'forma' }];
  c.tabelas = { t1: { nome: 'Coletas', aba: id }, t2: { nome: 'Outra', aba: 'a2' } }; c.nomes = { meta: {} };
  const e = estatisticasPasta(c, id);
  assert.deepEqual(e.atual, { fim: 'D7', dados: 3, formulas: 0, tabelas: 1, graficos: 1, imagens: 1, formas: 2, comentarios: 0 }, 'célula só com estilo não conta');
  assert.deepEqual(e.pasta, { planilhas: 2, dados: 5, formulas: 1, tabelas: 2, graficos: 1, imagens: 1, formas: 2, comentarios: 1, nomes: 1 });
  assert.equal(estatisticasPasta(normalizarPlanilha(planilhaVazia()), 'a1').atual.fim, 'A1', 'planilha vazia');
});
test('Texto girado: a altura que precisa e só aumenta (nunca diminui a linha)', () => {
  assert.equal(alturaGirada(100, 14.9, 90), 108, 'em pé: o comprimento do texto e a folga');
  assert.equal(alturaGirada(100, 14.9, 0), 0);
  assert.ok(alturaGirada(100, 14.9, 45) > 70 && alturaGirada(100, 14.9, 45) < 100, 'inclinado: entre os dois');
  assert.equal(alturaGirada(100, 14.9, 180), 108, 'para baixo é igual a para cima');
  assert.equal(alturaGirada(0, 14.9, 255, 5), Math.ceil(5 * 14.9 * 1.15 + 8), 'letras em pé');
  const medir = (l, c) => (l === 2 && c === 1 ? { larg: 200, tam: 14.9, n: 10 } : l === 3 && c === 1 ? { larg: 5, tam: 14.9, n: 1 } : null);
  const m = alturasParaGirar({ abaId: 'a1', faixas: [{ l1: 2, c1: 1, l2: 3, c2: 1 }], rot: 90, altAtual: () => 22, medir });
  assert.deepEqual(m, { 'conteudo.abas.a1.alt.2': 208 }, 'a linha 4 (texto curto) fica como está');
  assert.deepEqual(alturasParaGirar({ abaId: 'a1', faixas: [{ l1: 2, c1: 1, l2: 2, c2: 1 }], rot: 90, altAtual: () => 300, medir }), {}, 'linha já mais alta');
  assert.equal(alturasParaGirar({ abaId: 'a1', faixas: [{ l1: 2, c1: 1, l2: 2, c2: 1 }], rot: 90, altAtual: () => 22, medir: () => ({ larg: 900, tam: 14.9 }) })['conteudo.abas.a1.alt.2'], 400, 'no máximo 400');
});
test('Revisão e Exibir: os comandos com os nomes do Excel e dicas; os de comentário também na Planilha', () => {
  for (const id of ['revisao.estatisticas', 'exibir.vistaNormal', 'exibir.vistaQuebra', 'exibir.vistaLayout', 'exibir.zoomSelecao']) { assert.ok(PorId[id] && PorId[id].mods.includes('planilha'), id); assert.ok(DICAS[id], 'sem dica: ' + id); }
  for (const id of ['revisao.excluirComentario', 'revisao.comentarioAnterior', 'revisao.comentarioProximo']) assert.ok(PorId[id].mods.includes('planilha') && PorId[id].mods.includes('docx'), id);
  assert.equal(PorId['revisao.estatisticas'].nome, 'Estatísticas da Pasta de Trabalho');
  assert.equal(PorId['exibir.zoomSelecao'].nome, 'Zoom na Seleção');
});
