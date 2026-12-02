/* Testes da v0.6.88: Enter e Tab andam como no Excel (contas puras). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { andaDentro, proximaNaSelecao, marcarTab, colunasDeVolta } from '../../src/planilha/enterSelecao.js';

const F = (l1, c1, l2, c2) => ({ l1, c1, l2, c2 });

test('uma célula só ou a mescla da ativa não pedem passeio por dentro', () => {
  assert.equal(andaDentro([F(3, 3, 3, 3)], { l: 3, c: 3 }), false);
  assert.equal(andaDentro([F(0, 0, 1, 1)], { l: 0, c: 0 }, F(0, 0, 1, 1)), false);
  assert.equal(andaDentro([F(9, 3, 10, 4)], { l: 9, c: 3 }), true);
});

test('Enter em D10:E11 anda D10, D11, E10, E11 e volta para D10', () => {
  const fs = [F(9, 3, 10, 4)]; let a = { l: 9, c: 3 }; const ida = [];
  for (let i = 0; i < 4; i++) { a = proximaNaSelecao(fs, a, 1, 0); ida.push(`${a.l},${a.c}`); }
  assert.deepEqual(ida, ['10,3', '9,4', '10,4', '9,3']);
});

test('Shift+Enter anda ao contrário', () => {
  assert.deepEqual(proximaNaSelecao([F(9, 3, 10, 4)], { l: 9, c: 3 }, -1, 0), { l: 10, c: 4 });
});

test('Tab dentro da seleção vai pela linha e passa para a de baixo', () => {
  const fs = [F(9, 3, 10, 4)];
  assert.deepEqual(proximaNaSelecao(fs, { l: 9, c: 3 }, 0, 1), { l: 9, c: 4 });
  assert.deepEqual(proximaNaSelecao(fs, { l: 9, c: 4 }, 0, 1), { l: 10, c: 3 });
  assert.deepEqual(proximaNaSelecao(fs, { l: 9, c: 3 }, 0, -1), { l: 10, c: 4 });
});

test('linha oculta (filtrada) dentro da seleção é pulada', () => {
  const vis = (l) => l !== 1;
  assert.deepEqual(proximaNaSelecao([F(0, 0, 2, 0)], { l: 0, c: 0 }, 1, 0, vis), { l: 2, c: 0 });
});

test('várias faixas: no fim de uma passa para a próxima e volta à primeira', () => {
  const fs = [F(0, 0, 1, 0), F(5, 5, 5, 5)];
  assert.deepEqual(proximaNaSelecao(fs, { l: 1, c: 0 }, 1, 0), { l: 5, c: 5 });
  assert.deepEqual(proximaNaSelecao(fs, { l: 5, c: 5 }, 1, 0), { l: 0, c: 0 });
});

test('Tab, Tab, Enter volta para a coluna de partida', () => {
  let m = marcarTab(null, { l: 2, c: 1 }); m.chegou = { l: 2, c: 2 };
  m = marcarTab(m, { l: 2, c: 2 }); m.chegou = { l: 2, c: 3 };
  assert.equal(m.c0, 1);
  assert.equal(colunasDeVolta(m, { l: 2, c: 3 }), -2);
});

test('se a célula mudou por outro caminho (clique, seta), o Enter anda normal', () => {
  const m = { l: 2, c0: 1, chegou: { l: 2, c: 3 } };
  assert.equal(colunasDeVolta(m, { l: 4, c: 3 }), null);
  assert.equal(colunasDeVolta(null, { l: 2, c: 3 }), null);
  assert.equal(marcarTab(m, { l: 7, c: 7 }).c0, 7);
});
