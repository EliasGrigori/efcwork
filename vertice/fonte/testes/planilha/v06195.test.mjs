/* v0.6.195 (etapa 0.8.9, R51): Dimensionar para Ajustar (Largura, Altura, Escala) e linhas de grade e títulos no arquivo do Excel. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dimensoesDe, escalaCom } from '../../src/planilha/faixaExtra.js';
import { normalizarPlanilha, planilhaVazia } from '../../src/planilha/modelo.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';

const E0 = { modo: 'nenhum', pct: 100, largura: 1, altura: 0 };
test('Largura, Altura e Escala como no Excel', () => {
  assert.deepEqual(dimensoesDe(E0), { l: 0, a: 0, pct: 100 });
  assert.deepEqual(dimensoesDe({ ...E0, modo: 'colunas' }), { l: 1, a: 0, pct: 100 }, 'a opção antiga "todas as colunas" é Largura 1');
  const l1 = escalaCom(E0, { l: 1 });
  assert.equal(l1.modo, 'paginas'); assert.deepEqual(dimensoesDe(l1), { l: 1, a: 0, pct: 100 });
  const l1a2 = escalaCom(l1, { a: 2 });
  assert.deepEqual(dimensoesDe(l1a2), { l: 1, a: 2, pct: 100 });
  const pct = escalaCom(l1a2, { pct: 80 });
  assert.equal(pct.modo, 'pct'); assert.deepEqual(dimensoesDe(pct), { l: 0, a: 0, pct: 80 }, 'escala volta Largura e Altura para Automático');
  assert.equal(escalaCom(l1, { l: 0 }).modo, 'nenhum', 'tudo Automático');
});
test('linhas de grade e títulos escondidos vão e voltam no arquivo do Excel', async () => {
  const c = normalizarPlanilha(planilhaVazia()); const a = c.abas[c.ordem[0]]; a.semGrade = 1; a.semCab = 1; a.cel.A1 = { v: 'x' };
  const { bytes } = await gravarXlsx(c, null, {});
  const xml = await (await lerZip(bytes)).texto('xl/worksheets/sheet1.xml');
  assert.match(xml, /<sheetView showGridLines="0" showRowColHeaders="0"/);
  const v = (await lerXlsx(bytes, {})).conteudo; const b = v.abas[v.ordem[0]];
  assert.equal(b.semGrade, 1); assert.equal(b.semCab, 1);
  const c2 = normalizarPlanilha(planilhaVazia()); c2.abas[c2.ordem[0]].cel.A1 = { v: 'x' };
  assert.doesNotMatch(await (await lerZip((await gravarXlsx(c2, null, {})).bytes)).texto('xl/worksheets/sheet1.xml'), /showGridLines|showRowColHeaders/, 'sem nada escondido, nada a mais');
});
