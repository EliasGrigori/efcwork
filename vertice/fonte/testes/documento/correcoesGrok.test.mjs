/* Vértice Docs v0.6.143 (Correções do Grok): as regras novas que não precisam de navegador.
   Giro ao desagrupar (5), a página do documento que não se apaga (3), estilo que não apaga a borda (9),
   a borda fora dos filtros (10), as letras de mesmas medidas (7). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, AllSelection, TextSelection } from 'prosemirror-state';
import { esquema } from '../../src/documento/esquema.js';
import * as S from '../../src/documento/secoes.js';
import * as O from '../../src/documento/objetosDoc.js';
import { xmlForma } from '../../src/documento/formasEditar.js';
import { lerFigura, definirGeometriaFig, bordaAparte, cssDaFigura, cssBorda } from '../../src/documento/figura.js';
import { trechoImagem } from '../../src/documento/imagemDoc.js';
import { comBorda, comEstilo, estiloAtual, paraFlutuante } from '../../src/documento/imagemAjustes.js';
import { familiaCss } from '../../src/documento/estilos.js';
import { letrasDoDocumento, LIVRES, NOME_LIVRE } from '../../src/documento/fontesDoc.js';
definirGeometriaFig({ largura: 425.2, esq: 85.05, dir: 85.05, cima: 70.85, baixo: 70.85, larguraPag: 595.3, alturaPag: 841.9 });

const SECT = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>';
const doc = (textos) => esquema.nodes.doc.create(null, [...textos.map((t) => esquema.nodes.paragrafo.create(null, [esquema.text(t)])), esquema.nodes.ilhaBloco.create({ bruto: SECT, nome: 'w:sectPr' })]);

test('Grok 3: Selecionar Tudo + Delete não leva a página do documento (o sectPr do fim volta no mesmo passo)', () => {
  const st0 = EditorState.create({ doc: doc(['um', 'dois']), plugins: [S.guardaSecaoFinal] });
  const st1 = st0.apply(st0.tr.setSelection(new AllSelection(st0.doc)).deleteSelection());
  const fim = st1.doc.lastChild;
  assert.equal(fim.type.name, 'ilhaBloco'); assert.equal(fim.attrs.nome, 'w:sectPr'); assert.equal(fim.attrs.bruto, SECT);
  /* e Colunas › Duas grava nela */
  const st2 = EditorState.create({ doc: st1.doc, selection: TextSelection.create(st1.doc, 1) });
  const tr = S.colunasNaSecao(st2, S.colunasProntas('duas', 8504));
  assert.match(tr.doc.lastChild.attrs.bruto, /<w:cols w:num="2" w:space="708"\/>/);
});

test('Grok 3: documento que já perdeu o sectPr: Colunas cria o da página padrão e grava nele', () => {
  const d = esquema.nodes.doc.create(null, [esquema.nodes.paragrafo.create(null, [esquema.text('sem página')])]);
  const st = EditorState.create({ doc: d, selection: TextSelection.create(d, 2) });
  const tr = S.colunasNaSecao(st, S.colunasProntas('duas', 8504));
  assert.ok(tr);
  const fim = tr.doc.lastChild;
  assert.equal(fim.attrs.nome, 'w:sectPr');
  assert.match(fim.attrs.bruto, /<w:pgSz w:w="11906" w:h="16838"\/>/); assert.match(fim.attrs.bruto, /<w:cols w:num="2"/);
});

test('Grok 5: Desagrupar um grupo girado 90°: cada um gira junto e anda em volta do centro do grupo', () => {
  const a = xmlForma({ prst: 'rect', w: 60, h: 40, x: 0, y: 0, id: 1 }), b = xmlForma({ prst: 'ellipse', w: 40, h: 40, x: 140, y: 0, id: 2 });
  let g = O.agrupar([{ bruto: a, x: 0, y: 0, w: 60, h: 40 }, { bruto: b, x: 140, y: 0, w: 40, h: 40 }], { id: 9, z: 251660000 });
  g = g.replace(/(<wpg:grpSpPr><a:xfrm)>/, '$1 rot="5400000">');
  const fg = lerFigura(g);
  assert.equal(fg.rot, 90);
  let id = 20;
  const partes = O.desagrupar(g, { proximoId: () => ++id });
  assert.equal(partes.length, 2);
  const f1 = lerFigura(partes[0]), f2 = lerFigura(partes[1]);
  assert.equal(f1.rot, 90); assert.equal(f2.rot, 90);
  /* grupo de 180 × 40 com centro em (90, 20); o retângulo (centro 30, 20) vai para (90, -40): canto em (60, -60) */
  const pos = (b2) => ({ x: Number(/<wp:positionH[^>]*><wp:posOffset>(-?\d+)/.exec(b2)[1]) / 12700, y: Number(/<wp:positionV[^>]*><wp:posOffset>(-?\d+)/.exec(b2)[1]) / 12700 });
  const p1 = pos(partes[0]), p2 = pos(partes[1]);
  assert.ok(Math.abs(p1.x - 60) < 0.1 && Math.abs(p1.y + 60) < 0.1, JSON.stringify(p1));
  /* a elipse (centro 160, 20) vai para (90, 90): canto em (70, 70) */
  assert.ok(Math.abs(p2.x - 70) < 0.1 && Math.abs(p2.y - 70) < 0.1, JSON.stringify(p2));
});

test('Grok 5: Desagrupar grupo sem giro continua igual (lugar e sem rot)', () => {
  const a = xmlForma({ prst: 'rect', w: 60, h: 40, x: 10, y: 20, id: 1 }), b = xmlForma({ prst: 'ellipse', w: 50, h: 50, x: 100, y: 60, id: 2 });
  const g = O.agrupar([{ bruto: a, x: 10, y: 20, w: 60, h: 40 }, { bruto: b, x: 100, y: 60, w: 50, h: 50 }], { id: 9, z: 251660000 });
  let id = 20;
  const [p1] = O.desagrupar(g, { proximoId: () => ++id });
  assert.equal(lerFigura(p1).rot, 0);
  assert.match(p1, /<wp:positionH relativeFrom="column"><wp:posOffset>127000</);
});

const im = paraFlutuante(trechoImagem({ rId: 'rIdImg1', cx: 508000, cy: 381000, id: 3 }), 'quadrado', { x: 0, y: 0 });
test('Grok 9: estilo sem moldura própria (Sombra Suave, Arredondado, Oval) não apaga a borda; o com moldura troca', () => {
  const comB = comBorda(im, { cor: '#FF0000', w: 3, traco: 'dash' });
  const s = comEstilo(comB, 'sombra');
  const f = lerFigura(s);
  assert.ok(f.borda && f.borda.cor.toUpperCase() === '#FF0000' && f.sombra, JSON.stringify(f.borda));
  assert.equal(estiloAtual(s), 'sombra');
  const m = lerFigura(comEstilo(comB, 'fina'));
  assert.ok(m.borda && m.borda.cor.replace('#', '').toUpperCase() === '000000' && Math.abs(m.borda.w - 1) < 0.01);
});

test('Grok 10: com Tons de Cinza ou Transparência, a borda sai da imagem (vai para a caixa) e fica com a cor dela', () => {
  const f = { ...lerFigura(comBorda(im, { cor: '#FF0000', w: 3 })), cinza: true };
  assert.equal(bordaAparte(f), true);
  assert.doesNotMatch(cssDaFigura(f, f.w, f.h, true, true), /outline/);
  assert.match(cssBorda(f), /outline:3pt solid #FF0000/i);
  assert.equal(bordaAparte({ ...f, cinza: false, alfa: 1 }), false);
});

test('Grok 7: as letras de mesmas medidas entram na lista de cada letra do Word e o documento diz quais usa', () => {
  assert.match(familiaCss('Arial'), /^Arial, "Liberation Sans", "EFC Arimo"/);
  assert.match(familiaCss('Times New Roman'), /"Liberation Serif", "EFC Tinos"/);
  assert.match(familiaCss('Calibri'), /Carlito, "EFC Carlito"/);
  assert.match(familiaCss('Tahoma'), /"EFC Arimo", sans-serif$/);
  const l = letrasDoDocumento({ corpo: '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/></w:rPr></w:r>', partes: [{ nome: 'word/theme/theme1.xml', texto: '<a:latin typeface="Cambria"/>' }, { nome: 'word/media/x.png', b64: 'AA' }] });
  assert.ok(l.includes('Arial') && l.includes('Cambria') && l.includes('Calibri'), JSON.stringify(l));
  assert.equal(NOME_LIVRE[LIVRES.Arial], 'EFC Arimo');
});
