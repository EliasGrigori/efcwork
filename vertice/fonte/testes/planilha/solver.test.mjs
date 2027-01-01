/* v0.6.335: Solver: as contas (conferidas com problemas de resposta conhecida), o pedido na planilha e o arquivo do Excel. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../src/planilha/solverContas.js';
import * as S from '../../src/planilha/solver.js';
import { nomesDoSolver, solverDosNomes } from '../../src/planilha/xlsx/solverXlsx.js';
import { Motor } from '../../src/planilha/motor.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';

const I = Infinity, roda = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; }, perto = (a, b, t = 1e-5) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} ${b}`), P = (x0, lo, hi, f, int = [], grupos = []) => ({ n: x0.length, x0, lo, hi, int: new Set(int), grupos, f });
test('simplex: ótimo, preço-sombra, inteiros, sem limite, sem solução e conta que não é linear', () => {
  let r = roda(C.resolverLP(P([0, 0], [0, 0], [I, I], ([x, y]) => ({ z: -(3 * x + 5 * y), g: [[x, 4, '<='], [2 * y, 12, '<='], [3 * x + 2 * y, 18, '<=']] })))); assert.deepEqual(r.x, [2, 6]); assert.deepEqual(r.sombra.map((v) => -v), [-0, 1.5, 1]);
  r = roda(C.resolverLP(P([0, 0, 0], [0, 0, -I], [10, I, I], ([x, y, w]) => ({ z: 2 * x + 3 * y + w, g: [[x + y, 7.5, '>='], [w, -3, '>='], [x - y, 2, '=']] }), [0, 1]))); assert.deepEqual(r.x, [5, 3, -3]);
  /* mochila: 5 itens, melhor valor 15 com peso 15 (conferido com todas as combinações) */
  const v = [4, 2, 1, 10, 2], p = [12, 2, 1, 4, 1]; let m = 0; for (let b = 0; b < 32; b++) { let V = 0, W = 0; for (let i = 0; i < 5; i++) if (b >> i & 1) { V += v[i]; W += p[i]; } if (W <= 15) m = Math.max(m, V); } r = roda(C.resolverLP(P([0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], (x) => ({ z: -x.reduce((a, q, i) => a + q * v[i], 0), g: [[x.reduce((a, q, i) => a + q * p[i], 0), 15, '<=']] }), [0, 1, 2, 3, 4]))); assert.equal(r.x.reduce((a, q, i) => a + q * v[i], 0), m);
  assert.equal(roda(C.resolverLP(P([0, 0], [0, 0], [I, I], ([x, y]) => ({ z: -(x + y), g: [[x - y, 1, '<=']] })))).motivo, 'semLimite'); assert.equal(roda(C.resolverLP(P([0], [0], [I], ([x]) => ({ z: x, g: [[x, 5, '>='], [x, 3, '<=']] })))).motivo, 'semSolucao'); assert.equal(roda(C.resolverLP(P([1, 1], [0, 0], [I, I], ([x, y]) => ({ z: x * y, g: [] })))).motivo, 'naoLinear');
});
test('não linear: Rosenbrock, Hock-Schittkowski 71, a lata de menor chapa e o inteiro', () => {
  let r = roda(C.resolverGRG(P([-1.2, 1], [-I, -I], [I, I], ([x, y]) => ({ z: (1 - x) ** 2 + 100 * (y - x * x) ** 2, g: [] })))); perto(r.x[0], 1); perto(r.x[1], 1); const hs = ([a, b, c, d]) => ({ z: a * d * (a + b + c) + c, g: [[a * b * c * d, 25, '>='], [a * a + b * b + c * c + d * d, 40, '=']] }); r = roda(C.resolverGRG(P([1, 5, 5, 1], [1, 1, 1, 1], [5, 5, 5, 5], hs))); perto(hs(r.x).z, 17.0140173);
  r = roda(C.resolverGRG(P([1, 1], [0, 0], [I, I], ([q, h]) => ({ z: 2 * Math.PI * q * (q + h), g: [[Math.PI * q * q * h, 1000, '>=']] })))); perto(r.x[0], Math.cbrt(1000 / (2 * Math.PI)), 1e-4); perto(r.x[1], 2 * r.x[0], 1e-3); r = roda(C.resolverGRG(P([1, 1], [0, 0], [10, 10], ([x, y]) => ({ z: (x - 2.6) ** 2 + (y - 1.3) ** 2, g: [[x + y, 5, '<=']] }), [0]))); assert.equal(r.x[0], 3); perto(r.x[1], 1.3);
});
test('evolucionário: todos diferentes, conta em degraus e falta de limites', () => {
  const pt = [0, 3, 1, 5, 2, 4].map((k) => [Math.cos(k * Math.PI / 3), Math.sin(k * Math.PI / 3)]), volta = (x) => x.reduce((s, q, i) => { const a = pt[q - 1], b = pt[x[(i + 1) % 6] - 1]; return s + Math.hypot(a[0] - b[0], a[1] - b[1]); }, 0); let r = roda(C.resolverEvo(P([1, 2, 3, 4, 5, 6], Array(6).fill(1), Array(6).fill(6), (x) => ({ z: volta(x), g: [] }), [0, 1, 2, 3, 4, 5], [[0, 1, 2, 3, 4, 5]]))); perto(volta(r.x), 6); assert.equal(new Set(r.x).size, 6);
  r = roda(C.resolverEvo(P([0], [-10], [10], ([x]) => ({ z: Math.abs(Math.floor(x) - 3) + (x > 3.5 ? 0.1 : 0), g: [] })))); assert.ok(r.x[0] >= 3 && r.x[0] <= 3.5); assert.equal(roda(C.resolverEvo(P([0], [0], [I], ([x]) => ({ z: x, g: [] })))).motivo, 'semLimites');
});
/* plantar: mamão dá 300 e acerola 500 por hectare; 1 hora e 3 horas de trabalho, 2 e 1 de água (números inventados) */
const plan = (mais = {}) => ({ v: 1, ordem: ['a'], estilos: [{}], seq: 2, abas: { a: { id: 'a', nome: 'Plano', cel: { A2: { v: 'Mamão' }, B2: { v: 1 }, A3: { v: 'Acerola' }, B3: { v: 1 }, A5: { v: 'Trabalho' }, B5: { f: 'B2+3*B3' }, C5: { v: 30 }, A6: { v: 'Água' }, B6: { f: '2*B2+B3' }, C6: { v: 20 }, A8: { v: 'Ganho' }, B8: { f: 'B2*300+B3*500' } }, ...mais } } });
test('na planilha: objetivo, variáveis, restrições em faixa, limites, relatórios e mensagens', () => {
  const c = plan(), m = { obj: 'B8', t: 'max', vars: 'B2:B3', rest: [{ e: 'B5:B6', op: '<=', d: 'C5:C6' }], neg: 1, met: 'lp' }; let r = roda(S.resolver(c, 'a', m)); assert.equal(r.ok, true, r.texto); assert.deepEqual(r.x, [6, 8]); assert.equal(r.depois.obj, 5800); assert.deepEqual(r.sombra.map((v) => +v.toFixed(6)), [140, 80]); assert.equal(c.abas.a.cel.B2.v, 1, 'a planilha não muda'); assert.equal(S.gravarSolucao(c, 'a', r)['conteudo.abas.a.cel.B3'].v, 8);
  const x = { c, abaId: 'a', aba: c.abas.a, motor: new Motor(c) }, q = S.relatorio(x, m, r, 'resp'), cel = q.mud['conteudo.abas.a2'].cel; assert.ok(Object.values(cel).some((v) => v.v === '$B$5<=$C$5')); assert.ok(Object.values(cel).some((v) => v.v === 'No limite')); assert.ok(Object.values(S.relatorio(x, m, r, 'sens').mud['conteudo.abas.a2'].cel).some((v) => Math.abs(v.v - 140) < 1e-9));
  r = roda(S.resolver(c, 'a', { ...m, met: 'grg' })); assert.deepEqual(r.x, [6, 8]); r = roda(S.resolver(c, 'a', { ...m, t: 'val', v: '4000', met: 'grg' })); assert.ok(r.ok, r.texto); perto(r.depois.obj, 4000); r = roda(S.resolver(c, 'a', { ...m, rest: [...m.rest, { e: 'B2', op: '<=', d: '2' }, { e: 'B3', op: 'int' }] })); assert.deepEqual(r.x, [2, 9]); r = roda(S.resolver(c, 'a', { ...m, rest: [] })); assert.equal(r.motivo, 'semLimite'); r = roda(S.resolver(c, 'a', { ...m, rest: [{ e: 'B2:B3', op: 'dif' }] })); assert.equal(r.motivo, 'difSoEvo');
  for (const [mud, rx] of [[{ obj: '' }, /objetivo/], [{ obj: 'B2' }, /fórmula/], [{ vars: 'B5' }, /tem fórmula/], [{ vars: '' }, /variáveis/], [{ rest: [{ e: 'B5', op: '<=', d: '' }] }, /Restrição 1/], [{ rest: [{ e: 'B5:B6', op: '<=', d: 'C5:C7' }] }, /mesma quantidade/], [{ rest: [{ e: 'B5', op: 'int' }] }, /só valem para células variáveis/], [{ t: 'val', v: 'x' }, /número/]]) assert.match(S.lerModelo(c, 'a', { ...m, ...mud }).erro, rx);
});
test('o pedido do Solver vai e volta no .xlsx, nos nomes escondidos do Excel', async () => {
  const m = { obj: 'B8', t: 'val', v: '4000,5', vars: 'B2:B3', rest: [{ e: 'B5:B6', op: '<=', d: 'C5:C6' }, { e: 'B2', op: '>=', d: '1,5' }, { e: 'B3', op: 'int' }], neg: 1, met: 'grg' }, c = plan({ solver: m }), n = nomesDoSolver(c.abas.a), de = (k) => n.find((q) => q.nome === 'solver_' + k).ref; assert.equal(de('opt'), "'Plano'!$B$8"); assert.equal(de('rhs2'), '1.5'); assert.equal(de('rel3'), '4'); assert.equal(de('typ'), '3');
  const g = await gravarXlsx(c, new Motor(c)), v = (await lerXlsx(g.bytes)).conteudo; assert.deepEqual(v.abas[v.ordem[0]].solver, m); assert.ok(!Object.keys(v.nomes || {}).some((k) => k.startsWith('solver')), 'não aparece no Gerenciador de Nomes'); assert.equal(solverDosNomes({ opt: 'Plan1!#REF!', adj: 'Plan1!$A$1' }), null); assert.equal(solverDosNomes({ opt: 'Plan1!$C$1', adj: 'Plan1!$A$1,Plan1!$B$1', eng: '2', neg: '2', num: '0', typ: '2' }).vars, 'A1;B1');
});
