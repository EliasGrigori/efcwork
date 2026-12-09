/* Testes da v0.6.168 (0.8.0d): a tinta do Word (InkML com diferenças, pincéis), o trecho e as partes do .docx, a Tela de Desenho,
   a limpeza da tinta sem uso ao gravar e o Tinta para Forma. Falha na v0.6.167. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodificar, lerInk, gravarInk, caixaDosTracos } from '../../src/documento/tintaInk.js';
import * as TD from '../../src/documento/tintaDoc.js';
import { semTintaSolta } from '../../src/documento/docx/gravarDocx.js';
import { reconhecer } from '../../src/documento/tintaForma.js';

const bemFormado = (x) => { const pilha = []; for (const m of x.replace(/<\?[^>]*\?>/g, '').matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)) { if (m[3]) continue; if (m[1]) { if (pilha.pop() !== m[2]) return false; } else pilha.push(m[2]); } return pilha.length === 0; };

test('v0.6.168: o traço do Word com 1.ª e 2.ª diferenças e números colados volta aos pontos certos', () => {
  assert.deepEqual(decodificar("10 20,'5'-3,\"1\"2,7-4", 2), [[10, 20], [15, 17], [21, 16], [34, 11]], 'sem sinal, o canal continua no modo de antes (2.ª diferença)');
  assert.deepEqual(decodificar('1 2 3, 4 5 6', 3), [[1, 2, 3], [4, 5, 6]]);
  assert.deepEqual(decodificar("!8 8,'1'1,9 9", 2), [[8, 8], [9, 9], [18, 18]], 'a diferença continua até outro sinal');
});

test('v0.6.168: lê os pincéis do Word (cor, espessura em cm, marca-texto e lápis) e a resolução por polegada', () => {
  const xml = `<inkml:ink xmlns:inkml="http://www.w3.org/2003/InkML"><inkml:definitions><inkml:context xml:id="ctx0"><inkml:inkSource xml:id="s"><inkml:traceFormat><inkml:channel name="X" type="integer" units="in"/><inkml:channel name="Y" type="integer" units="in"/></inkml:traceFormat><inkml:channelProperties><inkml:channelProperty channel="X" name="resolution" value="2540" units="1/in"/><inkml:channelProperty channel="Y" name="resolution" value="2540" units="1/in"/></inkml:channelProperties></inkml:inkSource></inkml:context>`
    + `<inkml:brush xml:id="br0"><inkml:brushProperty name="width" value="0.5" units="mm"/><inkml:brushProperty name="height" value="0.5" units="mm"/><inkml:brushProperty name="color" value="#e71224"/></inkml:brush>`
    + `<inkml:brush xml:id="br1"><inkml:brushProperty name="width" value="0.2" units="cm"/><inkml:brushProperty name="height" value="0.4" units="cm"/><inkml:brushProperty name="color" value="#FFFF00"/><inkml:brushProperty name="tip" value="rectangle"/><inkml:brushProperty name="rasterOp" value="maskPen"/></inkml:brush>`
    + `<inkml:brush xml:id="br2"><inkml:brushProperty name="color" value="#333333"/><inkml:brushProperty name="inkEffects" value="pencil"/></inkml:brush></inkml:definitions>`
    + `<inkml:trace contextRef="#ctx0" brushRef="#br0">1000 1000,'1000'0</inkml:trace><inkml:trace contextRef="#ctx0" brushRef="#br1">0 0,500 0</inkml:trace><inkml:trace contextRef="#ctx0" brushRef="#br2">0 0</inkml:trace></inkml:ink>`;
  const { tracos } = lerInk(xml);
  assert.equal(tracos.length, 3);
  assert.equal(tracos[0].pincel.cor, '#E71224');
  assert.ok(Math.abs(tracos[0].pincel.w - 0.05) < 1e-9);
  assert.deepEqual(tracos[0].pts.map((p) => p.slice(0, 2)), [[1, 1], [2, 1]], '2540 por polegada = 1000 por cm');
  assert.equal(tracos[1].pincel.tipo, 'marca');
  assert.equal(tracos[2].pincel.tipo, 'lapis');
});

test('v0.6.168: o InkML gravado é XML bom, com contexto, pincel e T, e lido de novo dá os mesmos traços', () => {
  const tracos = [{ pincel: { tipo: 'caneta', cor: '#C00000', w: 0.1, h: 0.1, alfa: 1 }, pts: [[0, 0, 0], [1.5, 0.25, 16], [3, 1, 33]] }, { pincel: { tipo: 'marca', cor: '#FFFF00', w: 0.6, h: 0.6, alfa: 1 }, pts: [[0, 2, 400], [3, 2, 450]] }];
  const xml = gravarInk(tracos, '2026-12-09T10:00:00.000');
  assert.ok(bemFormado(xml));
  assert.ok(xml.includes('contextRef="#ctx0"') && xml.includes('brushRef="#br1"') && xml.includes('name="rasterOp" value="maskPen"') && xml.includes('<inkml:channel name="T"'));
  const v = lerInk(xml).tracos;
  assert.deepEqual(v.map((t) => t.pts), tracos.map((t) => t.pts));
  assert.deepEqual(v.map((t) => [t.pincel.tipo, t.pincel.cor]), [['caneta', '#C00000'], ['marca', '#FFFF00']]);
  const c = caixaDosTracos(v);
  assert.ok(Math.abs(c.x + 0.3) < 1e-9 && Math.abs(c.w - 3.6) < 1e-9, 'meia ponta de folga do marca-texto');
});

test('v0.6.168: a tinta vai para word/ink com ligação customXml, tipo inkml e a figura PNG de reserva; o trecho é o do Word', () => {
  const partes = [{ nome: 'word/_rels/document.xml.rels', texto: '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="x" Target="styles.xml"/></Relationships>' }, { nome: '[Content_Types].xml', texto: '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"></Types>' }];
  const g = TD.comInkParte(partes, '<inkml:ink/>', 'iVBORw0KGgo=');
  const rels = g.partes.find((p) => p.nome === 'word/_rels/document.xml.rels').texto, ct = g.partes.find((p) => p.nome === '[Content_Types].xml').texto;
  assert.ok(rels.includes(`Id="${g.rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="ink/ink1.xml"`));
  assert.ok(rels.includes(`Id="${g.rImg}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/tinta1.png"`));
  assert.ok(ct.includes('<Override PartName="/word/ink/ink1.xml" ContentType="application/inkml+xml"/>') && ct.includes('Extension="png"'));
  assert.equal(TD.inkDe(g.partes, g.rId), '<inkml:ink/>');
  const b = TD.trechoTinta({ rId: g.rId, rImg: g.rImg, x: 10, y: 20, w: 100, h: 50, id: 5 });
  assert.ok(bemFormado(b));
  assert.ok(/<mc:Choice xmlns:wpi="[^"]+" Requires="wpi">/.test(b) && b.includes('uri="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"') && b.includes('<wp:wrapNone/>') && b.includes(`<v:imagedata r:id="${g.rImg}"`));
  assert.ok(TD.ehTinta(b) && !TD.ehTela(b));
  assert.deepEqual(TD.pedacos(b), [{ k: 0, rId: g.rId, off: { x: 0, y: 0 }, ext: { w: 100, h: 50 } }]);
  const m = TD.comPedacoTrocado(b, 0, { rId: 'rIdTn9', w: 80, h: 40, dx: 5, dy: -2 });
  assert.ok(m.includes('r:id="rIdTn9"') && m.includes('<wp:extent cx="1016000" cy="508000"/>') && m.includes(`<wp:posOffset>${Math.round(15 * 12700)}</wp:posOffset>`) && m.includes('margin-left:15.00pt;margin-top:18.00pt'));
});

test('v0.6.168: a Tela de Desenho alinhada com o texto recebe e perde tintas, cada uma com o lugar dela', () => {
  let t = TD.trechoTela({ id: 3, w: 432, h: 216 });
  assert.ok(bemFormado(t) && TD.ehTela(t) && t.includes('<wp:inline') && t.includes('<wpc:wpc><wpc:bg/><wpc:whole/>'));
  t = TD.comTintaNaTela(t, { rId: 'rIdTn1', off: { x: 20, y: 30 }, w: 50, h: 40, id: 4 });
  t = TD.comTintaNaTela(t, { rId: 'rIdTn2', off: { x: 100, y: 10 }, w: 60, h: 20, id: 5 });
  assert.ok(bemFormado(t) && t.includes('Requires="wpc wpi"') && (t.match(/Requires=/g) || []).length === 1, 'com tinta dentro, quem não lê tinta usa a figura');
  assert.deepEqual(TD.pedacos(t).map((p) => [p.rId, p.off.x, p.ext.w]), [['rIdTn1', 20, 50], ['rIdTn2', 100, 60]]);
  t = TD.comAlternativa(t, { rImg: 'rIdTnImg1', w: 432, h: 216, inline: true });
  assert.ok(t.includes('<mc:Fallback><w:pict>') && bemFormado(t));
  assert.deepEqual(TD.pedacos(TD.semPedaco(t, 0)).map((p) => p.rId), ['rIdTn2']);
});

test('v0.6.168: ao gravar, a tinta que ficou sem uso (de antes da borracha ou do desfazer) sai do arquivo', () => {
  const rels = '<Relationships><Relationship Id="rIdTn1" Type="c" Target="ink/ink1.xml"/><Relationship Id="rIdTn2" Type="c" Target="ink/ink2.xml"/><Relationship Id="rIdTnImg1" Type="i" Target="media/tinta1.png"/><Relationship Id="rId5" Type="i" Target="media/image1.png"/></Relationships>';
  const ct = '<Types><Override PartName="/word/ink/ink1.xml" ContentType="application/inkml+xml"/><Override PartName="/word/ink/ink2.xml" ContentType="application/inkml+xml"/></Types>';
  const partes = [{ nome: 'word/_rels/document.xml.rels', dados: rels }, { nome: '[Content_Types].xml', dados: ct }, { nome: 'word/ink/ink1.xml', dados: 'a' }, { nome: 'word/ink/ink2.xml', dados: 'b' }, { nome: 'word/media/tinta1.png', dados: new Uint8Array(1) }, { nome: 'word/media/image1.png', dados: new Uint8Array(1) }];
  const r = semTintaSolta(partes, '<w14:contentPart r:id="rIdTn2"/>');
  assert.deepEqual(r.map((p) => p.nome).sort(), ['[Content_Types].xml', 'word/_rels/document.xml.rels', 'word/ink/ink2.xml', 'word/media/image1.png']);
  assert.ok(!r[0].dados.includes('rIdTn1') && r[0].dados.includes('rId5') && !r[1].dados.includes('ink1.xml') && r[1].dados.includes('ink2.xml'));
});

test('v0.6.168: Tinta para Forma reconhece linha, retângulo, losango, triângulo, elipse e deixa o rabisco como tinta', () => {
  const seg = (a, b, n = 15) => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  const poli = (v) => v.flatMap((p, i) => seg(p, v[(i + 1) % v.length])).concat([v[0]]);
  const elipse = Array.from({ length: 61 }, (_, i) => [100 + 50 * Math.cos((i / 60) * 2 * Math.PI), 100 + 30 * Math.sin((i / 60) * 2 * Math.PI)]);
  assert.equal(reconhecer(seg([10, 10], [200, 80], 30)).prst, 'line');
  assert.equal(reconhecer(poli([[10, 10], [110, 10], [110, 70], [10, 70]])).prst, 'rect');
  assert.equal(reconhecer(poli([[60, 10], [110, 50], [60, 90], [10, 50]])).prst, 'diamond');
  const tri = reconhecer(poli([[10, 10], [110, 10], [60, 90]]));
  assert.ok(tri.prst === 'triangle' && tri.flipV);
  assert.equal(reconhecer(elipse).prst, 'ellipse');
  assert.equal(reconhecer(Array.from({ length: 40 }, (_, i) => [i * 5, (i % 2) * 30])), null);
});
