/* Vértice Docs v0.6.178: correções do Grok (roteiros v0.6.169 a v0.6.171) que dá para conferir sem navegador:
   o acumulador leva a figura junto (171.13), o Remover Plano de Fundo guarda a figura sem fundo junto do Efeito Artístico (171.10)
   e o Contexto dos Numerais continua só perto de texto árabe. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { acumular, inserirAcumulador, lerAcumulador } from '../../src/documento/acumuladorDoc.js';
import { comMidiaDoc } from '../../src/documento/imagemDoc.js';
import { originalDe, comArtistico } from '../../src/documento/efeitosArtisticos.js';
import { trechosHindi } from '../../src/documento/numeraisDoc.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const figura = (rId) => `<w:r><w:drawing><wp:inline><wp:extent cx="952500" cy="635000"/><wp:docPr id="1" name="Imagem 1"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:blipFill><a:blip r:embed="${rId}"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
const abrir = (corpo) => EditorState.create({ doc: paraPm(lerCorpo(`<w:document ${W}><w:body>${corpo}<w:sectPr/></w:body></w:document>`), esquema) });
const memoria = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const RELS = (lista) => `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${lista}</Relationships>`;
const brutos = (st) => { const l = []; st.doc.descendants((n) => { if (n.type.name === 'ilhaInline') l.push(n.attrs.bruto); }); return l; };

test('v0.6.178 (Grok 171.13): o acumulador leva o arquivo da figura; ao colar noutro documento ela entra com uma ligação nova que existe', () => {
  const arm = memoria();
  const origem = { partes: [{ nome: 'word/_rels/document.xml.rels', texto: RELS('<Relationship Id="rId7" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/foto.png"/>') }, { nome: 'word/media/foto.png', b64: 'iVBORw0KGgo=' }, { nome: '[Content_Types].xml', texto: '<Types></Types>' }], porPartes() {} };
  let st = abrir(`<w:p><w:r><w:t>Antes da foto.</w:t></w:r>${figura('rId7')}</w:p>`);
  st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, 1, st.doc.content.size - 1)));
  const r = acumular(st, arm, origem);
  assert.ok(r.tr);
  const guardado = lerAcumulador(arm)[0];
  assert.deepEqual(Object.keys(guardado.figuras || {}), ['rId7']);
  assert.equal(guardado.figuras.rId7.b64, 'iVBORw0KGgo=');
  /* o outro documento já tem um rIdImg1: a figura recebe o seguinte e o arquivo entra nas partes */
  let partesNovas = null;
  const destino = { partes: [{ nome: 'word/_rels/document.xml.rels', texto: RELS('<Relationship Id="rIdImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/imagem1.png"/>') }, { nome: 'word/media/imagem1.png', b64: 'AAAA' }, { nome: '[Content_Types].xml', texto: '<Types></Types>' }], porPartes(p) { partesNovas = p; } };
  let st2 = abrir('<w:p><w:r><w:t>Outro documento.</w:t></w:r></w:p>');
  const r2 = inserirAcumulador(st2, arm, destino, comMidiaDoc);
  st2 = st2.apply(r2.tr);
  const b = brutos(st2).find((x) => /a:blip/.test(x));
  assert.ok(b && /r:embed="rIdImg2"/.test(b), b);
  const rels = partesNovas.find((x) => x.nome === 'word/_rels/document.xml.rels').texto;
  assert.match(rels, /Id="rIdImg2"[^>]*Target="media\/imagem2\.png"/);
  assert.equal(partesNovas.find((x) => x.nome === 'word/media/imagem2.png').b64, 'iVBORw0KGgo=');
  assert.deepEqual(lerAcumulador(arm), []);
});

test('v0.6.178 (Grok 171.5): a colagem do acumulador é um passo só no Desfazer (não junta com o que acabou de ser digitado)', () => {
  const arm = memoria();
  let st = abrir('<w:p><w:r><w:t>Pedaço.</w:t></w:r></w:p>');
  st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, 1, 8)));
  st = st.apply(acumular(st, arm).tr);
  const r = inserirAcumulador(st, arm);
  assert.equal(r.tr.getMeta('closeHistory$'), true);
});

test('v0.6.178 (Grok 171.10): a figura sem fundo vai junto do Efeito Artístico (vtx:fundo); sem ela, o originalDe continua igual', () => {
  const blip = '<pic:blipFill><a:blip r:embed="rId2"/></pic:blipFill>';
  const com = comArtistico(blip, 'marcador', 'rId9', 'rId2', 'rId5');
  assert.match(com, /<a:blip r:embed="rId9">/);
  assert.deepEqual(originalDe(com), { rId: 'rId2', efeito: 'marcador', fundo: 'rId5' });
  const sem = comArtistico(blip, 'desfoque', 'rId9', 'rId2');
  assert.deepEqual(originalDe(sem), { rId: 'rId2', efeito: 'desfoque' });
  assert.doesNotMatch(sem, /vtx:fundo/);
});

test('v0.6.178: Numerais no Contexto: só os algarismos perto de texto árabe (ou em parágrafo da direita para a esquerda)', () => {
  assert.deepEqual(trechosHindi('Lote 123', 'contexto'), []);
  assert.deepEqual(trechosHindi('مرحبا 45', 'contexto'), [[6, 8]]);
  assert.deepEqual(trechosHindi('Lote 123', 'contexto', true), [[5, 8]]);
  assert.deepEqual(trechosHindi('Lote 123 e 45', 'hindi'), [[5, 8], [11, 13]]);
});
