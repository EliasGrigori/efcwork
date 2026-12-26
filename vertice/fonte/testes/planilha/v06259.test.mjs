/* v0.6.259: desenhos EMF e WMF, moldura de texto, formas e filtros do .xls e do .ods, regras do Excel 2007 no .xls e regras de data. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { metafiguraParaSvg } from '../../src/nucleo/metafigura.js';
import { lerXls } from '../../src/planilha/xlsx/xls.js';
import { lerOds } from '../../src/planilha/xlsx/ods.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarOds } from '../../src/planilha/xlsx/odsSaida.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { formasDoOds } from '../../src/planilha/xlsx/formasAntigas.js';
import { cf12, condFmt12, filtroXls } from '../../src/planilha/xlsx/excel2007Xls.js';
import { formulaDoPeriodo } from '../../src/planilha/xlsx/extras.js';
import { condicionaisOds } from '../../src/planilha/xlsx/odsExtras.js';
import { Motor } from '../../src/planilha/motor.js';

const emf = () => { /* um retângulo verde de 100 × 50 */
  const l = [], reg = (t, ns) => { const b = new Uint8Array(8 + ns.length * 4), v = new DataView(b.buffer); v.setUint32(0, t, true); v.setUint32(4, b.length, true); ns.forEach((n, i) => v.setInt32(8 + i * 4, n, true)); l.push(b); };
  reg(1, [0, 0, 100, 50, 0, 0, 2646, 1323, 0x464d4520, 0x10000, 0, 0, 2, 0, 0, 0, 1000, 1000, 264, 264]); reg(39, [1, 0, 0x3f6f2f, 0]); reg(37, [1]); reg(43, [0, 0, 100, 50]); reg(14, [0, 0, 20]);
  const n = l.reduce((s, b) => s + b.length, 0), o = new Uint8Array(n); let p = 0; for (const b of l) { o.set(b, p); p += b.length; } const v = new DataView(o.buffer); v.setUint32(48, n, true); v.setUint32(52, l.length, true); return o;
};
const formas = (c) => c.ordem.flatMap((id) => c.abas[id].objs || []).filter((o) => o.tipo === 'forma'), partes = (c) => formas(c).flatMap((o) => o.partes);
const K = (b) => { const v = new DataView(b.buffer); return { b, u16: (i) => v.getUint16(i, true), u32: (i) => v.getUint32(i, true), formula: () => 'A1', cor: () => '#ff0000' }; }, hex = (t) => Uint8Array.from(t.match(/../g).map((x) => parseInt(x, 16)));

test('o desenho EMF vira figura que o navegador mostra', () => {
  const r = metafiguraParaSvg(emf()); assert.ok(r && /<svg/.test(r.svg)); assert.match(r.svg, /#2f6f3f/i); assert.ok(r.w > r.h); assert.equal(metafiguraParaSvg(new Uint8Array([1, 2, 3])), null);
});
test('.xls: formas, seta, elipse girada, caixa de texto e grupo, com o texto e as cores', async () => {
  const r = await lerXls(new Uint8Array(readFileSync(new URL('../amostras/amostra-formas-antigas.xls', import.meta.url)))), ps = partes(r.conteudo);
  assert.deepEqual(ps.map((p) => p.g).sort(), ['ellipse', 'flowChartDecision', 'rect', 'rect', 'rightArrow', 'roundRect', 'star5']); assert.equal(r.relatorio.fora.length, 0);
  const el = ps.find((p) => p.g === 'ellipse'); assert.equal(Math.round(el.rot), 15); assert.equal(el.preench.cor, '#8b1a1a'); assert.equal(el.texto.pars[0].runs.map((x) => x.t).join(''), 'Descartar');
  const x = await lerXlsx((await gravarXlsx(r.conteudo, new Motor(r.conteudo))).bytes); assert.deepEqual(partes(x.conteudo).map((p) => p.g).sort(), ps.map((p) => p.g).sort());
});
test('.ods: as formas voltam iguais', async () => {
  const c = (await lerXls(new Uint8Array(readFileSync(new URL('../amostras/amostra-formas-antigas.xls', import.meta.url))))).conteudo, r = await lerOds((await gravarOds(c, new Motor(c))).bytes);
  assert.deepEqual(partes(r.conteudo).map((p) => p.g).sort(), partes(c).map((p) => p.g).sort()); const a = partes(c).find((p) => p.g === 'ellipse'), b = partes(r.conteudo).find((p) => p.g === 'ellipse'); assert.ok(Math.abs(a.rot - b.rot) < 0.5); assert.equal(b.preench.cor, a.preench.cor); assert.ok(Math.abs(a.w - b.w) < 2);
});
test('.ods: linha com ponta, caixa de texto e grupo', () => {
  const px = (t) => parseFloat(t) * 96 / 2.54, est = { l: { 'svg:stroke-color': '#112233', 'draw:marker-end': 'Arrow' }, c: { 'draw:fill': 'solid', 'draw:fill-color': '#ffeeaa' } };
  const [l, q, g] = formasDoOds('<draw:line draw:style-name="l" svg:x1="1cm" svg:y1="3cm" svg:x2="4cm" svg:y2="1cm"/><draw:frame draw:style-name="c" svg:x="1cm" svg:y="1cm" svg:width="3cm" svg:height="1cm"><draw:text-box><text:p>Olá <text:span>campo</text:span></text:p></draw:text-box></draw:frame><draw:g><draw:rect svg:x="1cm" svg:y="1cm" svg:width="1cm" svg:height="1cm"/><draw:ellipse svg:x="3cm" svg:y="1cm" svg:width="1cm" svg:height="1cm"/></draw:g>', { px, estilo: (n) => est[n] || {} });
  assert.equal(l.partes[0].linha.fim, 'triangle'); assert.equal(l.partes[0].fv, true); assert.equal(q.partes[0].texto.pars[0].runs.map((r) => r.t).join(''), 'Olá campo'); assert.equal(q.partes[0].preench.cor, '#ffeeaa'); assert.deepEqual(g.partes.map((p) => p.g), ['rect', 'ellipse']);
});
test('.xls do Excel 2007: escala de cor, barra e ícones', () => {
  const f = condFmt12({ i: 0 }, K(hex('79080100010010000500050001000900010010000500050001000100100005000500'))); assert.equal(f.fx, 'F2:F17');
  const e = cf12({ i: 0, n: 167 }, K(hex('7a080000000000000000000003000000000000000000000000000112000200100000000000000000000000000000000085000003030302000000000000000000000500000000000000004940000000000000e03f030000000000000000f03f000000000000000002000000f8696bff0000000000000000000000000000e03f02000000ffeb84ff0000000000000000000000000000f03f0200000063be7bff0000000000000000')), f);
  assert.equal(e.dentro, '<colorScale><cfvo type="min"/><cfvo type="percentile" val="50"/><cfvo type="max"/><color rgb="FFF8696B"/><color rgb="FFFFEB84"/><color rgb="FF63BE7B"/></colorScale>');
  const b = cf12({ i: 0, n: 76 }, K(hex('7a08000000000000000000000400000000000000000000000000011300030010000000000000000000000000000000002a0000000a5a0200000063c384ff0000000000000000020000030000')), f); assert.match(b.dentro, /^<dataBar minLength="10" maxLength="90"><cfvo type="min"\/><cfvo type="max"\/><color rgb="FF63C384"\/>/);
  const i = cf12({ i: 0, n: 102 }, K(hex('7a080000000000000000000006000000000000000000000000000110000400100000000000000000000000000000000034000003030004000000000000000000000100000000040000000000000080404001000000000400000000000000c050400100000000')), f); assert.match(i.dentro, /iconSet="3TrafficLights1"><cfvo type="percent" val="0"\/><cfvo type="percent" val="33"\/><cfvo type="percent" val="67"\/>/);
});
test('.xls: critério do filtro', () => {
  assert.deepEqual(filtroXls({ i: 0 }, K(hex('0200' + '3005' + '00'.repeat(20)))), { col: 2, cr: { k: 'top', n: 10, pct: false, baixo: false } });
  const b = hex('0100' + '0400' + '0602' + '00000000' + '05' + '000000' + '00'.repeat(10) + '00' + '4d61726961'); assert.deepEqual(filtroXls({ i: 0 }, K(b)), { col: 1, cr: { v: ['Maria'] } });
});
test('regra de data (hoje, este mês...) vem do .xlsx e do .ods como fórmula', () => {
  assert.equal(formulaDoPeriodo('today', 'B2'), 'INT(B2)=TODAY()'); assert.match(formulaDoPeriodo('lastMonth', 'B2'), /EDATE\(TODAY\(\),-1\)/); assert.equal(formulaDoPeriodo('nada', 'B2'), null);
  const at = (a, n) => (new RegExp(`(?:^|\\s)${n}="([^"]*)"`).exec(a) || [])[1], r = condicionaisOds('<calcext:conditional-format calcext:target-range-address="P.B2:P.B9"><calcext:date-is calcext:style="x" calcext:date="this-week"/></calcext:conditional-format>', { at, formula: (x) => x }, () => ({ b: true })); assert.equal(r.fora, 0); assert.match(r.cfs[0].fs[0], /WEEKDAY\(TODAY\(\)\)/);
});
