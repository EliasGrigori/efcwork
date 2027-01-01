/* v0.6.329 (D-326 e D-327): as contas do Kanban no papel, sem tela: nada some, nada passa da folha, e o texto vai inteiro. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { folhasDoKanban, medirCartao } from '../../src/quadro/kanbanNoPapel.js'; import { normalizarQuadro } from '../../src/quadro/modelo.js';
const ctx = { font: '', measureText(t) { const f = parseFloat((/([\d.]+)px/.exec(this.font) || [])[1]) || 14; return { width: String(t).length * f * 0.5 }; } };
const q = (n, cols, mais = () => ({})) => normalizarQuadro({ v: 1, colunas: Array.from({ length: cols }, (_, i) => ({ id: 'c' + i, nome: 'Coluna ' + i })), etiquetas: [{ id: 'e', nome: 'Campo', cor: '#0f766e' }], itens: Array.from({ length: n }, (_, i) => ({ id: 'i' + i, tipo: 'postit', cor: 'verde', texto: 'Conferir o filtro da linha ' + i, col: 'c' + (i % cols), ko: i, ...mais(i) })) });
const ids = (fs) => fs.flatMap((f) => f.cols.flatMap((k) => k.cards.map((x) => x.m.it.id)));
test('poucos cartões: uma folha; muitos: várias, cada cartão uma vez, na ordem, dentro da folha', () => {
  assert.equal(folhasDoKanban(ctx, q(6, 3)).length, 1); const c = q(90, 3), fs = folhasDoKanban(ctx, c); assert.ok(fs.length > 2); const l = ids(fs); assert.equal(l.length, 90); assert.equal(new Set(l).size, 90);
  for (const k of [0, 1, 2]) { const v = fs.flatMap((f) => f.cols[k].cards.map((x) => +x.m.it.id.slice(1))); assert.deepEqual(v, [...v].sort((a, b) => a - b)); }
  for (const f of fs) { assert.ok(f.H <= f.W * 0.64 + 1); for (const k of f.cols) for (const x of k.cards) assert.ok(x.y + x.m.h <= f.H - 24); } assert.equal(fs[1].cols[0].resto, true); assert.equal(fs[0].cols[0].resto, false);
  assert.equal(folhasDoKanban(ctx, c, { inteira: true }).length, 1, 'a imagem é uma só');
});
test('muitas colunas: até 7 juntas; depois dividem por igual, e nenhuma coluna some', () => { assert.equal(folhasDoKanban(ctx, q(14, 7)).length, 1); const fs = folhasDoKanban(ctx, q(20, 10)); assert.deepEqual(fs.map((f) => f.cols.length), [5, 5]); assert.equal(fs[0].W, fs[1].W); });
test('o cartão: texto inteiro (sem parar na 6ª linha), título, rodapé e andamento contam na altura; cartão maior que a folha não trava', () => {
  const c = q(1, 3, () => ({ texto: 'palavra '.repeat(80).trim(), tit: 'Preparo', resp: 'Ana Souza', prazo: '2030-01-02', g: 5, u: 5, t: 5, ini: { q: 'Ana', em: '2026-12-01T10:00:00Z' }, nota: 'ver' })), it = Object.values(c.itens)[0], m = medirCartao(ctx, c, it, { hoje: '2027-01-01' });
  assert.ok(m.linhas.ls.length > 12); assert.equal(m.linhas.ls.join(' ').replace(/\s+/g, ' ').trim(), it.texto); assert.equal(m.tit.ls[0], 'Preparo'); assert.deepEqual(m.pe.lin.flat().map((p) => p.k), ['resp', 'prazo', 'gut', 'com']); assert.equal(m.and.qs.length, 1); assert.ok(m.and.y < m.h && m.pe.y < m.and.y);
  const g = q(3, 1, () => ({ texto: 'palavra '.repeat(900) })), fs = folhasDoKanban(ctx, g); assert.equal(ids(fs).length, 3);
});
