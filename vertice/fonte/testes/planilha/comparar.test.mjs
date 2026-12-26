import { test } from 'node:test'; import assert from 'node:assert/strict';
import { alinhar, compararPlanilhas, contaNoDepois, linhasDoRelatorio } from '../../src/planilha/compararPlanilhas.js';
import { chave } from '../../src/planilha/ref.js';
const aba = (id, nome, linhas) => { const cel = {}; linhas.forEach((l, i) => l.forEach((v, j) => { if (v === '' || v == null) return; cel[chave(i, j)] = typeof v === 'string' && v[0] === '=' ? { f: v.slice(1) } : { v }; })); return { id, nome, cel }; };
const livro = (...a) => ({ v: 1, ordem: a.map((x) => x.id), abas: Object.fromEntries(a.map((x) => [x.id, x])), estilos: [{}], nomes: {} });
const BASE = [['Ponto', 'Cloro', 'pH', 'Soma'], ['Poço 1', 1.5, 7, '=B2+C2'], ['Poço 2', 0.4, 6.8, '=B3+C3'], ['Torneira', 0.8, 7.1, '=B4+C4'], ['Total', '=SUM(B2:B4)', '', '']];
const resumo = (r) => r.abas.flatMap((a) => a.itens.map((x) => x.tipo + ' ' + (x.k || x.pos) + (x.tipo === 'cel' ? ` ${x.at}>${x.dt}${x.conta ? ' conta' : ''}` : '')));
test('v0.6.283: iguais, nada; um valor mudado, a célula e a conta que depende dela', async () => {
  assert.equal((await compararPlanilhas(livro(aba('a', 'X', BASE)), livro(aba('b', 'X', BASE)))).total, 0);
  const d = BASE.map((l) => [...l]); d[2][1] = 0.9; assert.deepEqual(resumo(await compararPlanilhas(livro(aba('a', 'X', BASE)), livro(aba('b', 'X', d)))), ['cel B3 0,4>0,9', 'cel D3 7,2>7,7', 'cel B5 2,7>3,2']);
});
test('v0.6.283: linha inserida no meio aparece uma vez, e as de baixo não', async () => {
  const d = [BASE[0], BASE[1], ['Poço novo', 2, 7, '=B3+C3'], ['Poço 2', 0.4, 6.8, '=B4+C4'], ['Torneira', 0.8, 7.1, '=B5+C5'], ['Total', '=SUM(B2:B5)', '', '']];
  assert.deepEqual(resumo(await compararPlanilhas(livro(aba('a', 'X', BASE)), livro(aba('b', 'X', d)))), ['lin+ 2', 'cel B6 2,7>4,7']);
  assert.deepEqual(resumo(await compararPlanilhas(livro(aba('b', 'X', d)), livro(aba('a', 'X', BASE)))), ['lin- 2', 'cel B5 4,7>2,7']);
});
test('v0.6.283: coluna inserida, linha mudada e fórmula trocada pelo mesmo valor', async () => {
  const d = BASE.map((l, i) => [l[0], ['Hora', '08h', '09h', '10h', ''][i], l[1], l[2], ['Soma', '=C2+D2', '=C3+D3', 7.9, ''][i]]); d[4][2] = '=SUM(C2:C4)';
  const r = await compararPlanilhas(livro(aba('a', 'X', BASE)), livro(aba('b', 'X', d))); assert.deepEqual(resumo(r), ['col+ 1', 'cel E4 7,9>7,9 conta']); assert.deepEqual(linhasDoRelatorio(r)[1], ['X', 'E4', 'Fórmula', '=B4+C4', '7,9']);
});
test('v0.6.283: abas novas, tiradas e com o nome trocado', async () => {
  const r = await compararPlanilhas(livro(aba('a', 'X', BASE), aba('z', 'Velha', [['q']])), livro(aba('b', 'X', BASE), aba('n', 'N1', [['r']]), aba('m', 'N2', [['s']]))); assert.deepEqual([r.novas, r.tiradas, r.total], [['N1', 'N2'], ['Velha'], 3]);
  const s = await compararPlanilhas(livro(aba('a', 'Julho', BASE)), livro(aba('b', 'Agosto', BASE))); assert.deepEqual([s.total, s.abas[0].nomeAntes], [1, 'Julho']);
});
test('v0.6.283: alinhar e a conta com os endereços que andaram', () => {
  assert.deepEqual(alinhar(['a', 'b', 'c'], ['a', 'x', 'b', 'c'], () => 0), [[0, 0], [-1, 1], [1, 2], [2, 3]]);
  assert.equal(contaNoDepois('SUM($B$2:B4)+Outra!B2&"B2"+LOG10(B9)', new Map([[1, 1], [3, 5], [8, 9]]), new Map([[1, 2]])), 'SUM($C$2:C6)+Outra!B2&"B2"+LOG10(C10)');
});
