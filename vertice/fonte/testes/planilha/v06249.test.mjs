/* v0.6.249: inserir e excluir linha em planilha gigante aos poucos: dá o mesmo que de uma vez e o mesmo que calcular tudo do zero;
   o Desfazer troca o motor pelo de antes. Dados inventados. */
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js'; import * as O from '../../src/planilha/operacoes.js'; import { chave } from '../../src/planilha/ref.js';
import { passosDaMudanca, comMudancas } from '../../src/planilha/estruturaUi.js'; import { tudo, tarefa } from '../../src/nucleo/tarefa.js';
import { chavesDe, guardarChaves, trocarNoLugar, vigiar } from '../../src/nucleo/diario.js'; import { pedacosDoTexto } from '../../src/nucleo/compacta.js'; import { criarDiff, aplicarDiff } from '../../src/nucleo/diff.js';
const livro = (n = 60, extra = {}) => { const cel = { A1: { v: 'Dia' }, B1: { v: 'Caixas' }, C1: { v: 'Kg' }, D1: { v: 'Total' }, G1: { f: `SUM(D2:D${n + 1})` }, G2: { f: `COUNTIF(B2:B${n + 1},">10")` }, G3: { f: 'VLOOKUP(5,A2:D30,4,FALSE)' }, G4: { f: 'ROW(A9)' }, G5: { f: 'D3*taxa' }, G6: { f: 'SUM(caixas)' }, G7: { f: 'SUBTOTAL(9,D2:D20)' }, G9: { f: 'B2:B4*2', da: 1 }, ...extra }; for (let i = 2; i <= n + 1; i++) { cel['A' + i] = { v: i - 1 }; cel['B' + i] = { v: (i * 7) % 23 }; cel['C' + i] = { v: i / 2 }; cel['D' + i] = { f: `B${i}*C${i}+Preço!$A$1` }; }
  return { v: 1, ordem: ['a1', 'p'], seq: 3, estilos: [{}], nomes: { taxa: { n: 'taxa', ref: 'Preço!$A$1' }, caixas: { n: 'caixas', ref: 'Pesagem!$B$2:$B$30' } }, abas: { a1: { id: 'a1', nome: 'Pesagem', cel, ocL: { 6: 1 } }, p: { id: 'p', nome: 'Preço', cel: { A1: { v: 1.5 }, B1: { f: 'SUM(Pesagem!D2:D12)' } } } } }; };
const valores = (m) => JSON.stringify(m.c.ordem.map((id) => { const o = []; for (let l = 0; l < 75; l++) for (let c = 0; c < 9; c++) { const v = m.valor(id, l, c); if (v != null && v !== '') o.push([id, l, c, v && v.codigo ? v.codigo : v]); } return o; }));
const CASOS = [['l', 5, 1], ['l', 5, 3], ['l', 5, -1], ['l', 1, -4], ['c', 1, 1], ['c', 5, -1], ['l', 0, 1], ['l', 70, 2]];
test('v0.6.249: aos poucos = de uma vez = calcular do zero; e a volta (desfazer) e a ida de novo (refazer)', () => {
  for (const [e, i, n] of CASOS) { const c = livro(), m = new Motor(c), antes = valores(m), r = tudo(passosDaMudanca(c, m, 'a1', e, i, n)); assert.equal(valores(m), antes, 'preparar não mexe no que está na tela');
    assert.deepEqual(r.mud, O.estrutura(c, 'a1', e, i, n)); const nv = comMudancas(c, r.mud), certo = valores(new Motor(comMudancas(c, O.estrutura(c, 'a1', e, i, n)))); let contas = 0; const vf = Motor.prototype.calcular; Motor.prototype.calcular = function (f) { contas++; return vf.call(this, f); };
    try { m.pronto = r.pronto; assert.equal(m.atualizar(nv), -1); assert.equal(contas, 0, 'a troca não recalcula nada'); assert.equal(valores(m), certo, `ida ${e} ${i} ${n}`); m.atualizar(c); assert.equal(contas, 0); assert.equal(valores(m), antes, 'volta'); m.atualizar(nv); assert.equal(contas, 0); assert.equal(valores(m), certo, 'refazer'); } finally { Motor.prototype.calcular = vf; } }
});
test('v0.6.249: digitar depois de inserir, desfazer as duas coisas e digitar de novo continua certo', () => {
  const c = livro(), m = new Motor(c), base = valores(m), r = tudo(passosDaMudanca(c, m, 'a1', 'l', 5, 1)); let est = { conteudo: c }; const muda = (o) => { const d = criarDiff(est, o, ''); est = aplicarDiff(est, d); m.atualizar(est.conteudo); return d; };
  m.pronto = r.pronto; muda(r.mud); const inserida = valores(m); muda({ 'conteudo.abas.a1.cel.B6': { v: 50 }, 'conteudo.abas.a1.cel.C6': { v: 2 }, 'conteudo.abas.a1.cel.D6': { f: 'B6*C6' } }); assert.equal(m.valor('a1', 5, 3), 100); assert.equal(valores(m), valores(new Motor(est.conteudo)));
  muda({ 'conteudo.abas.a1.cel.B6': undefined, 'conteudo.abas.a1.cel.C6': undefined, 'conteudo.abas.a1.cel.D6': undefined }); assert.equal(valores(m), inserida); m.atualizar(c); assert.equal(valores(m), base); est = { conteudo: c }; muda({ 'conteudo.abas.a1.cel.B3': { v: 1000 } }); assert.equal(valores(m), valores(new Motor(est.conteudo)));
});
test('v0.6.249: conta circular e função que muda sozinha (HOJE) também saem certas', () => {
  const c = livro(60, { H1: { f: 'H2+1' }, H2: { f: 'H1+1' } }), m = new Motor(c), r = tudo(passosDaMudanca(c, m, 'a1', 'l', 5, 1)), nv = comMudancas(c, r.mud); m.pronto = r.pronto; m.atualizar(nv); assert.equal(valores(m), valores(new Motor(nv)));
  const c2 = livro(60, { H1: { f: 'RAND()' }, H2: { f: 'H1*2' } }), m2 = new Motor(c2), r2 = tudo(passosDaMudanca(c2, m2, 'a1', 'l', 5, 1)); m2.pronto = r2.pronto; m2.atualizar(comMudancas(c2, r2.mud)); const a = m2.valor('a1', 0, 7); m2.atualizar(c2); assert.notEqual(m2.valor('a1', 0, 7), a); assert.equal(m2.valor('a1', 1, 7), m2.valor('a1', 0, 7) * 2);
});
test('v0.6.249: a lista de chaves guardada acompanha o que entra e o que sai, e o texto salvo fica completo', () => {
  const cel = {}; for (let i = 0; i < 45000; i++) cel[chave(i, 0)] = { v: i }; guardarChaves(cel, Object.keys(cel)); vigiar(cel); trocarNoLugar(cel, 'B1', { v: 'nova' }); trocarNoLugar(cel, 'A9', undefined); trocarNoLugar(cel, 'C1', { v: 1 }); trocarNoLugar(cel, 'C1', undefined); trocarNoLugar(cel, 'A10', undefined); trocarNoLugar(cel, 'A10', { v: 'voltou' });
  assert.deepEqual([...chavesDe(cel)].sort(), Object.keys(cel).sort()); const g = { v: 1, ordem: ['a'], abas: { a: { id: 'a', nome: 'x', cel } } }; assert.deepEqual(JSON.parse([...pedacosDoTexto(g)].join('')), JSON.parse(JSON.stringify(g)));
  const c = { ...g, nomes: {}, estilos: [{}], seq: 2 }, m = new Motor(c), r = tudo(passosDaMudanca(c, m, 'a', 'l', 100, 2)), nc = r.mud['conteudo.abas.a.cel']; assert.deepEqual(chavesDe(nc), Object.keys(nc)); const d = tudo(passosDaMudanca(comMudancas(c, r.mud), m, 'a', 'l', 50, -100)).mud['conteudo.abas.a.cel']; assert.deepEqual(chavesDe(d), Object.keys(d));
});
test('v0.6.249: a tarefa roda em pedaços, termina na hora quando pedem e avisa uma vez só', async () => {
  function* g(n) { let s = 0; for (let i = 0; i < n; i++) { s += i; yield; } return s; } let vezes = 0, v = 0; await new Promise((ok) => { tarefa(g(2000), (r) => { vezes++; v = r; ok(); }, 1); }); assert.equal(v, 1999000);
  const t = tarefa(g(10), (r) => { vezes++; v = r; }); t.terminar(); t.terminar(); assert.equal(v, 45); assert.equal(vezes, 2); assert.equal(t.viva(), false); const t2 = tarefa(g(10), () => { vezes++; }); t2.cancelar(); await new Promise((ok) => { setTimeout(ok, 30); }); assert.equal(vezes, 2);
  await new Promise((ok) => { tarefa((function* () { yield; throw new Error('x'); })(), (r, e) => { assert.equal(e.message, 'x'); ok(); }); });
});
