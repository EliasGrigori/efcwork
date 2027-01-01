/* v0.6.322: a tabela do Word com o texto em volta: a leitura do tblpPr e as contas do lugar, sem tela. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { ladoDoTexto, lerTblp, presaNaFolha, xDaTabela, yNaFolha } from '../../src/documento/tabelaFlut.js'; import { paginar } from '../../src/documento/paginar.js';
const T = (a) => `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblpPr ${a}/><w:tblW w:w="0" w:type="auto"/></w:tblPr><w:tr/></w:tbl>`, pag = { largura: 595, altura: 842, esq: 70, dir: 70, cima: 71, baixo: 71, larguraPag: 595 };
test('lê só o tblpPr da própria tabela', () => {
  const t = lerTblp(T('w:leftFromText="141" w:rightFromText="200" w:vertAnchor="text" w:tblpY="900"')); assert.equal(t.y, 45); assert.equal(t.dist.r, 10); assert.equal(t.hv, 'text'); assert.equal(presaNaFolha(t), false);
  assert.equal(lerTblp('<w:tbl><w:tblPr><w:tblW w:w="0"/></w:tblPr><w:tr><w:tc>' + T('w:tblpX="1"') + '</w:tc></w:tr></w:tbl>'), null, 'o da tabela de dentro não conta'); assert.equal(presaNaFolha(lerTblp(T('w:tblpY="1"'))), true, 'sem vertAnchor vale a margem');
});
test('o lugar: margem, folha, direita, centro', () => {
  const x = (a) => xDaTabela(lerTblp(T(a)), 100, 455, pag); assert.equal(x('w:horzAnchor="margin" w:tblpXSpec="right"'), 355); assert.equal(x('w:horzAnchor="margin" w:tblpXSpec="center"'), 177.5); assert.equal(x('w:horzAnchor="page" w:tblpX="2000"'), 30); assert.equal(x('w:tblpX="1000"'), 50);
  assert.equal(yNaFolha(lerTblp(T('w:vertAnchor="page" w:tblpY="2000"')), 50, pag), 100); assert.equal(yNaFolha(lerTblp(T('w:vertAnchor="margin" w:tblpYSpec="bottom"')), 50, pag), 721);
  assert.deepEqual(ladoDoTexto(0, 200, 455, { l: 7, r: 7 }), { lado: 'left', cheia: false }); assert.deepEqual(ladoDoTexto(255, 200, 455, { l: 7, r: 7 }), { lado: 'right', cheia: false }); assert.equal(ladoDoTexto(20, 420, 455, { l: 0, r: 0 }).cheia, true);
});
test('na conta das folhas a tabela solta vai com o parágrafo dela e não ocupa linha', () => {
  const p = (i, n) => ({ i, tipo: 'p', f: {}, antes: 0, depois: 0, linhas: Array.from({ length: n }, () => ({ altura: 10 })) }), t = { i: 1, tipo: 'tabela', linhas: [{ altura: 0 }], antes: 0, depois: 0, solta: { y: 0, alto: 40 } };
  assert.deepEqual(paginar([p(0, 3), t, p(2, 5)], 100).map((f) => f.map((x) => [x.bloco, x.y])), [[[0, 0], [1, 30], [2, 30]]]); assert.deepEqual(paginar([p(0, 7), t, p(2, 5)], 100).map((f) => f.map((x) => [x.bloco, x.y])), [[[0, 0]], [[1, 0], [2, 0]]]);
});
