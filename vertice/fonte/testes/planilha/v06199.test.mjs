/* v0.6.199 (etapa 0.8.10, R51): Avaliar Fórmula passo a passo, com o motor de verdade. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { passosDaFormula, literalPt } from '../../src/planilha/avaliarFormula.js';
import { Motor } from '../../src/planilha/motor.js';
import { normalizarPlanilha, planilhaVazia } from '../../src/planilha/modelo.js';
import { lerEndereco } from '../../src/planilha/ref.js';
import { paraMostrar } from '../../src/planilha/formula.js';

function montar(cel) {
  const c = planilhaVazia(); Object.assign(c.abas.a1.cel, cel);
  const n = normalizarPlanilha(c), m = new Motor(n);
  const passos = (k) => { const e = lerEndereco(k); return passosDaFormula(paraMostrar(n.abas.a1.cel[k].f), { valorDe: (r) => { const x = lerEndereco(r); return m.valor('a1', x.l1, x.c1); }, calcular: (t) => m.previa(t, 'a1', e.l1, e.c1) }); };
  return { passos };
}
const ver = (ps) => ps.map((p) => (p.marca ? p.texto.slice(0, p.marca[0]) + '[' + p.texto.slice(p.marca[0], p.marca[1]) + ']' + p.texto.slice(p.marca[1]) : '= ' + p.texto));

test('Avaliar passo a passo: endereços da esquerda para a direita, depois a conta', () => {
  const { passos } = montar({ C3: { v: 5 }, D3: { v: 7 }, E3: { f: 'C3+D3*2' } });
  assert.deepEqual(ver(passos('E3')), ['[C3]+D3*2', '5+[D3]*2', '[5+7*2]', '= 19']);
});
test('Avaliar passo a passo: função e parênteses de dentro para fora; faixa fica para a função', () => {
  const { passos } = montar({ A1: { v: 2 }, A2: { v: 4 }, B1: { f: 'SE(A1>1;(A1+A2)*2;0)' }, B2: { f: 'SUM(A1:A2)/2' }, B3: { f: 'A1&" kg"' } });
  assert.deepEqual(ver(passos('B1')), ['SE([A1]>1;(A1+A2)*2;0)', 'SE(2>1;([A1]+A2)*2;0)', 'SE(2>1;(2+[A2])*2;0)', 'SE(2>1;[(2+4)]*2;0)', '[SE(2>1;6*2;0)]', '= 12']);
  assert.deepEqual(ver(passos('B2')), ['[SOMA(A1:A2)]/2', '[6/2]', '= 3']);
  assert.deepEqual(ver(passos('B3')), ['[A1]&" kg"', '[2&" kg"]', '= "2 kg"'], 'o texto entre aspas não é mexido');
});
test('literalPt: número com vírgula, texto com aspas, VERDADEIRO/FALSO e vazio como zero', () => {
  assert.equal(literalPt(2.5), '2,5'); assert.equal(literalPt('a"b'), '"a""b"'); assert.equal(literalPt(true), 'VERDADEIRO'); assert.equal(literalPt(null), '0');
});
