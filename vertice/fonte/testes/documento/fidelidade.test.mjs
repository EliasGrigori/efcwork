/* Documento · v0.6.109: documentos de formulário e etiqueta abrem como no Word (sem navegador, dados inventados). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filhos, textoVisivel } from '../../src/documento/docx/xmlBruto.js';
import { lerParagrafo } from '../../src/documento/docx/lerDocx.js';
import { paragrafoXml } from '../../src/documento/docx/gravarDocx.js';
import { lerEstilos } from '../../src/documento/estilos.js';
import { comEstiloDaTabela, textoDaTabela } from '../../src/documento/tabelaDoc.js';
import { ehFlutuante } from '../../src/documento/desenhoDoc.js';

const par = (xml) => lerParagrafo(xml, filhos(xml)[0]);
const RPR = '<w:rPr><w:sz w:val="34"/></w:rPr>';

test('trecho com quebra de linha no meio vira texto + quebra + texto, todos com o formato do trecho', () => {
  const xml = `<w:p><w:r>${RPR}<w:t>Cidade Teste</w:t><w:br/><w:t>Tel</w:t></w:r></w:p>`;
  const p = par(xml);
  assert.deepEqual(p.itens.map((i) => i.tipo), ['texto', 'ilha', 'texto']);
  assert.equal(p.itens[0].texto, 'Cidade Teste'); assert.equal(p.itens[2].texto, 'Tel');
  assert.ok(p.itens.every((i) => (i.tipo === 'texto' ? i.rPr === RPR : i.bruto === `<w:r>${RPR}<w:br/></w:r>`)));
  assert.equal(paragrafoXml(p), xml, 'sem mudança, o parágrafo volta igual ao original');
});

test('trecho com quebra e algo que o editor não conhece continua ilha inteira', () => {
  const p = par('<w:p><w:r><w:t>A</w:t><w:br/><w:sym w:char="F0FC"/></w:r></w:p>');
  assert.equal(p.itens.length, 1); assert.equal(p.itens[0].tipo, 'ilha');
});

test('caixinha de formulário (FORMCHECKBOX) aparece como ☐ e ☒; o texto de reserva (mc:Fallback) não conta', () => {
  assert.equal(textoVisivel('<w:r><w:fldChar w:fldCharType="begin"><w:ffData><w:checkBox><w:default w:val="0"/></w:checkBox></w:ffData></w:fldChar></w:r>'), '☐');
  assert.equal(textoVisivel('<w:r><w:fldChar w:fldCharType="begin"><w:ffData><w:checkBox><w:checked/></w:checkBox></w:ffData></w:fldChar></w:r>'), '☒');
  assert.equal(textoVisivel('<w:r><mc:AlternateContent><mc:Choice><w:t>X</w:t></mc:Choice><mc:Fallback><w:t>X</w:t></mc:Fallback></mc:AlternateContent></w:r>'), 'X');
});

const ESTILOS = `<w:styles><w:docDefaults><w:rPrDefault><w:rPr><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="TableParagraph"><w:name w:val="Table Paragraph"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="20"/></w:rPr></w:style>
<w:style w:type="table" w:styleId="Grade"><w:name w:val="Table Grid"/><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr></w:style></w:styles>`;

test('o rPr de dentro do pPr vale só para a marca ¶ (parágrafo vazio), não para o texto', () => {
  const E = lerEstilos({ estilos: ESTILOS });
  const f = E.paragrafo('<w:pPr><w:pStyle w:val="TableParagraph"/><w:rPr><w:sz w:val="17"/></w:rPr></w:pPr>');
  assert.equal(f.r.pt, 10, 'o texto fica com a letra do estilo');
  assert.equal(f.rMarca.pt, 8.5, 'a marca ¶ fica com a dela');
});

test('estilo da tabela vale só onde o estilo do parágrafo não disse nada', () => {
  const E = lerEstilos({ estilos: ESTILOS });
  const f = comEstiloDaTabela(E, '', 'Grade');
  assert.equal(f.p.depois, 0); assert.equal(f.p.alin, 'center');
  const g = comEstiloDaTabela(E, '<w:pPr><w:jc w:val="right"/></w:pPr>', 'Grade');
  assert.equal(g.p.alin, 'right', 'o formato direto do parágrafo ganha');
});

test('desenho flutuante (wp:anchor) não ocupa linha; o em linha (wp:inline) ocupa', () => {
  assert.equal(ehFlutuante('<w:drawing><wp:anchor></wp:anchor></w:drawing>'), true);
  assert.equal(ehFlutuante('<w:drawing><wp:inline></wp:inline></w:drawing>'), false);
});

test('as palavras de dentro da tabela entram na contagem', () => {
  const t = textoDaTabela('<w:tbl><w:tr><w:tc><w:p><w:r><w:t>Água bruta</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>13:10</w:t></w:r></w:p></w:tc></w:tr></w:tbl>');
  assert.equal(t.split(/\s+/).filter(Boolean).length, 3);
});
