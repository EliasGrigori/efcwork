/* v0.6.158 (0.7.7e): Gradiente, Efeitos de Forma e Efeitos Artísticos (o XML) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradientePronto, gradFillXml, lerGradiente, comSombra, comBrilho, comBisel, efeitosAtuais, lerEfeitos, SOMBRAS, BISEIS, DIRECOES } from '../../src/documento/efeitosForma.js';
import { comArtistico, originalDe, efeitoAtual, ARTISTICOS, aplicarArtistico } from '../../src/documento/efeitosArtisticos.js';

const SP = '<a:xfrm><a:off x="0" y="0"/><a:ext cx="1" cy="1"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="4472C4"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="000000"/></a:solidFill></a:ln>';
const cor = (x) => { const m = /val="([0-9A-F]{6})"/.exec(x); const a = /<a:alpha val="(\d+)"/.exec(x); return m ? { cor: '#' + m[1], alfa: a ? a[1] / 100000 : 1 } : null; };

test('as listas: 9 direções, 18 sombras (9 externas e 9 internas), 12 biséis, 22 efeitos artísticos e o Nenhum', () => {
  assert.equal(DIRECOES.length, 9); assert.equal(SOMBRAS.filter((s) => s[2] === 'ext').length, 9); assert.equal(SOMBRAS.filter((s) => s[2] === 'int').length, 9);
  assert.equal(BISEIS.length, 12); assert.equal(ARTISTICOS.length, 23); /* os 22 do Word e o Nenhum */
});

test('Gradiente: claro e escuro a partir da cor; linear em 60000 avos de grau; radial do centro', () => {
  const g = gradientePronto('escuro:baixo', '4472C4');
  assert.deepEqual(g, { tipo: 'linear', ang: 90, cores: ['4472C4', escurecer()] });
  function escurecer() { return [0x44, 0x72, 0xC4].map((v) => Math.round(v * 0.55).toString(16).padStart(2, '0')).join('').toUpperCase(); }
  assert.match(gradFillXml(g), /^<a:gradFill flip="none" rotWithShape="1"><a:gsLst><a:gs pos="0"><a:srgbClr val="4472C4"\/><\/a:gs><a:gs pos="100000">/);
  assert.match(gradFillXml(g), /<a:lin ang="5400000" scaled="1"\/><a:tileRect\/><\/a:gradFill>$/);
  assert.match(gradFillXml(gradientePronto('claro:centro', '4472C4')), /<a:path path="circle"><a:fillToRect l="50000" t="50000" r="50000" b="50000"\/><\/a:path>/);
  assert.equal(gradientePronto('outro:baixo', '000000'), null);
  const l = lerGradiente(gradFillXml(g), cor); assert.equal(l.tipo, 'linear'); assert.equal(l.ang, 90); assert.equal(l.paradas.length, 2);
});

test('Sombra: externa e interna se trocam; o effectLst fica depois do a:ln e na ordem do Word (glow antes da sombra)', () => {
  let d = comSombra(SP, 'extBaixoDir');
  assert.match(d, /<\/a:ln><a:effectLst><a:outerShdw blurRad="50800" dist="38100" dir="2700000" algn="tl" rotWithShape="0">/);
  d = comBrilho(d, 'ED7D31:8');
  assert.match(d, /<a:effectLst><a:glow rad="101600">[\s\S]*<\/a:glow><a:outerShdw/);
  d = comSombra(d, 'intCentro');
  assert.ok(!/outerShdw/.test(d) && /<a:innerShdw blurRad="114300" dist="0" dir="0">/.test(d));
  assert.deepEqual(efeitosAtuais(d), { sombra: 'intCentro', brilho: 'ED7D31:8', bisel: 'nenhum' });
  d = comSombra(comBrilho(d, 'nenhum'), 'nenhuma');
  assert.match(d, /<a:effectLst\/>$/);
});

test('Bisel: scene3d e sp3d no fim do spPr (antes do extLst); trocar e tirar', () => {
  let d = comBisel(SP + '<a:extLst><a:ext uri="x"/></a:extLst>', 'circle');
  assert.match(d, /<\/a:ln><a:scene3d><a:camera prst="orthographicFront"\/><a:lightRig rig="threePt" dir="t"\/><\/a:scene3d><a:sp3d><a:bevelT w="76200" h="76200"\/><\/a:sp3d><a:extLst>/);
  d = comBisel(d, 'artDeco'); assert.equal((d.match(/<a:sp3d>/g) || []).length, 1); assert.match(d, /prst="artDeco"/);
  assert.equal(lerEfeitos(d, cor).bisel.prst, 'artDeco');
  assert.ok(!/scene3d|sp3d/.test(comBisel(d, 'nenhum')));
});

test('Efeito Artístico: a figura nova no r:embed, a original na extensão; Nenhum volta e tira a extensão sem mexer nas outras', () => {
  const b = '<pic:blipFill><a:blip r:embed="rId5" cstate="print"><a:extLst><a:ext uri="{28A0092B-C50C-407E-A947-70E740481C1C}"><a14:useLocalDpi val="0"/></a:ext></a:extLst></a:blip></pic:blipFill>';
  const x = comArtistico(b, 'desfoque', 'rIdImg2', 'rId5');
  assert.match(x, /<a:blip r:embed="rIdImg2" cstate="print"><a:extLst><a:ext uri="\{28A0092B/);
  assert.deepEqual(originalDe(x), { rId: 'rId5', efeito: 'desfoque' }); assert.equal(efeitoAtual(x), 'desfoque');
  const y = comArtistico(comArtistico(x, 'lapis', 'rIdImg3', 'rId5'), 'nenhum', '', 'rId5');
  assert.equal(y, b);
  assert.equal(comArtistico('<a:blip r:embed="rId1"/>', 'nenhum', '', 'rId1'), '<a:blip r:embed="rId1"/>');
});

test('os 22 efeitos rodam numa imagem pequena sem erro e mudam os pixels', () => {
  const w = 24, h = 16, base = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) { base[i * 4] = (i * 7) % 256; base[i * 4 + 1] = (i * 3) % 256; base[i * 4 + 2] = i % 2 ? 200 : 40; base[i * 4 + 3] = 255; }
  for (const [k] of ARTISTICOS) {
    const img = { width: w, height: h, data: new Uint8ClampedArray(base) };
    aplicarArtistico(img, k, 0.5);
    if (k !== 'nenhum') assert.ok(img.data.some((v, i) => v !== base[i]), k);
  }
});
