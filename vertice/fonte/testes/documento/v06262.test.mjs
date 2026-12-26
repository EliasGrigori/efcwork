/* Testes da v0.6.262: documento de centenas de páginas sem travar. As contas novas são mais rápidas e têm de dar exatamente o mesmo
   resultado das de antes. Falha na v0.6.261 (os arquivos não existiam). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Decoration, DecorationSet } from 'prosemirror-view';
import { EditorState } from 'prosemirror-state';
import { esquema, paraPm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { criarDecos } from '../../src/documento/decoRapida.js';
import { comSinal } from '../../src/documento/blocosCom.js';
import { camposDoDoc } from '../../src/documento/camposCodigo.js';
import { listaAlteracoes } from '../../src/documento/alteracoesVista.js';
import { criarAdiador, PESADO, TETO } from '../../src/documento/adiarFolhas.js';
import { secaoDoBloco, todasAsSecoes } from '../../src/documento/secoes.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const docDe = (corpo) => paraPm(lerCorpo(`<w:document ${W}><w:body>${corpo}<w:sectPr/></w:body></w:document>`), esquema);
const P = (t, pPr = '') => `<w:p>${pPr}<w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;
const TAB = '<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="2000"/><w:gridCol w:w="2000"/></w:tblGrid><w:tr><w:tc><w:p><w:r><w:t>Caixas</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Peso</w:t></w:r></w:p></w:tc></w:tr></w:tbl>';
const INS = '<w:p><w:r><w:t>Antes </w:t></w:r><w:ins w:id="7" w:author="Ana Teste" w:date="2026-12-25T10:00:00Z"><w:r><w:t>entrou</w:t></w:r></w:ins><w:r><w:t> fim</w:t></w:r></w:p>';
const CAMPO = '<w:p><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>3</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p>';
const grande = () => docDe(Array.from({ length: 120 }, (_, i) => (i % 17 === 5 ? TAB : i % 31 === 8 ? INS : i % 29 === 9 ? CAMPO : i === 60 ? P('Seção', '<w:pPr><w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:pPr>') : P('Parágrafo ' + i + ' da conferência'))).join(''));
const igual = (a, b, onde) => { assert.ok(a.eq(b), onde + ': conjunto diferente'); assert.ok(b.eq(a), onde + ': conjunto diferente'); };

test('v0.6.262: criarDecos dá o mesmo conjunto do DecorationSet.create (nó, texto, marca, dentro e fora de tabela, inválidos)', () => {
  const doc = grande(), l = [], q = Decoration;
  doc.forEach((n, pos, i) => {
    l.push(q.node(pos, pos + n.nodeSize, { style: 'margin-top:' + i + 'pt' }));
    if (i % 9 === 0) l.push(q.widget(pos, null, { side: -1, key: 'b' + i }));
    if (n.type.name === 'paragrafo' && n.content.size > 4) { l.push(q.inline(pos + 1, pos + 4, { class: 'a' + i })); if (i % 7 === 0) l.push(q.widget(pos + 3, null, { key: 'w' + i })); }
    if (n.type.name !== 'paragrafo') n.descendants((f, p) => { if (f.type.name === 'paragrafo') l.push(q.node(pos + 1 + p, pos + 1 + p + f.nodeSize, { class: 'cel' })); });
  });
  const f = doc.child(3), a = (() => { let p = 0; for (let i = 0; i < 3; i++) p += doc.child(i).nodeSize; return p; })();
  l.push(q.node(a, a + f.nodeSize - 1, { class: 'invalido' }), q.inline(a + 2, a + f.nodeSize + 5, { class: 'atravessa' }), q.widget(doc.content.size, null, { key: 'fim' }));
  igual(criarDecos(doc, l.slice()), DecorationSet.create(doc, l.slice()), 'em ordem');
  const baralho = l.map((d, i) => [(i * 7919) % 10007, d]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  assert.deepEqual(criarDecos(doc, baralho.slice()).find().map((d) => [d.from, d.to]).sort(), DecorationSet.create(doc, baralho.slice()).find().map((d) => [d.from, d.to]).sort(), 'fora de ordem');
});

test('v0.6.262: o enfeite de cada parágrafo (forChild) continua certo, também quando um enfeite de texto atravessa parágrafos', () => {
  const doc = grande(), pos = []; doc.forEach((n, p) => pos.push([n, p]));
  const base = pos.map(([n, p]) => Decoration.node(p, p + n.nodeSize, { class: 'n' })), dentro = pos.filter(([n]) => n.type.name === 'paragrafo' && n.content.size > 4).map(([, p]) => Decoration.inline(p + 1, p + 4, { class: 'i' }));
  const s = criarDecos(doc, [...base, ...dentro]);
  for (const [n, p] of pos) assert.equal(s.forChild(p, n).find().length, n.type.name === 'paragrafo' && n.content.size > 4 ? 1 : 0, 'em ' + p);
  const com = criarDecos(doc, [...base, Decoration.inline(pos[1][1] + 3, pos[3][1] + 4, { class: 'x' })]);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => com.forChild(pos[i][1], pos[i][0]).find().length), [0, 1, 1, 1, 0]);
});

test('v0.6.262: andar só pelos blocos que têm o que se procura dá o mesmo que varrer tudo', () => {
  const doc = grande(), anda = comSinal((n) => n.type.name === 'ilhaInline'), a = [], b = [];
  let pulados = 0; anda(doc, (n, p, pai) => { if (n.type.name === 'ilhaInline') a.push([p, pai.type.name]); return true; }, () => { pulados++; });
  doc.descendants((n, p, pai) => { if (n.type.name === 'ilhaInline') b.push([p, pai.type.name]); return true; });
  assert.ok(b.length > 3); assert.deepEqual(a, b); assert.ok(pulados > 90, 'pulou ' + pulados);
  assert.equal(camposDoDoc(doc).length, 4); assert.ok(camposDoDoc(doc).every((c) => c.instr === 'PAGE' && c.fim > c.ini));
  const r = listaAlteracoes(doc); assert.equal(r.length, 3); assert.ok(r.every((x) => x.tipo === 'ins' && x.texto === 'entrou' && doc.textBetween(x.de, x.ate) === 'entrou'));
  /* depois de escrever, o bloco novo é olhado de novo */
  const st = EditorState.create({ doc }), novo = st.apply(st.tr.delete(r[0].de, r[0].ate)); assert.equal(listaAlteracoes(novo.doc).length, 2);
});

test('v0.6.262: a seção de cada bloco sai da lista guardada, e a de um documento novo não é a do velho', () => {
  const doc = grande(), l = todasAsSecoes(doc); assert.equal(l.length, 2);
  assert.equal(secaoDoBloco(doc, 0).indice, l[0].indice); assert.equal(secaoDoBloco(doc, l[0].indice).indice, l[0].indice); assert.equal(secaoDoBloco(doc, l[0].indice + 1).indice, l[1].indice);
  const st = EditorState.create({ doc }), novo = st.apply(st.tr.delete(0, doc.child(0).nodeSize)).doc; assert.equal(secaoDoBloco(novo, 0).pos, l[0].pos - doc.child(0).nodeSize);
});

test('v0.6.262: no documento muito pesado as folhas esperam mais (com teto) e a barra pode atrasar só na digitação', () => {
  let t = 0; const ad = criarAdiador(() => {}, { relogio: () => t, agendar: () => 1, cancelar: () => {}, maximo: 1000 }), st = EditorState.create({ doc: docDe(P('Texto de teste.')) }), tr = () => st.tr.insertText('a', 3);
  ad.medir(() => { t += PESADO - 2; }); assert.equal(ad.pesado(tr()), false);
  ad.medir(() => { t += 100; }); assert.equal(ad.pesado(tr()), true); assert.equal(ad.pesado(st.tr.split(3)), false, 'Enter: na hora');
  assert.equal(ad.adiar(tr()), true); t += 2000; assert.equal(ad.adiar(tr()), true, 'antes refazia a cada 1 segundo'); t += 700; assert.equal(ad.adiar(tr()), false);
  ad.medir(() => { t += 5000; }); ad.adiar(tr()); t += TETO + 1; assert.equal(ad.adiar(tr()), false, 'nunca passa do teto');
});
