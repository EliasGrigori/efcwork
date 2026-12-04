/* Documento · v0.6.125 (0.7.1i): Desenhar Tabela (o Lápis) e Borracha, as contas, sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ladoMaisPerto, alemDaBorda, divisaoDoTraco } from '../../src/documento/desenharTabela.js';

const R = { left: 100, top: 50, right: 300, bottom: 70, width: 200, height: 20 }; /* célula larga e baixa */

test('o lado mais perto conta em proporção da célula', () => {
  assert.equal(ladoMaisPerto(R, 102, 60), 'esquerda');
  assert.equal(ladoMaisPerto(R, 298, 60), 'direita');
  assert.equal(ladoMaisPerto(R, 200, 51), 'superior');
  assert.equal(ladoMaisPerto(R, 200, 69), 'inferior');
  assert.equal(ladoMaisPerto(R, 106, 53), 'esquerda'); /* em px o de cima está mais perto (3 contra 6), mas em proporção a esquerda (3% contra 15%) */
});

test('o ponto além da borda fica fora da célula, do lado pedido', () => {
  assert.deepEqual(alemDaBorda(R, 'direita', 290, 60), { x: 304, y: 60 });
  assert.deepEqual(alemDaBorda(R, 'superior', 200, 52), { x: 200, y: 46 });
  assert.deepEqual(alemDaBorda(R, 'esquerda', 110, 60, 2), { x: 98, y: 60 });
  assert.deepEqual(alemDaBorda(R, 'inferior', 200, 68), { x: 200, y: 74 });
});

test('traço deitado de meia célula ou mais divide em duas linhas; em pé, em duas colunas', () => {
  assert.equal(divisaoDoTraco(R, { x: 110, y: 60 }, { x: 290, y: 62 }), '1x2');
  assert.equal(divisaoDoTraco(R, { x: 200, y: 51 }, { x: 201, y: 69 }), '2x1');
  const alta = { left: 0, top: 0, right: 100, bottom: 120, width: 100, height: 120 };
  assert.equal(divisaoDoTraco(alta, { x: 50, y: 10 }, { x: 52, y: 100 }), '2x1');
  assert.equal(divisaoDoTraco(alta, { x: 50, y: 10 }, { x: 52, y: 30 }), '2x1'); /* em pé com 20 px (mais de 16) já vale */
  const miuda = { left: 0, top: 0, right: 87, bottom: 9, width: 87, height: 9 }; /* no celular a folha fica reduzida */
  assert.equal(divisaoDoTraco(miuda, { x: 40, y: 2 }, { x: 40, y: 7 }), '2x1');
  assert.equal(divisaoDoTraco(miuda, { x: 3, y: 4 }, { x: 80, y: 5 }), '1x2');
});

test('clique, traço curto ou torto não muda nada', () => {
  assert.equal(divisaoDoTraco(R, { x: 150, y: 60 }, { x: 153, y: 61 }), null);
  assert.equal(divisaoDoTraco(R, { x: 150, y: 60 }, { x: 200, y: 61 }), null); /* deitado, mas só 50 px numa célula de 200 */
  assert.equal(divisaoDoTraco(R, { x: 150, y: 52 }, { x: 165, y: 68 }), null); /* 45 graus */
});
