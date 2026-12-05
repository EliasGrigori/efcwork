/* Vértice Docs v0.6.138 (0.7.2e): regras das seções e colunas (secoes.js) e do motor de colunas (colunas.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema } from '../../src/documento/esquema.js';
import * as S from '../../src/documento/secoes.js';
import { paginar } from '../../src/documento/paginar.js';
import { paginarSecoes, planoDoFluxo, infoSecoes } from '../../src/documento/colunas.js';

const SECT = '<w:sectPr><w:headerReference w:type="default" r:id="rId8"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>';

test('secoesDoCorpo: o parágrafo com sectPr fecha a seção; a última é a do fim do corpo', () => {
  const b = [{ tipo: 'p', pPr: '' }, { tipo: 'p', pPr: '<w:pPr><w:sectPr><w:type w:val="continuous"/></w:sectPr></w:pPr>' }, { tipo: 'p', pPr: '' }, { tipo: 'ilha', nome: 'w:sectPr', bruto: SECT }];
  const s = S.secoesDoCorpo(b);
  assert.equal(s.length, 2);
  assert.deepEqual([s[0].ini, s[0].fim, s[1].ini, s[1].fim], [0, 1, 2, 3]);
  assert.equal(S.tipoDaSecao(s[0].sect), 'continuous');
  assert.equal(S.tipoDaSecao(s[1].sect), 'nextPage');
});

test('lerColunas: iguais (largura e lugar de cada uma), com linha, e de larguras diferentes', () => {
  const d = S.lerColunas('<w:sectPr><w:cols w:num="2" w:space="708"/></w:sectPr>', 425.2);
  assert.equal(d.num, 2); assert.equal(d.espaco, 35.4);
  assert.equal(d.w[0], 194.9); assert.equal(d.x[1], 230.3);
  const t = S.lerColunas('<w:sectPr><w:cols w:num="3" w:sep="1" w:space="708"/></w:sectPr>', 425.2);
  assert.equal(t.num, 3); assert.ok(t.linha);
  const e = S.lerColunas('<w:sectPr><w:cols w:num="2" w:space="708" w:equalWidth="0"><w:col w:w="2338" w:space="708"/><w:col w:w="5458"/></w:cols></w:sectPr>', 425.2);
  assert.ok(!e.iguais); assert.equal(e.w[0], 116.9); assert.equal(e.w[1], 272.9); assert.equal(e.x[1], 152.3);
  assert.equal(S.lerColunas('<w:sectPr/>', 400).num, 1);
});

test('xmlColunas e colunasProntas: o XML do Word (uma coluna sem w:num; Esquerda com w:equalWidth="0")', () => {
  assert.equal(S.xmlColunas({ num: 1, espaco: 708 }), '<w:cols w:space="708"/>');
  assert.equal(S.xmlColunas({ num: 2, espaco: 708, linha: true }), '<w:cols w:num="2" w:sep="1" w:space="708"/>');
  const esq = S.colunasProntas('esquerda', 8504);
  assert.equal(S.xmlColunas(esq), '<w:cols w:num="2" w:space="708" w:equalWidth="0"><w:col w:w="2339" w:space="708"/><w:col w:w="5457"/></w:cols>');
  assert.equal(S.qualPronta(S.comColunas(SECT, esq), 8504), 'esquerda');
  assert.equal(S.qualPronta(S.comColunas(SECT, S.colunasProntas('tres', 8504)), 8504), 'tres');
  /* o w:cols fica no lugar que o Word pede (depois do pgMar) */
  assert.match(S.comColunas(SECT, { num: 2, espaco: 708 }), /<w:pgMar [^>]*\/><w:cols w:num="2" w:space="708"\/><\/w:sectPr>$/);
});

const doc = (textos, sect = SECT) => esquema.nodes.doc.create(null, [...textos.map((t) => esquema.nodes.paragrafo.create(null, t ? [esquema.text(t)] : [])), esquema.nodes.ilhaBloco.create({ bruto: sect, nome: 'w:sectPr' })]);
const comCursor = (d, pos) => EditorState.create({ doc: d, selection: TextSelection.create(d, pos) });

test('quebraDeSecao: divide o parágrafo; a parte de cima fecha uma seção com a cópia da de agora; a de baixo começa do jeito pedido', () => {
  const st = comCursor(doc(['Título do POP', 'corpo']), 7);
  const tr = S.quebraDeSecao(st, esquema, 'continuous');
  const d2 = tr.doc;
  assert.equal(d2.childCount, 4);
  assert.equal(d2.child(0).textContent, 'Título');
  const s1 = S.sectDoPPr(d2.child(0).attrs.pPr);
  assert.match(s1, /<w:headerReference/); assert.doesNotMatch(s1, /<w:type/);
  assert.equal(d2.child(1).textContent, ' do POP');
  assert.match(d2.child(3).attrs.bruto, /<w:headerReference [^>]*\/><w:type w:val="continuous"\/><w:pgSz/);
  assert.equal(S.todasAsSecoes(d2).length, 2);
});

test('quebraDeSecao no parágrafo que já fecha uma seção: a de cima fica com o tipo dela e a de baixo com o novo', () => {
  const sec = '<w:sectPr><w:type w:val="continuous"/><w:cols w:num="2" w:space="708"/></w:sectPr>';
  const d = esquema.nodes.doc.create(null, [esquema.nodes.paragrafo.create({ pPr: `<w:pPr>${sec}</w:pPr>` }, [esquema.text('abcdef')]), esquema.nodes.paragrafo.create(null, [esquema.text('x')]), esquema.nodes.ilhaBloco.create({ bruto: SECT, nome: 'w:sectPr' })]);
  const tr = S.quebraDeSecao(comCursor(d, 4), esquema, 'oddPage');
  assert.match(S.sectDoPPr(tr.doc.child(0).attrs.pPr), /continuous/);
  assert.match(S.sectDoPPr(tr.doc.child(1).attrs.pPr), /<w:type w:val="oddPage"\/><w:cols w:num="2"/);
  assert.equal(S.todasAsSecoes(tr.doc).length, 3);
});

test('quebraDeColuna e quebraDeTexto: o XML do Word; colunasNaSecao muda só a seção do cursor', () => {
  const st = comCursor(doc(['abc', 'def']), 4);
  const tr = S.quebraDeColuna(st, esquema);
  assert.equal(tr.doc.child(0).lastChild.attrs.bruto, '<w:r><w:br w:type="column"/></w:r>');
  assert.ok(S.ehQuebraColuna(tr.doc.child(0).lastChild));
  const t2 = S.quebraDeTexto(comCursor(doc(['abc']), 2), esquema);
  assert.equal(t2.doc.child(0).child(1).attrs.bruto, '<w:r><w:br w:type="textWrapping" w:clear="all"/></w:r>');
  /* duas seções: colunas só na de baixo */
  const d = S.quebraDeSecao(comCursor(doc(['título', 'corpo']), 7), esquema, 'continuous').doc;
  const pos = d.child(0).nodeSize + d.child(1).nodeSize + 2;
  const tr3 = S.colunasNaSecao(comCursor(d, pos), { num: 2, espaco: 708 });
  const ss = S.todasAsSecoes(tr3.doc);
  assert.match(ss[0].sect, /<w:cols w:space="708"\/>/);
  assert.match(ss[1].sect, /<w:cols w:num="2" w:space="708"\/>/);
});

test('tirarQuebraSecao: a quebra some e fica uma seção só', () => {
  const d = S.quebraDeSecao(comCursor(doc(['título', 'corpo']), 7), esquema, 'nextPage').doc;
  const tr = S.tirarQuebraSecao(EditorState.create({ doc: d }).tr, 0, d.child(0));
  assert.equal(S.todasAsSecoes(tr.doc).length, 1);
});

/* medidas de mentira: cada bloco com n linhas de 14 pt e 8 pt depois */
const md = (lista) => lista.map((n, i) => ({ i, tipo: 'p', f: { estilo: 'Normal', viuvas: true }, linhas: Array.from({ length: n }, (_, k) => ({ topo: k * 14, altura: 14 })), antes: 0, depois: 8 }));
const umaCol = (n) => ({ secaoDe: Array(n).fill(0), secoes: [{ tipo: 'nextPage', cols: { num: 1, x: [0], w: [400], linha: false } }] });

test('paginarSecoes com uma seção e uma coluna reparte igual ao paginar() de sempre', () => {
  for (const lista of [[3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3], [1, 12, 2, 40, 5, 1, 1, 30, 3], [70, 2]]) {
    const m = md(lista), a = paginar(m, 300), b = paginarSecoes(m, 300, {}, umaCol(m.length));
    assert.deepEqual(b.map((f) => f.map((p) => [p.bloco, p.de, p.ate, p.y, p.vao])), a.map((f) => f.map((p) => [p.bloco, p.de, p.ate, p.y, p.vao])));
  }
});

const duasCol = (n, extra = {}) => ({ secaoDe: Array(n).fill(0), secoes: [{ tipo: 'nextPage', cols: { num: 2, x: [0, 210], w: [190, 190], linha: true }, ...extra }] });
test('duas colunas: enche a 1ª, passa para o alto da 2ª, depois a folha seguinte; as linhas entre as colunas', () => {
  const m = md(Array(12).fill(3)), f = paginarSecoes(m, 200, {}, duasCol(12));
  assert.equal(f.length, 2);
  assert.ok(f[0].some((p) => p.col === 1 && p.y < 1));
  assert.deepEqual([...new Set(f[0].map((p) => p.x))], [0, 210]);
  assert.equal(f.linhas[0].length, 1); assert.equal(f.linhas[0][0].x, 200);
});

test('quebra de coluna, quebra de seção Contínua (equilibra as colunas) e Página Ímpar (folha em branco)', () => {
  const m = md([2, 2, 2, 2, 2, 2]);
  m[0].quebraCol = true;
  const f = paginarSecoes(m, 300, {}, duasCol(6));
  assert.equal(f[0][1].col, 1); assert.equal(f[0][1].y, 0);
  /* Contínua: 1 coluna (bloco 0), 2 colunas (blocos 1 a 4, equilibradas), 1 coluna (bloco 5), na mesma folha */
  const m2 = md([1, 2, 2, 2, 2, 1]);
  const info = { secaoDe: [0, 1, 1, 1, 1, 2], secoes: [{ tipo: 'nextPage', cols: { num: 1, x: [0], w: [400] } }, { tipo: 'continuous', cols: { num: 2, x: [0, 210], w: [190, 190] } }, { tipo: 'continuous', cols: { num: 1, x: [0], w: [400] } }] };
  const g = paginarSecoes(m2, 600, {}, info);
  assert.equal(g.length, 1);
  const c0 = g[0].filter((p) => p.sec === 1 && p.col === 0).length, c1 = g[0].filter((p) => p.sec === 1 && p.col === 1).length;
  assert.equal(c0, 2); assert.equal(c1, 2);
  const ult = g[0][g[0].length - 1];
  assert.ok(ult.y < 100 && ult.y > 40, String(ult.y));
  /* Página Ímpar depois de uma seção de 1 folha: a 2ª folha fica em branco */
  const info3 = { secaoDe: [0, 1], secoes: [{ tipo: 'nextPage', cols: { num: 1, x: [0], w: [400] } }, { tipo: 'oddPage', cols: { num: 1, x: [0], w: [400] } }] };
  const h = paginarSecoes(md([2, 2]), 300, {}, info3);
  assert.equal(h.length, 3); assert.equal(h[1].length, 0);
});

test('planoDoFluxo: a 2ª coluna sobe (margem negativa) e o resto do parágrafo que passou de coluna anda dx e dy', () => {
  const m = md([5, 5]), f = paginarSecoes(m, 50, {}, duasCol(2));
  const pl = planoDoFluxo(f, m, { alturaPag: 200, vaoFolhas: 18 });
  const cauda = [...pl.plano.values()].find((x) => x.cauda);
  assert.ok(cauda && cauda.dx === 210 && cauda.dy < 0, JSON.stringify([...pl.plano.entries()]));
});

test('infoSecoes: precisa do motor de colunas com mais de uma seção, colunas ou quebra de coluna', () => {
  const ler = { secoesDoCorpo: S.secoesDoCorpo, tipoDaSecao: S.tipoDaSecao, lerColunas: S.lerColunas };
  assert.equal(infoSecoes([{ tipo: 'p', pPr: '', itens: [] }, { tipo: 'ilha', nome: 'w:sectPr', bruto: SECT }], 425, ler).multi, false);
  assert.equal(infoSecoes([{ tipo: 'p', pPr: '', itens: [{ tipo: 'ilha', bruto: '<w:r><w:br w:type="column"/></w:r>' }] }, { tipo: 'ilha', nome: 'w:sectPr', bruto: SECT }], 425, ler).multi, true);
});

/* v0.6.139 (0.7.2f): seções diferentes */
import { parteEfetiva, vinculada, folhasDasSecoes } from '../../src/documento/secoesFolhas.js';
const RELS = '<Relationships><Relationship Id="rId8" Target="header1.xml"/><Relationship Id="rId9" Target="header2.xml"/></Relationships>';
test('parteEfetiva e vinculada: a seção sem referência usa o cabeçalho da de cima (Vincular ao Anterior)', () => {
  const s0 = '<w:sectPr><w:headerReference w:type="default" r:id="rId8"/></w:sectPr>', s1 = '<w:sectPr/>', s2 = '<w:sectPr><w:headerReference w:type="default" r:id="rId9"/></w:sectPr>';
  assert.deepEqual(parteEfetiva([s0, s1, s2], 1, RELS, 'header', 'default'), { nome: 'word/header1.xml', de: 0 });
  assert.deepEqual(parteEfetiva([s0, s1, s2], 2, RELS, 'header', 'default'), { nome: 'word/header2.xml', de: 2 });
  assert.equal(parteEfetiva([s0, s1], 1, RELS, 'footer', 'default').nome, '');
  assert.ok(vinculada([s0, s1, s2], 1, RELS, 'header', 'default'));
  assert.ok(!vinculada([s0, s1, s2], 2, RELS, 'header', 'default'));
  assert.ok(!vinculada([s0], 0, RELS, 'header', 'default'));
});
test('folhasDasSecoes: folhas de tamanhos diferentes uma embaixo da outra, centralizadas; a numeração recomeça na seção com início', () => {
  const g = (w, h, inicio = null, primeira = false) => ({ pag: { largura: w, altura: h }, numeracao: { fmt: 'decimal', inicio }, primeira, papel: w + 'x' + h });
  const r = folhasDasSecoes([0, 0, 1, 1], [g(595, 842), g(842, 595, 1, true)], 18, false);
  assert.equal(r.largura, 842);
  assert.deepEqual(r.lista.map((f) => [f.top, f.left, f.numero, f.kind]), [[0, 123.5, 1, 'default'], [860, 123.5, 2, 'default'], [1720, 0, 1, 'first'], [2333, 0, 2, 'default']]);
  assert.equal(r.altura, 2928); assert.equal(r.primeiraDe.get(1), 2);
});
