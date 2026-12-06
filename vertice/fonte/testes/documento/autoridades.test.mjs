import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoTA, taXml, lerTA, citacoesDoTexto, indiceAutoridadesXml, opcoesDoIndice, ehIndiceAutoridades, comEstilosAutoridades, CATEGORIAS } from '../../src/documento/autoridadesXml.js';
import { comTrava, ehEscondido } from '../../src/documento/camposCodigo.js';

test('autoridades: o código TA (longa, abreviada, categoria) e a leitura', () => {
  assert.equal(codigoTA({ longa: 'Lei n. 8.078/1990', curta: 'CDC', categoria: 2 }), ' TA \\l "Lei n. 8.078/1990" \\s "CDC" \\c 2 ');
  assert.equal(codigoTA({ curta: 'CDC' }), ' TA \\s "CDC" ');
  assert.equal(codigoTA({ longa: 'Lei "x"', categoria: 9 }), ' TA \\l "Lei x" \\s "Lei x" \\c 7 ');
  assert.deepEqual(lerTA(' TA \\l "Lei n. 8.078/1990" \\s "CDC" \\c 2 '), { longa: 'Lei n. 8.078/1990', curta: 'CDC', categoria: 2 });
  assert.equal(lerTA(' XE "pH" '), null);
  assert.match(taXml({ curta: 'CDC' }), /^<w:r><w:fldChar w:fldCharType="begin"\/><\/w:r><w:r><w:instrText xml:space="preserve"> TA \\s "CDC" <\/w:instrText><\/w:r><w:r><w:fldChar w:fldCharType="end"\/><\/w:r>$/);
  assert.equal(CATEGORIAS.length, 7);
});

test('autoridades: as citações juntam a abreviada na longa e põem as páginas em ordem', () => {
  const l = citacoesDoTexto([{ instr: ' TA \\s "CDC" ', pagina: 5 }, { instr: ' TA \\l "Lei n. 8.078/1990" \\s "CDC" \\c 2 ', pagina: 2 }, { instr: ' TA \\s "CDC" ', pagina: 10 }, { instr: ' TA \\l "Súmula 297" \\s "S297" \\c 1 ', pagina: 3 }, { instr: ' TA \\s "CDC" ', pagina: 2 }]);
  assert.deepEqual(l, [{ categoria: 2, longa: 'Lei n. 8.078/1990', curta: 'CDC', paginas: ['2', '5', '10'] }, { categoria: 1, longa: 'Súmula 297', curta: 'S297', paginas: ['3'] }]);
});

test('autoridades: o índice com um TOA por categoria, passim com 5 páginas ou mais, e as opções lidas de volta', () => {
  const est = { titulo: 'T', linha: 'L' };
  const c = [{ categoria: 2, longa: 'Lei B', curta: 'B', paginas: ['1', '2', '3', '4', '5'] }, { categoria: 2, longa: 'Lei A', curta: 'A', paginas: ['2'] }, { categoria: 1, longa: 'Caso X', curta: 'X', paginas: ['3'] }];
  const x = indiceAutoridadesXml(c, { categoria: 0, passim: true, lider: 'dot' }, est, 9000, 5);
  assert.ok(ehIndiceAutoridades(x));
  assert.deepEqual([...x.matchAll(/TOA \\h \\c "(\d)" \\p/g)].map((m) => m[1]), ['1', '2']);
  assert.deepEqual([...x.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]), ['Casos', 'Caso X', '3', 'Estatutos', 'Lei A', '2', 'Lei B', 'passim']);
  assert.equal((x.match(/fldCharType="begin"/g) || []).length, (x.match(/fldCharType="end"/g) || []).length);
  assert.deepEqual(opcoesDoIndice(x), { categoria: 0, passim: true, lider: 'dot' });
  const so = indiceAutoridadesXml(c, { categoria: 2, passim: false, lider: 'none' }, est, 9000, 5);
  assert.deepEqual(opcoesDoIndice(so), { categoria: 2, passim: false, lider: 'none' });
  assert.match(so, /<w:t>1, 2, 3, 4, 5<\/w:t>/);
  assert.match(indiceAutoridadesXml([], { categoria: 0 }, est, 9000, 1), /Nenhuma entrada de índice de autoridades/);
});

test('autoridades: os estilos toa heading e table of authorities entram uma vez só', () => {
  const s0 = '<w:styles><w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
  const a = comEstilosAutoridades(s0), b = comEstilosAutoridades(a.xml);
  assert.equal(b.xml, a.xml); assert.equal(a.titulo, 'TituloAutoridades'); assert.equal(a.linha, 'IndiceAutoridades');
  assert.match(a.xml, /w:val="toa heading"/); assert.match(a.xml, /w:val="table of authorities"/);
});

test('códigos de campo: travar e destravar (fldSimple e campo composto) e os campos escondidos', () => {
  const s = '<w:fldSimple w:instr=" DATE \\@ &quot;yyyy&quot; "><w:r><w:t>2026</w:t></w:r></w:fldSimple>';
  const t = comTrava(s, true);
  assert.match(t, /^<w:fldSimple w:instr=" DATE \\@ &quot;yyyy&quot; " w:fldLock="1">/);
  assert.equal(comTrava(t, false), s); assert.equal(comTrava(t, true), t);
  const c = '<w:r><w:fldChar w:fldCharType="begin"/></w:r>';
  assert.equal(comTrava(c, true), '<w:r><w:fldChar w:fldCharType="begin" w:fldLock="1"/></w:r>');
  assert.equal(comTrava(comTrava(c, true), false), c);
  assert.ok(ehEscondido(' XE "pH" ') && ehEscondido('TA \\s "x"') && !ehEscondido('PAGE'));
});
