/* Testes da v0.6.97: listras da tabela seguem as linhas visíveis; faixas filtradas para os números em azul. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listraDeLinha, faixasFiltradas, corDoFiltro } from '../../src/planilha/linhasFiltradas.js';
import { estiloDaTabela, coresDoTema } from '../../src/planilha/tabelaEstilo.js';
const TEMA = coresDoTema({});

const T = { l1: 0, c1: 0, l2: 8, c2: 2, cab: 1, tot: 0, est: { nome: 'TableStyleMedium2', ll: 1 } };

test('sem linhas escondidas, a listra vai pela linha (como antes)', () => {
  assert.deepEqual([1, 2, 3, 4].map((l) => listraDeLinha(T, l, null)), [true, false, true, false]);
});

test('com o filtro escondendo 3, 5, 6 e 8 (índices 2, 4, 5, 7), as visíveis alternam: 1 sim, 3 não, 6 sim, 8 não', () => {
  const ocL = { 2: 1, 4: 1, 5: 1, 7: 1 };
  assert.deepEqual([1, 3, 6, 8].map((l) => listraDeLinha(T, l, ocL)), [true, false, true, false]);
});

test('estiloDaTabela usa a listra pelas visíveis (a linha 4, logo depois de outra listrada, fica sem listra)', () => {
  const ocL = { 2: 1, 4: 1, 5: 1, 7: 1 };
  const a = estiloDaTabela(T, 1, 0, TEMA, ocL), b = estiloDaTabela(T, 3, 0, TEMA, ocL);
  assert.ok(a && b); assert.notEqual(a.fundo, b.fundo);
  const sem = estiloDaTabela(T, 3, 0, TEMA, null), com = estiloDaTabela(T, 3, 0, TEMA, ocL);
  assert.notEqual(sem.fundo, com.fundo);
});

test('faixas filtradas: só filtro com critério; tabela conta do primeiro dado ao último (sem totais)', () => {
  assert.deepEqual(faixasFiltradas({ fil: { fx: 'A1:C10', cr: {} } }, []), []);
  assert.deepEqual(faixasFiltradas({ fil: { fx: 'A1:C10', cr: { 0: { v: ['x'] } } } }, []), [{ l1: 1, l2: 9 }]);
  assert.deepEqual(faixasFiltradas({}, [{ l1: 4, l2: 12, cab: 1, tot: 1, fil: { cr: { 1: { v: ['a'] } } } }, { l1: 20, l2: 30, cab: 1, fil: { cr: {} } }]), [{ l1: 5, l2: 11 }]);
});

test('azul do Excel na grade clara e azul claro na grade escura', () => {
  assert.equal(corDoFiltro('#ffffff'), '#1a5bd6');
  assert.equal(corDoFiltro('#14171d'), '#7fb0ff');
  assert.equal(corDoFiltro('var(--x)'), '#1a5bd6');
});
