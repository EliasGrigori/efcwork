/* Testes da v0.6.177 (0.8.3c): a vista de cada aba do Excel (canto de cima, célula escolhida e zoom) entra e volta ao salvar
   (fecha o L-06 e o zoom do L-10). Só dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerVista, vistaParaGravar, selecaoDaVista, cantoDaVista } from '../../src/planilha/vistaXl.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';

test('v0.6.177: lê a vista da aba (sem e com painel congelado) e deixa de fora o que é o padrão', () => {
  assert.deepEqual(lerVista({ a: { topLeftCell: 'B40', zoomScale: '80' }, dentro: '<selection activeCell="C45" sqref="C45:D47"/>' }, null), { tl: 'B40', at: 'C45', sq: 'C45:D47', z: 80 });
  assert.equal(lerVista({ a: { workbookViewId: '0' }, dentro: '<selection activeCell="A1" sqref="A1"/>' }, null), null, 'tudo padrão');
  const cong = { l: 1, c: 0 };
  assert.deepEqual(lerVista({ a: {}, dentro: '<pane ySplit="1" topLeftCell="A120" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A120" sqref="A120"/>' }, cong), { tl: 'A120' }, 'a célula do canto escolhida é o padrão com congelado');
  assert.equal(lerVista({ a: {}, dentro: '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/>' }, cong), null);
});

test('v0.6.177: grava a vista (o canto não fica dentro da parte congelada; a célula escolhida dentro dela volta a ser a do canto)', () => {
  assert.deepEqual(vistaParaGravar({ tl: 'B40', at: 'C45', sq: 'C45:D47', z: 80 }, null), { zoom: ' zoomScale="80" zoomScaleNormal="80"', tl: 'B40', at: 'C45', sq: 'C45:D47' });
  assert.deepEqual(vistaParaGravar({ tl: 'A1', at: 'A1' }, { l: 3, c: 0 }), { zoom: '', tl: null, at: null, sq: null });
  assert.deepEqual(selecaoDaVista({ at: 'C45', sq: 'D47:C45' }), { ativa: { l: 44, c: 2 }, faixas: [{ l1: 44, c1: 2, l2: 46, c2: 3 }] });
  assert.deepEqual(cantoDaVista({ tl: 'B40' }), { l: 39, c: 1 });
});

test('v0.6.177: a vista vai e volta no arquivo do Excel', async () => {
  const c = normalizarPlanilha({ v: 1, ordem: ['a', 'b'], abas: { a: { id: 'a', nome: 'Um', cel: { A1: { v: 1 } }, vistaXl: { tl: 'A40', at: 'C45', sq: 'C45:C47', z: 80 } }, b: { id: 'b', nome: 'Dois', cel: { A1: { v: 2 } }, cong: { l: 1, c: 0 }, vistaXl: { tl: 'A120', z: 125 } } }, estilos: [{}], nomes: {}, seq: 3 });
  const d = (await lerXlsx((await gravarXlsx(c)).bytes)).conteudo;
  assert.deepEqual(d.abas[d.ordem[0]].vistaXl, { tl: 'A40', at: 'C45', sq: 'C45:C47', z: 80 });
  assert.deepEqual(d.abas[d.ordem[1]].vistaXl, { tl: 'A120', z: 125 });
});
