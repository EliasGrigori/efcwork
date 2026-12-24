/* v0.6.247 · os gráficos novos do Excel: contas, desenho, fazer e mudar, acompanhar as células, e a ida e volta do jeito que o Excel de
   verdade grava (nomes escondidos _xlchart, sem os números no gráfico: D-117). Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arvoreDe, fundura, quadrados, caixasDe, paretoDe, somaPorCategoria, quartil, caixaDe, separarColunas } from '../../src/planilha/cxDados.js';
import { novoCx, mudarCx, TIPOS_CX } from '../../src/planilha/xlsx/cxFeito.js';
import { svgDoCx } from '../../src/planilha/desenhoCx.js';
import { montarOp } from './v06247ajuda.mjs';
import { Motor } from '../../src/planilha/motor.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { lerZip, criarZip } from '../../src/planilha/xlsx/zip.js';
import { lerFaixaDoLivro } from '../../src/planilha/xlsx/faixaDoLivro.js';
import * as O from '../../src/planilha/operacoes.js';

const L = [['Setor', 'Área', 'Item', 'Custo'], ['Campo', 'Colheita', 'Diária', 320], [null, null, 'Luva', 60], [null, 'Irrigação', 'Energia', 210], ['Packing', 'Seleção', 'Mesa', 120], [null, null, 'Água', 45], ['Escritório', 'Papel', null, 30], [null, 'Luz', null, 55]];
const livro = (g) => { const cel = {}; L.forEach((r, l) => r.forEach((v, c) => { if (v != null) cel['ABCD'[c] + (l + 1)] = { v }; })); return { v: 1, seq: 3, nomes: {}, estilos: [{}], ordem: ['a'], abas: { a: { id: 'a', nome: 'Custos da safra', cel, objs: g ? [{ id: 'o1', tipo: 'grafico', l: 1, c: 5, w: 480, h: 300, g }] : [] } } }; };
const ref = (fx) => ({ aba: '', fx }), serie = (fx, rs, nome) => ({ ...ref(fx), rs: ref(rs), nome });
const arv = (tipo = 'treemap') => novoCx({ tipo, titulo: 'Custos', rotulos: true, op: {}, cats: { ...ref('A2:C8'), niveis: 3 }, series: [serie('D2:D8', 'D1', 'Custo')] }, () => 'Custos da safra');
const ler = async (b) => (await lerXlsx(b)).conteudo;
const partes = (s) => [...s.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => m[1]);

test('hierarquia: nome vazio repete o de cima, folha vazia sobe um nível, e as áreas dos quadrados batem com os valores', () => {
  const a = arvoreDe([['Diária', 'Luva', 'Energia', 'Mesa', 'Água', '', ''], ['Colheita', '', 'Irrigação', 'Seleção', '', 'Papel', 'Luz'], ['Campo', '', '', 'Packing', '', 'Escritório', '']], [320, 60, 210, 120, 45, 30, 55]);
  assert.deepEqual(a.filhos.map((x) => [x.nome, x.v]), [['Campo', 590], ['Packing', 165], ['Escritório', 85]]); assert.equal(fundura(a), 3);
  assert.deepEqual(a.filhos[0].filhos.map((x) => x.nome), ['Colheita', 'Irrigação']); assert.deepEqual(a.filhos[2].filhos.map((x) => [x.nome, x.filhos.length]), [['Luz', 0], ['Papel', 0]]);
  const q = quadrados(a.filhos, { x: 0, y: 0, w: 400, h: 210 }); q.forEach((r, i) => assert.ok(Math.abs(r.w * r.h - (84000 * a.filhos[i].v) / 840) < 1)); assert.ok(q.every((r) => r.x >= -1e-6 && r.x + r.w <= 400.001 && r.y + r.h <= 210.001));
});
test('histograma: pontas dos compartimentos, juntar acima e até, por quantidade; ninguém fica de fora', () => {
  const v = [1, 2, 2, 3, 4, 5, 5, 6, 9, 20]; const c = caixasDe(v, { tam: 2, baixo: 1, alto: 9 });
  assert.deepEqual(c.map((x) => [x.tipo || `${x.a}-${x.b}`, x.n]), [['baixo', 1], ['1-3', 3], ['3-5', 3], ['5-7', 1], ['7-9', 1], ['alto', 1]]);
  for (const op of [{}, { n: 4 }, { tam: 3 }, { tam: 3, fecha: 'l' }, { n: 7, fecha: 'l' }]) assert.equal(caixasDe(v, op).reduce((s, x) => s + x.n, 0), 10, JSON.stringify(op)); assert.equal(caixasDe(v, { n: 4 }).length, 4); assert.deepEqual(caixasDe([5, 5, 5]).map((x) => x.n), [3]); assert.deepEqual(caixasDe([]), []);
});
test('Pareto soma as categorias iguais e acumula até 100%; quartis iguais aos do Excel (QUARTIL.EXC e QUARTIL.INC)', () => {
  const p = paretoDe(somaPorCategoria(['b', 'a', 'b'], [1, 5, 4])); assert.deepEqual(p.map((x) => [x.c, x.v, x.ac]), [['b', 5, 0.5], ['a', 5, 1]]);
  const v = [1, 2, 4, 7, 8, 9, 10, 12]; assert.deepEqual([1, 2, 3].map((q) => quartil(v, q, 'inclusive')), [3.5, 7.5, 9.25]); assert.deepEqual([1, 2, 3].map((q) => quartil(v, q)), [2.5, 7.5, 9.75]);
  const c = caixaDe([1, 2, 3, 4, 5, 40]); assert.deepEqual(c.fora, [40]); const d = caixaDe([1, 2, 3, 4, 5, 6, 7, 8, 40], 'inclusive'); assert.deepEqual(d.fora, [40]); assert.equal(d.max, 8);
});
test('separar colunas: título, nomes, números e as mensagens de erro', () => {
  const m = L.map((r) => r.map((v) => ({ v, t: v == null ? '' : String(v) }))); assert.deepEqual(separarColunas(m, 'treemap'), { cab: true, cats: [0, 1, 2], nums: [3] }); assert.deepEqual(separarColunas(m, 'funnel').cats, [0]);
  assert.match(separarColunas(m.map((r) => r.slice(0, 2)), 'funnel').erro, /Não achei números/); assert.match(separarColunas(m.map((r) => r.slice(3)), 'sunburst').erro, /coluna de nomes/);
});
test('cada tipo desenha com os números das células, no tamanho cheio e no pequeno', () => {
  const c = livro(), lf = lerFaixaDoLivro(c, new Motor(c), 'a');
  for (const [t] of TIPOS_CX) { const g = t === 'treemap' || t === 'sunburst' ? arv(t) : novoCx({ tipo: t, titulo: '', op: t === 'pareto' ? { porCat: true } : {}, cats: t === 'clusteredColumn' ? null : { ...ref('C2:C8'), niveis: 1 }, series: [serie('D2:D8', 'D1', 'Custo')] }, () => 'Custos da safra'); for (const mini of [false, true]) { const s = svgDoCx(g, { w: 400, h: 260, mini, lerFaixa: lf }); assert.ok(!/NaN|undefined|Infinity/.test(s), t); assert.ok(/data-parte="(barra|caixa)/.test(s), t); } }
  assert.deepEqual(partes(svgDoCx(arv(), { lerFaixa: lf })), ['Diária: 320', 'Luva: 60', 'Energia: 210', 'Mesa: 120', 'Água: 45', 'Luz: 55', 'Papel: 30']);
});
test('mudar mexe só no pedaço pedido, na ordem que o esquema do Excel pede', () => {
  const g = arv(), h = mudarCx(g, { titulo: 'A & <B> $1', op: { pai: 'banner' }, rotulos: false }); assert.match(h.cx.xml, /<cx:v>A &amp; &lt;B&gt; \$1<\/cx:v>/); assert.match(h.cx.xml, /parentLabelLayout val="banner"/); assert.ok(!/dataLabels/.test(h.cx.xml)); assert.ok(/dataLabels/.test(g.cx.xml), 'o de antes não muda');
  assert.equal(mudarCx(g, { titulo: g.titulo, rotulos: g.cx.rotulos, cor: g.cx.cor }).cx.xml, g.cx.xml, 'sem mudança, o XML é o mesmo');
  const w = mudarCx(novoCx({ tipo: 'waterfall', titulo: '', op: {}, cats: { ...ref('C2:C8'), niveis: 1 }, series: [serie('D2:D8', 'D1', 'Custo')] }, () => 'x'), { cor: '#112233', rotulos: true, subtotais: [6, 0] }); const s = /<cx:series[\s\S]*<\/cx:series>/.exec(w.cx.xml)[0]; assert.deepEqual([...s.matchAll(/<cx:(tx|spPr|dataLabels|dataId|layoutPr)\b/g)].map((m) => m[1]), ['tx', 'spPr', 'dataLabels', 'dataId', 'layoutPr']); assert.match(s, /<cx:idx val="0"\/><cx:idx val="6"\/>/);
});
test('D-115: inserir e excluir linhas e colunas leva o gráfico junto (nomes, números e o nome da série)', () => {
  const c = livro(arv()), r = montarOp(O, c, 'a', 'l', 1, 2), g = r.objs[0].g; assert.deepEqual(g.cx.dados.map((d) => d.r.fx), ['A4:C10', 'D4:D10']); const q = montarOp(O, c, 'a', 'c', 0, 1).objs[0].g; assert.deepEqual([...q.cx.dados.map((d) => d.r.fx), q.cx.rs.fx], ['B2:D8', 'E2:E8', 'E1']);
});
test('D-117: salvar grava como o Excel (nomes escondidos, estilo e cores) e abrir de volta mostra os mesmos números, mesmo sem os números guardados no gráfico', async () => {
  const c = livro(arv()), r = await gravarXlsx(c, new Motor(c), {}), z = lerZip(r.bytes), wb = await z.texto('xl/workbook.xml'), x = await z.texto('xl/charts/chartEx1.xml');
  assert.match(wb, /<definedName name="_xlchart\.v1\.0" hidden="1">'Custos da safra'!\$A\$2:\$C\$8<\/definedName>/); assert.match(x, /<cx:f>_xlchart\.v1\.0<\/cx:f>/); assert.equal((x.match(/<cx:lvl /g) || []).length, 4); assert.match(await z.texto('xl/charts/styleEx1.xml'), /chartStyle [^>]*id="410"/); assert.match(await z.texto('xl/charts/colorsEx1.xml'), /accent6/); assert.match(await z.texto('[Content_Types].xml'), /styleEx1\.xml/);
  const arq = []; for (const n of z.nomes) { let d = await z.bytes(n); if (n === 'xl/charts/chartEx1.xml') d = new TextEncoder().encode(x.replace(/<cx:lvl\b[\s\S]*?<\/cx:lvl>/g, '')); arq.push({ nome: n, dados: d }); }
  for (const b of [r.bytes, await criarZip(arq)]) { const v = await ler(b), id = v.ordem[0], g = v.abas[id].objs[0].g; assert.deepEqual(g.cx.dados.map((d) => [d.r.fx, d.niveis]), [['A2:C8', 3], ['D2:D8', 1]]); assert.ok(!Object.keys(v.nomes || {}).some((n) => /_xlchart/i.test(n))); const m = new Motor(v); assert.equal(partes(svgDoCx(g, { lerFaixa: lerFaixaDoLivro(v, m, id) })).length, 7); const r2 = await gravarXlsx(v, m, {}), z2 = lerZip(r2.bytes); assert.equal(await z2.texto('xl/charts/chartEx1.xml'), x, 'a segunda volta é igual'); }
});
