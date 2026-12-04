/* Documento · v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes (o settings.xml e qual cabeçalho vale em cada folha), sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { temParesImpares, kindDaFolha } from '../../src/documento/cabecalhoRefs.js';
import { comParesImpares, comReferencia } from '../../src/documento/cabecalhoRodape.js';

const SET = '<?xml version="1.0"?>\n<w:settings xmlns:w="W"><w:zoom w:percent="100"/><w:defaultTabStop w:val="708"/><w:hyphenationZone w:val="425"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat/></w:settings>';

test('liga no lugar certo do settings.xml (antes de characterSpacingControl), não duplica, e desliga', () => {
  const s = comParesImpares(SET, true);
  assert.match(s, /<w:hyphenationZone w:val="425"\/><w:evenAndOddHeaders\/><w:characterSpacingControl/);
  assert.ok(temParesImpares(s));
  assert.equal((comParesImpares(s, true).match(/evenAndOddHeaders/g) || []).length, 1);
  assert.equal(comParesImpares(s, false), SET);
  assert.equal(temParesImpares(SET), false);
  assert.equal(temParesImpares('<w:settings><w:evenAndOddHeaders w:val="false"/></w:settings>'), false);
  assert.match(comParesImpares('<w:settings xmlns:w="W"><w:zoom/></w:settings>', true), /<w:zoom\/><w:evenAndOddHeaders\/><\/w:settings>$/);
});

test('qual cabeçalho vale em cada folha: capa (first), páginas pares (even) e as outras (default), contando pelo número da página', () => {
  const k = (n, o) => Array.from({ length: n }, (_, i) => kindDaFolha(i, o));
  assert.deepEqual(k(4, { pares: true }), ['default', 'even', 'default', 'even']);
  assert.deepEqual(k(4, { pares: true, primeira: true }), ['first', 'even', 'default', 'even']);
  assert.deepEqual(k(3, { pares: true, inicio: 2 }), ['even', 'default', 'even']); /* começando em 2, a 1ª folha é par */
  assert.deepEqual(k(3, {}), ['default', 'default', 'default']);
  assert.deepEqual(k(2, { primeira: true }), ['first', 'default']);
});

test('a referência "even" convive com a padrão e a da primeira página', () => {
  let s = comReferencia('<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr>', 'header', 'rIdV1');
  s = comReferencia(s, 'header', 'rIdV2', 'even');
  s = comReferencia(s, 'footer', 'rIdV3', 'even');
  assert.match(s, /^<w:sectPr><w:headerReference w:type="even" r:id="rIdV2"\/><w:headerReference w:type="default" r:id="rIdV1"\/><w:footerReference w:type="even" r:id="rIdV3"\/><w:pgSz/);
});
