/* v0.6.303: tabela dinâmica: Mostrar valores como, as contas a mais, Valores em Linhas, e a ida e volta com o arquivo do Excel. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';
import { Motor } from '../../src/planilha/motor.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { calcularDinamica, criarDinamica, lerFonte, linhasDoNumero, mudancasDaDinamica } from '../../src/planilha/dinamica.js';
const L = [['Talhão', 'Fruta', 'Peso'], ['T1', 'Mamão', 10], ['T1', 'Mamão', 30], ['T1', 'Acerola', 20], ['T2', 'Mamão', 60], ['T3', 'Acerola', 20], ['T3', 'Mamão', 20]];
const fazer = (c, m) => { const d = structuredClone(c); for (const [k, v] of Object.entries(m)) { const p = k.split('.').slice(1); let o = d; while (p.length > 1) o = o[p.shift()] ??= {}; if (v === undefined) delete o[p[0]]; else o[p[0]] = v; } return d; };
const base = () => normalizarPlanilha({ v: 1, ordem: ['a1'], seq: 2, estilos: [{}], abas: { a1: { id: 'a1', nome: 'Lista', cel: Object.fromEntries(L.flatMap((l, i) => l.map((v, j) => ['ABC'[j] + (i + 1), { v }]))) } } });
function montar(d) { let c = base(); const src = { aba: 'a1', l1: 0, c1: 0, l2: 6, c2: 2 }, q = criarDinamica(c, 'a1', src, lerFonte(c, new Motor(c), src).campos); c = fazer(c, q.mud); c.abas[q.id].din = { ...c.abas[q.id].din, ...d }; const r = calcularDinamica(c, new Motor(c), c.abas[q.id].din); assert.ok(!r.erro, r.erro); c = fazer(c, mudancasDaDinamica(c, q.id, r)); const v = (k) => { const x = (c.abas[q.id].cel[k] || {}).v; return x && typeof x === 'object' ? x.e : typeof x === 'number' ? +x.toFixed(6) : x; }; return { c, r, v, id: q.id, col: (k, n = 7) => Array.from({ length: n }, (_, i) => v(k + (i + 1))) }; }
const P = (o) => ({ n: 'Peso', fn: 'soma', ...o }), T = { n: 'Talhão' }, F = { n: 'Fruta' };
/* por talhão: T1 60, T2 60, T3 40, total 160 */
test('diferença, % diferença, % de, com anterior, próximo e item fixo', () => {
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'dif', pb: T, pi: '<' })] }).col('B', 5), ['Soma de Peso (diferença)', undefined, 0, -20, undefined]);
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'pdif', pb: T, pi: 'tt1' })] }).col('B', 5).slice(1), [undefined, 0, -0.333333, undefined]);
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'de', pb: T, pi: '>' })] }).col('B', 5).slice(1), [1, 1.5, 1, undefined]);
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'dif', pb: F, pi: '<' })] }).col('B', 5).slice(1), ['#N/A', '#N/A', '#N/A', '#N/A'], 'campo base fora da tabela');
  const x = montar({ lin: [T], col: [F], val: [P({ p: 'de', pb: F, pi: 'tacerola' })] }); assert.deepEqual(['B3', 'C3', 'B4', 'C4', 'B5', 'C5', 'D5'].map(x.v), [1, 2, undefined, undefined, 1, 1, undefined], 'sem o da base fica vazio');
});
test('acumulado, posição, pai e índice', () => {
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'acum', pb: T }), P({ p: 'pacum', pb: T })] }).col('B', 5).slice(1), [60, 120, 160, undefined]);
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'pacum', pb: T })] }).col('B', 5).slice(1), [0.375, 0.75, 1, undefined]);
  assert.deepEqual(montar({ lin: [T], val: [P({ p: 'ordd', pb: T })] }).col('B', 5).slice(1), [1, 1, 2, undefined]); assert.deepEqual(montar({ lin: [T], val: [P({ p: 'ordc', pb: T })] }).col('B', 5).slice(1), [2, 2, 1, undefined]);
  const g = montar({ lin: [T, F], val: [P({ p: 'pail' })] }); assert.deepEqual(['A2', 'B2', 'B3', 'B4'].map(g.v), ['T1', 0.375, 0.333333, 0.666667]); assert.equal(g.v('B10'), 1);
  const h = montar({ lin: [T, F], val: [P({ p: 'pai', pb: T })] }); assert.deepEqual(['B2', 'B3', 'B4'].map(h.v), [1, 0.333333, 0.666667]);
  const i = montar({ lin: [T], col: [F], val: [P({ p: 'ind' })] }); assert.equal(i.v('B3'), +((20 * 160) / (60 * 40)).toFixed(6));
  /* no nível de dentro, o acumulado recomeça em cada grupo */ assert.deepEqual(['B3', 'B4', 'B6', 'B8', 'B9'].map(montar({ lin: [T, F], val: [P({ p: 'acum', pb: F })] }).v), [20, 60, 60, 20, 40]);
});
test('contar números, produto, desvio e variância da população', () => {
  const r = (fn) => montar({ lin: [T], val: [P({ fn })] }).col('B', 5); assert.deepEqual(r('contanum'), ['Contar Números de Peso', 3, 1, 2, 6]); assert.equal(r('produto')[1], 6000); assert.equal(r('varp')[1], 66.666667); assert.equal(r('desvp')[1], 8.164966); assert.equal(r('var')[1], 100); assert.equal(r('var')[2], '#DIV/0!');
});
test('v0.6.306: DesvPad da amostra', () => {
  const r = montar({ lin: [T], val: [P({ fn: 'desv' })] }).col('B', 5); assert.equal(r[0], 'DesvPad de Peso'); assert.equal(r[1], 10); assert.equal(r[2], '#DIV/0!');
});
test('valores em Linhas: um embaixo do outro, com subtotais e totais', () => {
  const x = montar({ lin: [T], val: [P(), P({ fn: 'conta' })], op: { vl: 1 } }); assert.deepEqual(x.col('A', 12), ['Talhão / Valores', 'T1', 'Soma de Peso', 'Contagem de Peso', 'T2', 'Soma de Peso', 'Contagem de Peso', 'T3', 'Soma de Peso', 'Contagem de Peso', 'Total Soma de Peso', 'Total Contagem de Peso']); assert.deepEqual(x.col('B', 12).slice(1), [undefined, 60, 3, undefined, 60, 1, undefined, 40, 2, 160, 6]);
  assert.equal(linhasDoNumero(new Motor(x.c), x.r, 2, 1).length, 3);
  const y = montar({ lin: [T, F], val: [P(), P({ fn: 'conta' })], op: { vl: 1 } }); assert.deepEqual(y.col('A', 11), ['Talhão / Fruta / Valores', 'T1', 'Acerola', 'Soma de Peso', 'Contagem de Peso', 'Mamão', 'Soma de Peso', 'Contagem de Peso', 'T1 Soma de Peso', 'T1 Contagem de Peso', 'T2']); assert.equal(y.v('B9'), 60);
  const z = montar({ val: [P(), P({ fn: 'conta' })], op: { vl: 1 } }); assert.deepEqual([z.col('A', 3), z.col('B', 3)], [['Valores', 'Soma de Peso', 'Contagem de Peso'], ['Valores', 160, 6]]);
});
test('ida e volta com o Excel: jeitos, item base, contas e valores em Linhas; abre igual', async () => {
  for (const d of [{ lin: [T], val: [P({ p: 'dif', pb: T, pi: '<' }), P({ p: 'pdif', pb: T, pi: 'tt2' })] }, { lin: [T], col: [F], val: [P({ p: 'de', pb: F, pi: 'tmamão' })] }, { lin: [T, F], val: [P({ p: 'pai', pb: T }), P({ p: 'pail' }), P({ p: 'acum', pb: F })] }, { lin: [T], val: [P({ p: 'ordd', pb: T }), P({ p: 'pacum', pb: T }), P({ fn: 'produto' }), P({ fn: 'varp' })] }, { lin: [T], col: [F], val: [P({ p: 'ind' }), P({ p: 'paic' })] },
    { lin: [T, F], val: [P(), P({ fn: 'conta' })], op: { vl: 1 } }, { lin: [T], col: [F], val: [P(), P({ fn: 'media' })], op: { vl: 1, gl: false } }, { lin: [T, F], val: [P(), P({ fn: 'maior' })], op: { vl: 1, sub: false } }]) {
    const x = montar(d), g = await gravarXlsx(x.c, new Motor(x.c)), v = (await lerXlsx(g.bytes)).conteudo, q = Object.values(v.abas).find((a) => a.din || a.dinNao); assert.ok(q.din, JSON.stringify([d, q.dinNao])); assert.equal(q.din.xl.igual, 1, JSON.stringify(d));
    assert.deepEqual(q.din.val.map((y) => [y.fn, y.p, y.pb, y.pi]), d.val.map((y) => [y.fn, y.p, y.pb, y.pi])); assert.equal(!!q.din.op.vl, !!(d.op && d.op.vl));
  }
});
