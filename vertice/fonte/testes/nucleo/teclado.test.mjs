import { test } from 'node:test'; import assert from 'node:assert/strict';
import { itemNaDirecao, falaDoItem, teclaNoCartao } from '../../src/quadro/tecladoItens.js'; import { falaDaCelula } from '../../src/planilha/falaTexto.js';
const it = (id, x, y, e = {}) => ({ id, tipo: 'postit', x, y, w: 100, h: 80, texto: id, ...e });
test('v0.6.281: Alt+seta acha o vizinho na direção; sem escolhido, o primeiro de cima', () => {
  const c = { itens: { a: it('a', 0, 0), b: it('b', 200, 10), d: it('d', 10, 300), e: it('e', 220, 320) } };
  assert.equal(itemNaDirecao(c, null, 'ArrowRight').id, 'a'); assert.equal(itemNaDirecao(c, 'a', 'ArrowRight').id, 'b'); assert.equal(itemNaDirecao(c, 'a', 'ArrowDown').id, 'd'); assert.equal(itemNaDirecao(c, 'e', 'ArrowUp').id, 'b'); assert.equal(itemNaDirecao(c, 'a', 'ArrowLeft'), null); assert.equal(itemNaDirecao({ itens: {} }, null, 'ArrowDown'), null);
});
test('v0.6.281: o que o leitor de tela fala', () => {
  assert.equal(falaDoItem(it('x', 0, 0, { cod: 'Q-001', texto: 'Medir o  cloro', prazo: '2026-12-31', trava: true })), 'Post-it, Q-001, Medir o cloro, prazo 31/12/2026, travado');
  assert.equal(falaDaCelula({ endereco: 'B2', texto: '', formula: false }), 'B2, vazia'); assert.equal(falaDaCelula({ endereco: 'B2', texto: '1,5', formula: true, comentario: true }), 'B2, 1,5, tem fórmula, tem comentário'); assert.equal(falaDaCelula({ endereco: 'A1', ate: 'A3', faixa: { lins: 3, cols: 1 } }), 'De A1 até A3, 3 linhas por 1 coluna');
});
test('v0.6.281: teclas do cartão: a seta anda, Alt move, travado não sai', () => {
  const colunas = [{ id: 'k1' }, { id: 'k2' }, { id: 'k3' }], a = it('a', 0, 0), b = it('b', 0, 0), d = it('d', 0, 0), listas = { k1: [a, b], k2: [], k3: [d] }, log = [], q = { colunas, listas, focar: (i) => log.push('foca ' + i), mover: (...x) => log.push('move ' + x.join(' ')), editar: (x) => log.push('edita ' + x.id), abrir: () => {} }, el = {}, k = (key, x, e = {}) => teclaNoCartao({ key, target: el, currentTarget: el, ...e }, x, q);
  k('ArrowDown', a); k('ArrowRight', b); k('ArrowDown', a, { altKey: true }); k('ArrowRight', b, { altKey: true }); k('ArrowLeft', a, { altKey: true }); k('ArrowDown', { ...a, trava: true }, { altKey: true }); k('Enter', d);
  assert.deepEqual(log, ['foca b', 'foca d', 'move a k1 1', 'move b k2 0', 'edita d']); assert.equal(teclaNoCartao({ key: 'Enter', target: {}, currentTarget: el }, a, q), false);
});
