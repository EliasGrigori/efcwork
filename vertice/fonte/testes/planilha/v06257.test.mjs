/* v0.6.257: revisão geral da Planilha: D-128 (INDIRETO para uma área derramada), D-129 (faixa ao contrário), D-132 (faixa na conta antiga do
   Excel), D-133 (busca aproximada fora de ordem), D-134 (horas somadas). Os resultados esperados são os do Excel. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js';
import { formatar } from '../../src/planilha/formato.js';
import { estrutura } from '../../src/planilha/operacoes.js';
import { lerMinis, pecasDoMini } from '../../src/planilha/minigraficos.js';
import { comMudancas } from '../../src/planilha/estruturaUi.js';
const livro = (cel, nomes = {}) => ({ v: 1, ordem: ['a'], nomes, estilos: [{}], abas: { a: { id: 'a', nome: 'P', cel } } }), val = (v) => (v && v.cod ? v.cod : v), conta = (f, cel = {}, lg) => val(new Motor(livro({ ...cel, H3: { f, ...(lg ? { lg: 1 } : {}) } })).valor('a', 2, 7)), col = (l, c = 'A') => Object.fromEntries(l.map((v, i) => [c + (i + 1), { v }]).filter(([, x]) => x.v != null));

test('D-128: INDIRETO e DESLOC veem a célula derramada também ao abrir', () => {
  const m = new Motor(livro({ A1: { f: 'INDIRECT("D6")' }, B1: { f: 'OFFSET(D5,2,0)' }, C1: { f: 'A1+B1' }, D5: { f: 'SEQUENCE(3)' } })); assert.deepEqual([m.valor('a', 0, 0), m.valor('a', 0, 1), m.valor('a', 0, 2)], [2, 3, 5]);
});
test('D-129: a faixa escrita ao contrário acompanha a célula que muda e a linha inserida', () => {
  for (const f of ['SUM(A5:A2)', 'SUM(B5:A2)', 'SUM(5:2)', 'SUM(B:A)']) { const c = livro({ ...col([1, 2, 3, 4, 5]), H9: { f } }), m = new Motor(c), antes = m.valor('a', 8, 7), c2 = { ...c, abas: { a: { ...c.abas.a, cel: { ...c.abas.a.cel, A3: { v: 103 } } } } }; m.atualizar(c2); assert.equal(m.valor('a', 8, 7), antes + 100, f); const c3 = comMudancas(c2, estrutura(c2, 'a', 'l', 3, 1)); m.atualizar(c3); assert.equal(m.valor('a', 9, 7), antes + 100, f + ' com linha inserida'); assert.equal(m.valor('a', 9, 7), new Motor(c3).valor('a', 9, 7)); }
});
test('D-132: na conta do Excel antigo a faixa vale a célula da mesma linha, e não a primeira', () => {
  const cel = { ...col(['ab', 'cde', 'fghi', 'j']), ...col([10, 20, 30, 40], 'B') }; for (const [f, q] of [['LEN(A1:A4)', 4], ['UPPER(A1:A4)', 'FGHI'], ['ROUND(B1:B4,-1)', 30], ['VLOOKUP(A1:A4,A1:B4,2,FALSE)', 30], ['IFERROR(B1:B4,0)', 30], ['ISBLANK(A1:A4)', false], ['IF(ISNUMBER(B1:B4),B1:B4,0)', 30], ['COUNTIF(A1:A4,A1:A4)', 1], ['LARGE(B1:B4,1)', 40], ['SUM(B1:B4)', 100], ['SUMPRODUCT(LEN(A1:A4))', 10], ['INDEX(B1:B4,2)', 20], ['ABS(B6:B9)', '#VALUE!'], ['CONCATENATE(A1:A4,"!")', 'fghi!']]) assert.equal(conta(f, cel, true), q, f);
  const m = new Motor(livro({ ...cel, D1: { f: 'LEN(A1:A4)' } })); assert.deepEqual([0, 1, 2, 3].map((l) => m.valor('a', l, 3)), [2, 3, 4, 1], 'a digitada aqui continua derramando, como no Excel 365');
});
test('D-133: a busca aproximada em lista fora de ordem dá a resposta do Excel', () => {
  const A = col(['INTEGRAL', 0, 1, 2, 534, 9999999999, -9999999999, -534, -2, -1]), B = col(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'], 'B'); assert.equal(conta('LOOKUP(534,A1:A10,B1:B10)', { ...A, ...B }), 'e');
  const o = { ...col([1, 3, 3, 3, 7, null, 9]), ...col([1, 2, 3, 4, 5, 6, 7], 'B') }; assert.equal(conta('MATCH(3,A1:A7,1)', o), 4); assert.equal(conta('VLOOKUP(8,A1:B7,2)', o), 5); assert.equal(conta('MATCH(0,A1:A7)', o), '#N/A'); assert.equal(conta('MATCH(99,A1:A7)', o), 7); assert.equal(conta('LOOKUP(2,1/(A1:A7<>""),A1:A7)', { ...o, A7: undefined }), 7, 'o último preenchido');
  for (let s = 1; s < 60; s++) { const l = Array.from({ length: s }, (_, i) => Math.floor(i / 2) * 2), c = col(l); for (const x of [-1, 0, 3, s, 2 * s]) { const q = l.filter((y) => y <= x).length; assert.equal(conta(`MATCH(${x},A1:A${s},1)`, c), q || '#N/A', `${s} ${x}`); } }
});
test('D-134: somar horas não perde uma hora no formato [h]:mm, e os segundos arredondam', () => {
  const f = (v, k) => formatar(v, k).t; assert.equal(f(3.916666666666666, '[h]:mm'), '94:00'); assert.equal(f(0.2499999999999999, '[h]:mm'), '6:00'); assert.equal(f(1 - 1e-16, '[h]:mm:ss'), '24:00:00'); assert.equal(f(1.0032134017094, 'hh:mm:ss'), '00:04:38'); assert.equal(f(1.0032134017094, 'hh:mm:ss.00'), '00:04:37,64'); assert.equal(f(59.6 / 86400, 'h:mm'), '0:00', 'os minutos são cortados, como no Excel'); assert.equal(f(45000.9999, 'dd/mm/yyyy'), '15/03/2023'); assert.equal(f(1.5, '[m]'), '2160');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 3000; k++) { let t = 0, min = 0; for (let j = 0; j < 9; j++) { const m = Math.floor(r() * 1440); min += m; t += m / 1440; } assert.equal(f(t, '[h]:mm'), `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`); }
});
test('v0.6.257: beiradas iguais às do Excel', () => { assert.equal(conta('FLOOR(0,0)'), 0); assert.equal(conta('FLOOR(1,0)'), '#DIV/0!'); assert.equal(conta('DATE(1900,2,29)'), 60); assert.equal(conta('DATE(1900,1,22222)'), 22222); assert.equal(conta('DATE(2026,13,0)'), conta('DATE(2026,12,31)')); assert.equal(conta('SUMXMY2(A1:A2,B1:B2)', { A1: { v: 'x' } }), '#DIV/0!'); });
test('D-138: minigráfico com o lugar escrito $G$3 (LibreOffice) abre na célula certa', () => {
  const { mapa, n } = lerMinis('<x14:sparklineGroup type="column"><x14:sparklines><x14:sparkline><xm:f>P!$B$3:$E$3</xm:f><xm:sqref>$G$3</xm:sqref></x14:sparkline></x14:sparklines></x14:sparklineGroup>', 'P', () => ''); assert.equal(n, 1); assert.equal(mapa.G3.r, 'B3:E3'); assert.deepEqual(pecasDoMini(null, 50, 20), []);
});
test('D-140: INDIRETO aceita coluna inteira, linha inteira e o jeito L1C1', () => {
  const o = { ...col([1, 2, 3, 4, 5]) }; for (const [f, q] of [['SUM(INDIRECT("A:A"))', 15], ['SUM(INDIRECT("P!A:A"))', 15], ['SUM(INDIRECT("$4:$5"))', 9], ['SUMPRODUCT(ROW(INDIRECT("1:10")))', 55], ['INDIRECT("L2C1",FALSE)', 2], ['INDIRECT("R3C1",FALSE)', 3], ['SUM(INDIRECT("P!L1C1:L4C1",0))', 10], ['SUM(INDIRECT("C1",FALSE))', 15], ['INDIRECT(ADDRESS(5,1,1,FALSE),FALSE)', 5], ['INDIRECT("A2",FALSE)', '#REF!'], ['INDIRECT("A2")', 2], ['INDIRECT("0:3")', '#REF!']]) assert.equal(conta(f, o), q, f);
  const m = new Motor(livro({ ...o, C3: { f: 'INDIRECT("LC[-2]",FALSE)' }, D3: { f: 'INDIRECT("L[1]C[-3]",FALSE)' } })); assert.deepEqual([m.valor('a', 2, 2), m.valor('a', 2, 3)], [3, 4]);
});
test('D-141: condição e conta entendem porcentagem, reais, hora e data escritas em texto; E e OU contam o espaço vazio como FALSO', () => {
  const o = { ...col([0.02, 0.03, 0.05, 2, 10.5 / 24, 'x']), B1: { v: true }, B2: { v: false }, B3: { v: '3%' }, B4: { v: '10:30' } };
  for (const [f, q] of [['COUNTIF(A1:A6,">3%")', 3], ['COUNTIF(A1:A6,"3%")', 1], ['SUMIF(A1:A6,">=R$ 2,00")', 2], ['COUNTIF(A1:A6,"10:30")', 1], ['COUNTIF(B1:B4,"10:30")', 1], ['COUNTIF(B1:B2,"<VERDADEIRO")', 1], ['"10:30"*24', 10.5], ['"25/12/2026 12:00"-"25/12/2026"', 0.5], ['DATEVALUE("1-fev-2020")', 43862], ['DATEVALUE("1 de fevereiro de 2020")', 43862], ['DATEVALUE("25/12/2026 14:30")', 46381], ['DATEVALUE("10")', '#VALUE!'], ['VALUE("R$ 5,00")', 5], ['"abc"*1', '#VALUE!'], ['"L-10"*1', '#VALUE!'], ['AND(TRUE,)', false], ['OR(C9,)', false], ['OR(C9)', '#VALUE!']]) assert.equal(conta(f, o), q, f);
});
test('D-132: a conta comum que vem de .xls e de .ods não derrama; a de matriz continua sendo de matriz', async () => {
  const { readFileSync } = await import('node:fs'), { lerXls } = await import('../../src/planilha/xlsx/xls.js'), { lerOds } = await import('../../src/planilha/xlsx/ods.js');
  for (const [ler, arq] of [[lerXls, 'amostra-antigos.xls'], [lerOds, 'amostra-antigos.ods']]) { const r = await ler(new Uint8Array(readFileSync(new URL('../amostras/' + arq, import.meta.url))), { nomeArquivo: arq }), c = r.conteudo || r; let n = 0; for (const a of Object.values(c.abas)) for (const x of Object.values(a.cel)) if (x.f) { n++; assert.equal(!!x.lg, !x.da, arq + ' ' + x.f); } assert.ok(n > 3, arq); }
});
