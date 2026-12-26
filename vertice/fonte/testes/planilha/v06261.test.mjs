/* v0.6.261: planilha gigante, parte 4: mais de 300 mil células, leitura rápida da célula comum, motor montado aos poucos. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { Motor } from '../../src/planilha/motor.js';
import { ehGigante, passosMotor } from '../../src/planilha/motorPronto.js';
import { tudo } from '../../src/nucleo/tarefa.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx, LIMITES } from '../../src/planilha/xlsx/ler.js';
import { criarZip, lerZip, crc32 } from '../../src/planilha/xlsx/zip.js';
import { cortarTexto, juntarPedaco, porPedacos } from '../../src/nucleo/compacta.js';
import { chave, letraCol } from '../../src/planilha/ref.js';

function grande(L, C) { const c = planilhaVazia(), cel = c.abas.a1.cel; for (let l = 0; l < L; l++) for (let k = 0; k < C; k++) cel[letraCol(k) + (l + 1)] = k === C - 1 ? { f: `A${l + 1}*2+$B$1` } : k % 3 === 2 ? { v: 'Talhão ' + (l % 40) } : { v: l * C + k }; return c; }

test('400 mil células na mesma aba vão e voltam inteiras', async () => {
  const c = grande(40000, 10), g = await gravarXlsx(c, new Motor(c)), r = await lerXlsx(g.bytes), a = r.conteudo.abas[r.conteudo.ordem[0]];
  assert.equal(r.relatorio.celulas, 400000); assert.deepEqual(r.relatorio.abas[0].cortes, []); assert.deepEqual(a.cel.C40000, { v: 'Talhão 39' }); assert.equal(a.cel.A40000.v, 399990); assert.equal(a.cel.J40000.f, 'A40000*2+$B$1'); assert.equal(a.cel.J40000.v, 799981);
  const p = await lerXlsx(g.bytes, { limites: { ...LIMITES, celulasAba: 100000 } }); assert.match(p.relatorio.abas[0].cortes[0], /passou de 100\.000 células/);
});
test('o motor montado aos poucos dá os mesmos valores que o montado de uma vez', () => {
  const c = grande(6000, 8); assert.equal(ehGigante(c), true); assert.equal(ehGigante(planilhaVazia()), false); const a = new Motor(c), b = tudo(passosMotor(c));
  for (const l of [0, 1, 777, 5999]) assert.equal(b.valor('a1', l, 7), a.valor('a1', l, 7)); assert.deepEqual(b.usado('a1'), a.usado('a1')); assert.ok(b.quemUsa('a1', 0, 1).length === 6000 || [...b.quemUsa('a1', 0, 1)].length === 6000);
});
test('células fora do comum continuam lidas como antes', async () => {
  const cels = '<row r="1"><c r="A1"><v>1</v></c><c r="B1" t="str"><f>"a"&amp;"b"</f><v>ab</v></c><c r="C1" t="b"><v>1</v></c><c r="D1" t="e"><v>#N/A</v></c><c r="E1" t="inlineStr"><is><t>solto &amp; livre</t></is></c><c><v>7</v></c><c r="G1" s="0" t="s"><v>0</v></c><c r="H1"><f>A1+1</f><v>2</v></c><c r="I1" t="n"><v>1.5E3</v></c><c r="J1" t="d"><v>2026-01-02T00:00:00</v></c></row>';
  const x = (n, d) => ({ nome: n, dados: '<?xml version="1.0"?>' + d }), R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', N = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', PK = 'http://schemas.openxmlformats.org/package/2006/relationships';
  const z = await criarZip([x('_rels/.rels', `<Relationships xmlns="${PK}"><Relationship Id="r1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`), x('xl/workbook.xml', `<workbook xmlns="${N}" xmlns:r="${R}"><sheets><sheet name="P" sheetId="1" r:id="r1"/></sheets></workbook>`), x('xl/_rels/workbook.xml.rels', `<Relationships xmlns="${PK}"><Relationship Id="r1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Type="${R}/sharedStrings" Target="sharedStrings.xml"/></Relationships>`), x('xl/sharedStrings.xml', `<sst xmlns="${N}"><si><t>Mamão</t></si></sst>`), x('xl/worksheets/sheet1.xml', `<worksheet xmlns="${N}"><sheetData>${cels}</sheetData></worksheet>`)]);
  const c = (await lerXlsx(z)).conteudo.abas.a1.cel; assert.deepEqual([c.A1.v, c.B1.v, c.C1.v, c.D1.v, c.E1.v, c.F1.v, c.G1.v, c.H1.f, c.I1.v, c.J1.v], [1, 'ab', true, { e: '#N/A' }, 'solto & livre', 7, 'Mamão', 'A1+1', 1500, 46024]);
});
test('texto muito grande no .zip: os pedaços dão o mesmo arquivo (com acento e emoji no corte)', async () => {
  const t = ('a'.repeat(1048575) + '\u{1F34D}ção').repeat(3), z = lerZip(await criarZip([{ nome: 'x.xml', dados: t }])); assert.equal(await z.texto('x.xml'), t); assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
});
test('as células que chegam em pedaços formam a aba, com a lista de chaves pronta', () => {
  const partes = {}; juntarPedaco(partes, { id: 'a1', ks: ['A1', 'B1'], vs: [{ v: 1 }, { v: 2 }] }); juntarPedaco(partes, { id: 'a1', ks: ['A2'], vs: [{ v: 3 }] }); const c = porPedacos({ abas: { a1: { cel: {} } } }, partes); assert.deepEqual(c.abas.a1.cel, { A1: { v: 1 }, B1: { v: 2 }, A2: { v: 3 } }); void chave;
});
test('ler do aparelho em pedaços: os cortes dão o mesmo conteúdo', () => {
  const c = planilhaVazia(); c.abas.a1.nome = 'com "aspas" e {chaves}, [listas]'; for (let i = 1; i < 60; i++) c.abas.a1.cel['A' + i] = { v: i % 4 ? i : 'tx "' + i + '" \\\\ {},[]\\', ...(i % 5 ? {} : { s: 0, lk: { t: 'cel', a: [1, { cel: { x: 1 } }] } }) }; c.abas.a1.objs = [{ cel: { z: 1 } }]; c.extra = { abas: { a1: { cel: { q: 1 } } } };
  const t = JSON.stringify(c), r = cortarTexto(t, 7), v = JSON.parse(r.casca), partes = {}; assert.ok(r.partes.length >= 8); for (const [id, tx] of r.partes) { const o = JSON.parse('{' + tx + '}'), ks = Object.keys(o); juntarPedaco(partes, { id, ks, vs: ks.map((k) => o[k]) }); } assert.equal(JSON.stringify(porPedacos(v, partes)), t);
});
