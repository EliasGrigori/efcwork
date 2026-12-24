/* v0.6.245 · estabilidade e rapidez, parte 2: aplicarDiff com muitas mudanças de uma vez (mover um cartão num quadro de mil).
   Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicarDiff, criarDiff, fazer, desfazer, novoHistorico, por } from '../../src/nucleo/diff.js';

const quadro = (n) => ({ nome: 'Quadro', conteudo: { itens: Object.fromEntries(Array.from({ length: n }, (_, i) => ['p' + i, { id: 'p' + i, texto: 'Cartão ' + i, ord: i, r: { x: i } }])), ordem: ['a', 'b'] } });

test('muitas mudanças de uma vez: o estado de antes fica igual e quem não mudou é o mesmo objeto', () => {
  const e = quadro(50), foto = JSON.stringify(e), m = {};
  for (let i = 0; i < 40; i++) m[`conteudo.itens.p${i}.ord`] = i + 1;
  m['conteudo.itens.p45'] = undefined; m['conteudo.itens.novo'] = { id: 'novo', r: { x: 1 } }; m['conteudo.itens.p3.r.x'] = 99; m['conteudo.ordem'] = ['b', 'a'];
  const d = aplicarDiff(e, criarDiff(e, m));
  assert.equal(JSON.stringify(e), foto);
  assert.equal(d.conteudo.itens.p7.ord, 8); assert.equal(d.conteudo.itens.p3.r.x, 99); assert.equal(d.conteudo.itens.p3.ord, 4);
  assert.ok(!('p45' in d.conteudo.itens)); assert.deepEqual(d.conteudo.ordem, ['b', 'a']);
  assert.equal(d.conteudo.itens.p48, e.conteudo.itens.p48); assert.notEqual(d.conteudo.itens.p7, e.conteudo.itens.p7);
});

test('o objeto que entra pela mudança não é mexido pela mudança seguinte da mesma leva', () => {
  const novo = { id: 'n', r: { x: 1 } }, e = quadro(3);
  const d = aplicarDiff(e, { ops: [{ c: 'conteudo.itens.n', d: novo }, { c: 'conteudo.itens.n.r.x', d: 2 }, { c: 'conteudo.itens.n.t', d: 'oi' }] });
  assert.deepEqual(novo, { id: 'n', r: { x: 1 } });
  assert.deepEqual(d.conteudo.itens.n, { id: 'n', r: { x: 2 }, t: 'oi' });
});

test('a lista de cartões é copiada uma vez só por leva (antes, uma vez para cada cartão)', () => {
  const e = quadro(200); let copias = 0;
  e.conteudo.itens = new Proxy(e.conteudo.itens, { ownKeys(t) { copias++; return Reflect.ownKeys(t); } });
  const ops = Array.from({ length: 150 }, (_, i) => ({ c: `conteudo.itens.p${i}.ord`, a: i, d: i + 1 }));
  const d = aplicarDiff(e, { ops });
  assert.equal(copias, 1); assert.equal(d.conteudo.itens.p149.ord, 150);
  const lento = (n) => { const q = quadro(n); let base = 0; const conta = new Set(); let s = q; for (const op of ops) { s = por(s, op.c, op.d); if (!conta.has(s.conteudo.itens)) { conta.add(s.conteudo.itens); base++; } } return base; };
  assert.equal(lento(200), 150);
});

test('fazer e desfazer 100 cartões volta exatamente ao que era', () => {
  const e = quadro(120), m = {}; for (let i = 0; i < 100; i++) m[`conteudo.itens.p${i}.ord`] = 100 - i;
  const f = fazer(novoHistorico(), e, criarDiff(e, m)), v = desfazer(f.h, f.estado);
  assert.deepEqual(v.estado, e); assert.equal(f.estado.conteudo.itens.p0.ord, 100);
});
