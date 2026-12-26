/* v0.6.258 (0.8.54): somar várias abas (V257-S1), cálculo iterativo, conta com outro arquivo (D-142), mar/2026 vira data. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js';
import { paraGuardar, paraMostrar, lerGuardada, escrever } from '../../src/planilha/formula.js';
import { renomearAba, excluirAba } from '../../src/planilha/operacoes.js';
import { lerEntrada } from '../../src/planilha/entrada.js';
import { formatar } from '../../src/planilha/formato.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { formulaDoOds } from '../../src/planilha/xlsx/ods.js';
import { formulaOds } from '../../src/planilha/xlsx/odsTexto.js';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';
import { diagnosticar } from '../../src/planilha/ajuda.js';

const meses = ['Jan', 'Fev', 'Mar', 'Abr'];
const livro = (contas = {}, nomes = meses) => {
  const abas = {}; nomes.forEach((n, i) => { abas['a' + i] = { id: 'a' + i, nome: n, cel: { C1: { v: (i + 1) * 10 }, C2: { v: i + 1 }, D1: { v: 'x' } } }; });
  abas.t = { id: 't', nome: 'Total', cel: Object.fromEntries(Object.entries(contas).map(([k, f]) => [k, { f }])) };
  return { v: 1, ordem: [...nomes.map((_, i) => 'a' + i), 't'], abas, estilos: [{}], nomes: {}, seq: 9 };
};
const val = (m, l = 0, c = 0, id = 't') => { const v = m.valor(id, l, c); return v && v.cod ? v.cod : v; };
const aplicar = (c, mud) => { const o = structuredClone(c); for (const [k, v] of Object.entries(mud)) { const p = k.split('.').slice(1); let q = o; for (const x of p.slice(0, -1)) q = q[x]; if (v === undefined) delete q[p.at(-1)]; else q[p.at(-1)] = v; } return o; };

test('a mesma célula de várias abas: soma, média, contar, maior, mediana, juntar texto', () => {
  for (const [f, q] of [['SUM(Jan:Abr!C1)', 100], ['SUM(Abr:Jan!C1)', 100], ['SUM(Jan:Mar!C1:C2)', 66], ['AVERAGE(Jan:Abr!C1)', 25], ['COUNT(Jan:Abr!C1:D1)', 4], ['COUNTA(Jan:Abr!D:D)', 4], ['MAX(Jan:Abr!C1)', 40], ['MEDIAN(Jan:Abr!C1)', 25], ['LARGE(Jan:Abr!C1:C2,2)', 30], ['TEXTJOIN("-",TRUE,Jan:Abr!C1)', '10-20-30-40'], ['SUM(Jan:Mar!C1,Abr!C1)*2', 200], ['ROUND(STDEV.P(Jan:Abr!C1),4)', 11.1803], ['SUMIF(Jan:Abr!C1:C2,">1")', '#VALUE!'], ['Jan:Abr!C1', '#VALUE!'], ['SUM(Jan:Nada!C1)', '#REF!'], ["SUM('Jan:Abr'!C1)", 100]]) assert.equal(val(new Motor(livro({ A1: f }))), q, f);
});
test('a conta percebe a célula que muda, a aba que entra no meio e a que sai', () => {
  const c = livro({ A1: 'SUM(Jan:Abr!C1)' }), m = new Motor(c); assert.equal(val(m), 100);
  const c2 = { ...c, abas: { ...c.abas, a1: { ...c.abas.a1, cel: { ...c.abas.a1.cel, C1: { v: 25 } } } } }; m.atualizar(c2); assert.equal(val(m), 105);
  const c3 = { ...c2, ordem: ['a0', 'n', 'a1', 'a2', 'a3', 't'], abas: { ...c2.abas, n: { id: 'n', nome: 'Extra', cel: { C1: { v: 1000 } } } } }; m.atualizar(c3); assert.equal(val(m), 1105);
  m.atualizar({ ...c3, ordem: ['a0', 'a1', 'a2', 'a3', 't', 'n'] }); assert.equal(val(m), 105);
});
test('renomear e excluir abas: as pontas acompanham, como no Excel', () => {
  const c = livro({ A1: 'SUM(Jan:Abr!C1)' }), f = (x) => x.abas.t.cel.A1.f;
  assert.equal(f(aplicar(c, renomearAba(c, 'a0', 'Mês 1'))), "SUM('Mês 1:Abr'!C1)"); assert.equal(f(aplicar(c, renomearAba(c, 'a3', 'Dez'))), 'SUM(Jan:Dez!C1)');
  assert.equal(f(aplicar(c, excluirAba(c, 'a1'))), 'SUM(Jan:Abr!C1)'); assert.equal(f(aplicar(c, excluirAba(c, 'a0'))), 'SUM(Fev:Abr!C1)'); assert.equal(f(aplicar(c, excluirAba(c, 'a3'))), 'SUM(Jan:Mar!C1)');
  const d = livro({ A1: 'SUM(Jan:Fev!C1)' }); assert.equal(f(aplicar(d, excluirAba(d, 'a0'))), 'SUM(Fev!C1)');
});
test('escrita e leitura: aspas quando precisa, pt-BR, .ods', () => {
  assert.equal(paraGuardar('SOMA(Jan:Abr!C1)'), 'SUM(Jan:Abr!C1)'); assert.equal(paraMostrar("SUM('Mês 1:Mês 2'!$C$1:C9)"), "SOMA('Mês 1:Mês 2'!$C$1:C9)"); assert.equal(paraGuardar("SOMA('D''água:Abr'!A:A)"), "SUM('D''água:Abr'!A:A)");
  assert.equal(paraGuardar('SOMA(A1:B2)+Jan!A1:Jan!B2'), 'SUM(A1:B2)+Jan!A1:Jan!B2');
  for (const f of ['SUM(Jan:Abr!C1)', "SUM('Mês 1:Mês 2'!$C$1:C9)", 'SUM(Jan:Abr!A:B)', 'SUM(Jan:Abr!3:4)', 'SUM(Jan!C1:C3)']) assert.equal(formulaDoOds('of:=' + formulaOds(lerGuardada(f))), escrever(lerGuardada(f)), f);
  assert.equal(formulaOds(lerGuardada('SUM(Jan:Abr!C1)')), 'SUM([$Jan.C1:$Abr.C1])');
  assert.equal(diagnosticar('SOMA(Jan:Zed!C1)', { nomes: new Set(), abas: new Set(['jan', 'abr']) }).filter((x) => /Zed/.test(x.msg)).length, 1);
});
test('ida e volta em .xlsx com várias abas e cálculo iterativo', async () => {
  const c = { ...livro({ A1: "SUM(Jan:Abr!C1)", B1: 'B1/2+10' }), iter: { n: 50, d: 0.01 } }, r = await gravarXlsx(c), v = await lerXlsx(r.bytes || r, { nomeArquivo: 'x.xlsx' }), n = v.conteudo || v; const t = n.ordem.find((id) => n.abas[id].nome === 'Total');
  assert.equal(n.abas[t].cel.A1.f, 'SUM(Jan:Abr!C1)'); assert.equal(n.abas[t].cel.A1.v, 100); assert.deepEqual(n.iter, { n: 50, d: 0.01 }); assert.ok(Math.abs(n.abas[t].cel.B1.v - 20) < 0.05);
});
test('cálculo iterativo: desligado fica 0 e avisa; ligado converge e não avisa', () => {
  const base = livro({ A1: 'B1*0.1', B1: '1000-A1', C1: 'A1+B1' }), m = new Motor(base); assert.equal(val(m), 0); assert.equal(m.circulares().length, 2);
  const l = { ...base, iter: { n: 100, d: 0.001 } }; m.atualizar(l); assert.ok(Math.abs(val(m) - 90.909) < 0.01, String(val(m))); assert.ok(Math.abs(val(m, 0, 2) - 1000) < 0.02); assert.equal(m.circulares().length, 0);
  const n = { ...l, abas: { ...l.abas, t: { ...l.abas.t, cel: { ...l.abas.t.cel, B1: { f: '2000-A1' } } } } }; m.atualizar(n); assert.ok(Math.abs(val(m) - 181.818) < 0.01); assert.ok(Math.abs(val(m, 0, 2) - 2000) < 0.02);
  const soma = { ...livro({ A1: 'A1+1' }), iter: { n: 10, d: 0.001 } }; assert.equal(val(new Motor(soma)), 10); assert.deepEqual(normalizarPlanilha(soma).iter, { n: 10, d: 0.001 }); assert.equal(normalizarPlanilha(base).iter, undefined);
});
test('conta com outro arquivo: usa os valores guardados e volta com o vínculo inteiro (D-142)', async () => {
  const x = '<externalLink xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><externalBook xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId1"><sheetNames><sheetName val="Preços"/></sheetNames><sheetDataSet><sheetData sheetId="0"><row r="1"><cell r="A1"><v>7</v></cell><cell r="B1" t="str"><v>caixa</v></cell></row></sheetData></sheetDataSet></externalBook></externalLink>';
  const c = { ...livro({ A1: 'C2*[1]Preços!A1' }), vinc: [{ x, r: [{ id: 'rId1', u: 'Tabela%20de%20pre%C3%A7os.xlsx', f: 1, t: 'externalLinkPath' }] }] }; c.abas.t.cel.C2 = { v: 3 };
  const r = await gravarXlsx(c), v = await lerXlsx(r.bytes || r, { nomeArquivo: 'x.xlsx' }), n = v.conteudo || v, t = n.ordem.find((id) => n.abas[id].nome === 'Total');
  assert.equal(n.abas[t].cel.A1.f, 'C2*[1]Preços!A1'); assert.equal(n.fora['[1]preços'].arq, 'Tabela de preços.xlsx'); assert.deepEqual(n.vinc, c.vinc);
  const m = new Motor(n), k = { ...n, calcExcel: undefined, abas: { ...n.abas, [t]: { ...n.abas[t], cel: { ...n.abas[t].cel, C2: { v: 5 }, A2: { f: '[1]Preços!B1&"s"' } } } } }; m.atualizar(k); assert.equal(val(m, 0, 0, t), 35); assert.equal(val(m, 1, 0, t), 'caixas');
  const sem = livro({}); sem.abas.t.cel.A1 = { v: 12, f: "'[2]Plan 1'!A1*2" }; assert.equal(val(new Motor(sem)), 12);
});
test('mês e ano, dia e mês por extenso viram data ao digitar', () => {
  for (const [t, q] of [['mar/2026', 'mar/26'], ['mar-26', 'mar/26'], ['Março/2026', 'mar/26'], ['3/2026', 'mar/26'], ['12/26', 'dez/26'], ['15-mar-2026', '15/mar/26'], ['1 de março de 2026', '01/mar/26'], ['5/12/2026', '05/12/2026']]) { const e = lerEntrada(t); assert.equal(formatar(e.v, e.nf).t, q, t); }
  for (const t of ['maio', 'mar 26', '13/26', 'abc/2026', '99/99', 'lote/26']) assert.equal(typeof lerEntrada(t).v, 'string', t);
});
test('.ods com cálculo iterativo e várias abas: ida e volta', async () => {
  const { gravarOds } = await import('../../src/planilha/xlsx/odsSaida.js'), { lerOds } = await import('../../src/planilha/xlsx/ods.js'); const c = { ...livro({ A1: 'SUM(Jan:Abr!C1:C2)', B1: 'B1/2+10' }), iter: { n: 60, d: 0.002 } };
  const r = await gravarOds(c, new Motor(c)), v = await lerOds(r.bytes || r, { nomeArquivo: 'x.ods' }), n = v.conteudo || v, t = n.ordem.find((id) => n.abas[id].nome === 'Total'); assert.equal(n.abas[t].cel.A1.f, 'SUM(Jan:Abr!C1:C2)'); assert.equal(n.abas[t].cel.A1.v, 110); assert.deepEqual(n.iter, { n: 60, d: 0.002 });
});
