/* Documento · v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página (só o XML do Word), sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { referencia, parteDe, temPrimeira, lerNumeracao, formatarNumero } from '../../src/documento/cabecalhoRefs.js';
import { comReferencia, semReferencia, comPrimeira, comNumeracao } from '../../src/documento/cabecalhoRodape.js';

const SECT = '<w:sectPr><w:headerReference w:type="default" r:id="rId8"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr>';
const RELS = '<Relationships><Relationship Id="rId8" Type="x/header" Target="header1.xml"/><Relationship Id="rIdV1" Type="x/header" Target="header2.xml"/></Relationships>';

test('a referência da primeira página convive com a padrão; cada uma acha a sua parte; remover tira só a pedida', () => {
  const s = comReferencia(SECT, 'header', 'rIdV1', 'first');
  assert.match(s, /^<w:sectPr><w:headerReference w:type="first" r:id="rIdV1"\/><w:headerReference w:type="default" r:id="rId8"\/>/);
  assert.equal(referencia(s, 'header'), 'rId8');
  assert.equal(referencia(s, 'header', 'first'), 'rIdV1');
  assert.equal(parteDe(s, RELS, 'header', 'first'), 'word/header2.xml');
  assert.equal(parteDe(s, RELS, 'header'), 'word/header1.xml');
  const sem = semReferencia(s, 'header', 'first');
  assert.equal(referencia(sem, 'header', 'first'), '');
  assert.equal(referencia(sem, 'header'), 'rId8');
});

test('Primeira Página Diferente: liga com <w:titlePg/> no lugar certo (depois de cols, antes de docGrid) e desliga', () => {
  assert.equal(temPrimeira(SECT), false);
  const s = comPrimeira(SECT, true);
  assert.ok(temPrimeira(s));
  assert.match(s, /<w:cols w:space="708"\/><w:titlePg\/><w:docGrid/);
  assert.equal(temPrimeira(comPrimeira(s, false)), false);
  assert.equal(temPrimeira('<w:sectPr><w:titlePg w:val="0"/></w:sectPr>'), false);
  assert.equal(temPrimeira('<w:sectPr><w:titlePg w:val="1"/></w:sectPr>'), true);
});

test('Formatar Números de Página: lê e grava w:pgNumType (formato e começar em), antes de cols; decimal sem começo tira a marca', () => {
  assert.deepEqual(lerNumeracao(SECT), { fmt: 'decimal', inicio: null });
  const s = comNumeracao(SECT, { fmt: 'lowerRoman', inicio: 3 });
  assert.match(s, /<w:pgMar [^>]*\/><w:pgNumType w:fmt="lowerRoman" w:start="3"\/><w:cols/);
  assert.deepEqual(lerNumeracao(s), { fmt: 'lowerRoman', inicio: 3 });
  assert.deepEqual(lerNumeracao(comNumeracao(s, { fmt: 'upperLetter', inicio: null })), { fmt: 'upperLetter', inicio: null });
  assert.doesNotMatch(comNumeracao(s, { fmt: 'decimal', inicio: null }), /pgNumType/);
  assert.match(comNumeracao(SECT, { fmt: 'decimal', inicio: 0 }), /<w:pgNumType w:start="0"\/>/);
});

test('os números como o Word escreve: romanos, letras (aa depois de z) e decimal', () => {
  assert.deepEqual([1, 2, 4, 9, 14, 40, 1994].map((n) => formatarNumero(n, 'lowerRoman')), ['i', 'ii', 'iv', 'ix', 'xiv', 'xl', 'mcmxciv']);
  assert.equal(formatarNumero(12, 'upperRoman'), 'XII');
  assert.deepEqual([1, 2, 26, 27, 28].map((n) => formatarNumero(n, 'lowerLetter')), ['a', 'b', 'z', 'aa', 'bb']);
  assert.equal(formatarNumero(3, 'upperLetter'), 'C');
  assert.equal(formatarNumero(7, 'decimal'), '7');
  assert.equal(formatarNumero(0, 'lowerRoman'), '0');
});
