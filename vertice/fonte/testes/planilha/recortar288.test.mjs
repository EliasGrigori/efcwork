/* v0.6.288 (D-196): recortar um bloco com contas que apontam para dentro dele e colar em células vazias, na mesma aba e em outra. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../../src/planilha/operacoes.js';
import { Motor } from '../../src/planilha/motor.js';
import { aplicarDiff, criarDiff } from '../../src/nucleo/diff.js';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { paraGuardar, paraMostrar } from '../../src/planilha/formula.js';
const cel = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' && v[0] === '=' ? { f: paraGuardar(v.slice(1)) } : { v }]));
const monta = () => { const c = planilhaVazia(); const id = c.ordem[0]; c.abas[id].nome = 'Um'; c.abas[id].cel = cel({ A1: 5, A2: '=A1*2', A3: '=SOMA(A1:A2)', A4: '=D1+$A$1', D1: 100, F1: '=A2+1', F2: '=SOMA(A1:A4)', F3: "=Um!A3" }); c.abas.b = { ...JSON.parse(JSON.stringify(c.abas[id])), id: 'b', nome: 'Dois', cel: cel({ D1: 7, G1: '=Um!A2' }) }; c.ordem = [id, 'b']; return [c, id]; };
const cola = (dest, l, col) => { const [c, id] = monta(), clip = O.copiar(c, id, { l1: 0, c1: 0, l2: 3, c2: 0 }); const { lote } = O.colar(c, dest === 'b' ? 'b' : id, l, col, clip, { recortar: true }); const c2 = aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, lote.mudancas())).conteudo; return [c2, id, new Motor(c2)]; };
const f = (c, a, k) => { const x = (c.abas[a].cel[k] || {}).f; return x == null ? undefined : paraMostrar(x); };
test('na mesma aba, a conta recortada segue as células que foram com ela', () => {
  const [c, id] = cola('a', 9, 2);
  assert.deepEqual(['C10', 'C11', 'C12', 'C13'].map((k) => f(c, id, k)), [undefined, 'C10*2', 'SOMA(C10:C11)', 'D1+$C$10']);
  assert.deepEqual(['F1', 'F2', 'F3'].map((k) => f(c, id, k)), ['C11+1', 'SOMA(C10:C13)', 'Um!C12']); assert.equal(f(c, 'b', 'G1'), 'Um!C11'); assert.equal(c.abas[id].cel.A1, undefined);
});
test('por cima de parte do próprio bloco também', () => { const [c, id] = cola('a', 1, 0); assert.deepEqual(['A2', 'A3', 'A4', 'A5'].map((k) => f(c, id, k)), [undefined, 'A2*2', 'SOMA(A2:A3)', 'D1+$A$2']); assert.equal(f(c, id, 'F1'), 'A3+1'); });
test('para outra aba: a de dentro vai junto e a de fora continua na aba de onde saiu', () => {
  const [c, id] = cola('b', 4, 1);
  assert.deepEqual(['B6', 'B7', 'B8'].map((k) => f(c, 'b', k)), ['B5*2', 'SOMA(B5:B6)', 'Um!D1+$B$5']);
  assert.deepEqual(['F1', 'F2', 'F3'].map((k) => f(c, id, k)), ['Dois!B6+1', 'SOMA(Dois!B5:B8)', 'Dois!B7']); assert.equal(f(c, 'b', 'G1'), 'Dois!B6');
});
