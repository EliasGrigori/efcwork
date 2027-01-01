/* v0.6.320 (D-249): a linha da tabela que não cabe na folha continua na seguinte. A conta do corte, sem tela. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { comPedacos, escolher, linhaReal, mascara } from '../../src/documento/tabelaParte.js'; import { paginar } from '../../src/documento/paginar.js';
const cel = (n, mais = {}) => ({ f0: 2, f1: 2, pb: 2, linhas: Array.from({ length: n }, (_, i) => ({ y0: 2 + i * 10, y1: 12 + i * 10, j: i, sub: 0, n: 1 })), ...mais });
test('cada célula acaba na linha que cabe e leva ao menos uma', () => {
  assert.deepEqual(escolher([cel(1), cel(9)], null, 50), { fim: [1, 4], h1: 44, h2: 54 }); assert.deepEqual(escolher([cel(1), cel(9)], [1, 4], 30), { fim: [1, 6], h1: 24, h2: 34 }); assert.equal(escolher([cel(1), cel(9)], null, 10), null, 'nem a primeira linha cabe'); assert.equal(escolher([cel(2), cel(2)], null, 90), null, 'cabe tudo: não há o que dividir');
  const um = { f0: 0, f1: 0, pb: 0, linhas: Array.from({ length: 5 }, (_, i) => ({ y0: i * 10, y1: i * 10 + 10, j: 0, sub: i, n: 5 })) }; assert.deepEqual(escolher([um], null, 42).fim, [3], 'não deixa uma linha sozinha do parágrafo na outra folha'); assert.deepEqual(escolher([cel(2), { ...um }], null, 14).fim, [1, 1]);
});
test('reparte a tabela: o pedaço fica, o resto vai, e a linha maior que a folha ocupa várias', () => {
  const t = (cels, outras = []) => ({ i: 0, tipo: 'tabela', f: {}, antes: 0, depois: 0, linhas: [...outras.map((h) => ({ altura: h, topo: 0 })), { altura: Math.max(...cels.map((c) => c.linhas.length * 10 + 4)), topo: 0 }], cortar: (r, ini, sala) => (r === outras.length ? escolher(cels, ini, sala) : null) });
  const ms = [t([cel(1), cel(20)], [10])], f = paginar(ms, 100); assert.deepEqual(f.map((x) => x.map((p) => [p.de, p.ate])), [[[0, 2]], [[2, 3]], [[3, 4]]]); assert.deepEqual(ms[0].linhas.map((l) => [l.linha, l.altura]), [[0, 10], [1, 84], [1, 94], [1, 34]]); assert.equal(linhaReal(ms[0], 3), 1);
  const semCorte = [{ ...t([cel(1), cel(5)], [60]), cortar: () => null }]; assert.deepEqual(paginar(semCorte, 100).map((x) => x.map((p) => [p.de, p.ate])), [[[0, 1]], [[1, 2]]], 'a que não se divide vai inteira');
  const m = comPedacos({ linhas: [{ altura: 50, topo: 7 }] }, 0, { h1: 20, h2: 34, fim: [2] }); assert.deepEqual(m.linhas.map((l) => [l.altura, l.topo]), [[20, 7], [34, 7]]); assert.match(mascara([[10, 20]]), /clip-path:polygon\(.*10pt.*20pt/);
});
