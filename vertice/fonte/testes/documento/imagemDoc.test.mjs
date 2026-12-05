/* Documento · v0.6.131 (0.7.3a): a imagem no texto (o XML do Word, a parte em word/media, tamanho e Texto Alternativo), sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajustar, comMidiaDoc, trechoImagem, comEmbed, comAlt, ehDecorativa } from '../../src/documento/imagemDoc.js';
import { ehImagemEditavel, tamanhoEmu, comTamanhoEmu, altDe } from '../../src/documento/desenhoDoc.js';

test('o tamanho natural (1 px = 0,75 pt) cabe na largura do texto, como no Word', () => {
  assert.deepEqual(ajustar(400, 200, 425.2), { cx: 300 * 12700, cy: 150 * 12700 });
  const g = ajustar(600, 300, 425.2);
  assert.equal(g.cx, Math.round(425.2 * 12700)); assert.equal(g.cy, Math.round(212.6 * 12700));
});

test('a imagem vai para word/media, com o tipo no [Content_Types] e a ligação nos rels do documento', () => {
  const partes = [{ nome: '[Content_Types].xml', texto: '<Types><Default Extension="xml" ContentType="application/xml"/></Types>' }, { nome: 'word/_rels/document.xml.rels', texto: '<Relationships><Relationship Id="rId1" Type="x" Target="styles.xml"/></Relationships>' }];
  const r = comMidiaDoc(partes, 'QUJD', 'png');
  assert.equal(r.rId, 'rIdImg1');
  assert.ok(r.partes.some((p) => p.nome === 'word/media/imagem1.png' && p.b64 === 'QUJD'));
  assert.match(r.partes.find((p) => p.nome === '[Content_Types].xml').texto, /<Default Extension="png" ContentType="image\/png"\/><\/Types>$/);
  assert.match(r.partes.find((p) => p.nome === 'word/_rels/document.xml.rels').texto, /<Relationship Id="rIdImg1" Type="[^"]+\/image" Target="media\/imagem1.png"\/><\/Relationships>$/);
  const r2 = comMidiaDoc(r.partes, 'REVG', 'png');
  assert.equal(r2.rId, 'rIdImg2'); assert.ok(r2.partes.some((p) => p.nome === 'word/media/imagem2.png'));
});

test('o trecho do Word: alinhado com o texto, com tamanho, descrição e a ligação; trocar tamanho e figura', () => {
  const b = trechoImagem({ rId: 'rIdImg1', cx: 3810000, cy: 1905000, id: 7, nome: 'logo & cia', descr: 'Gráfico "A"' });
  assert.ok(ehImagemEditavel(b));
  assert.deepEqual(tamanhoEmu(b), { cx: 3810000, cy: 1905000 });
  assert.match(b, /<wp:docPr id="7" name="Imagem 7" descr="Gráfico &quot;A&quot;"\/>/);
  assert.match(b, /<pic:cNvPr id="0" name="logo &amp; cia"\/>/);
  assert.equal(altDe(b), 'Gráfico "A"');
  const t = comTamanhoEmu(b, 1000000, 500000.4);
  assert.deepEqual(tamanhoEmu(t), { cx: 1000000, cy: 500000 });
  assert.match(t, /<a:ext cx="1000000" cy="500000"\/>/);
  assert.match(comEmbed(b, 'rIdImg9'), /r:embed="rIdImg9"/);
  assert.equal(ehImagemEditavel(b.replace(/wp:inline/g, 'wp:anchor')), true); /* v0.6.133 (V133-07, aprovado em 04/12): a flutuante também é editável */
});

test('Texto Alternativo: troca a descrição; decorativa tira a descrição e põe a marca do Word 365', () => {
  const b = trechoImagem({ rId: 'r', cx: 1, cy: 1, id: 1, descr: 'velho' });
  const n = comAlt(b, 'Recepção <frutos>', false);
  assert.equal(altDe(n), 'Recepção <frutos>'); assert.equal(ehDecorativa(n), false);
  const d = comAlt(n, 'x', true);
  assert.ok(ehDecorativa(d)); assert.equal(altDe(d), '');
  assert.match(d, /<wp:docPr id="1" name="Imagem 1"><a:extLst[\s\S]*<\/wp:docPr>/);
  const v = comAlt(d, 'de novo', false);
  assert.equal(ehDecorativa(v), false); assert.equal(altDe(v), 'de novo');
});
