/* v0.6.338: Obter Dados, Verificar Acessibilidade e Navegação: as contas puras. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as OD from '../../src/planilha/obterDados.js';
import * as AC from '../../src/planilha/acessibilidade.js';
import { Motor } from '../../src/planilha/motor.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';

const mk = (abas, x = {}) => ({ v: 1, seq: 9, ordem: Object.keys(abas), estilos: [{}], abas: Object.fromEntries(Object.entries(abas).map(([id, a]) => [id, { id, ...a }])), ...x }), com = (c, mud) => { const n = structuredClone(c); for (const [k, v] of Object.entries(mud)) { const p = k.split('.').slice(1); let o = n; while (p.length > 1) o = o[p.shift()]; if (v === undefined) delete o[p[0]]; else o[p[0]] = structuredClone(v); } return n; };
test('Obter Dados: valores no lugar das contas, aparência, nome livre e atualizar', () => {
  const o = mk({ x: { nome: 'Safra', cel: { A1: { v: 'Total', s: 1 }, B1: { f: 'SUM(B2:B3)' }, B2: { v: 2 }, B3: { v: 3 }, C1: { f: '1/0' }, D1: { f: 'SEQUENCE(3)' } }, larg: { 0: 120 }, mesc: ['A5:B5'] }, y: { nome: 'Vazia', cel: {} } }, { estilos: [{}, { b: true, fundo: '#ddebf7' }] }), c = mk({ a: { nome: 'Safra', cel: { A1: { v: 1 } } } });
  assert.deepEqual(OD.abasDaFonte(o).map((q) => [q.nome, q.linhas, q.colunas]), [['Safra', 5, 4]].map((q) => [q[0], OD.abasDaFonte(o)[0].linhas, 4])); const r = OD.trazerAbas(c, 'a', o, ['x'], { tipo: 'vertice', id: 'p1', arq: 'Outra' }, '2027-01-01T00:00:00Z'), n = com(c, r.mud), a = n.abas.a9; assert.deepEqual(n.ordem, ['a', 'a9']); assert.equal(a.nome, 'Safra 2'); assert.deepEqual([a.cel.B1.v, a.cel.B1.f, a.cel.C1.v, a.cel.D2.v, a.cel.D3.v], [5, undefined, { e: '#DIV/0!' }, 2, 3]); assert.equal(n.estilos[a.cel.A1.s].fundo, '#ddebf7'); assert.equal(a.larg[0], 120); assert.deepEqual(a.mesc, ['A5:B5']); assert.equal(r.contas, 3); assert.equal(new Motor(n).valor('a9', 0, 1), 5);
  const o2 = com(o, { 'conteudo.abas.x.cel.B2': { v: 10 } }), q = OD.atualizarAba(n, 'a9', o2, '2027-01-02T00:00:00Z'); assert.equal(q.mudou, 2); assert.equal(com(n, q.mud).abas.a9.cel.B1.v, 13); assert.equal(OD.atualizarAba(n, 'a9', o).mudou, 0); assert.match(OD.atualizarAba(n, 'a9', com(o, { 'conteudo.abas.x.nome': 'Outro' })).erro, /não tem mais/); assert.deepEqual(OD.comFonte(n), ['a9']);
});
test('Verificar Acessibilidade acha cada caso e a figura descrita sai da lista', async () => {
  const c = mk({ a: { nome: 'Planilha1', cel: { A1: { v: 'claro', s: 1 }, A2: { v: 'bom', s: 2 }, A3: { v: 'clique aqui', lk: { t: 'u', u: 'https://exemplo.com' } } }, mesc: ['B1:C1'] }, b: { nome: 'Resumo', cel: {} } }, { estilos: [{}, { cor: '#dddddd' }, { cor: '#ffffff', fundo: '#1f497d' }], tabelas: { t: { nome: 'T1', aba: 'b', l1: 0, c1: 0, l2: 3, c2: 1, cab: 0 } } }); assert.deepEqual(AC.verificar(c).map((q) => q.cat), ['titulos', 'contraste', 'mescladas', 'link', 'nome']);
  const g = (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-organizar.xlsx', import.meta.url))))).conteudo, a = g.abas[g.ordem[0]], alt = () => AC.verificar(g).filter((q) => q.cat === 'alt'); assert.deepEqual(alt().map((q) => a.objs.find((o) => o.id === q.obj).tipo), ['imagem']); a.objs = a.objs.map((o) => (o.tipo === 'imagem' ? AC.comTextoAlt(o, 'Logotipo da fazenda de teste') : o)); assert.equal(alt().length, 0);
});
test('Navegação: abas, tabelas, nomes e objetos', async () => { const c = (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-tema.xlsx', import.meta.url))))).conteudo; c.nomes = { meta: { n: 'Meta', ref: 'Vendas!$B$2:$B$5' } }; const m = AC.mapaDaPasta(c); assert.deepEqual(m[0].itens.map((q) => [q.tipo, q.t]), [['tabela', 'Vendas1'], ['nome', 'Meta'], ['grafico', 'Gráfico 1']]); assert.deepEqual([m[0].itens[1].l, m[0].itens[1].l2], [1, 4]); });
