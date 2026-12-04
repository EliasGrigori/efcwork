/* Documento · v0.6.130 (0.7.2d): Marca d'água (ler a do Word, escrever a forma VML, a imagem nos rels do cabeçalho), sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerMarca, semMarca, trechosDaMarca, emPt } from '../../src/documento/marcaDagua.js';
import { trechoMarcaTexto, trechoMarcaImagem, comMarca, comMidia, comRelImagem, xmlDaParte, comNsVml, tamanhoDaMarca, tamanhoDaImagem } from '../../src/documento/cabecalhoRodape.js';

const DO_WORD = '<w:p><w:pPr><w:pStyle w:val="Cabealho"/></w:pPr><w:r><w:t>POP-007</w:t></w:r><w:r><w:rPr><w:noProof/></w:rPr><w:pict><v:shapetype id="_x0000_t136" o:spt="136"><v:textpath on="t" fitshape="t"/></v:shapetype><v:shape id="PowerPlusWaterMarkObject357476642" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:527.85pt;height:131.95pt;rotation:315;z-index:-251657216" o:allowincell="f" fillcolor="silver" stroked="f"><v:fill opacity=".5"/><v:textpath style="font-family:&quot;Calibri&quot;;font-size:1pt" string="C&amp;D NÃO COPIAR"/></v:shape></w:pict></w:r></w:p>';
const PAG = { largura: 595.3, altura: 841.9, esq: 85, dir: 56.7, cima: 85, baixo: 56.7 };

test('lê a marca d\'água de texto do Word (o texto da forma, não o do v:shapetype) e tira só o trecho dela', () => {
  const m = lerMarca(DO_WORD);
  assert.deepEqual(m, { tipo: 'texto', texto: 'C&D NÃO COPIAR', fonte: 'Calibri', cor: 'silver', opacidade: 0.5, w: 527.85, h: 131.95, rot: 315 });
  assert.equal(trechosDaMarca(DO_WORD).length, 1);
  assert.equal(semMarca(DO_WORD), '<w:p><w:pPr><w:pStyle w:val="Cabealho"/></w:pPr><w:r><w:t>POP-007</w:t></w:r></w:p>');
  assert.equal(lerMarca('<w:p><w:r><w:t>sem</w:t></w:r></w:p>'), null);
  assert.equal(emPt('6.5in'), 468); assert.equal(emPt('400px'), 300); assert.equal(Math.round(emPt('2.54cm')), 72);
  assert.equal(lerMarca(DO_WORD.replace('opacity=".5"', 'opacity="32768f"')).opacidade, 0.5);
});

test('escreve a forma do Word (diagonal = rotation:315) no primeiro parágrafo, depois do pPr, e trocar não duplica', () => {
  const t = trechoMarcaTexto({ texto: 'CÓPIA NÃO CONTROLADA', cor: 'silver', semi: true, diagonal: true, w: 500, h: 60 });
  const d = comMarca('<w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:t>Rev. 3</w:t></w:r></w:p><w:p/>', t);
  assert.match(d, /^<w:p><w:pPr><w:jc w:val="right"\/><\/w:pPr><w:r><w:rPr><w:noProof\/><\/w:rPr><w:pict>/);
  assert.deepEqual(lerMarca(d), { tipo: 'texto', texto: 'CÓPIA NÃO CONTROLADA', fonte: 'Calibri', cor: 'silver', opacidade: 0.5, w: 500, h: 60, rot: 315 });
  const d2 = comMarca(d, trechoMarcaTexto({ texto: 'OBSOLETO', semi: false, diagonal: false, cor: '#C00000', w: 400, h: 50 }));
  assert.equal(trechosDaMarca(d2).length, 1);
  assert.deepEqual(lerMarca(d2), { tipo: 'texto', texto: 'OBSOLETO', fonte: 'Calibri', cor: '#C00000', opacidade: 1, w: 400, h: 50, rot: 0 });
  assert.equal(lerMarca(comMarca('<w:p/>', trechoMarcaTexto({ texto: 'USO "INTERNO" & <A>', w: 9, h: 3 }))).texto, 'USO "INTERNO" & <A>'); /* v0.6.131 (D-96): a aspa dentro do atributo */
  assert.equal(comMarca(d2, ''), '<w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:t>Rev. 3</w:t></w:r></w:p><w:p/>');
  assert.match(comMarca('<w:p/>', t), /^<w:p><w:r>[\s\S]*<\/w:r><\/w:p>$/);
  assert.match(comMarca('', t), /^<w:p><w:r>/);
});

test('a parte do cabeçalho ganha os prefixos v: e o: quando leva a marca d\'água', () => {
  const x = xmlDaParte('header', comMarca('<w:p/>', trechoMarcaTexto({ texto: 'MODELO', w: 300, h: 50 })), '<w:hdr xmlns:w="W" xmlns:r="R">');
  assert.match(x, /<w:hdr xmlns:w="W" xmlns:r="R" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">/);
  assert.equal(comNsVml('<w:hdr xmlns:v="V" xmlns:o="O">'), '<w:hdr xmlns:v="V" xmlns:o="O">');
  assert.doesNotMatch(xmlDaParte('header', '<w:p/>'), /xmlns:v/);
});

test('imagem: vai uma vez para word/media (tipo no [Content_Types]) e cada cabeçalho ganha a ligação nos rels dele', () => {
  const CT = '<Types><Default Extension="xml" ContentType="application/xml"/></Types>';
  let r = comMidia([{ nome: '[Content_Types].xml', texto: CT }, { nome: 'word/header1.xml', texto: '' }], 'QUJD', 'png');
  assert.equal(r.alvo, 'media/marcaDagua1.png');
  assert.match(r.partes.find((p) => p.nome === '[Content_Types].xml').texto, /<Default Extension="png" ContentType="image\/png"\/><\/Types>$/);
  const r2 = comMidia(r.partes, 'REVG', 'png');
  assert.equal(r2.alvo, 'media/marcaDagua2.png');
  assert.equal((r2.partes.find((p) => p.nome === '[Content_Types].xml').texto.match(/Extension="png"/g) || []).length, 1);
  const l = comRelImagem(r.partes, 'word/header1.xml', r.alvo);
  assert.equal(l.rId, 'rIdM1');
  assert.match(l.partes.find((p) => p.nome === 'word/_rels/header1.xml.rels').texto, /<Relationship Id="rIdM1" Type="[^"]+\/image" Target="media\/marcaDagua1.png"\/><\/Relationships>$/);
  const m = lerMarca(comMarca('<w:p/>', trechoMarcaImagem({ rId: 'rIdM1', desbotar: true, w: 300, h: 120 })));
  assert.deepEqual(m, { tipo: 'imagem', rId: 'rIdM1', desbotar: true, w: 300, h: 120, rot: 0 });
  assert.equal(lerMarca(comMarca('<w:p/>', trechoMarcaImagem({ rId: 'rIdM1', desbotar: false, w: 300, h: 120 }))).desbotar, false);
});

test('tamanho Automático: na diagonal a forma girada cabe na margem; na horizontal enche a largura; com número, a letra tem esse tamanho', () => {
  const largura = (t, f, px) => t.length * px * 0.55;
  const larg = PAG.largura - PAG.esq - PAG.dir, alt = PAG.altura - PAG.cima - PAG.baixo;
  const d = tamanhoDaMarca({ texto: 'CONFIDENCIAL', diagonal: true }, PAG, largura);
  assert.ok(Math.abs((d.w + d.h) * Math.SQRT1_2 - 0.95 * Math.min(larg, alt)) < 0.01, JSON.stringify(d));
  const h = tamanhoDaMarca({ texto: 'CONFIDENCIAL', diagonal: false }, PAG, largura);
  assert.ok(Math.abs(h.w - 0.95 * larg) < 0.01);
  assert.deepEqual(tamanhoDaMarca({ texto: 'AB', tamanho: '72' }, PAG, largura), { w: 2 * 0.55 * 72, h: 90 });
  const i = tamanhoDaImagem({ largura: 300, altura: 100 }, PAG);
  assert.ok(Math.abs(i.w - larg) < 0.01 && Math.abs(i.h - larg / 3) < 0.01);
  assert.deepEqual(tamanhoDaImagem({ largura: 200, altura: 100, escala: '50' }, PAG), { w: 75, h: 37.5 });
});
