/* v0.6.260: tabela dinâmica, parte 4: item calculado, filtro de data e gráficos novos ligados ao resumo. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { planilhaVazia as conteudoNovo } from '../../src/planilha/modelo.js';
import { Motor } from '../../src/planilha/motor.js';
import { calcularDinamica, celulaDeItemCalc, itensDoCampo, mudancasDaDinamica } from '../../src/planilha/dinamica.js';
import { testeDaData, textoDoFiltro } from '../../src/planilha/dinamicaFiltros.js';
import { serialDe } from '../../src/planilha/valores.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { aplicarMud } from '../../src/planilha/tabelaViva.js';
import { lerMatriz } from '../../src/planilha/cxLer.js';
import { montarNovo } from '../../src/planilha/cxMontar.js';
import { lerFaixaDoLivro } from '../../src/planilha/xlsx/faixaDoLivro.js';
import { dadosDoCx, xmlDoCx } from '../../src/planilha/xlsx/cxXlsx.js';

const D = (d, m, a = 2026) => serialDe(a, m, d);
const LINHAS = [['Região', 'Fruta', 'Data', 'Peso'], ['Sertão', 'Mamão', D(5, 1), 10], ['Serra', 'Mamão', D(20, 1), 4], ['Litoral', 'Mamão', D(3, 2), 6], ['Sertão', 'Acerola', D(9, 2), 7], ['Serra', 'Acerola', D(1, 3), 3], ['Sertão', 'Mamão', D(15, 3), 5]];
function livro() {
  const c = conteudoNovo(), id = c.ordem[0], a = c.abas[id]; const e = c.estilos.push({ nf: 'dd/mm/yyyy' }) - 1; a.nome = 'Dados';
  LINHAS.forEach((r, l) => r.forEach((v, k) => { a.cel['ABCD'[k] + (l + 1)] = { v, ...(k === 2 && l ? { s: e } : {}) }; })); return { c, id, src: { aba: id, l1: 0, c1: 0, l2: LINHAS.length - 1, c2: 3 } };
}
const tabela = (r) => { const o = {}; for (const x of r.est.ordemL) { const l = x.l + 1; o[(r.cels.get('A' + l) || {}).v] = ['B', 'C', 'D', 'E'].map((k) => (r.cels.get(k + l) || {}).v).filter((v) => v !== undefined); } return o; };
const IC = { Região: [{ t: 'Interior', f: 'Sertão + Serra' }] };

test('item calculado em Linhas: conta certa, no fim da lista e somada no total', () => {
  const { c, src } = livro(), r = calcularDinamica(c, new Motor(c), { src, lin: [{ n: 'Região' }], val: [{ n: 'Peso', fn: 'soma' }], ic: IC });
  assert.deepEqual(tabela(r), { Litoral: [6], Serra: [7], Sertão: [22], Interior: [29], 'Total geral': [64] }); assert.deepEqual(r.est.ordemL.map((x) => (r.cels.get('A' + (x.l + 1)) || {}).v), ['Litoral', 'Serra', 'Sertão', 'Interior', 'Total geral']);
  const l = r.est.ordemL[3].l; assert.equal(celulaDeItemCalc(r, l, 1), true); assert.equal(celulaDeItemCalc(r, r.est.ordemL[0].l, 1), false);
});
test('item calculado com Colunas, com itens escondidos, contagem e conta que usa outra conta', () => {
  const { c, src } = livro(), m = new Motor(c), ic = { Região: [{ t: 'Interior', f: 'Sertão + Serra' }, { t: 'Dobro', f: 'Interior * 2' }] };
  assert.deepEqual(tabela(calcularDinamica(c, m, { src, lin: [{ n: 'Região', fora: ['tsertão', 'tserra', 'tlitoral'] }], col: [{ n: 'Fruta' }], val: [{ n: 'Peso', fn: 'soma' }], ic })), { Interior: [10, 19, 29], Dobro: [20, 38, 58], 'Total geral': [30, 57, 87] });
  assert.deepEqual(tabela(calcularDinamica(c, m, { src, lin: [{ n: 'Fruta' }], col: [{ n: 'Região' }], val: [{ n: 'Peso', fn: 'conta' }], ic: IC })), { Acerola: [1, 1, 2], Mamão: [1, 1, 2, 3], 'Total geral': [1, 2, 3, 5] });
  const g = calcularDinamica(c, m, { src, lin: [{ n: 'Fruta' }, { n: 'Região' }], val: [{ n: 'Peso', fn: 'soma' }], ic: IC }); assert.equal(g.est.ordemL.filter((x) => x.p && x.p.endsWith('tinterior')).length, 2); assert.equal(tabela(g).Mamão[0], 44);
});
test('conta errada vira erro na célula; em Filtros, por média ou agrupado não atrapalha', () => {
  const { c, src } = livro(), m = new Motor(c), r = calcularDinamica(c, m, { src, lin: [{ n: 'Região' }], val: [{ n: 'Peso', fn: 'soma' }], ic: { Região: [{ t: 'X', f: 'Agreste + 1' }] } }); assert.deepEqual(tabela(r).X, [{ e: '#NAME?' }]);
  assert.equal(itensDoCampo(c, m, r.fonte, { n: 'Região' }, { lin: [{ n: 'Fruta' }], ic: IC }).length, 3);
});
test('filtro de data: dia, entre, mês de qualquer ano e períodos a partir de hoje', () => {
  const { c, src } = livro(), m = new Motor(c), din = (filt, g) => ({ src, lin: [{ n: 'Data', ...(g ? { g } : {}), filt }], val: [{ n: 'Peso', fn: 'soma' }] }), total = (f, g) => tabela(calcularDinamica(c, m, din(f, g)))['Total geral'][0];
  assert.equal(total({ t: 'dat', op: 'entre', a: D(20, 1), b: D(9, 2) }), 17); assert.equal(total({ t: 'dat', op: 'antes', a: D(20, 1) }, 'mes'), 10); assert.equal(total({ t: 'dat', op: 'm3' }), 8); assert.equal(total({ t: 'dat', op: 't1' }, 'ano'), 35); assert.equal(total({ t: 'dat', op: 'dif', a: D(5, 1) }), 25);
  const h = new Date(2026, 1, 11), t = (op) => testeDaData({ t: 'dat', op }, h); assert.ok(t('esteMes')(D(1, 2)) && !t('esteMes')(D(1, 3))); assert.ok(t('mesPassado')(D(31, 1))); assert.ok(t('esteTri')(D(31, 3)) && !t('esteTri')(D(1, 4))); assert.ok(t('ateHoje')(D(11, 2)) && !t('ateHoje')(D(12, 2))); assert.ok(t('hoje')(D(11, 2) + 0.7)); assert.equal(t('hoje')('texto'), false);
  assert.equal(textoDoFiltro({ t: 'dat', op: 'entre', a: D(1, 2), b: D(3, 2) }), 'está entre 01/02/2026 e 03/02/2026');
});
async function idaEVolta(din) {
  const { c, id, src } = livro(), d = 'a' + c.seq, c1 = { ...c, seq: c.seq + 1, ordem: [...c.ordem, d], abas: { ...c.abas, [d]: { id: d, nome: 'Resumo', cel: {}, din: { src, fil: [], col: [], lin: [], val: [], op: {}, ...din } } } }, m = new Motor(c1), r = calcularDinamica(c1, m, c1.abas[d].din), c2 = aplicarMud(c1, mudancasDaDinamica(c1, d, r));
  const x = await gravarXlsx(c2, new Motor(c2)), v = await lerXlsx(x.bytes); void id; return { c2, d, v: v.conteudo, rel: v.relatorio, bytes: x.bytes };
}
test('.xlsx: o item calculado e o filtro de data vão e voltam', async () => {
  const { v } = await idaEVolta({ lin: [{ n: 'Região' }], val: [{ n: 'Peso', fn: 'soma' }], ic: { Região: [{ t: 'Interior', f: 'Sertão + Serra' }, { t: "Parte d'água", f: '(Interior - Litoral) / 2' }].map((x) => ({ ...x, t: x.t.replace("d'á", 'de á') })) } }), a = v.abas[v.ordem[1]];
  assert.ok(a.din, JSON.stringify(a.dinNao)); assert.deepEqual(a.din.ic, { Região: [{ t: 'Interior', f: 'Sertão + Serra' }, { t: 'Parte de água', f: '(Interior - Litoral) / 2' }] }); assert.equal(a.din.xl.igual, 1);
  for (const filt of [{ t: 'dat', op: 'entre', a: D(20, 1), b: D(9, 2) }, { t: 'dat', op: 'igual', a: D(5, 1) }, { t: 'dat', op: 'depois', a: D(5, 1) }, { t: 'dat', op: 'm2' }, { t: 'dat', op: 'esteAno' }]) for (const g of [undefined, 'mes']) { const q = (await idaEVolta({ lin: [{ n: 'Data', ...(g ? { g } : {}), filt }], val: [{ n: 'Peso', fn: 'soma' }] })).v, b = q.abas[q.ordem[1]]; assert.ok(b.din, JSON.stringify([filt, g, b.dinNao])); assert.deepEqual(b.din.lin[0].filt, filt); }
});
test('gráfico novo ligado ao resumo: lê os números de agora, pula os grupos e vai para o Excel com as células', async () => {
  const { c2, d } = await idaEVolta({ lin: [{ n: 'Fruta' }, { n: 'Região' }], val: [{ n: 'Peso', fn: 'soma' }] }), m = new Motor(c2), lido = lerMatriz(c2, m, 'resumo', d), nome = (id) => c2.abas[id].nome; assert.equal(lido.res, 'resumo'); assert.equal(lido.m.length, 3);
  const g = montarNovo(lido, 'treemap', { titulo: '', op: {} }, d, nome).g, ler = lerFaixaDoLivro(c2, m, d), q = dadosDoCx(g, ler); assert.deepEqual(q[0].vals, ['Acerola', 'Mamão']); assert.deepEqual(q[1].vals, [10, 25]);
  const x = xmlDoCx(c2, d, g, ler); assert.match(x, /<cx:f>\(?Resumo!\$A\$\d+,Resumo!\$A\$\d+\)?<\/cx:f>/); assert.match(x, /<cx:pt idx="1">25<\/cx:pt>/); assert.doesNotMatch(x, /resumo#/);
});
