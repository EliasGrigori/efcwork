/* Testes da v0.6.274: abrir .rtf, .odt, página da web (.html, .mht e o ".doc" de sistema), XML do Word, .txt e o .xls que é texto. Na v0.6.273 nenhum abre.
   Conferido também com 651 .rtf, 1.013 .odt e 109 .html públicos (fora do repositório), o texto contra o do LibreOffice. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conteudoDoDocx, avisoDoWord } from '../../src/documento/conteudo.js';
import { tipoDoTexto, outroParaDocx } from '../../src/documento/docx/outrosDoc.js';
import { rtfParaDocx } from '../../src/documento/docx/lerRtf.js';
import { htmlParaDocx } from '../../src/documento/docx/lerHtmlDoc.js';
import { odtParaDocx } from '../../src/documento/docx/lerOdt.js';
import { ommlDoMathml } from '../../src/documento/docx/mathmlParaOmml.js';
import { arvoreMista } from '../../src/documento/docx/xmlMisto.js';
import { lerQualquer } from '../../src/planilha/xlsx/lerQualquer.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { separarSoltos } from '../../src/nucleo/soltar.js';

const am = (n) => new Uint8Array(readFileSync(new URL('../amostras/outros/' + n, import.meta.url))), enc = new TextEncoder();
const abrir = async (n) => { const op = { nome: n }, c = await conteudoDoDocx(am(n), op); return { c, op, x: c.corpo.blocos.map((b) => b.bruto || JSON.stringify(b)).join('\n'), parte: (p) => (c.partes.find((q) => q.nome === 'word/' + p) || {}).texto || '', tx: JSON.stringify(c.corpo.blocos).replace(/<w:tab\/>/g, ' ') }; };
const doc = async (r) => lerZip((await r).bytes).texto('word/document.xml'), rtf = (s) => doc(rtfParaDocx(Uint8Array.from(`{\\rtf1\\ansi\\ansicpg1252{\\fonttbl{\\f0 Arial;}{\\f1\\fcharset204 Arial;}{\\f2\\fcharset2 Symbol;}}${s}}`, (c) => c.charCodeAt(0)))), html = (s) => doc(htmlParaDocx(enc.encode(s)));

test('v0.6.274: o que manda é o que está dentro do arquivo, não o nome', () => {
  assert.equal(tipoDoTexto(enc.encode('{\\rtf1 oi}'), 'laudo.doc'), 'rtf'); assert.equal(tipoDoTexto(enc.encode('<html><body>oi'), 'x.doc'), 'html'); assert.equal(tipoDoTexto(am('amostra-word-2003.xml'), 'x.doc'), 'xml'); assert.equal(tipoDoTexto(am('amostra-procedimento.odt'), 'x'), 'odt');
  assert.equal(tipoDoTexto(enc.encode('só texto'), 'x.doc'), 'txt'); assert.equal(tipoDoTexto(enc.encode('só texto'), 'x.docx'), null); assert.equal(tipoDoTexto(Uint8Array.of(1, 0, 2, 0, 3), 'x.txt'), null); assert.equal(tipoDoTexto(Uint8Array.of(0xd0, 0xcf, 0x11, 0xe0), 'x.doc'), null);
  const s = separarSoltos([{ name: 'a.rtf' }, { name: 'b.odt' }, { name: 'c.html' }, { name: 'd.txt' }, { name: 'e.xls' }, { name: 'f.zip' }]); assert.deepEqual(s.abrir.map((q) => q.tipo), ['word', 'word', 'word', 'word', 'excel']); assert.match(s.aviso, /f\.zip/);
});

test('v0.6.274: .rtf: texto, lista, tabela, foto, nota, cabeçalho, caixa de texto e link', async () => {
  const { x, tx, parte, op, c } = await abrir('amostra-laudo.rtf'); assert.match(tx, /Laudo de análise de água/); assert.match(tx, /caixa d'água/); assert.match(parte('styles.xml'), /heading 1/); assert.equal((x.match(/numId w:val=\\?"1\\?"/g) || []).length, 2); assert.match(parte('numbering.xml'), /w:lvlText w:val="%1\."/);
  assert.match(x, /<w:tbl>/); assert.match(x, /0,8 mg\/L/); assert.match(x, /w:fill="FFF4D6"/); assert.match(x, /<w:tblHeader\/>/); assert.match(tx, /r:embed/); assert.ok(c.partes.some((p) => p.nome === 'word/media/image1.png')); assert.match(parte('footnotes.xml'), /Nota inventada/); assert.match(parte('cabRod1.xml'), /Laudo inventado/); assert.match(parte('cabRod2.xml'), /PAGE/);
  assert.match(tx, /Recebido por: Fulana/); assert.match(tx, /<wps:wsp>/); assert.match(tx, /HYPERLINK/); assert.match(avisoDoWord(op), /Veio de um arquivo \.rtf/);
});

test('v0.6.274: .rtf: páginas de código, símbolo, \\u, alteração controlada, células juntas e chaves a mais', async () => {
  assert.match(await rtf("\\f1 \\'cf\\'f0\\'e8 \\f0 ma\\'e7\\'e3 \\u8364? fim\\par"), /При .*maçã € fim/s); assert.match(await rtf("\\f2\\'b7\\f0 x\\par"), /<w:sym w:font="Symbol" w:char="F0B7"\/>/); assert.match(await rtf('a{\\revised novo}{\\deleted velho}\\par'), /<w:ins [^>]*>.*novo.*<w:del [^>]*>.*<w:delText[^>]*>velho/s);
  const t = await rtf('\\trowd\\clvmgf\\cellx1000\\cellx2000\\intbl a\\cell b\\cell\\row\\trowd\\clvmrg\\cellx1000\\cellx2000\\intbl\\cell c\\cell\\row\\pard fim\\par'); assert.match(t, /vMerge w:val="restart"/); assert.equal((t.match(/<w:tr>/g) || []).length, 2); assert.match(t, /<\/w:tbl><w:p>.*fim/s);
  assert.match(await rtf('um\\par}dois e mais um tanto de texto para o fim\\par'), /um.*dois e mais/s); assert.match(await rtf('{\\pard\\phpg\\pvpg\\posx500\\posy600\\absw3000 solto\\par}'), /<w:framePr w:w="3000"[^>]*w:hAnchor="page"[^>]*w:x="500" w:y="600"/); assert.match(await rtf('a\\b b\\b0 c\\par'), /<w:b\/>/);
  await assert.rejects(outroParaDocx(enc.encode('{\\rtf1'), 'x.rtf'), /vazio ou cortado/); assert.match(await doc(outroParaDocx(enc.encode('{\\rtf1 meio cort'), 'x.rtf')), /meio cort/, 'o arquivo cortado abre com o que tem');
});

test('v0.6.274: .odt: estilos, lista, tabela, nota, quadro, equação, foto e rodapé', async () => {
  const { x, tx, parte, op } = await abrir('amostra-procedimento.odt'); assert.match(parte('styles.xml'), /w:name w:val="heading 1"/); assert.match(tx, /LibreOffice/); assert.match(parte('numbering.xml'), /w:hanging="360"/); assert.match(x, /vMerge w:val="restart"/); assert.match(x, /w:fill="DCEBD5"/); assert.match(x, /w:tcBorders><w:top w:val="single"/);
  assert.match(parte('footnotes.xml'), /tabela de maturação/); assert.match(tx, /<wps:wsp>/); assert.match(tx, /<m:oMath[^>]*><m:f>/); assert.match(tx, /r:embed/); assert.match(parte('cabRod1.xml'), /PAGE/); assert.match(x, /w:pgMar w:top="1134"/); assert.match(op.origem, /LibreOffice/);
});

test('v0.6.274: .odt: alteração, comentário, seção em colunas, folha deitada e o .fodt', async () => {
  const cab = '<office:document xmlns:office="o" office:mimetype="application/vnd.oasis.opendocument.text"><office:automatic-styles><style:style style:name="S1" style:family="section"><style:section-properties><style:columns fo:column-count="2" fo:column-gap="1cm"/></style:section-properties></style:style><style:style style:name="PD" style:family="paragraph" style:master-page-name="Deitada"/><style:page-layout style:name="a"><style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" fo:margin="2cm"/></style:page-layout><style:page-layout style:name="b"><style:page-layout-properties fo:page-width="29.7cm" fo:page-height="21cm" style:print-orientation="landscape" fo:margin="2cm"/></style:page-layout></office:automatic-styles><office:master-styles><style:master-page style:name="Standard" style:page-layout-name="a"/><style:master-page style:name="Deitada" style:page-layout-name="b"/></office:master-styles><office:body><office:text><text:tracked-changes><text:changed-region text:id="c1"><text:insertion><office:change-info><dc:creator>Ana</dc:creator><dc:date>2026-12-01T10:00:00</dc:date></office:change-info></text:insertion></text:changed-region><text:changed-region text:id="c2"><text:deletion><office:change-info><dc:creator>Ana</dc:creator></office:change-info><text:p>velho</text:p></text:deletion></text:changed-region></text:tracked-changes>';
  const r = await odtParaDocx({ content: cab + '<text:p>um <text:change-start text:change-id="c1"/>novo<text:change-end text:change-id="c1"/><text:change text:change-id="c2"/><office:annotation><dc:creator>Bia</dc:creator><text:p>ver</text:p></office:annotation></text:p><text:section text:style-name="S1"><text:p>em colunas</text:p></text:section><text:p>fora</text:p><text:p text:style-name="PD">deitado</text:p></office:text></office:body></office:document>' }), z = lerZip(r.bytes), x = await z.texto('word/document.xml');
  assert.match(x, /<w:ins [^>]*w:author="Ana"[^>]*>.*novo/s); assert.match(x, /<w:delText[^>]*>velho/); assert.match(await z.texto('word/comments.xml'), /w:author="Bia".*ver/s); assert.match(x, /em colunas<\/w:t><\/w:r><\/w:p>/); assert.match(x, /<w:cols w:num="2"/); assert.match(x, /w:orient="landscape"/); assert.equal((x.match(/<w:sectPr>/g) || []).length, 4);
});

test('v0.6.274: página da web como documento: nada roda, a foto de dentro vem, a da internet não é buscada', async () => {
  for (const n of ['amostra-certificado-web.doc', 'amostra-certificado.mht']) { const { x, tx, parte, c } = await abrir(n); assert.match(tx, /Certificado de treinamento/); assert.doesNotMatch(tx, /nunca roda/); assert.match(tx, /boas práticas/); assert.match(x, /w:gridSpan w:val="2"/); assert.match(x, /w:fill="FFF4D6"/); assert.ok(c.partes.some((p) => p.nome === 'word/media/image1.png'), n); assert.match(parte('numbering.xml'), /bullet/); assert.match(tx, /w:hyperlink r:id/); assert.match(x, /w:pgMar w:top="1134"/); }
  const r = await htmlParaDocx(enc.encode('<p>a<img src="https://exemplo.com/x.png"></p><a href="javascript:alert(1)">b</a>')); assert.deepEqual(r.fora, ['Imagem que está fora do arquivo']); assert.doesNotMatch(await lerZip(r.bytes).texto('word/_rels/document.xml.rels'), /javascript|exemplo/);
  assert.match(await html('<table><tr><td>a<table><tr><td>dentro</table><td>b</table>fim'), /<w:tbl>.*<w:tbl>.*dentro.*<\/w:tbl><w:p\/>.*<\/w:tbl>.*fim/s); assert.equal(((await html('<ul><li>a<ul><li>b</ul><li>c</ul>')).match(/w:ilvl w:val="1"/g) || []).length, 1); assert.match(await html('<p>a &lt;b&gt; &eacute;</p><pre>x\n  y</pre>'), /a &lt;b&gt; é.*x<\/w:t><w:br\/><w:t[^>]*> {2}y/s);
  await assert.rejects(htmlParaDocx(enc.encode('<html><body></body></html>')), /não tem texto/);
});

test('v0.6.274: XML do Word 2003, texto puro e equação em MathML', async () => {
  const { x, tx, parte, c } = await abrir('amostra-word-2003.xml'); assert.match(tx, /Ata da reunião/); assert.match(parte('styles.xml'), /w:default="1"/); assert.match(parte('numbering.xml'), /<w:numFmt w:val="decimal"\/>/); assert.match(tx, /numId w:val=\\"1/); assert.match(x, /Fulana/); assert.match(parte('cabRod1.xml'), /Cabeçalho da ata/); assert.ok(c.partes.some((p) => /media/.test(p.nome)));
  const t = await abrir('amostra-anotacao.txt'); assert.match(t.tx, /Anotação de campo/); assert.equal(t.c.corpo.blocos.filter((b) => b.tipo === 'p').length, 4);
  const m = ommlDoMathml(arvoreMista('<math><semantics><mrow><munderover><mo>∑</mo><mi>i</mi><mi>n</mi></munderover><msub><mi>x</mi><mi>i</mi></msub><mo>=</mo><msqrt><mn>2</mn></msqrt></mrow><annotation>lixo</annotation></semantics></math>').f[0]); assert.match(m, /<m:nary>.*<m:chr m:val="∑"\/>.*<m:sSub>.*<m:rad>/); assert.doesNotMatch(m, /lixo/);
});

test('v0.6.274: o .xls que é só texto separado vira planilha; uma linha solta continua recusada', async () => {
  const r = await lerQualquer(am('amostra-relatorio-texto.xls'), { nomeArquivo: 'rel.xls' }), a = r.conteudo.abas.a1; assert.equal(a.cel.A2.v, '001'); assert.equal(a.cel.C2.v, 1120); assert.equal(a.cel.C3.v, 85.5); assert.equal(a.cel.B2.v, 'Mamão formosa'); assert.equal(r.conteudo.estilos[a.cel.E2.s].nf, 'dd/mm/yyyy');
  await assert.rejects(lerQualquer(enc.encode('a\tb'), { nomeArquivo: 't.xls' }), /\.xlsx/); await assert.rejects(lerQualquer(enc.encode('uma\nlista\nsó'), { nomeArquivo: 't.xls' }), /\.xlsx/);
});

test('PDF ou foto com nome de .doc não entra como texto', () => {
  const b = (t) => Uint8Array.from(t, (c) => c.charCodeAt(0)); for (const t of ['%PDF-1.4\n1 0 obj', '\u0089PNG\r\n', '\u00ff\u00d8\u00ff\u00e0', 'ab\u0001\u0002c']) assert.equal(tipoDoTexto(b(t), 'velho.doc'), null, t); assert.equal(tipoDoTexto(b('Só um texto.'), 'nota.doc'), 'txt');
});
