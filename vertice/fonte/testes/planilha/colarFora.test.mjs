/* v0.6.317: o que veio do Excel vira cópia daqui (Colar Especial, Transpor…), e as mescladas e a letra dos pedaços vão junto ao colar aqui dentro. Dados inventados. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import * as O from '../../src/planilha/operacoes.js'; import { tudo } from '../../src/nucleo/tarefa.js'; import { colarEspecial, servePara } from '../../src/planilha/colarEspecial.js'; import { passosClipDeFora } from '../../src/planilha/colarDeFora.js';
const F = (l1, c1, l2, c2) => ({ l1, c1, l2, c2 }), v = (lt, k) => { const x = lt.pegar('a', k); return x && (x.f != null ? '=' + x.f : x.v); }, rt = [{ t: 'Lote ', p: 0 }, { t: '7', b: true }];
const livro = () => ({ v: 1, ordem: ['a', 'b'], estilos: [{}, { b: true }], nomes: {}, abas: { a: { nome: 'A', cel: { A1: { v: 'Título', s: 1 }, A2: { v: 1 }, B2: { v: 2 }, A3: { v: 'Lote 7', rt }, B3: { f: 'A2*2', lg: 1 }, D1: { v: 10 }, D2: { v: 20 } }, mesc: ['A1:B1', 'F5:G6'] }, b: { nome: 'B', cel: {}, mesc: ['A1:C1'] } } });
const fora = (c, rica, linhas) => tudo(passosClipDeFora({ c, linhasTx: linhas, rica, nfDe: () => null }));
const linhas = () => [[{ texto: 'Fruta', e: { b: true } }, { texto: 'R$ 10,00', num: 10, e: { nf: '"R$ "#,##0.00' } }], [{ texto: 'Coco', e: {} }, { texto: '3', num: 3, e: {} }]];
test('de fora: transpor, valores, soma e ignorar em branco', () => {
  const c = livro(), cl = fora(c, { comEstilo: true, mesc: [{ l1: 0, l2: 0, c1: 0, c2: 1 }], larg: { 1: 140 } }, linhas()); assert.equal(cl.fora, true); assert.deepEqual(cl.linhas.map((l) => l.map((x) => x.valor)), [['Fruta', 10], ['Coco', 3]]);
  const t = O.colar(c, 'a', 9, 0, cl, { modo: 'transpor' }).lote; assert.deepEqual(['A10', 'B10', 'A11', 'B11'].map((k) => v(t, k)), ['Fruta', 'Coco', 10, 3]); assert.equal(t.estilos[t.pegar('a', 'A10').s].b, true); assert.deepEqual(t.outras['conteudo.abas.a.mesc'], ['A1:B1', 'F5:G6', 'A10:A11']);
  const s = colarEspecial(c, 'a', F(0, 3, 0, 3), fora(c, null, [[{ texto: '5' }], [{ texto: '7,5' }]]), { colar: 'valores', operacao: 'somar' }).lote; assert.deepEqual([v(s, 'D1'), v(s, 'D2')], [15, 27.5]);
  const b = colarEspecial(c, 'a', F(0, 3, 0, 3), fora(c, null, [[{ texto: '' }], [{ texto: '7' }]]), { ignorarBranco: true }).lote; assert.deepEqual([(b.pegar('a', 'D1') || {}).v, v(b, 'D2')], [10, 7]);
  const w = colarEspecial(c, 'a', F(0, 3, 0, 3), cl, { colar: 'larguras' }).lote; assert.equal(w.outras['conteudo.abas.a.larg.4'], 140); assert.equal('conteudo.abas.a.larg.3' in w.outras, false);
});
test('só texto: o formato daqui fica, e a data entra com o formato de data', () => {
  const c = livro(), cl = fora(c, null, [[{ texto: '05/01/2026' }], [{ texto: '=A1' }]]); assert.equal(cl.soTexto, true); const r = colarEspecial(c, 'a', F(0, 0, 0, 0), cl, {}).lote, x = r.pegar('a', 'A1'), e = r.estilos[x.s]; assert.equal(x.v, 46027); assert.ok(e.b && /yy/.test(e.nf));
  assert.deepEqual(['tudo', 'valores', 'formatos', 'larguras', 'comentarios'].map((k) => servePara(k, cl)), [true, true, false, false, false]); assert.equal(servePara('comentarios', null), true); assert.equal(c.abas.a.cel.A1.v, 'Título'); assert.deepEqual(c.ordem, ['a', 'b']);
});
test('aqui dentro: as mescladas vão junto (colar, formatos, transpor, recortar e repetir) e as do destino saem', () => {
  const c = livro(), clip = tudo(O.passosCopiar(c, 'a', F(0, 0, 2, 1), null)), m = (r, id = 'a') => r.lote.outras[`conteudo.abas.${id}.mesc`];
  assert.deepEqual(m(O.colar(c, 'a', 4, 5, clip, { modo: 'tudo' })), ['A1:B1', 'F5:G5']); assert.deepEqual(m(O.colar(c, 'a', 9, 0, clip, { modo: 'transpor' })), ['A1:B1', 'F5:G6', 'A10:A11']); assert.equal(m(O.colar(c, 'a', 9, 0, clip, { modo: 'valores' })), undefined);
  assert.deepEqual(m(O.colar(c, 'a', 9, 0, clip, { modo: 'tudo', destinoFaixa: F(9, 0, 14, 1) })), ['A1:B1', 'F5:G6', 'A10:B10', 'A13:B13']);
  const r = O.colar(c, 'b', 0, 0, { ...clip, recortar: true }, { modo: 'tudo', recortar: true }); assert.deepEqual([m(r), m(r, 'b')], [['F5:G6'], ['A1:B1']]); assert.deepEqual(m(O.colar(c, 'a', 9, 0, clip, { modo: 'tudo', recortar: true })), ['F5:G6', 'A10:B10']);
  const um = tudo(O.passosCopiar(c, 'a', F(1, 0, 1, 0), null)); assert.equal(m(O.colar(c, 'a', 4, 5, um, { modo: 'tudo' })), undefined);
});
test('letra dos pedaços e a conta antiga vão junto ao transpor e no Colar Especial', () => {
  const c = livro(), clip = tudo(O.passosCopiar(c, 'a', F(2, 0, 2, 1), null)), t = O.colar(c, 'a', 9, 0, clip, { modo: 'transpor' }).lote; assert.deepEqual(t.pegar('a', 'A10').rt, rt); assert.equal(t.pegar('a', 'A11').lg, 1);
  const e = colarEspecial(c, 'a', F(9, 0, 9, 0), clip, {}).lote; assert.deepEqual(e.pegar('a', 'A10').rt, rt); assert.equal(colarEspecial(c, 'a', F(9, 0, 9, 0), clip, { colar: 'valores' }).lote.pegar('a', 'A10').rt, undefined);
});
test('Pincel: leva o desenho da faixa, repete na maior, pula a linha do filtro e leva a cor por regra', () => {
  const c = livro(); c.abas.a.cf = [{ id: 'r', t: 'cell', op: 'gt', f1: '5', fx: 'A2:A2', e: { fundo: '#ff0000' } }]; const clip = tudo(O.passosCopiar(c, 'a', F(0, 0, 1, 1), null)), s = (l, k) => { const x = l.pegar('a', k); return !!(x && x.s && l.estilos[x.s].b); };
  const p = O.pincelar(c, 'a', clip, [F(9, 3, 9, 3)]); assert.deepEqual(p.areas, [F(9, 3, 10, 4)]); assert.equal(s(p.lote, 'D10'), true); assert.deepEqual(p.lote.outras['conteudo.abas.a.mesc'], ['A1:B1', 'F5:G6', 'D10:E10']); assert.match(JSON.stringify(p.lote.outras['conteudo.abas.a.cf']), /D11/);
  const g = O.pincelar(c, 'a', clip, [F(9, 3, 13, 4)]); assert.deepEqual(['D10', 'D11', 'D12', 'D14'].map((k) => s(g.lote, k)), [true, false, true, true]); assert.equal(v(g.lote, 'D1'), 10);
  const c2 = livro(); c2.abas.a.ocL = { 10: 1 }; c2.abas.a.ocF = { 10: 1 }; const um = tudo(O.passosCopiar(c2, 'a', F(0, 0, 0, 0), null)), q = O.pincelar(c2, 'a', um, [F(9, 3, 11, 3)]); assert.deepEqual(['D10', 'D11', 'D12'].map((k) => s(q.lote, k)), [true, false, true]);
});
