/* v0.6.232: abrir .xls e .ods (feitos pelo LibreOffice e pelo xlwt a partir do mesmo .xlsx), foto na célula e Salvar como CSV. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerQualquer } from '../../src/planilha/xlsx/lerQualquer.js';
import { formulaDoOds } from '../../src/planilha/xlsx/ods.js';
import { montarCsv, areaDoCsv } from '../../src/planilha/csvSaida.js';
import { lerLinhasCsv } from '../../src/planilha/csv.js';
import { Motor } from '../../src/planilha/motor.js';
import { lerZip, criarZip } from '../../src/planilha/xlsx/zip.js';
import { separarSoltos } from '../../src/nucleo/soltar.js';
const am = (n) => new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url)));
const x = (await lerXlsx(am('amostra-antigos.xlsx'))).conteudo;
const igual = (f) => (f == null ? f : f.replace(/\s/g, ''));

for (const ext of ['xls', 'ods']) test(`.${ext}: os mesmos valores, fórmulas, formatos e layout do .xlsx de onde ele saiu`, async () => {
  const { conteudo: c, relatorio: r } = await lerQualquer(am('amostra-antigos.' + ext), { nomeArquivo: 'a.' + ext });
  assert.deepEqual(c.ordem.map((id) => [c.abas[id].nome, !!c.abas[id].oculta]), x.ordem.map((id) => [x.abas[id].nome, !!x.abas[id].oculta]));
  let n = 0;
  for (const id of x.ordem) for (const k of Object.keys(x.abas[id].cel)) {
    const a = x.abas[id].cel[k], b = c.abas[id].cel[k] || {}; if (a.v === undefined && a.f == null) continue; n++;
    assert.equal(igual(b.f), igual(a.f), `${id}!${k}: fórmula`); if (a.f == null) assert.deepEqual(b.v, a.v, `${id}!${k}: valor`);
  }
  assert.ok(n > 700); const A = c.abas.a1, e = (k) => c.estilos[A.cel[k].s || 0];
  assert.equal(A.cel.E6.v, 736.7525); assert.deepEqual(A.cel.F7.v, { e: '#DIV/0!' }); assert.equal(A.cel.F2.v, true); assert.equal(e('A2').nf, 'dd/mm/yyyy'); assert.equal(e('D2').nf, '"R$" #,##0.00'); assert.equal(e('G2').nf, 'hh:mm');
  const t = e('A1'); assert.deepEqual([t.b, t.cor, t.fundo, t.al, t.av, t.qb, t.fonte, t.tam, t.bd.b, t.bd.l, t.bdc], [true, '#ffffff', '#1f6e43', 'c', 'm', true, 'Arial', 12, 2, 1, '#ff0000']);
  assert.deepEqual([A.mesc, A.ocL, A.ocC], [['B10:D11'], { 3: 1 }, { 7: 1 }]); assert.equal(A.alt[0], 40); assert.ok(A.larg[1] > 150); assert.equal(A.com.B2.t, 'Conferir a balança');
  assert.equal(c.nomes.taxa.ref, "'Aba dois'!$B$1"); assert.equal(r.formato, ext); assert.match(r.avisos[0], /sai como \.xlsx/);
  const m = new Motor({ ...c, calcExcel: undefined }); assert.equal(m.valor('a1', 6, 4), 8.9); assert.equal(m.valor('a1', 7, 0), 0.15);
  const volta = await lerXlsx((await gravarXlsx(c, m)).bytes); assert.equal(volta.conteudo.abas.a1.cel.E6.f, 'SUM(E2:E5)');
});
test('.xls do xlwt: fórmula sem valor guardado é calculada, borda dupla, letra colorida e a palavra com euro', async () => {
  const { conteudo: c } = await lerQualquer(am('amostra-xlwt.xls'), { nomeArquivo: 'x.xls' }), m = new Motor({ ...c, calcExcel: undefined });
  assert.equal(c.abas.a1.cel.B3.f, 'A3*2+MAX($A$1:A3)'); assert.equal(m.valor('a1', 2, 1), 9); assert.equal(m.valor('a1', 6, 0), 'não'); assert.equal(c.abas.a1.cel.C1.v, 'çã €0');
  assert.deepEqual(c.abas.a1.cong, { l: 1, c: 0 }); const e = c.estilos[c.abas.a1.cel.A1.s]; assert.deepEqual([e.b, e.cor, e.fundo, e.bd, e.bdt], [true, '#ff0000', '#ffff00', { l: 1, b: 3 }, { b: 'double' }]);
});
test('.xls que não dá: senha, Excel 95, página da web e texto dizem o que fazer; .xlsx com nome .xls abre', async () => {
  const b = am('amostra-antigos.xls'), acha = (id) => { for (let i = 512; i < b.length - 4; i += 1) if (b[i] === 0x09 && b[i + 1] === 0x08 && b[i + 2] === 0x10 && b[i + 4] === 0 && b[i + 5] === 6) return i; return id; }, i = acha(-1);
  const velho = b.slice(); velho[i + 5] = 5; await assert.rejects(lerQualquer(velho, { nomeArquivo: 'v.xls' }), /Excel 95/);
  const senha = b.slice(), p = i + 4 + 16; senha[p] = 0x2f; senha[p + 1] = 0; await assert.rejects(lerQualquer(senha, { nomeArquivo: 's.xls' }), /senha/);
  assert.equal((await lerQualquer(new TextEncoder().encode('<html><table><tr><td>1</td></tr></table></html>'), { nomeArquivo: 'h.xls' })).conteudo.abas.a1.cel.A1.v, 1); /* v0.6.272 (V272-T1): a página da web agora abre */
  await assert.rejects(lerQualquer(new TextEncoder().encode('a\tb'), { nomeArquivo: 't.xls' }), /\.xlsx/);
  assert.equal((await lerQualquer(am('amostra-antigos.xlsx'), { nomeArquivo: 'trocado.xls' })).conteudo.ordem.length, 3);
});
test('.ods: painéis congelados e sem linhas de grade (settings.xml)', async () => {
  const z = lerZip(am('amostra-antigos.ods')), l = []; for (const n of z.nomes) l.push({ nome: n, dados: n === 'settings.xml' ? '<x><config:config-item-map-entry config:name="Pesagem 1"><config:config-item config:name="HorizontalSplitMode" config:type="short">2</config:config-item><config:config-item config:name="VerticalSplitMode" config:type="short">2</config:config-item><config:config-item config:name="HorizontalSplitPosition" config:type="int">1</config:config-item><config:config-item config:name="VerticalSplitPosition" config:type="int">3</config:config-item><config:config-item config:name="ShowGrid" config:type="boolean">false</config:config-item></config:config-item-map-entry></x>' : await z.bytes(n) });
  const { conteudo: c } = await lerQualquer(await criarZip(l), { nomeArquivo: 'a.ods' }); assert.deepEqual([c.abas.a1.cong, c.abas.a1.semGrade, c.abas.a2.cong], [{ l: 3, c: 1 }, 1, undefined]);
});
test('fórmulas do OpenDocument: abas com espaço, matriz, separador e texto com colchete', () => {
  assert.equal(formulaDoOds("of:=SUM([.A1:.B2];[$'Minha aba'.$C$3])"), "SUM(A1:B2,'Minha aba'!$C$3)"); assert.equal(formulaDoOds('of:=IF([.A1]="[x];y";TRUE();{1;2|3;4})'), 'IF(A1="[x];y",TRUE,{1,2;3,4})');
  assert.equal(formulaDoOds("of:=[$'d''água'.B2]*2"), "'d''água'!B2*2"); assert.equal(formulaDoOds('of:=COM.MICROSOFT.IFS([.A1]>1;1)'), 'IFS(A1>1,1)');
});
test('soltar: .xls e .ods abrem na janela do Excel', () => assert.deepEqual(separarSoltos([{ name: 'a.xls', type: 'application/vnd.ms-excel' }, { name: 'b.ods', type: '' }]).abrir.map((q) => q.tipo), ['excel', 'excel']));
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAIAAAA2iEnWAAAAEElEQVR4nGNk+M8AAgwwBgAKBQEBdHzK3wAAAABJRU5ErkJggg==';
test('foto na célula: vai para o Excel como imagem na célula (a mesma foto uma vez só) e volta, com fórmula de matriz junto', async () => {
  const c = { v: 1, ordem: ['a1'], seq: 2, estilos: [{}, { fundo: '#ffff00' }], nomes: {}, abas: { a1: { id: 'a1', nome: 'Fotos', cel: { A1: { v: 'Foto' }, A2: { im: { src: PNG, w: 2, h: 3, a: 'Mamão & cia' }, s: 1 }, A3: { im: { src: PNG, w: 2, h: 3 } }, A4: { im: { src: PNG, w: 2, h: 3, a: 'Mamão & cia' } }, C1: { f: 'SEQUENCE(2)', da: 1 }, D1: { v: 5, im: { src: PNG, w: 2, h: 3 } } } } } };
  const { bytes } = await gravarXlsx(c, new Motor(c)), z = lerZip(bytes), s = await z.texto('xl/worksheets/sheet1.xml');
  assert.match(s, /<c r="A2" s="1" t="e" vm="1"><v>#VALUE!<\/v><\/c>/); assert.match(s, /<c r="A3" t="e" vm="2">/); assert.match(s, /<c r="A4" t="e" vm="1">/); assert.match(s, /<c r="D1"><v>5<\/v>/);
  assert.equal(z.nomes.filter((n) => /media\//.test(n)).length, 1); assert.match(await z.texto('xl/metadata.xml'), /<rc t="2" v="1"\/>/);
  const v = (await lerXlsx(bytes)).conteudo.abas.a1.cel; assert.deepEqual(v.A2.im, { src: PNG, w: 2, h: 3, a: 'Mamão & cia' }); assert.equal(v.A3.im.src, PNG); assert.equal(v.A2.v, undefined); assert.equal(v.C1.f, 'SEQUENCE(2)');
});
test('foto na célula feita pelo XlsxWriter abre', async () => { const v = (await lerXlsx(am('amostra-foto-celula.xlsx'))).conteudo.abas.a1.cel; assert.equal(v.A2.im.a, 'Mamão inventado'); assert.deepEqual([v.A2.im.w, v.A2.im.h, v.A3.im.w, v.A3.im.h], [60, 40, 40, 60]); assert.equal(v.A4.im.src, v.A2.im.src); });
test('Salvar como CSV: aspas, separador, número puro, sobra do fim fora, e volta igual', () => {
  const D = [['Nome', 'Peso', 'Data'], ['Ana; "a boa"', 1234.5, 46000], ['', '', '']], tela = [['Nome', 'Peso', 'Data'], ['Ana; "a boa"', 'R$ 1.234,50', '09/12/2025'], ['', '', '']];
  const aba = { cel: { A1: { v: 'Nome' }, B1: { v: 'x' }, C1: { v: 'x' }, B2: { v: 1 }, C2: { v: 1 }, C3: { f: '""' }, F9: { s: 3 } } }, area = areaDoCsv(aba, (l, c) => D[l][c]); assert.deepEqual(area, { nl: 2, nc: 3 });
  const g = (op) => montarCsv(area, op, (l, c) => tela[l][c], (l, c) => D[l][c], (l, c) => c === 2 && l > 0);
  assert.equal(g({ sep: ';' }), 'Nome;Peso;Data\r\n"Ana; ""a boa""";R$ 1.234,50;09/12/2025\r\n'); assert.equal(g({ sep: ';', puro: true }).split('\r\n')[1], '"Ana; ""a boa""";1234,5;09/12/2025'); assert.equal(g({ sep: ',', puro: true }).split('\r\n')[1], '"Ana; ""a boa""",1234.5,09/12/2025');
  assert.deepEqual(lerLinhasCsv(g({ sep: ';' }), ';'), tela.slice(0, 2));
});
