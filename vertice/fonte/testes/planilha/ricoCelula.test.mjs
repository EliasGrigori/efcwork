/* v0.6.310: parte do texto da célula com outra letra (ricoCelula.js). Dados inventados. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js'; import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js'; import { lerZip } from '../../src/planilha/xlsx/zip.js'; import { Motor } from '../../src/planilha/motor.js'; import { normalizarPlanilha } from '../../src/planilha/modelo.js'; import * as O from '../../src/planilha/operacoes.js'; import { textoCelula } from '../../src/planilha/grade.js';
import { estilosNoTrecho, htmlRico, lerRico, rtNoTrecho, rtSobra, linhasRico, pedacosRico, rtComEstilo, rtDe, rtDepois, xmlRico } from '../../src/planilha/ricoCelula.js';
const B = new Uint8Array(readFileSync(new URL('../amostras/amostra-texto-rico.xlsx', import.meta.url))), abre = async (b) => normalizarPlanilha((await lerXlsx(b)).conteudo), fala = (rt) => rt.map((r) => r.t + (r.p ? '{' + ['b', 'i', 'u', 'st', 'cor', 'tam', 'va'].filter((k) => r[k] && !(k === 'tam' && r[k] === 11)).map((k) => (r[k] === 1 ? k : r[k])).join(' ') + '}' : '')).join('|');
test('lê do Excel, grava igual e abre de novo igual', async () => {
  const c = await abre(B), q = c.abas.a1.cel; assert.equal(q.A2.v, 'Atenção: não misture cloro com ácido'); assert.equal(fala(q.A2.rt), 'Atenção: {b}|não misture {}|cloro{b #c00000}| com ácido{}'); assert.equal(fala(q.B2.rt), 'Área: 12 m|2{super}'); assert.equal(fala(q.B3.rt), 'H|2{sub}|O e {}|grande{i 18}'); assert.equal(fala(q.A4.rt), 'sublinhado azul{u #0070c0}| e {}|riscado{st}'); assert.equal(q.A5.rt, undefined); assert.equal(q.A6.rt, undefined);
  const b = (await gravarXlsx(c, new Motor(c), { original: B })).bytes, x = await lerZip(b).texto('xl/sharedStrings.xml'), y = await lerZip(B).texto('xl/sharedStrings.xml'); assert.equal((x.match(/<r>/g) || []).length, (y.match(/<r>/g) || []).length); assert.match(x, /<rPr><b\/><sz val="11"\/><color rgb="FFC00000"\/><rFont val="Calibri"\/>/); const d = await abre(b); for (const k of Object.keys(q)) assert.deepEqual(d.abas.a1.cel[k].rt, q[k].rt, k);
});
test('só vale para o texto dela: valor trocado por outro caminho sai como texto comum', async () => {
  const c = await abre(B), m = new Motor(c); assert.ok(textoCelula(m, c, 'a1', 1, 0).rt); assert.equal(rtDe({ v: 'Outra coisa', rt: c.abas.a1.cel.A2.rt }), null); assert.equal(rtDe({ v: 'ab', f: 'A1', rt: [{ t: 'ab' }] }), null); assert.equal(rtDe({ v: 'ab', rt: [{ t: 'a' }, { t: 5 }] }), null);
  c.abas.a1.cel = { ...c.abas.a1.cel, A2: { ...c.abas.a1.cel.A2, v: 'Novo' } }; assert.match(await lerZip((await gravarXlsx(c, new Motor(c))).bytes).texto('xl/sharedStrings.xml'), /<si><t>Novo<\/t><\/si>/);
});
test('digitar: o começo e o fim que não mudaram guardam a letra', () => {
  const rt = [{ t: 'Atenção: ', p: 1, b: 1, tam: 11 }, { t: 'não misture ' }, { t: 'cloro', p: 1, cor: '#c00000', tam: 11 }];
  assert.equal(fala(rtDepois(rt, 'Atenção: nunca misture cloro')), 'Atenção: {b}|nunca misture |cloro{#c00000}'); assert.equal(fala(rtDepois(rt, 'Atenção: não misture cloro!')), 'Atenção: {b}|não misture |cloro!{#c00000}'); assert.equal(rtDepois(rt, 'zz'), null); assert.equal(rtDepois(rt, 'não misture '), null); assert.equal(rtDepois(rt, rt.map((r) => r.t).join('')), rt);
});
test('formato na célula toda vale para os pedaços; copiar leva; ordenar também', async () => {
  const rt = [{ t: 'a', p: 1, tam: 11, x: '<b/>' }, { t: 'b' }, { t: 'c', p: 1, cor: '#c00000', b: 1, tam: 11 }]; assert.equal(fala(rtComEstilo(rt, {}, { b: true })), 'a{b}|b|c{b #c00000}'); assert.equal(fala(rtComEstilo(rt, { b: true }, {})), 'a{}|b|c{#c00000}'); assert.equal(rtComEstilo(rt, {}, { fundo: '#fff' }), rt); assert.equal(rtComEstilo(rt, {}, { b: true })[0].x, undefined);
  const c = await abre(B), lt = O.mudarEstilo(c, 'a1', [{ l1: 1, c1: 0, l2: 1, c2: 0 }], (e) => ({ ...e, b: true })); assert.equal(fala(lt.pegar('a1', 'A2').rt), 'Atenção: não misture {b}|cloro{b #c00000}| com ácido{b}');
});
test('quebra de linha por pedaços, e XML perigoso não passa', () => {
  const md = (_k, t) => t.length, l = linhasRico(pedacosRico([{ t: 'um dois tr' }, { t: 'ês quatro', p: 1, b: 1 }, { t: '\nfim' }], {}), 9, md).map((x) => x.map((s) => s.t + '@' + s.k).join('+')); assert.deepEqual(l, ['um dois@0', 'tr@0+ês@1', 'quatro@1', 'fim@2']);
  const x = lerRico('<r><rPr><b/><evil a="1"/></rPr><t>x</t></r><r><t>y</t></r>', () => null); assert.equal(x[0].x, undefined); assert.equal(xmlRico([{ t: '<', p: 1, x: '<b/><script/>', fonte: 'A"><x' }]), '<r><rPr><sz val="11"/><rFont val="A&quot;&gt;&lt;x"/></rPr><t xml:space="preserve">&lt;</t></r>');
});
test('copiar para fora leva a letra, sem abrir brecha', () => {
  assert.equal(htmlRico([{ t: '<a>\nb' }, { t: '2', p: 1, va: 'super', u: 1, st: 1, cor: 'red;x', tam: 9 }]), '&lt;a&gt;<br>b<span style="font-weight:400;font-style:normal;font-size:9pt;color:#000000;text-decoration:underline line-through;vertical-align:super">2</span>');
});
test('v0.6.311: a letra só no trecho escolhido', () => {
  const neg = (e) => ({ ...e, b: 1 }), verm = (e) => ({ ...e, cor: '#c00000' }); let r = rtNoTrecho('Atenção: lavar', null, 0, 8, {}, neg); assert.equal(fala(r), 'Atenção:{b}| lavar'); r = rtNoTrecho('Atenção: lavar', r, 4, 11, {}, verm); assert.equal(fala(r), 'Aten{b}|ção:{b #c00000}| la{#c00000}|var');
  assert.equal(fala(rtNoTrecho('Atenção: lavar', r, 0, 14, {}, (e) => { const n = { ...e }; delete n.b; delete n.cor; return n; })), 'Atenção: lavar{}'); assert.equal(rtNoTrecho('abc', null, 0, 1, {}, (e) => ({ ...e, fundo: '#ffffff' })), null);
  assert.deepEqual(rtNoTrecho('ab', null, 0, 1, { b: 1, tam: 14, fonte: 'Arial', nf: '@' }, (e) => { const n = { ...e }; delete n.b; return n; }), [{ t: 'a', p: 1, tam: 14, fonte: 'Arial' }, { t: 'b' }]);
  assert.deepEqual(estilosNoTrecho('Atenção: lavar', rtNoTrecho('Atenção: lavar', null, 0, 8, { i: 1 }, neg), 6, 10, { i: 1 }).map((e) => [!!e.b, !!e.i]), [[true, true], [false, true]]);
});
test('v0.6.311: pedaços iguais à célula não ficam guardados', () => { assert.equal(rtSobra([{ t: 'a', p: 1, b: 1, tam: 11, fonte: 'Calibri' }], { b: true }), true); assert.equal(rtSobra([{ t: 'a', p: 1, b: 1, tam: 11 }, { t: 'b', p: 1, tam: 11 }], { b: true }), false); assert.equal(rtSobra([{ t: 'a' }], {}), true); });
test('v0.6.314: a letra dos pedaços vai e volta no .ods', async () => {
  const { gravarOds } = await import('../../src/planilha/xlsx/odsSaida.js'), { lerOds } = await import('../../src/planilha/xlsx/ods.js'), c = await abre(B), r = await gravarOds(c, new Motor(c), {}), d = normalizarPlanilha((await lerOds(r.bytes)).conteudo), a = c.abas.a1.cel, z = d.abas[d.ordem[0]].cel; for (const k of ['A2', 'B2', 'A3', 'B3', 'A4', 'B4']) assert.equal(fala(z[k].rt), fala(a[k].rt), k);
});
test('v0.6.314: e vem do .xls antigo', async () => {
  const { lerXls } = await import('../../src/planilha/xlsx/xls.js'), c = normalizarPlanilha((await lerXls(new Uint8Array(readFileSync(new URL('../amostras/amostra-texto-rico.xls', import.meta.url))))).conteudo), a = c.abas[c.ordem[0]].cel; assert.equal(fala(a.A2.rt), 'Atenção: {b}|não misture {}|cloro{b #c00000}| com ácido{}'); assert.equal(fala(a.B2.rt), 'Área: 12 m{}|2{super}');
});
