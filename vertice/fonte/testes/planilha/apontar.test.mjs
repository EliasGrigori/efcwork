/* v0.6.343: apontar células com a janela aberta (contas puras). */
import test from 'node:test'; import assert from 'node:assert/strict'; import * as A from '../../src/planilha/apontar.js'; import { MAX_LIN, MAX_COL } from '../../src/planilha/ref.js';
const f = (l1, c1, l2 = l1, c2 = c1) => ({ l1, c1, l2, c2 }), col = (a, b = a) => f(0, a, MAX_LIN - 1, b), lin = (a, b = a) => f(a, 0, b, MAX_COL - 1), val = { abs: 1, igual: 1, inteira: 1, outra: 1 };
test('o endereço: com e sem $, outra aba, coluna e linha inteiras', () => {
  assert.equal(A.textoDoPonto(f(1, 0, 4, 0), val), '$A$2:$A$5'); assert.equal(A.textoDoPonto(f(4, 1, 1, 0)), 'A2:B5'); assert.equal(A.textoDoPonto(f(1, 1), val, 'Minha lista'), "'Minha lista'!$B$2"); assert.equal(A.textoDoPonto(col(1), val), '$B:$B'); assert.equal(A.textoDoPonto(lin(2, 3), val), '$3:$4');
  assert.equal(A.textoDoPonto(col(1), {}, null, { lMax: 9, cMax: 4 }), 'B1:B10', 'janela que não aceita a coluna toda: até onde há dados'); assert.equal(A.textoDoPonto(f(1, 0, 4, 3), { uma: 1 }), 'A2'); assert.equal(A.textoDoPonto(f(0, 2, 1, 3), { eixo: 'lin' }), '1:2'); assert.equal(A.textoDoPonto(f(0, 2, 1, 3), { eixo: 'col' }), 'C:D');
});
test('onde entra: troca o endereço, soma com Ctrl e entra no meio da conta', () => {
  const e = (v, r, o) => A.encaixar(v, r, o).texto; assert.equal(e('', '$A$1', { op: val }), '=$A$1'); assert.equal(e('Sim;Não', '$A$1:$A$2', { op: val }), '=$A$1:$A$2'); assert.equal(e('=$A$1', '$B$2', { op: val, trecho: { i: 1, f: 5, t: '$A$1' } }), '=$B$2');
  assert.equal(e('B2', 'D1:D4', { op: { varias: 1 }, mais: true }), 'B2;D1:D4'); assert.equal(e('=SOMA()', '$A$1', { op: { ...val, conta: 1 }, cursor: [6, 6] }), '=SOMA($A$1)'); assert.equal(e('=SOMA($A$1)', '$C$3', { op: { ...val, conta: 1 }, trecho: { i: 6, f: 10, t: '$A$1' } }), '=SOMA($C$3)'); assert.equal(e('5', '$A$1', { op: { ...val, conta: 1 } }), '=$A$1');
});
test('o que já está no campo', () => { assert.deepEqual(A.faixaEscrita("='Minha lista'!$B$2:$B$5"), { aba: 'Minha lista', f: f(1, 1, 4, 1) }); assert.deepEqual(A.faixaEscrita('=$B:$B').f, col(1)); for (const t of ['Sim;Não', 'Analistas', '=SOMA(A1)', '', '12']) assert.equal(A.faixaEscrita(t), null, t); });
test('lista que aponta para a coluna da tabela: linha nova entra na lista, também em outra aba', async () => {
  const { normalizarPlanilha, planilhaVazia } = await import('../../src/planilha/modelo.js'), { Lote } = await import('../../src/planilha/operacoes.js'), { crescerAoDigitar } = await import('../../src/planilha/tabelaViva.js');
  const c0 = planilhaVazia(), a = c0.ordem[0]; c0.abas.b2 = { ...JSON.parse(JSON.stringify(c0.abas[a])), nome: 'Uso' }; c0.ordem.push('b2'); c0.abas[a].nome = 'Cad'; c0.abas[a].cel = { A1: { v: 'Fruta' }, A2: { v: 'Mamão' }, A3: { v: 'Coco' } }; c0.tabelas = { t1: { nome: 'T', aba: a, l1: 0, c1: 0, l2: 2, c2: 0, cab: 1, cols: ['Fruta'], est: {} } };
  c0.abas[a].val = [{ t: 'list', fx: 'D2', f1: '$A$2:$A$3' }, { t: 'list', fx: 'D3', f1: '$A$2:$A$2' }]; c0.abas.b2.val = [{ t: 'list', fx: 'B2', f1: 'Cad!$A$2:$A$3' }]; const c = normalizarPlanilha(c0), lote = new Lote(c); lote.por(a, 'A4', { v: 'Manga' }); const r = crescerAoDigitar(c, lote, a, 3, 0); assert.ok(r, 'cresceu'); const o = lote.outras;
  assert.deepEqual(o[`conteudo.abas.${a}.val`].map((q) => q.f1), ['$A$2:$A$4', '$A$2:$A$2']); assert.equal(o['conteudo.abas.b2.val'][0].f1, 'Cad!$A$2:$A$4');
});
