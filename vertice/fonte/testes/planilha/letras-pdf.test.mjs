import { test } from 'node:test'; import assert from 'node:assert/strict';
import { trechosPdf, chaveTrecho } from '../../src/planilha/letrasPdf.js'; import { pdfDasPaginas } from '../../src/planilha/impressaoPdf.js'; import { paginaParaImprimir } from '../../src/planilha/imprimirLivro.js'; import { textoPdf } from '../../src/quadro/pdf.js';
const lat = (b) => Buffer.from(b).toString('latin1'), op = (t) => ({ k: 'text', x: 10, y: 20, t, size: 10, cor: '#000000', anchor: 'start' });
test('v0.6.280: só o trecho que a fonte do PDF não tem vira desenho', () => {
  assert.deepEqual(trechosPdf('Água 10 °C'), [{ t: 'Água 10 °C', fora: false }]);
  assert.deepEqual(trechosPdf('≤ 3,0 mg'), [{ t: '≤', fora: true }, { t: ' 3,0 mg', fora: false }]);
  assert.deepEqual(trechosPdf('Согласовано, ok'), [{ t: 'Согласовано, ok', fora: true }]);
  assert.deepEqual(trechosPdf('A\u0301gua'), [{ t: 'Água', fora: false }]);
  assert.deepEqual(trechosPdf('שלום 12').length, 1);
});
test('v0.6.280: a tabela completa do alfabeto do PDF', () => { assert.equal(textoPdf('25 ‰ œ ™ Š'), '(25 \x89 \x9c \x99 \x8a)'); assert.equal(textoPdf('−5'), '(-5)'); });
test('v0.6.280: o PDF leva o desenho e o texto que se pesquisa; sem o desenho, volta ao "?"', () => {
  const o = op('≤ 3'), im = { rgb: new Uint8Array(3), alfa: new Uint8Array(1), flate: false, w: 1, h: 1, medida: { larg: .55, cima: 1.05, baixo: .35, lado: .12, w: .8 } };
  const s = lat(pdfDasPaginas([{ W: 100, H: 100, ops: [o] }], { imagens: new Map([[chaveTrecho(o, '≤'), im]]) }));
  assert.match(s, /\/Subtype \/Type3/); assert.match(s, /<01> <2264>/); assert.match(s, /\/Im\d+ Do/); assert.doesNotMatch(s, /\(\?/);
  assert.match(lat(pdfDasPaginas([{ W: 100, H: 100, ops: [o] }])), /\(\?\)/);
  assert.doesNotMatch(lat(pdfDasPaginas([{ W: 100, H: 100, ops: [op('Água')] }])), /Type3/);
});
test('v0.6.280: cada folha da impressão no seu papel', () => {
  const h = paginaParaImprimir([{ W: 595, H: 842, ops: [] }, { W: 842, H: 595, ops: [] }, { W: 595, H: 842, ops: [] }], 'a<b>');
  assert.match(h, /@page\{size:595pt 842pt/); assert.match(h, /@page pp1\{size:842pt 595pt/); assert.equal((h.match(/class="pg pp0"/g) || []).length, 2); assert.match(h, /<title>ab<\/title>/);
});
