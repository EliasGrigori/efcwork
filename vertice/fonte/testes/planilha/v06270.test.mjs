/* Vértice Docs 0.8.66 (v0.6.270): propor uma revisão num rascunho. Dados inventados. */
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { proporNaCelula, mudancas, avaliar, aplicarItens, lerRascunho, guardarRascunho, podePropor } from '../../src/planilha/revisao.js';
import { escreverNoDocumento } from '../../src/planilha/modoDocumento.js'; import { Motor } from '../../src/planilha/motor.js'; import { normalizarPlanilha, estiloDe } from '../../src/planilha/modelo.js';
const nova = () => normalizarPlanilha({ v: 1, ordem: ['a', 'b'], abas: { a: { id: 'a', nome: 'Ficha', cel: { A1: { v: 'Cloro' }, B1: { v: 100 }, B2: { f: 'B1*2' }, B3: { v: 7, s: 1 } } }, b: { id: 'b', nome: 'Notas', cel: { A1: { v: 'oi' } } } }, estilos: [{}, { b: 1 }] });
const muda = (c, l, col, t, aba = 'a') => proporNaCelula(c, new Motor(c), aba, l, col, t);
test('a proposta muda qualquer célula sem conta, sem tocar no original', () => {
  const o = nova(), antes = JSON.stringify(o); let c = muda(o, 0, 1, '150').conteudo; c = muda(c, 4, 0, 'nova linha').conteudo; c = muda(c, 0, 0, '', 'b').conteudo;
  assert.equal(JSON.stringify(o), antes); assert.match(muda(o, 1, 1, '9').erro, /é uma conta/); assert.equal(podePropor(o, 'a', 1, 1), false); assert.match(escreverNoDocumento(o, new Motor(o), 'a', 4, 0, 'x').erro, /não está liberada/);
  const m = mudancas(o, c, [{ abaId: 'a', k: 'B1' }, { abaId: 'a', k: 'B1' }, { abaId: 'a', k: 'A5' }, { abaId: 'b', k: 'A1' }]); assert.deepEqual(m.map((x) => [x.aba, x.cel, x.av, x.dv]), [['Ficha', 'B1', 100, 150], ['Ficha', 'A5', null, 'nova linha'], ['Notas', 'A1', 'oi', null]]); assert.equal(m[0].at, '100');
  assert.deepEqual(mudancas(o, muda(c, 0, 1, '100').conteudo, [{ abaId: 'a', k: 'B1' }]), []);
});
test('quem decide vê se o documento mudou depois; o que se aplica guarda a aparência da célula e a conta acompanha', () => {
  const o = nova(), it = mudancas(o, muda(muda(o, 0, 1, '150').conteudo, 2, 1, '8').conteudo, [{ abaId: 'a', k: 'B1' }, { abaId: 'a', k: 'B3' }]); assert.deepEqual(avaliar(o, it).map((x) => x.sit), ['ok', 'ok']);
  const n = aplicarItens(o, it); assert.equal(n.abas.a.cel.B1.v, 150); assert.equal(n.abas.a.cel.B3.s, 1); assert.equal(n.abas.a.cel.B2.f, 'B1*2'); assert.deepEqual(avaliar(n, it).map((x) => x.sit), ['ja', 'ja']);
  const p = structuredClone(o); p.abas.a.cel.B1.v = 120; delete p.abas.a.cel.B3.v; p.abas.a.cel.B3.f = '1+1'; const r = avaliar(p, it); assert.deepEqual(r.map((x) => x.sit), ['mudou', 'conta']); assert.equal(r[0].agora, '120'); assert.equal(aplicarItens(p, it).abas.a.cel.B3.f, '1+1');
  const q = structuredClone(o); q.abas.z = q.abas.a; delete q.abas.a; q.ordem = ['z', 'b']; assert.equal(avaliar(q, it)[0].abaId, 'z', 'acha a aba pelo nome'); q.abas.z = { ...q.abas.z, nome: 'Outra' }; assert.equal(avaliar(q, it)[0].sit, 'sem'); assert.deepEqual(aplicarItens(q, it).abas.z.cel, q.abas.z.cel);
});
test('data escrita na proposta leva o formato; aba com senha pede a senha de quem aprova', () => {
  const o = nova(), d = muda(o, 0, 1, '26/12/2026').conteudo, it = mudancas(o, d, [{ abaId: 'a', k: 'B1' }]); assert.equal(it[0].dt, '26/12/2026'); assert.ok(it[0].nf); const n = aplicarItens(o, it); assert.match(estiloDe(n, n.abas.a.cel.B1).nf, /yy|aa/i);
  const t = structuredClone(o); t.abas.a.prot = { a: { password: 'CC1A' } }; assert.equal(avaliar(t, it)[0].trava, true); assert.equal(avaliar(o, it)[0].trava, undefined);
});
test('o rascunho é por conta e por documento, e some quando fica vazio', () => {
  const m = new Map(), g = { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  guardarRascunho(g, 'u1', 'd1', { itens: [{ cel: 'B1' }], motivo: 'x' }); assert.equal(lerRascunho(g, 'u1', 'd1').motivo, 'x'); assert.equal(lerRascunho(g, 'u2', 'd1'), null); assert.equal(lerRascunho(g, 'u1', 'd2'), null); guardarRascunho(g, 'u1', 'd1', { itens: [] }); assert.equal(m.size, 0);
  assert.equal(guardarRascunho({ setItem() { throw new Error('cheio'); } }, 'u', 'd', { itens: [1] }), false);
});
