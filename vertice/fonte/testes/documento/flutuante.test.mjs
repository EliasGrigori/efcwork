/* v0.6.133 (0.7.3c): a imagem flutuante e o Formato da Imagem no XML do Word (figura.js e imagemAjustes.js) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerFigura, xNaColuna, yDaFigura, comRotacao, comXfrm, comCorte, comPosicaoXY, cssDaFigura, estiloDaFigura, definirGeometriaFig } from '../../src/documento/figura.js';
import * as A from '../../src/documento/imagemAjustes.js';
import { trechoImagem } from '../../src/documento/imagemDoc.js';

const b = trechoImagem({ rId: 'rIdImg1', cx: 1270000, cy: 635000, id: 3, nome: 'logo', descr: 'Logotipo' });
definirGeometriaFig({ largura: 425.2, esq: 85.05, dir: 85.05, cima: 70.85, baixo: 70.85, larguraPag: 595.3, alturaPag: 841.9, cab: 35.4 });

test('Quebra de Texto: de alinhada para flutuante e de volta, sem perder tamanho, figura e Texto Alternativo', () => {
  const f = A.paraFlutuante(b, 'quadrado', { x: 40, y: 12, z: 251660000 });
  const F = lerFigura(f);
  assert.equal(F.quebra, 'quadrado'); assert.equal(F.flut, true); assert.equal(F.z, 251660000);
  assert.equal(xNaColuna(F), 40); assert.deepEqual(yDaFigura(F), { de: 'paragrafo', y: 12 });
  assert.match(f, /<wp:anchor [^>]*distL="114300" distR="114300"[^>]*behindDoc="0"/);
  /* a ordem do Word: simplePos, positionH, positionV, extent, effectExtent, quebra, docPr, cNvGraphicFramePr, graphic */
  assert.match(f, /<wp:simplePos[^>]*\/><wp:positionH[\s\S]*<\/wp:positionH><wp:positionV[\s\S]*<\/wp:positionV><wp:extent [^>]*\/><wp:effectExtent [^>]*\/><wp:wrapSquare wrapText="bothSides"\/><wp:docPr [^>]*descr="Logotipo"\/><wp:cNvGraphicFramePr>/);
  for (const q of A.QUEBRAS) assert.equal(lerFigura(A.comQuebra(f, q)).quebra, q);
  assert.match(A.comQuebra(f, 'comprimido'), /<wp:wrapTight wrapText="bothSides"><wp:wrapPolygon edited="0">/);
  assert.match(A.comQuebra(f, 'atras'), /behindDoc="1"[\s\S]*<wp:wrapNone\/>/);
  const v = A.paraInline(f);
  assert.equal(lerFigura(v).quebra, 'inline'); assert.match(v, /<wp:inline [^>]*><wp:extent cx="1270000" cy="635000"\/>/); assert.match(v, /descr="Logotipo"/); assert.match(v, /r:embed="rIdImg1"/);
});

test('Posição: os 9 lugares presos à margem (com Quadrado) e a posição absoluta da janela', () => {
  const p = A.comPosicaoGaleria(b, 'br'), F = lerFigura(p);
  assert.equal(F.quebra, 'quadrado'); assert.deepEqual([F.H.de, F.H.alin, F.V.de, F.V.alin], ['margin', 'right', 'margin', 'bottom']);
  assert.equal(xNaColuna(F), 425.2 - 100); assert.equal(yDaFigura(F).de, 'folha'); assert.ok(Math.abs(yDaFigura(F).y - (841.9 - 70.85 - 50)) < 0.01);
  const c = A.comPosicaoGaleria(b, 'cc'), G = lerFigura(c);
  assert.ok(Math.abs(xNaColuna(G) - (425.2 - 100) / 2) < 0.01);
  const j = A.comPosicao(p, { h: { de: 'page', off: 56.69 }, v: { de: 'paragraph', off: 10 } });
  assert.match(j, /<wp:positionH relativeFrom="page"><wp:posOffset>719963<\/wp:posOffset><\/wp:positionH>/);
  assert.equal(xNaColuna(lerFigura(j)), 56.69 - 85.05);
  assert.match(comPosicaoXY(j, 20, 30, true), /<wp:positionV relativeFrom="page"><wp:posOffset>381000<\/wp:posOffset>/);
  assert.match(A.comDistancias(j, { t: 1, b: 2, l: 3, r: 4 }), /distT="12700" distB="25400" distL="38100" distR="50800"/);
});

test('Avançar e Recuar: a ordem entre as flutuantes (relativeHeight)', () => {
  assert.equal(A.novoZ(5, [1, 5, 9], 'avancar'), 10); assert.equal(A.novoZ(5, [1, 5, 9], 'recuar'), 0);
  assert.equal(A.novoZ(5, [1, 5, 9], 'frente'), 1033); assert.equal(A.novoZ(9, [9], 'avancar'), 9);
  assert.match(A.comZ(A.paraFlutuante(b, 'frente'), 777), /relativeHeight="777"/);
});

test('Girar, espelhar e cortar: a:xfrm rot/flipH e a:srcRect, e o CSS da tela', () => {
  let g = comRotacao(b, 90); g = comXfrm(g, { flipH: true }); g = comCorte(g, { l: 0.1, r: 0.25 });
  assert.match(g, /<a:xfrm rot="5400000" flipH="1">/); assert.match(g, /(<\/a:blip>|<a:blip [^>]*\/>)<a:srcRect l="10000" r="25000"\/><a:stretch>/);
  const F = lerFigura(g);
  assert.equal(F.rot, 90); assert.equal(F.flipH, true); assert.deepEqual(F.corte, { l: 0.1, t: 0, r: 0.25, b: 0 });
  assert.match(cssDaFigura(F), /object-view-box:inset\(0% 25% 0% 10%\)/); assert.match(cssDaFigura(F), /transform:rotate\(90deg\) scale\(-1,1\)/);
  assert.equal(comRotacao(g, 360).includes('rot='), false);
  assert.equal(comCorte(g, {}).includes('srcRect'), false);
});

test('Correções, Cor e Transparência: os efeitos dentro do a:blip', () => {
  let e = A.comCorrecao(b, 0.2, -0.4); e = A.comRecolorir(e, 'cinza'); e = A.comTransparencia(e, 0.3);
  const F = lerFigura(e);
  assert.equal(F.brilho, 0.2); assert.equal(F.contraste, -0.4); assert.equal(F.cinza, true); assert.equal(F.alfa, 0.7);
  assert.match(e, /<a:blip [^>]*r:embed="rIdImg1"><a:alphaModFix amt="70000"\/><a:lum bright="20000" contrast="-40000"\/><a:grayscl\/><\/a:blip>/);
  assert.equal(lerFigura(A.comRecolorir(e, 'desbotado')).desbotado, true);
  const n = A.comRecolorir(A.comRecolorir(e, 'pb'), 'nenhum');
  assert.equal(lerFigura(n).pb, false); assert.equal(lerFigura(n).cinza, false);
  assert.match(cssDaFigura(lerFigura(e)), /filter:grayscale\(1\) brightness\(1\.200\) contrast\(0\.600\);opacity:0\.700/);
  assert.match(A.comTransparencia(e, 0), /<a:blip [^>]*><a:lum/);
});

test('Borda e Estilos de Imagem: a:ln, forma e sombra; a galeria reconhece o estilo', () => {
  let s = A.comBorda(b, { cor: 'C00000', w: 3, traco: 'dash' });
  assert.match(s, /<\/a:prstGeom><a:ln w="38100"><a:solidFill><a:srgbClr val="C00000"\/><\/a:solidFill><a:prstDash val="dash"\/><\/a:ln><\/pic:spPr>/);
  assert.deepEqual(lerFigura(s).borda, { w: 3, cor: '#C00000', traco: 'dash', dupla: false });
  assert.equal(lerFigura(A.comBorda(s, null)).borda, null); assert.match(A.comBorda(s, null), /<a:ln><a:noFill\/><\/a:ln>/);
  for (const k of Object.keys(A.ESTILOS_IMAGEM)) { const e = A.comEstilo(b, k); assert.equal(A.estiloAtual(e), k); assert.equal(estiloDaFigura(lerFigura(e)), k); }
  assert.match(A.comEstilo(b, 'oval'), /<a:prstGeom prst="ellipse">/); assert.match(cssDaFigura(lerFigura(A.comEstilo(b, 'oval'))), /border-radius:50%/);
});
