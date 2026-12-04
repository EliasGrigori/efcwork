/* v0.6.136 (0.7.3f): o gráfico do Word e os Ícones, sem navegador */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/documento/graficoDoc.js';
import { ICONES, svgDoIcone } from '../../src/documento/iconesInserir.js';

const grade = [['', 'Recebido', 'Bloqueado'], ['Jan', '12,5', '3'], ['Fev', '20', '1']];
test('o XML do gráfico tem o tipo, o título e os valores com ponto', () => {
  const x = G.xmlDoGraficoDoc({ t: 'colunas', titulo: 'Lotes', legenda: 'baixo', rotulos: false }, grade);
  assert.match(x, /<c:barChart><c:barDir val="col"\/>/);
  assert.match(x, /Lotes/);
  assert.match(x, /<c:v>12\.5<\/c:v>/);
  assert.match(x, /<c:legendPos val="b"\/>/);
});
test('cada tipo dá o elemento certo do Word', () => {
  const m = { barras: /<c:barDir val="bar"\/>/, linha: /<c:lineChart>/, area: /<c:areaChart>/, pizza: /<c:pieChart>/, rosca: /<c:doughnutChart>/, dispersao: /<c:scatterChart>/ };
  for (const [t, re] of Object.entries(m)) assert.match(G.xmlDoGraficoDoc({ t, titulo: '', legenda: 'dir', rotulos: true }, grade), re, t);
});
test('ler o XML devolve a mesma grade e o mesmo tipo', () => {
  const x = G.xmlDoGraficoDoc({ t: 'linha', titulo: 'T', legenda: 'dir', rotulos: true }, grade);
  const d = G.gradeDoXml(x);
  assert.equal(d.g.t, 'linha'); assert.equal(d.g.titulo, 'T'); assert.equal(d.g.rotulos, true);
  assert.deepEqual(d.grade[1].slice(0, 2), ['Jan', '12,5']);
});
test('a prévia em SVG traz o título e as categorias', () => {
  const s = G.svgDoXml(G.xmlDoGraficoDoc({ t: 'pizza', titulo: 'Fatias', legenda: 'dir', rotulos: true }, grade), 300, 180);
  assert.match(s, /^<svg/); assert.match(s, /Fatias/); assert.match(s, /Jan/);
});
test('os Ícones: 312, com nome em português para a busca e SVG que abre', () => {
  const todos = ICONES.flatMap(([, l]) => l);
  assert.equal(todos.length, 312);
  const c = todos.find((i) => i[0] === 'helmet');
  assert.ok(c && /capacete/.test(c[1]));
  assert.match(svgDoIcone('helmet', '#000000'), /^<svg[^>]*viewBox="0 0 24 24"/);
});
