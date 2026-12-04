/* Documento · v0.6.132 (0.7.3b): os formatos da Data e Hora e os hífens do Word (não separável e opcional), sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatarData, FORMATOS_DATA } from '../../src/documento/dataHora.js';
import { lerParagrafo } from '../../src/documento/docx/lerDocx.js';
import { paragrafoXml } from '../../src/documento/docx/gravarDocx.js';
import { filhos } from '../../src/documento/docx/xmlBruto.js';
import { SIMBOLOS_COMUNS, CATEGORIAS_SIMBOLO, ESPECIAIS } from '../../src/documento/simbolos.js';

test('a data nos códigos do Word, em português', () => {
  const d = new Date(2026, 11, 4, 9, 5, 7);
  assert.equal(formatarData(d, 'dd/MM/yyyy'), '04/12/2026');
  assert.equal(formatarData(d, "dddd, d 'de' MMMM 'de' yyyy"), 'sexta-feira, 4 de dezembro de 2026');
  assert.equal(formatarData(d, 'd-MMM-yy'), '4-dez-26');
  assert.equal(formatarData(d, 'd MMM. yyyy'), '4 dez. 2026');
  assert.equal(formatarData(d, 'dd/MM/yyyy HH:mm:ss'), '04/12/2026 09:05:07');
  assert.equal(formatarData(new Date(2026, 0, 1, 15, 0), 'h:mm'), '3:00');
  assert.equal(FORMATOS_DATA.length, 14);
});

test('o hífen não separável e o opcional do Word viram caracteres e voltam como os elementos do Word', () => {
  const xml = '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>POP</w:t><w:noBreakHyphen/><w:t>007 ampli</w:t><w:softHyphen/><w:t>ficação</w:t><w:tab/></w:r></w:p>';
  const p = lerParagrafo(xml, filhos(xml)[0]);
  assert.deepEqual(p.itens.map((i) => [i.tipo, i.texto]), [['texto', 'POP‑007 ampli­ficação\t']]);
  p.assin = ''; /* editado: monta de novo */
  assert.equal(paragrafoXml(p), '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">POP</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:noBreakHyphen/></w:r><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">007 ampli</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:softHyphen/></w:r><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">ficação</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:tab/></w:r></w:p>');
});

test('as listas de símbolos: 20 na galeria, sem repetir dentro da categoria; os Caracteres Especiais têm os três do teclado', () => {
  assert.equal(SIMBOLOS_COMUNS.length, 20);
  for (const [, l] of CATEGORIAS_SIMBOLO) assert.equal(new Set(l).size, l.length);
  assert.deepEqual([' ', '‑', '­'].map((c) => ESPECIAIS.some(([x]) => x === c)), [true, true, true]);
});
