import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { carDoNome, leitor, lerDePara, textosDoPdf } from '../../src/procurar/textoPdf.js'; import { pdfDasPaginas } from '../../src/planilha/impressaoPdf.js';
const am = (n) => new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url)));
test('v0.6.285: o texto do PDF, página por página, com acento e símbolo', async () => {
  const { l, semTexto } = await textosDoPdf(am('amostra-certificado.pdf')); assert.equal(semTexto, false); assert.deepEqual(l.map((p) => p.onde), ['Página 1', 'Página 2', 'Página 3']);
  assert.match(l[0].t, /Certificado de calibração nº 0042\/2026 Laboratório Inventado Ltda\. Instrumento: balança de precisão, código BAL-07/); assert.match(l[1].t, /Incerteza ≤ 0,05 g Situação: aprovada/); assert.deepEqual(l[2].ir, { pagina: 3 });
});
test('v0.6.285: folha escaneada, arquivo que não é PDF e PDF cortado não travam', async () => {
  assert.deepEqual(await textosDoPdf(am('amostra-escaneado.pdf')), { l: [], semTexto: true }); assert.deepEqual(await textosDoPdf(new TextEncoder().encode('oi')), { l: [], semTexto: true });
  const b = am('amostra-certificado.pdf'); for (const n of [200, 900, 3000, b.length - 400]) assert.ok(Array.isArray((await textosDoPdf(b.slice(0, n))).l)); const senha = Buffer.from(b).toString('latin1').replace('trailer\n<<', 'trailer\n<< /Encrypt 1 0 R'); assert.equal((await textosDoPdf(Uint8Array.from(senha, (c) => c.charCodeAt(0)))).semTexto, true);
});
test('v0.6.285: o PDF do próprio Vértice (fonte padrão, acento, parênteses)', async () => {
  const { l } = await textosDoPdf(pdfDasPaginas([{ W: 300, H: 300, ops: [{ k: 'text', x: 10, y: 20, t: 'Água (poço 1) – 25 ‰', size: 10, cor: '#000000', anchor: 'start' }, { k: 'text', x: 10, y: 60, t: 'Outra linha', size: 10, cor: '#000000', anchor: 'start' }] }])); assert.equal(l[0].t, 'Água (poço 1) – 25 ‰ Outra linha');
});
test('v0.6.285: as peças do leitor', () => {
  assert.deepEqual(leitor('<< /A [1 2 0 R (x\\051\\n) <41 4>] /B#20C /D >>').um(), { d: { A: [1, { r: 2 }, { s: 'x)\n' }, { s: 'A@' }], 'B C': { n: 'D' } } });
  const m = lerDePara('1 begincodespacerange <0000> <ffff> endcodespacerange 1 beginbfchar <0003> <00660069> endbfchar 2 beginbfrange <0010> <0012> <0041> <0020> <0021> [<0061> <00e1>] endbfrange'); assert.equal(m.larg, 2); assert.deepEqual([3, 0x10, 0x12, 0x21].map((k) => m.m.get(k)), ['fi', 'A', 'C', 'á']);
  assert.deepEqual(['ccedilla', 'Atilde', 'uni2264', 'a.alt', 'nada'].map(carDoNome), ['ç', 'Ã', '≤', 'a', '']);
});
