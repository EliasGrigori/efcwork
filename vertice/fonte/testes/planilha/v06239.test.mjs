/* Vértice Docs v0.6.239 (0.8.35) — Teste de Hipóteses (Atingir Meta, Cenários, Tabela de Dados) e Planilha de Previsão. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { atingirMeta, simular } from '../../src/planilha/simular.js';
import * as H from '../../src/planilha/hipoteses.js';
import { numCol, lerChave } from '../../src/planilha/ref.js';
import { escreverXlsx, abrirXlsx } from './_xlsx.mjs';

const montar = (cels) => { const c = planilhaVazia(); for (const [k, x] of Object.entries(cels)) c.abas.a1.cel[k] = typeof x === 'string' && x[0] === '=' ? { f: x.slice(1) } : { v: x }; return c; };
const p = (k) => { const q = lerChave(k); return { abaId: 'a1', l: q.l, c: q.c }; }, val = (m, k) => { const v = m.valor('a1', p(k).l, p(k).c); return v && v.cod ? v.cod : v; }; void numCol;
const perto = (a, b, t = 1e-7) => assert.ok(typeof a === 'number' && Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} não é ${b}`);
const EMP = { B1: 0.01, B2: 24, B3: 10000, B4: '=PMT(B1,B2,-B3)', B5: '=B4*B2' };

test('Atingir Meta: acha o valor, dá número redondo quando ele existe e não muda nada no motor', () => {
  const m = new Motor(montar({ ...EMP, C1: '=B5+1' })), antes = ['B4', 'B5', 'C1'].map((k) => val(m, k));
  const r = atingirMeta(m, p('B4'), 500, p('B3'), 10000); assert.ok(r.achou); perto(r.y, 500); perto(r.x, 500 * (1 - 1.01 ** -24) / 0.01);
  assert.deepEqual(['B4', 'B5', 'C1'].map((k) => val(m, k)), antes); assert.equal(m.ovs, undefined);
  assert.equal(atingirMeta(new Motor(montar({ A1: 3, A2: '=A1*15' })), p('A2'), 600, p('A1'), 3).x, 40); assert.equal(atingirMeta(new Motor(montar({ A1: 0, A2: '=A1^2-5*A1+6' })), p('A2'), 0, p('A1'), 0).x, 2);
  const t = atingirMeta(new Motor(montar({ ...EMP })), p('B4'), 600, p('B1'), 0.01); assert.ok(t.achou); perto(10000 * t.x / (1 - (1 + t.x) ** -24), 600);
  const n = atingirMeta(new Motor(montar({ A1: 1, A2: '=A1^2+1' })), p('A2'), 0, p('A1'), 1); assert.ok(!n.achou && Math.abs(n.x) < 0.01, JSON.stringify(n));
  const d = atingirMeta(new Motor(montar({ A1: 10, A2: '=IF(A1>50,A1*2,A1)' })), p('A2'), 300, p('A1'), 10); assert.ok(d.achou && d.x === 150, JSON.stringify(d));
});
test('Tabela de Dados: uma entrada (coluna e linha), duas entradas, contas em cadeia, e acompanha a mudança', () => {
  const c = montar({ ...EMP, E1: '=B4', D2: 12, D3: 24, D4: 36, F1: '=B5' }), t = H.montarTabela(c, 'a1', { l1: 0, l2: 3, c1: 3, c2: 5 }, null, p('B2')); assert.equal(t.cels.E2, 'TABLE(E$1,$B$2,$D2)'); for (const k in t.cels) c.abas.a1.cel[k] = { f: t.cels[k] };
  const m = new Motor(c), pg = (i, n, v) => v * i / (1 - (1 + i) ** -n); perto(val(m, 'E2'), pg(0.01, 12, 10000)); perto(val(m, 'E4'), pg(0.01, 36, 10000)); perto(val(m, 'F4'), 36 * pg(0.01, 36, 10000)); perto(val(m, 'B4'), pg(0.01, 24, 10000));
  const c2 = { ...c, abas: { a1: { ...c.abas.a1, cel: { ...c.abas.a1.cel, B3: { v: 20000 } } } } }; m.atualizar(c2); perto(val(m, 'E2'), pg(0.01, 12, 20000)); perto(val(m, 'F3'), 24 * pg(0.01, 24, 20000));
  const d = montar({ ...EMP, D1: '=B4', E1: 12, F1: 24, D2: 0.01, D3: 0.02 }), q = H.montarTabela(d, 'a1', { l1: 0, l2: 2, c1: 3, c2: 5 }, p('B2'), p('B1')); for (const k in q.cels) d.abas.a1.cel[k] = { f: q.cels[k] }; const n = new Motor(d); perto(val(n, 'E3'), pg(0.02, 12, 10000)); perto(val(n, 'F2'), pg(0.01, 24, 10000));
  const l = montar({ B1: 2, B2: '=B1*10', A5: 0, B5: 1, C5: 7, A6: '=B2' }), w = H.montarTabela(l, 'a1', { l1: 4, l2: 5, c1: 0, c2: 2 }, p('B1'), null); assert.equal(w.cels.C6, 'TABLE($A6,$B$1,C$5)'); for (const k in w.cels) l.abas.a1.cel[k] = { f: w.cels[k] }; assert.equal(val(new Motor(l), 'C6'), 70);
  for (const [f, a, b, rx] of [[{ l1: 0, l2: 2, c1: 3, c2: 5 }, null, null, /ao menos uma/], [{ l1: 0, l2: 2, c1: 0, c2: 5 }, null, p('B1'), /dentro da tabela/], [{ l1: 9, l2: 12, c1: 3, c2: 5 }, p('B1'), p('B2'), /canto, em D10/], [{ l1: 9, l2: 12, c1: 3, c2: 5 }, null, p('B2'), /falta em E10/]]) assert.match(H.montarTabela(d, 'a1', f, a, b).erro, rx);
});
test('valores de teste com área que derrama: tudo volta ao que era', () => {
  const m = new Motor(montar({ A1: 3, B1: '=SEQUENCE(A1)', C1: '=SUM(B1:B20)' })); assert.equal(val(m, 'C1'), 6); assert.deepEqual(simular(m, [p('A1')], [5], [p('C1')]), [15]); assert.equal(val(m, 'C1'), 6); assert.equal(val(m, 'B3'), 3); assert.equal(val(m, 'B5'), null);
});
test('Cenários: mudanças, resumo com os resultados de cada um, rótulos e sugestão de resultado', () => {
  const c = montar({ A1: 'Preço', B1: 5, A2: 'Caixas', B2: 100, A3: 'Receita', B3: '=B1*B2', A4: 'Lucro', B4: '=B3-200' }), m = new Motor(c), x = { c, abaId: 'a1', aba: c.abas.a1, motor: m }, L = [{ n: 'Boa', cel: { B1: 6, B2: 150 } }, { n: 'Ruim', cel: { B1: 4 } }];
  assert.deepEqual(H.resultadosSugeridos(m, 'a1', ['B1', 'B2']), ['B4']); const r = H.resumoDosCenarios(x, L, ['B3', 'B4']), a = Object.values(r.mud).find((v) => v && v.cel), t = (k) => a.cel[k] && a.cel[k].v; assert.equal(a.nome, 'Resumo do cenário');
  assert.deepEqual(['B5', 'C5', 'D5', 'E5', 'B6', 'D6', 'E6'].map(t), ['Preço (B1)', 5, 6, 4, 'Caixas (B2)', 150, 100]); assert.deepEqual(['B8', 'C8', 'D8', 'E8', 'C9', 'D9', 'E9'].map(t), ['Receita (B3)', 500, 900, 400, 300, 700, 200]); assert.equal(val(m, 'B3'), 500);
  assert.deepEqual(H.mudancasDoCenario(x, L[1]), { 'conteudo.abas.a1.cel.B1': { v: 4 } }); assert.deepEqual(H.lerVariaveis('B1;b3:b4').cels, ['B1', 'B3', 'B4']); assert.match(H.lerVariaveis('xx').erro, /não é uma célula/);
});
test('Planilha de Previsão: acha as colunas, prevê os próximos meses e o gráfico sai do último ponto', () => {
  const cels = { A1: 'Mês', B1: 'Caixas' }; const S = (a, m) => Math.round((Date.UTC(a, m, 1) - Date.UTC(1899, 11, 30)) / 864e5); for (let i = 0; i < 36; i++) { cels['A' + (i + 2)] = S(2023, i); cels['B' + (i + 2)] = 1000 + 10 * i + Math.round(200 * Math.sin(i * Math.PI / 6)) + [3, -5, 1, 4, -3][i % 5]; }
  const c = montar(cels); c.estilos = [{}, { nf: 'dd/mm/yyyy' }]; for (let i = 2; i < 38; i++) c.abas.a1.cel['A' + i].s = 1; const m = new Motor(c), x = { c, abaId: 'a1', aba: c.abas.a1, motor: m, faixa: { l1: 4, l2: 4, c1: 1, c2: 1 }, ativa: { l: 4, c: 1 }, regiao: () => ({ l1: 0, l2: 36, c1: 0, c2: 1 }) }, s = H.acharSerie(x);
  assert.deepEqual([s.tempo.l1, s.tempo.l2, s.tempo.c1, s.valores.c1, s.tituloT, s.tituloV], [1, 36, 0, 1, 'Mês', 'Caixas']); const r = H.planilhaDePrevisao(x, s, { fim: S(2026, 11), conf: 0.95, saz: 1, comp: 1, agr: 1, graf: 'linha' }); assert.equal(r.futuros, 12);
  const a = Object.values(r.mud).find((v) => v && v.cel), d = { ...c, estilos: r.mud['conteudo.estilos'], ordem: r.mud['conteudo.ordem'], abas: { ...c.abas, [r.id]: a } }, q = new Motor(d); assert.equal(a.cel.A38.v, S(2026, 0)); assert.equal(a.cel.A49.v, S(2026, 11)); assert.match(a.cel.C38.f, /^FORECAST\.ETS\(A38,\$B\$2:\$B\$37,\$A\$2:\$A\$37,1,1\)$/);
  for (let i = 0; i < 12; i++) { const l = 37 + i, v = q.valor(r.id, l, 2), real = 1000 + 10 * (36 + i) + 200 * Math.sin(i * Math.PI / 6); assert.ok(Math.abs(v - real) < 25, `mês ${i + 1}: ${v} x ${real}`); assert.ok(q.valor(r.id, l, 3) < v && q.valor(r.id, l, 4) > v); } assert.equal(a.cel.C37.v, a.cel.B37.v); assert.equal(a.objs[0].g.dados.fx, 'A1:E49');
  assert.match(H.planilhaDePrevisao(x, s, { fim: 1, conf: 0.95, saz: 1, comp: 1, agr: 1 }).erro, /depois do último/);
});
test('no Excel: Tabela de Dados e Cenários vão e voltam', async () => {
  const c = montar({ ...EMP, D1: '=B4', E1: 12, F1: 24, D2: 0.01, D3: 0.02 }), q = H.montarTabela(c, 'a1', { l1: 0, l2: 2, c1: 3, c2: 5 }, p('B2'), p('B1')); for (const k in q.cels) c.abas.a1.cel[k] = { f: q.cels[k] }; c.abas.a1.cen = [{ n: 'Juro "alto" & prazo', cel: { B1: 0.03, B2: 36 }, t: 'teste' }];
  const { xml, volta } = await (async () => { const b = await escreverXlsx(c); return { xml: b.folha(1), volta: await abrirXlsx(b.bytes) }; })(); assert.match(xml, /<c r="E2"[^>]*><f t="dataTable" ref="E2:F3" dt2D="1" dtr="1" r1="B2" r2="B1"\/><v>/); assert.ok(!/TABLE\(/.test(xml)); assert.match(xml, /<scenario name="Juro &quot;alto&quot; &amp; prazo" locked="1" count="2" user="Vértice Docs" comment="teste"><inputCells r="B1" val="0.03"\/>/);
  const v = volta.abas[volta.ordem[0]]; assert.equal(v.cel.F3.f, 'TABLE($D$1,$B$2,F$1,$B$1,$D3)'); assert.deepEqual(v.cen, c.abas.a1.cen); delete c.abas.a1.cel.F3; const b2 = await escreverXlsx(c); assert.ok(!/dataTable|TABLE\(/.test(b2.folha(1))); assert.ok(b2.avisos.some((t) => /Tabela de Dados/.test(t)));
});
