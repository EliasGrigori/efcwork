/* v0.6.333: Caixa de Seleção, Limpar, cálculo manual e estilos próprios: as contas puras. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Motor } from '../../src/planilha/motor.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import * as CX from '../../src/planilha/caixaCelula.js';
import { caixasDaPeca } from '../../src/planilha/xlsx/caixaXlsx.js';
import * as L from '../../src/planilha/limparMais.js';
import { limparFormatos } from '../../src/planilha/operacoes.js';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';
import { textoCelula } from '../../src/planilha/grade.js';

const mk = (cel, aba = {}, x = {}) => ({ v: 1, ordem: ['a'], estilos: [{}], abas: { a: { id: 'a', nome: 'A', cel, ...aba } }, ...x }), F = (l1, c1, l2, c2) => ({ l1, c1, l2, c2 });
const com = (c, mud) => { const n = JSON.parse(JSON.stringify(c)); for (const [k, v] of Object.entries(mud)) { const p = k.split('.').slice(1); let o = n; while (p.length > 1) { const q = p.shift(); o = o[q] || (o[q] = {}); } if (v === undefined) delete o[p[0]]; else o[p[0]] = JSON.parse(JSON.stringify(v)); } return n; };
const amostra = async () => (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-caixa.xlsx', import.meta.url))))).conteudo;

test('Caixa de Seleção: inserir, alternar e apagar como no Excel', () => {
  let c = mk({ A1: { v: 'texto' }, A3: { f: '1>0' } }), r = CX.inserirCaixas(c, 'a', [F(0, 0, 2, 0)]); assert.equal(r.texto, 1); c = com(c, r.lote.mudancas()); assert.equal(c.abas.a.cel.A2.v, false); assert.equal(c.abas.a.cel.A1.v, 'texto');
  let m = new Motor(c); assert.deepEqual(CX.caixaEm(c, 'a', m, 0, 0), null); assert.deepEqual(CX.caixaEm(c, 'a', m, 1, 0), { v: false, conta: false, vazia: false }); assert.equal(CX.caixaEm(c, 'a', m, 2, 0).conta, true); assert.equal(textoCelula(m, c, 'a', 1, 0).ck, 0); assert.equal(textoCelula(m, c, 'a', 1, 0).t, 'FALSO');
  assert.deepEqual(CX.alternarCaixas(c, 'a', m, [F(2, 0, 2, 0)]), { contas: 1 }); assert.equal(CX.alternarCaixas(c, 'a', m, [F(5, 5, 5, 5)]), null); r = CX.alternarCaixas(c, 'a', m, [F(0, 0, 2, 0)]); assert.deepEqual([r.v, r.n], [true, 1]); c = com(c, r.lote.mudancas()); assert.equal(c.abas.a.cel.A2.v, true);
  r = CX.apagarCaixas(c, 'a', [F(1, 0, 1, 0)]); assert.equal(r.marcada, true); c = com(c, r.lote.mudancas()); assert.equal(c.abas.a.cel.A2.v, false); r = CX.apagarCaixas(c, 'a', [F(1, 0, 1, 0)]); assert.equal(r.marcada, false); c = com(c, r.lote.mudancas()); assert.equal(c.abas.a.cel.A2, undefined); assert.equal(CX.apagarCaixas(mk({ A1: { v: 1 } }), 'a', [F(0, 0, 0, 0)]), undefined); assert.match(CX.inserirCaixas(c, 'a', [F(0, 0, 999999, 0)]).erro, /20\.000/);
});
test('Caixa de Seleção: ida e volta do .xlsx com a peça do Excel 365; sem caixa, a peça não vai', async () => {
  const c = await amostra(), e = (k) => c.estilos[c.abas[c.ordem[0]].cel[k].s]; assert.deepEqual([e('B2').ck, e('B3').ck, c.abas[c.ordem[0]].cel.B3.v], [true, true, false]); const g = await gravarXlsx(c, new Motor(c)), z = lerZip(g.bytes || g), t = async (n) => z.texto(n);
  assert.match(await t('xl/featurePropertyBag/featurePropertyBag.xml'), /type="Checkbox"/); assert.match(await t('xl/_rels/workbook.xml.rels'), /FeaturePropertyBag/); assert.match(await t('[Content_Types].xml'), /featurepropertybag\+xml/); assert.match(await t('xl/styles.xml'), /xfComplement i="0"/); const v = (await lerXlsx(g.bytes || g)).conteudo; assert.equal(v.estilos[v.abas[v.ordem[0]].cel.B4.s].ck, true);
  const s = mk({ A1: { v: true } }), y = lerZip((await gravarXlsx(s, new Motor(s))).bytes); assert.ok(!(await y.texto('[Content_Types].xml')).includes('featureproperty')); assert.deepEqual([...caixasDaPeca('<F><bag type="Outro"/><bag type="Checkbox"/><bag type="XFControls"><bagId k="CellControl">1</bagId></bag><bag type="XFComplement"><bagId k="x">0</bagId></bag><bag type="XFComplement"><bagId k="x">2</bagId></bag><bag type="XFComplements"><a k="m"><bagId>3</bagId><bagId>4</bagId></a></bag></F>')], [1]);
});
test('Limpar Tudo, Comentários e Hiperlinks', () => {
  const c = mk({ A1: { v: 1, s: 1 }, A2: { v: 'x', lk: { u: 'https://exemplo.com' }, s: 2 }, B1: { v: 9 } }, { com: { A1: { t: 'oi' }, B1: { t: 'fica' } }, val: [{ fx: 'A1:B9', t: 'list' }], cf: [{ fx: 'A1:A2', t: 'x' }], mini: { A1: {} }, mesc: ['A1:A2'] }, { estilos: [{}, { b: true }, { cor: '#0563c1', u: true, lkv: true, b: true }] }), f = [F(0, 0, 1, 0)];
  let r = L.limparLinks(c, 'a', f, false), n = com(c, r.mud); assert.deepEqual([r.n, n.abas.a.cel.A2.lk, n.estilos[n.abas.a.cel.A2.s]], [1, undefined, { b: true, cor: '#0563c1', u: true }]); n = com(c, L.limparLinks(c, 'a', f, true).mud); assert.deepEqual(n.estilos[n.abas.a.cel.A2.s], { b: true }); r = L.limparComentarios(c, 'a', f); assert.deepEqual([r.n, r.mud['conteudo.abas.a.com']], [1, { B1: { t: 'fica' } }]); assert.equal(L.limparComentarios(c, 'a', [F(8, 8, 8, 8)]).n, 0);
  n = com(c, L.limparTudo(c, 'a', f).mud).abas.a; assert.deepEqual([Object.keys(n.cel), n.com, n.val.map((x) => x.fx), n.cf, n.mini, n.mesc], [['B1'], { B1: { t: 'fica' } }, ['B1:B9 A3:A9'].map((x) => n.val[0].fx), undefined, undefined, []]); assert.ok(!/A1/.test(n.val[0].fx));
});
test('D-330: Limpar formatos com a coluna inteira tira a cor que vale para a coluna', () => { const c = mk({ A1: { v: 1, s: 1 } }, { estC: { 0: 1, 2: 1 }, estL: { 4: 1 } }, { estilos: [{}, { fundo: '#ff0000' }] }), o = limparFormatos(c, 'a', [F(0, 0, 1048575, 0)]).outras; assert.deepEqual(o['conteudo.abas.a.estC'], { 2: 1 }); assert.ok(!('conteudo.abas.a.estL' in o)); });
test('cálculo manual: só a conta nova calcula; o resto espera; volta do automático; guarda no arquivo', async () => {
  let c = mk({ A1: { v: 1 }, B1: { f: 'A1*2' }, C1: { f: 'B1+1' } }, {}, { calcMan: true }); const m = new Motor(c), v = (k) => m.valor('a', 0, k), por = (k, x) => { c = { ...c, abas: { a: { ...c.abas.a, cel: { ...c.abas.a.cel, [k]: x } } } }; m.atualizar(c); }; assert.deepEqual([v(1), v(2)], [2, 3]); por('A1', { v: 10 }); assert.deepEqual([v(1), v(2), m.pend.size], [2, 3, 2]); por('D1', { f: 'A1+B1' }); assert.equal(v(3), 12); m.calcularPendentes('a'); assert.deepEqual([v(1), v(2), v(3), m.pend.size], [20, 21, 30, 0]);
  por('A1', { v: 100 }); const g = await gravarXlsx(c, m), q = (await lerXlsx(g.bytes)).conteudo; assert.equal(q.calcMan, true); assert.equal(q.abas[q.ordem[0]].cel.C1.v, 201, 'salvar calcula antes'); por('A1', { v: 5 }); c = { ...c, calcMan: undefined }; m.atualizar(c); assert.deepEqual([v(1), v(2)], [10, 11]); assert.equal(normalizarPlanilha({ ...c, calcMan: 1, estCel: [{ nome: 'x', e: {} }, { nome: '' }] }).estCel.length, 1);
});
test('estilos de célula da pessoa vão e voltam no arquivo; os do próprio Excel não entram na lista', async () => { const c = mk({ A1: { v: 1 } }, {}, { estCel: [{ nome: 'Meu "estilo"', e: { b: true, fundo: '#ffeeaa', nf: '0.00', al: 'c' } }] }), g = await gravarXlsx(c, new Motor(c)), q = (await lerXlsx(g.bytes)).conteudo; assert.deepEqual(q.estCel, c.estCel); assert.equal((await amostra()).estCel, undefined); });
