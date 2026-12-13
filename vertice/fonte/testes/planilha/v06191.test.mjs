/* v0.6.191 (etapa 0.8.7, F136): a imagem da Planilha com cortar, girar, espelhar e moldura: as contas, a impressão
   e a ida e volta pelo arquivo do Excel (srcRect, rot, flipH/flipV e ln). Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarPlanilha, planilhaVazia } from '../../src/planilha/modelo.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { limparAparencia, geoDaImagem, comCorte, girada, espelhada, svgDaImagem, xmlDaAparencia, aparenciaDoXml, tamanhoOriginal } from '../../src/planilha/imagemAparencia.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const pasta = (img) => { const c = normalizarPlanilha(planilhaVazia()); c.abas[c.ordem[0]].objs = [{ id: 'i1', tipo: 'imagem', l: 2, c: 1, dx: 0, dy: 0, w: 160, h: 90, src: PNG, nome: 'Logo inventado', ...img }]; return normalizarPlanilha(c); };
const imagemDe = (c) => c.abas[c.ordem[0]].objs.find((o) => o.tipo === 'imagem');

test('limpar: corte entre 0 e 90%, giro de 0 a 360, moldura com cor e espessura que valem', () => {
  assert.deepEqual(limparAparencia({ corte: { t: 0.1, r: 0, b: 0.2, l: 0.05 }, rot: 450, fh: 1, moldura: { cor: '#C00000', larg: 2.25 } }),
    { corte: { t: 0.1, r: 0, b: 0.2, l: 0.05 }, rot: 90, fh: true, moldura: { cor: '#c00000', larg: 2.25 } });
  assert.deepEqual(limparAparencia({ corte: { t: 0.8, b: 0.8 } }).corte, { t: 0.45, r: 0, b: 0.45, l: 0 }, 'cima + baixo no máximo 90%');
  assert.deepEqual(limparAparencia({ corte: { t: 0, r: 0, b: 0, l: 0 }, rot: -90, moldura: { cor: 'vermelho', larg: 2 } }), { rot: 270 });
  assert.deepEqual(limparAparencia({ rot: 360 }), {});
});

test('cortar: a foto fica no lugar e o quadro diminui junto, como no Excel; tirar o corte volta ao tamanho de antes', () => {
  const o = { w: 200, h: 100 };
  const c = comCorte(o, { l: 0.25, r: 0.25 });
  assert.deepEqual(c, { corte: { t: 0, r: 0.25, b: 0, l: 0.25 }, w: 100, h: 100 });
  assert.deepEqual(geoDaImagem({ ...o, ...c }, c.w, c.h), { iw: 200, ih: 100, ix: -50, iy: -0 });
  assert.deepEqual(tamanhoOriginal({ ...o, ...c }), { w: 200, h: 100 });
  const volta = comCorte({ ...o, ...c }, null);
  assert.equal(volta.w, 200); assert.equal(volta.h, 100); assert.equal(volta.corte, undefined);
});

test('girar e espelhar', () => {
  assert.deepEqual(girada({}, 90), { rot: 90 });
  assert.deepEqual(girada({ rot: 90 }, -90), { rot: undefined });
  assert.deepEqual(girada({ rot: 0 }, -90), { rot: 270 });
  assert.deepEqual(espelhada({}, 'h'), { fh: true });
  assert.deepEqual(espelhada({ fh: true }, 'h'), { fh: undefined });
  assert.deepEqual(espelhada({}, 'v'), { fv: true });
});

test('impressão e PDF: o SVG corta, gira, espelha e desenha a moldura', () => {
  const s = svgDaImagem({ w: 100, h: 50, corte: { t: 0, r: 0.5, b: 0, l: 0 }, rot: 90, fh: true, moldura: { cor: '#1f4e79', larg: 3 } }, PNG, 'x1');
  assert.match(s, /<clipPath id="cx1"><rect x="0" y="0" width="100" height="50"\/>/);
  assert.match(s, /width="200" height="50" preserveAspectRatio="none"/, 'a foto inteira tem o dobro da largura');
  assert.match(s, /rotate\(90 50 25\)/);
  assert.match(s, /scale\(-1 1\)/);
  assert.match(s, /stroke="#1f4e79" stroke-width="4"/, '3 pt = 4 px');
  assert.doesNotMatch(svgDaImagem({ w: 10, h: 10 }, PNG), /rotate|scale|stroke/, 'sem nada: a imagem simples');
});

test('Excel: o XML leva srcRect, rot, flipH/flipV e a linha da moldura, e volta igual', () => {
  const x = xmlDaAparencia({ corte: { t: 0.1, r: 0, b: 0, l: 0.25 }, rot: 90, fv: true, moldura: { cor: '#c00000', larg: 2.25 } });
  assert.equal(x.srcRect, '<a:srcRect l="25000" t="10000"/>');
  assert.equal(x.xfrm, ' rot="5400000" flipV="1"');
  assert.equal(x.ln, '<a:ln w="28575"><a:solidFill><a:srgbClr val="C00000"/></a:solidFill></a:ln>');
  const pic = `<xdr:pic><xdr:blipFill><a:blip r:embed="rId1"/>${x.srcRect}<a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:xfrm${x.xfrm}><a:off x="0" y="0"/></a:xfrm><a:prstGeom prst="rect"/>${x.ln}</xdr:spPr></xdr:pic>`;
  assert.deepEqual(aparenciaDoXml(pic), { corte: { t: 0.1, r: 0, b: 0, l: 0.25 }, rot: 90, fv: true, moldura: { cor: '#c00000', larg: 2.25 } });
});

test('Excel: a moldura com cor do tema e a linha sem preenchimento (como o Excel grava)', () => {
  assert.deepEqual(aparenciaDoXml('<xdr:spPr><a:ln w="9525"><a:solidFill><a:schemeClr val="accent1"/></a:solidFill></a:ln></xdr:spPr>'), { moldura: { cor: '#4472c4', larg: 0.75 } });
  assert.deepEqual(aparenciaDoXml('<xdr:spPr><a:ln w="9525"><a:noFill/></a:ln></xdr:spPr>'), {});
});

test('arquivo do Excel: gravar e abrir de novo devolve o corte, o giro, o espelho e a moldura', async () => {
  const ap = { w: 120, h: 90, corte: { t: 0.1, r: 0.2, b: 0, l: 0 }, rot: 270, fh: true, moldura: { cor: '#2e7d32', larg: 4.5 } };
  const c = pasta(ap);
  assert.deepEqual(imagemDe(c).corte, ap.corte, 'a normalização guarda o corte');
  const { bytes } = await gravarXlsx(c, null, {});
  const xml = await (await lerZip(bytes)).texto('xl/drawings/drawing1.xml');
  assert.match(xml, /<a:srcRect t="10000" r="20000"\/>/);
  assert.match(xml, /<a:xfrm rot="16200000" flipH="1">/);
  assert.match(xml, /<a:ln w="57150"><a:solidFill><a:srgbClr val="2E7D32"\/>/);
  const o = imagemDe(normalizarPlanilha((await lerXlsx(bytes, {})).conteudo));
  for (const k of ['corte', 'rot', 'fh', 'moldura']) assert.deepEqual(o[k], ap[k], k);
  assert.equal(o.fv, undefined);
  const dois = imagemDe(normalizarPlanilha((await lerXlsx((await gravarXlsx(normalizarPlanilha((await lerXlsx(bytes, {})).conteudo), null, {})).bytes, {})).conteudo));
  for (const k of ['corte', 'rot', 'fh', 'moldura', 'w', 'h']) assert.deepEqual(dois[k], o[k], 'segunda volta: ' + k);
});

test('imagem sem nada disso: o arquivo sai como antes (sem srcRect, sem giro, sem linha)', async () => {
  const { bytes } = await gravarXlsx(pasta({}), null, {});
  const xml = await (await lerZip(bytes)).texto('xl/drawings/drawing1.xml');
  assert.doesNotMatch(xml, /srcRect|rot="|flipH|<a:ln/);
});
