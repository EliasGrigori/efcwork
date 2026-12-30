/* v0.6.298: Controlar Alterações na ¶, na figura, na linha e na tabela. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Slice, Fragment } from 'prosemirror-model';
import { esquema as S } from '../../src/documento/esquema.js';
import { apagadoMarcado, tabelaMarcada, marcaPar, comMarcaPar, semMarcaPar, comMarcaLinha, marcaLinha, marcarConteudo } from '../../src/documento/estruturaControlada.js';
const R = { t: 'del', id: '9', autor: 'Ana', data: 'D' }, rev = (t, autor) => S.marks.revisao.create({ t, id: '1', autor, data: 'D' }), P = (t, pPr = '', ...m) => S.nodes.paragrafo.create({ pPr }, t ? S.text(t, m) : null), F = (...n) => Fragment.fromArray(n), tipo = S.marks.revisao;
const v = (frag) => { const o = []; frag.forEach((n) => { let s = ''; n.descendants((x) => { if (x.isText) s += (x.marks.map((m) => m.attrs.t).join('') || '-') + ':' + x.text + ' '; }); const m = n.type.name === 'paragrafo' ? marcaPar(n.attrs.pPr) : n.type.name === 'linha' ? marcaLinha(n.attrs.cabeca) : null; o.push(s.trim() + (m ? ' ¶' + m.t : '')); }); return o; };
test('a marca da ¶ entra e sai do pPr sem mexer no resto', () => { const p = '<w:pPr><w:jc w:val="center"/><w:rPr><w:b/></w:rPr></w:pPr>', x = comMarcaPar(p, R); assert.deepEqual(marcaPar(x), { t: 'del', autor: 'Ana', ins: false }); assert.match(x, /<w:rPr><w:del [^>]*\/><w:b\/><\/w:rPr>/); assert.equal(semMarcaPar(x), p); assert.equal(semMarcaPar(comMarcaPar('', R)), ''); assert.equal(marcaPar('<w:pPr><w:rPr><w:b/></w:rPr></w:pPr>'), null); });
test('juntar dois parágrafos: a ¶ do primeiro fica excluída', () => { const q = apagadoMarcado(new Slice(F(P(''), P('')), 1, 1), R, tipo); assert.deepEqual(marcaPar(q.par('')), { t: 'del', autor: 'Ana', ins: false }); assert.equal(q.itens.childCount, 2); });
test('juntar quando a ¶ é minha: junta de verdade', () => { const q = apagadoMarcado(new Slice(F(P('', comMarcaPar('', { ...R, t: 'ins' })), P('')), 1, 1), R, tipo); assert.equal(q.par(comMarcaPar('', { ...R, t: 'ins' })), ''); assert.equal(q.itens.childCount, 1); });
test('escolher do meio de um até o meio do terceiro', () => { const q = apagadoMarcado(new Slice(F(P('um'), P('dois', '', rev('ins', 'Ana')), P('três')), 1, 1), R, tipo); assert.equal(marcaPar(q.par('')).t, 'del'); assert.deepEqual(v(q.itens), ['del:um', ' ¶del', 'del:três']); });
test('figura apagada fica marcada; a que eu mesma pus some', () => { const g = (b, n) => S.nodes.ilhaInline.create({ bruto: b, nome: n }), f = marcarConteudo(F(g('<w:r><w:drawing/></w:r>', 'w:r'), g('<w:ins w:id="1" w:author="Ana" w:date="D"><w:r><w:drawing/></w:r></w:ins>', 'w:ins')), R, tipo); assert.equal(f.childCount, 1); assert.equal(f.firstChild.attrs.bruto, '<w:del w:id="9" w:author="Ana" w:date="D"><w:r><w:drawing/></w:r></w:del>'); });
const L = (...c) => S.nodes.linha.create(null, c.map((t) => S.nodes.celula.create(null, P(t)))), T = (...l) => S.nodes.tabela.create(null, l);
test('inserir linha marca só a linha; excluir devolve a linha riscada; coluna nova não marca a tabela toda', () => {
  const a = T(L('a', '1'), L('b', '2'), L('c', '3')); assert.deepEqual(v(tabelaMarcada(a, T(L('a', '1'), L('', ''), L('b', '2'), L('c', '3')), R, tipo).content), ['-:a -:1', ' ¶ins', '-:b -:2', '-:c -:3']);
  assert.deepEqual(v(tabelaMarcada(a, T(L('a', '1'), L('c', '3')), R, tipo).content), ['-:a -:1', 'del:b del:2 ¶del', '-:c -:3']); assert.equal(tabelaMarcada(a, T(L('a', '1', ''), L('b', '2', ''), L('c', '3', '')), R, tipo), null); assert.equal(tabelaMarcada(a, a, R, tipo), null);
  const minha = S.nodes.linha.create({ cabeca: comMarcaLinha('', { ...R, t: 'ins' }) }, L('x', 'y').content); assert.equal(tabelaMarcada(T(L('a', '1'), minha), T(L('a', '1')), R, tipo).childCount, 1);
});
