/* v0.6.134 (0.7.3d): Formas e Caixa de Texto (formasGeo.js, formasDoc.js, formasEditar.js) */
import test from 'node:test';
import assert from 'node:assert/strict';
import P from '../../src/documento/formasPresets.js';
import { caminhosDaForma, corDoCaminho } from '../../src/documento/formasGeo.js';
import { lerForma, corDML, ehLinha } from '../../src/documento/formasDoc.js';
import * as M from '../../src/documento/formasEditar.js';
import { lerFigura } from '../../src/documento/figura.js';
import { GRUPOS_FORMAS, TOTAL_FORMAS } from '../../src/documento/formasLista.js';

test('as 187 formas do ECMA viram caminhos SVG sem número quebrado, em qualquer tamanho', () => {
  assert.equal(Object.keys(P).length, 187);
  for (const [k, def] of Object.entries(P)) for (const [w, h] of [[72, 72], [200, 40], [10, 120]]) {
    const r = caminhosDaForma(def, w, h);
    assert.ok(r.caminhos.length >= 1, k);
    for (const c of r.caminhos) assert.ok(c.d.length > 4 && !/NaN|Infinity/.test(c.d), k + ' ' + c.d.slice(0, 60));
    assert.ok([r.texto.l, r.texto.t, r.texto.r, r.texto.b].every(Number.isFinite), k);
  }
});

test('a geometria bate com a do Word: retângulo, losango, elipse e o ajuste do retângulo arredondado', () => {
  assert.equal(caminhosDaForma(P.rect, 100, 50).caminhos[0].d, 'M0.00 0.00L100.00 0.00L100.00 50.00L0.00 50.00Z');
  assert.equal(caminhosDaForma(P.diamond, 100, 50).caminhos[0].d, 'M0.00 25.00L50.00 0.00L100.00 25.00L50.00 50.00Z');
  assert.match(caminhosDaForma(P.ellipse, 100, 50).caminhos[0].d, /^M0\.00 25\.00A50\.00 25\.00 0 0 1 50\.00 0\.00/);
  const r0 = caminhosDaForma(P.roundRect, 100, 50).caminhos[0].d, r1 = caminhosDaForma(P.roundRect, 100, 50, { adj: 50000 }).caminhos[0].d;
  assert.match(r0, /^M0\.00 8\.33/); assert.match(r1, /^M0\.00 25\.00/);
  assert.equal(corDoCaminho('#808080', 'darken'), '#4d4d4d'); assert.equal(corDoCaminho('#808080', 'norm'), '#808080');
});

test('a galeria: 8 grupos e 154 formas, todas com geometria', () => {
  assert.equal(GRUPOS_FORMAS.length, 8); assert.equal(TOTAL_FORMAS, 154);
  for (const [, l] of GRUPOS_FORMAS) for (const [k] of l) assert.ok(P[k.split(':')[0]], k);
});

test('as cores do tema: schemeClr com shade, lumMod e lumOff, como o Word', () => {
  assert.equal(corDML('<a:schemeClr val="accent1"/>').cor, '#4472C4');
  assert.equal(corDML('<a:schemeClr val="accent1"><a:shade val="50000"/></a:schemeClr>').cor, '#223962');
  assert.equal(corDML('<a:schemeClr val="tx1"><a:lumMod val="65000"/><a:lumOff val="35000"/></a:schemeClr>').cor, '#595959');
  assert.equal(corDML('<a:srgbClr val="FF0000"><a:alpha val="40000"/></a:srgbClr>').alfa, 0.4);
});

test('a forma nova: wps:wsp no mc:AlternateContent, na ordem do Word, presa à coluna e ao parágrafo, Na Frente do Texto', () => {
  const b = M.xmlForma({ prst: 'star5', w: 90, h: 60, x: 10, y: 20, z: 251660000, id: 4 });
  assert.match(b, /^<w:r><mc:AlternateContent xmlns:mc="[^"]+"><mc:Choice xmlns:wps="http:\/\/schemas.microsoft.com\/office\/word\/2010\/wordprocessingShape" Requires="wps"><w:drawing><wp:anchor /);
  assert.match(b, /<wp:positionH relativeFrom="column"><wp:posOffset>127000<\/wp:posOffset><\/wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>254000<\/wp:posOffset>/);
  assert.match(b, /<wp:extent cx="1143000" cy="762000"\/><wp:effectExtent [^>]*\/><wp:wrapNone\/><wp:docPr id="4" name="Forma 4"\/>/);
  assert.match(b, /<wps:spPr><a:xfrm><a:off x="0" y="0"\/><a:ext cx="1143000" cy="762000"\/><\/a:xfrm><a:prstGeom prst="star5"><a:avLst\/><\/a:prstGeom><a:solidFill><a:schemeClr val="accent1"\/><\/a:solidFill><a:ln w="12700">/);
  const f = lerForma(b), g = lerFigura(b);
  assert.equal(f.prst, 'star5'); assert.equal(f.fundo.cor, '#4472C4'); assert.equal(f.linha.cor, '#223962'); assert.equal(f.linha.w, 1); assert.equal(f.corTexto, '#FFFFFF');
  assert.equal(g.tipo, 'forma'); assert.equal(g.quebra, 'frente'); assert.equal(g.w, 90);
  const c = lerForma(M.xmlForma({ prst: 'rect', caixa: true }));
  assert.equal(c.caixa, true); assert.equal(c.fundo.cor, '#FFFFFF'); assert.equal(c.linha.cor, '#000000'); assert.equal(c.texto, '<w:p/>');
  const l = lerForma(M.xmlForma({ prst: 'straightConnector1', setas: 'ambas', flipH: true }));
  assert.equal(l.fundo, null); assert.equal(l.linha.inicio, 'triangle'); assert.equal(l.linha.fim, 'triangle'); assert.equal(l.flipH, true); assert.ok(ehLinha('straightConnector1'));
});

test('Formato da Forma: preenchimento, contorno, estilos, Alterar Forma, texto (direção, alinhamento, margens) e o painel', () => {
  let b = M.xmlForma({ prst: 'ellipse' });
  b = M.comGeometria(b, 'hexagon'); assert.equal(lerForma(b).prst, 'hexagon');
  b = M.comEstiloForma(b, 'accent6:cheio'); assert.equal(lerForma(b).fundo.cor, '#70AD47'); assert.equal(lerForma(b).corTexto, '#FFFFFF');
  b = M.comPreenchimento(b, ''); assert.equal(lerForma(b).fundo, null);
  b = M.comPreenchimento(b, 'FFC000'); assert.equal(lerForma(b).fundo.cor, '#FFC000');
  b = M.comContorno(b, { cor: '#FF0000', w: 3, traco: 'dash', setas: 'fim' });
  assert.deepEqual(lerForma(b).linha, { cor: '#FF0000', alfa: 1, w: 3, traco: 'dash', dupla: false, inicio: 'none', fim: 'triangle' });
  assert.equal(lerForma(M.comContorno(b, { cor: '' })).linha, null);
  /* a ordem do spPr: xfrm, geometria, preenchimento, contorno */
  assert.match(b, /<\/a:xfrm><a:prstGeom prst="hexagon"><a:avLst\/><\/a:prstGeom><a:solidFill><a:srgbClr val="FFC000"\/><\/a:solidFill><a:ln w="38100">/);
  b = M.comTexto(b); assert.equal(lerForma(b).texto, '<w:p><w:pPr><w:jc w:val="center"/></w:pPr></w:p>'); /* na forma, centralizado como no Word */
  b = M.comParagrafos(b, '<w:p><w:r><w:t>Lote</w:t></w:r></w:p>'); assert.match(lerForma(b).texto, /Lote/);
  b = M.comCorpoTexto(b, { vert: 'vert270', anchor: 'b', lIns: 10 });
  const f = lerForma(b); assert.equal(f.vert, 'vert270'); assert.equal(f.ancoraTexto, 'b'); assert.equal(f.ins.l, 10);
  const pn = M.comPainel(b, { fundo: '#2E6E3C', alfa: 0.5, linha: { cor: '#000000', w: 1, traco: 'solid' }, ancora: 'ctr' });
  assert.equal(lerForma(pn).fundo.cor, '#2E6E3C'); assert.equal(lerForma(pn).fundo.alfa, 0.5); assert.equal(lerForma(pn).ancoraTexto, 'ctr');
});

test('os modelos de Caixa de Texto: texto, fundo e borda de cada um', () => {
  assert.equal(M.MODELOS_CAIXA.length, 8);
  for (const m of M.MODELOS_CAIXA) {
    const f = lerForma(M.xmlForma({ prst: 'rect', modelo: m.k, w: m.w, h: m.h }));
    assert.equal(f.caixa, true, m.k); assert.match(f.texto, /<w:t xml:space="preserve">/); assert.equal(f.fundo ? f.fundo.cor.slice(1) : null, m.fundo, m.k);
  }
});
