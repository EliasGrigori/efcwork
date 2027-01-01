/* v0.6.319 (D-248): a quebra de página no começo ou no meio do parágrafo (o Word grava assim quando se aperta Ctrl+Enter antes do texto). */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { fimDoTrecho, paginar, quebrasNoMeio, terminaEmQuebra } from '../../src/documento/paginar.js'; import { paginarSecoes } from '../../src/documento/colunas.js'; import { lerCorpo } from '../../src/documento/docx/lerDocx.js'; import { semMedidas, semStrict } from '../../src/nucleo/xmlArrumado.js';
const B = '<w:r><w:br w:type="page"/></w:r>', T = (t) => `<w:r><w:t>${t}</w:t></w:r>`, par = (x) => lerCorpo(`<w:document><w:body><w:p>${x}</w:p></w:body></w:document>`).blocos[0], meio = (x) => [...quebrasNoMeio(par(x).itens).values()];
test('qual quebra fica no meio e qual fica no fim', () => {
  assert.deepEqual([meio(B + T('a')), meio(T('a') + B), meio(T('a') + B + B + T('b')), meio(T('a') + B + B)], [['page'], [], ['page', 'page'], ['page']]); assert.deepEqual([T('a') + B, B, B + T('a')].map((x) => terminaEmQuebra(par(x))), [true, true, false]);
  assert.deepEqual(meio('<w:r><w:br w:type="page"/><w:t>junto</w:t></w:r>'), ['page'], 'a quebra e o texto no mesmo trecho'); assert.deepEqual(meio('<w:r><w:br w:type="column"/></w:r>' + T('a')), ['column']); assert.equal(terminaEmQuebra(par(B + '<w:r><w:drawing><wp:inline/></w:drawing></w:r>')), false, 'a foto depois da quebra vai junto com o texto de depois');
});
const m = (i, hs, mais = {}) => ({ i, tipo: 'p', f: {}, antes: 0, depois: 0, linhas: hs.map((h) => (typeof h === 'number' ? { altura: h } : { altura: 10, quebra: h })), ...mais });
test('reparte: o resto do parágrafo começa na folha seguinte, mesmo com lugar e sem contar como órfã', () => {
  const r = paginar([m(0, [10, 'page', 10]), m(1, [10])], 100); assert.deepEqual(r.map((f) => f.map((p) => [p.bloco, p.de, p.ate, p.y])), [[[0, 0, 1, 0]], [[0, 1, 3, 0], [1, 0, 1, 20]]]);
  const d = paginar([m(0, [10, 'page', 'page'])], 100); assert.equal(d.length, 3); assert.equal(fimDoTrecho(m(0, [1, 'column', 1]).linhas, 0), 3); assert.equal(fimDoTrecho(m(0, [1, 'column', 1]).linhas, 0, true), 1);
  const g = paginar([m(0, [10]), m(1, [10, 'page', 10], { f: { manterLinhas: true, manterProx: true } })], 25); assert.deepEqual(g.map((f) => f.map((p) => [p.bloco, p.de, p.ate])), [[[0, 0, 1], [1, 0, 1]], [[1, 1, 3]]]);
  const info = { secaoDe: [0, 0], secoes: [{ tipo: 'nextPage', cols: { num: 2, x: [0, 50], w: [40, 40] } }] }, c = paginarSecoes([m(0, [10, 'column', 'page'])], 100, {}, info); assert.deepEqual(c.map((f) => f.map((p) => [p.de, p.col])), [[[0, 0], [1, 1]], [[2, 0]]]);
});
test('formato strict: medidas com unidade e porcentagem', () => {
  const q = (x) => semMedidas(semStrict(x)); assert.equal(q('<w:pgSz w:w="612pt" w:h="27.94cm"/>'), '<w:pgSz w:w="12240" w:h="15840"/>'); assert.equal(q('<w:sz w:val="12pt"/>'), '<w:sz w:val="24"/>'); assert.equal(q('<w:tcW w:w="50%"/>'), '<w:tcW w:w="2500" w:type="pct"/>'); assert.equal(q('<a:lumMod val="85%"/>'), '<a:lumMod val="85000"/>'); assert.equal(q('<c:gapWidth val="150%"/>'), '<c:gapWidth val="150"/>');
  for (const x of ['<w:lvlText w:val="5%"/>', '<w:style w:styleId="10%"/>', '<w:t>x w="12pt"</w:t>', '<w:pgSz w:w="12240"/>']) assert.equal(q(x), x);
});
