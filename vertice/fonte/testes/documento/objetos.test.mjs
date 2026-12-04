/* v0.6.135 (0.7.3e): Agrupar, Desagrupar, Alinhar e o Painel de Seleção (objetosDoc.js) */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../../src/documento/objetosDoc.js';
import { xmlForma } from '../../src/documento/formasEditar.js';
import { lerFigura, definirGeometriaFig } from '../../src/documento/figura.js';
import { trechoImagem } from '../../src/documento/imagemDoc.js';
import { paraFlutuante } from '../../src/documento/imagemAjustes.js';
definirGeometriaFig({ largura: 425.2, esq: 85.05, dir: 85.05, cima: 70.85, baixo: 70.85, larguraPag: 595.3, alturaPag: 841.9 });

const a = xmlForma({ prst: 'rect', w: 60, h: 40, x: 10, y: 20, id: 1 }), b = xmlForma({ prst: 'ellipse', w: 50, h: 50, x: 100, y: 60, id: 2 });
const im = paraFlutuante(trechoImagem({ rId: 'rIdImg1', cx: 508000, cy: 381000, id: 3 }), 'quadrado', { x: 200, y: 0 });

test('Agrupar: o grupo do Word (wpg:wgp) cobre todos, e cada um fica no lugar dele dentro do grupo', () => {
  const g = O.agrupar([{ bruto: a, x: 10, y: 20, w: 60, h: 40 }, { bruto: b, x: 100, y: 60, w: 50, h: 50 }, { bruto: im, x: 200, y: 0, w: 40, h: 30 }], { id: 9, z: 251660000 });
  const f = lerFigura(g);
  assert.equal(f.tipo, 'grupo'); assert.equal(f.w, 230); assert.equal(f.h, 110);
  assert.match(g, /<mc:Choice [^>]*Requires="wpg"><w:drawing><wp:anchor /);
  assert.match(g, /<a:graphicData uri="http:\/\/schemas.microsoft.com\/office\/word\/2010\/wordprocessingGroup"><wpg:wgp><wpg:cNvGrpSpPr\/><wpg:grpSpPr><a:xfrm><a:off x="0" y="0"\/><a:ext cx="2921000" cy="1397000"\/><a:chOff x="0" y="0"\/><a:chExt cx="2921000" cy="1397000"\/>/);
  /* a 1ª forma: 0,20 dentro do grupo; a imagem: 190,0 */
  assert.match(g, /<wps:wsp>[\s\S]*?<a:off x="0" y="254000"\/><a:ext cx="762000" cy="508000"\/>/);
  assert.match(g, /<pic:pic xmlns:pic="[^"]+">[\s\S]*<a:off x="2413000" y="0"\/><a:ext cx="508000" cy="381000"\/>/);
  assert.equal((g.match(/<wps:wsp>/g) || []).length, 2); assert.match(g, /<wp:docPr id="9" name="Grupo 9"\/>/);
});

test('Desagrupar devolve cada um na mesma posição de antes (presa à coluna e ao parágrafo)', () => {
  const g = O.agrupar([{ bruto: a, x: 10, y: 20, w: 60, h: 40 }, { bruto: b, x: 100, y: 60, w: 50, h: 50 }], { id: 9, z: 5 });
  let id = 20;
  const d = O.desagrupar(g, { proximoId: () => ++id });
  assert.equal(d.length, 2);
  const f1 = lerFigura(d[0]), f2 = lerFigura(d[1]);
  assert.equal(f1.tipo, 'forma'); assert.equal(f1.w, 60); assert.equal(f1.H.off, 10); assert.equal(f1.V.off, 20);
  assert.equal(f2.w, 50); assert.equal(f2.H.off, 100); assert.equal(f2.V.off, 60);
  assert.match(d[1], /prst="ellipse"/);
});

test('Alinhar e Distribuir: pelos retângulos na folha; cada um muda só o deslocamento do quadro dele', () => {
  const objs = [{ bruto: a, r: { l: 10, t: 20, r: 70, b: 60 }, x: 10, yf: 20, vf: 'paragrafo' }, { bruto: b, r: { l: 100, t: 60, r: 150, b: 110 }, x: 100, yf: 60, vf: 'paragrafo' }];
  const t = O.alinhar(objs, 'topo', null).map(lerFigura);
  assert.equal(t[0].V.off, 20); assert.equal(t[1].V.off, 20);
  const c = O.alinhar([objs[0]], 'centro', { l: 85.05, t: 70.85, r: 510.25, b: 771.05 }).map(lerFigura);
  assert.ok(Math.abs(c[0].H.off - (10 + (85.05 + 510.25) / 2 - 40)) < 0.01);
  const tres = [...objs, { bruto: im, r: { l: 300, t: 0, r: 340, b: 30 }, x: 200, yf: 0, vf: 'paragrafo' }];
  const dist = O.alinhar(tres, 'distH', null).map(lerFigura);
  /* vão igual: (340 - 10 - 60 - 50 - 40) / 2 = 90; a do meio vai para 160 */
  assert.ok(Math.abs(dist[1].H.off - 160) < 0.01); assert.equal(dist[0].H.off, 10);
});

test('Painel de Seleção: o nome, ocultar e mostrar no wp:docPr; a lista com a de cima primeiro', () => {
  const n = O.comNome(a, 'Seta "A"'); assert.equal(O.nomeDe(n), 'Seta "A"'); assert.match(n, /name="Seta &quot;A&quot;"/);
  const o = O.comOculto(a, true); assert.equal(O.ocultoDe(o), true); assert.match(o, /<wp:docPr [^>]*hidden="1"\/>/);
  assert.equal(O.ocultoDe(O.comOculto(o, false)), false);
  const l = O.listarObjetos([{ pos: 1, bruto: a.replace(/relativeHeight="\d+"/, 'relativeHeight="10"') }, { pos: 5, bruto: b.replace(/relativeHeight="\d+"/, 'relativeHeight="20"') }]);
  assert.deepEqual(l.map((x) => x.pos), [5, 1]); assert.equal(l[0].nome, 'Forma 2'); assert.equal(l[0].tipo, 'forma');
});
