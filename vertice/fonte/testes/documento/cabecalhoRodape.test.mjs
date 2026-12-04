/* Documento · v0.6.126 (0.7.2a): Cabeçalho, Rodapé e Número de Página (as partes do Word), sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { referencia, parteDe, comReferencia, semReferencia, criarParte, xmlDaParte, dentroDe, abreDe, modelo, paragrafoNumero, semNumeros, temNumero } from '../../src/documento/cabecalhoRodape.js';

const SECT = '<w:sectPr><w:footerReference w:type="first" r:id="rId9"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>';
const RELS = '<?xml version="1.0"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="x/styles" Target="styles.xml"/><Relationship Target="header3.xml" Type="x/header" Id="rId7"/></Relationships>';
const CT = '<?xml version="1.0"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/></Types>';

test('a referência padrão e a parte: só a do tipo default; o Target vem dos rels em qualquer ordem de atributos', () => {
  const s = comReferencia(SECT, 'header', 'rId7');
  assert.equal(referencia(s, 'header'), 'rId7');
  assert.equal(referencia(s, 'footer'), ''); /* a do rodapé é "first", não a padrão */
  assert.equal(parteDe(s, RELS, 'header'), 'word/header3.xml');
  assert.equal(parteDe(SECT, RELS, 'header'), '');
});

test('o cabeçalho vem antes de tudo; o rodapé depois dos cabeçalhos; trocar não duplica; remover tira só a padrão', () => {
  let s = comReferencia(SECT, 'footer', 'rIdV2');
  s = comReferencia(s, 'header', 'rIdV1');
  assert.match(s, /^<w:sectPr><w:headerReference w:type="default" r:id="rIdV1"\/><w:footerReference w:type="default" r:id="rIdV2"\/><w:footerReference w:type="first"/);
  s = comReferencia(s, 'header', 'rIdV3');
  assert.equal((s.match(/headerReference/g) || []).length, 1);
  assert.equal(referencia(s, 'header'), 'rIdV3');
  const sem = semReferencia(s, 'footer');
  assert.doesNotMatch(sem, /footerReference w:type="default"/);
  assert.match(sem, /footerReference w:type="first"/);
  assert.match(comReferencia('<w:sectPr/>', 'header', 'rIdV1'), /^<w:sectPr><w:headerReference[^>]*\/><\/w:sectPr>$/);
});

test('parte nova: o primeiro número livre, um rId que não existe, a ligação nos rels e no [Content_Types].xml', () => {
  const partes = [{ nome: 'word/_rels/document.xml.rels', texto: RELS }, { nome: '[Content_Types].xml', texto: CT }, { nome: 'word/header1.xml', texto: '<w:hdr/>' }];
  const r = criarParte(partes, 'header');
  assert.equal(r.nome, 'word/header2.xml');
  assert.equal(r.rId, 'rIdV1');
  const rels = r.partes.find((p) => p.nome === 'word/_rels/document.xml.rels').texto, ct = r.partes.find((p) => p.nome === '[Content_Types].xml').texto;
  assert.match(rels, /<Relationship Id="rIdV1" Type="http:\/\/schemas\.openxmlformats\.org\/officeDocument\/2006\/relationships\/header" Target="header2\.xml"\/><\/Relationships>$/);
  assert.match(ct, /<Override PartName="\/word\/header2\.xml" ContentType="application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.header\+xml"\/><\/Types>$/);
  assert.match(r.partes.find((p) => p.nome === 'word/header2.xml').texto, /<w:hdr [^>]*xmlns:w=[^>]*><w:p\/><\/w:hdr>$/);
  assert.equal(criarParte(r.partes, 'footer').rId, 'rIdV2');
});

test('a parte guarda a raiz original (os xmlns do Word) e sempre termina num parágrafo', () => {
  const orig = '<?xml version="1.0"?>\n<w:ftr xmlns:w="W" xmlns:wp="WP" mc:Ignorable="x"><w:p><w:r><w:t>A</w:t></w:r></w:p></w:ftr>';
  assert.equal(abreDe(orig), '<w:ftr xmlns:w="W" xmlns:wp="WP" mc:Ignorable="x">');
  assert.equal(dentroDe(orig), '<w:p><w:r><w:t>A</w:t></w:r></w:p>');
  assert.match(xmlDaParte('footer', '<w:p/>', abreDe(orig)), /<w:ftr xmlns:w="W" xmlns:wp="WP" mc:Ignorable="x"><w:p\/><\/w:ftr>$/);
  assert.match(xmlDaParte('header', ''), /><w:p\/><\/w:hdr>$/);
  assert.match(xmlDaParte('header', '<w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>'), /<\/w:tbl><w:p\/><\/w:hdr>$/);
  assert.match(xmlDaParte('header', '<w:p/>', '<w:ftr xmlns:w="W">'), /<w:hdr xmlns:w=/); /* raiz do outro tipo não vale */
});

test('modelos: em branco é um parágrafo; três partes é uma tabela sem bordas com esquerda, centro e direita que soma a largura', () => {
  assert.equal(modelo('branco', 8504), '<w:p/>');
  const t = modelo('tres', 8504);
  const larg = [...t.matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((m) => Number(m[1]));
  assert.equal(larg.reduce((a, b) => a + b, 0), 8504);
  assert.equal((t.match(/\[Digite aqui\]/g) || []).length, 3);
  assert.match(t, /<w:insideV w:val="nil"\/>/);
  assert.match(t, /<w:jc w:val="center"\/>[\s\S]*<w:jc w:val="right"\/>/);
  assert.match(t, /<\/w:tbl><w:p\/>$/);
});

test('número de página: campo PAGE no lugar pedido; "Página X de Y" com NUMPAGES; remover tira os números e o "Página de" que sobra', () => {
  assert.equal(paragrafoNumero('centro'), '<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p>');
  assert.equal(paragrafoNumero('esquerda'), '<w:p><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p>');
  const xy = paragrafoNumero('direita', true);
  assert.match(xy, /Página <\/w:t><\/w:r><w:fldSimple w:instr=" PAGE ">.*> de <\/w:t><\/w:r><w:fldSimple w:instr=" NUMPAGES ">/);
  assert.ok(temNumero(xy));
  const outro = '<w:p><w:r><w:t>Relatório de campo</w:t></w:r><w:fldSimple w:instr=" PAGE "><w:r><w:t>3</w:t></w:r></w:fldSimple></w:p>';
  assert.equal(semNumeros(xy + '<w:p><w:r><w:t>Fazenda</w:t></w:r></w:p>'), '<w:p><w:r><w:t>Fazenda</w:t></w:r></w:p>');
  assert.equal(semNumeros(outro), '<w:p><w:r><w:t>Relatório de campo</w:t></w:r></w:p>');
  assert.ok(!temNumero(semNumeros(outro)));
});
