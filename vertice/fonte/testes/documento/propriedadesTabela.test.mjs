/* Documento · v0.6.122 (0.7.1f): Propriedades da Tabela e Excluir Células com deslocar, sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { tabelaDaSelecao } from '../../src/documento/comandosTabela.js';
import { infoPropriedades, aplicarPropriedades, deslocarCelulas } from '../../src/documento/propriedadesTabela.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (t) => `<w:p><w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;
const tc = (t) => `<w:tc><w:tcPr><w:tcW w:w="2835" w:type="dxa"/></w:tcPr>${p(t)}</w:tc>`;
const tbl = (ls) => `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr><w:tblGrid>${ls[0].map(() => '<w:gridCol w:w="2835"/>').join('')}</w:tblGrid>${ls.map((l) => `<w:tr>${l.map(tc).join('')}</w:tr>`).join('')}</w:tbl>`;
function abrir(ls) {
  const c = lerCorpo(`<w:document ${W}><w:body>${tbl(ls)}<w:p/><w:sectPr/></w:body></w:document>`);
  const st = EditorState.create({ doc: paraPm(c, esquema) });
  const cs = []; st.doc.descendants((n, pos) => { if (n.type.name === 'celula') cs.push(pos); });
  return { c, st, cs };
}
const em = (st, a, b = a) => st.apply(st.tr.setSelection(TextSelection.create(st.doc, a + 2, b + 2)));
const xml = (st, c) => dePm(st.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;
const linhas = (st) => { const o = []; st.doc.descendants((n) => { if (n.type.name === 'linha') o.push([]); if (n.type.name === 'celula') o[o.length - 1].push(n.textContent); }); return o.map((l) => l.join('|')); };
const T = [['A1', 'B1', 'C1'], ['A2', 'B2', 'C2'], ['A3', 'B3', 'C3']];

test('propriedades: o que a janela mostra de uma tabela nova', () => {
  const { st, cs } = abrir(T);
  const a = infoPropriedades(tabelaDaSelecao(em(st, cs[4])));
  assert.deepEqual({ ...a }, { largura: 15, jc: 'esquerda', recuo: 0, altura: 0, quebra: true, cabecalho: false, podeCabecalho: false, coluna: 5, vAlign: 't', titulo: '', descricao: '' });
});

test('propriedades: tudo num OK só (um passo), no XML do Word', () => {
  let { c, st, cs } = abrir(T);
  st = em(st, cs[0]);
  const antes = infoPropriedades(tabelaDaSelecao(st));
  const r = aplicarPropriedades(st, { ...antes, largura: 12, jc: 'centro', altura: 1, quebra: false, cabecalho: true, coluna: 3, vAlign: 'c', titulo: 'Cloro & pH', descricao: 'Registro "diário"' }, antes);
  assert.ok(r.tr && r.tr.docChanged);
  st = st.apply(r.tr);
  const x = xml(st, c);
  assert.match(x, /<w:jc w:val="center"\/>/); assert.match(x, /<w:tblCaption w:val="Cloro &amp; pH"\/>/); assert.match(x, /<w:tblDescription w:val="Registro &quot;diário&quot;"\/>/);
  assert.match(x, /<w:tr><w:trPr><w:cantSplit\/><w:trHeight w:val="567"\/><w:tblHeader\/><\/w:trPr>/);
  const g = [...x.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((m) => Number(m[1]));
  assert.equal(g[0], 1701); assert.equal(g.reduce((s, n) => s + n, 0), 6804 - 2268 + 1701); /* largura 12 cm e depois a 1ª coluna com 3 cm */
  assert.match(x.match(/<w:tc>[\s\S]*?<\/w:tc>/)[0], /<w:vAlign w:val="center"\/>/);
  const b = infoPropriedades(tabelaDaSelecao(st));
  assert.equal(b.titulo, 'Cloro & pH'); assert.equal(b.descricao, 'Registro "diário"'); assert.equal(b.quebra, false); assert.equal(b.cabecalho, true);
  /* nada mudou: nada a fazer */
  assert.deepEqual(aplicarPropriedades(st, b, b), {});
});

test('propriedades: recuo à esquerda e voltar ao alinhamento à esquerda', () => {
  let { c, st, cs } = abrir(T);
  st = em(st, cs[0]);
  let a = infoPropriedades(tabelaDaSelecao(st));
  st = st.apply(aplicarPropriedades(st, { ...a, recuo: 1.5 }, a).tr);
  assert.match(xml(st, c), /<w:tblInd w:w="851" w:type="dxa"\/>/);
  a = infoPropriedades(tabelaDaSelecao(st)); assert.equal(a.recuo, 1.5);
  st = st.apply(aplicarPropriedades(st, { ...a, recuo: 0 }, a).tr);
  assert.doesNotMatch(xml(st, c), /tblInd/);
});

test('excluir células: deslocar para a esquerda e para cima; a célula do fim fica vazia', () => {
  let { st, cs } = abrir(T);
  let r = deslocarCelulas(em(st, cs[3]), 'esquerda'); /* A2 */
  assert.deepEqual(linhas(st.apply(r.tr)), ['A1|B1|C1', 'B2|C2|', 'A3|B3|C3']);
  r = deslocarCelulas(em(st, cs[1], cs[4]), 'cima'); /* B1 até B2 */
  assert.deepEqual(linhas(st.apply(r.tr)), ['A1|B3|C1', 'A2||C2', 'A3||C3']);
  r = deslocarCelulas(em(st, cs[0], cs[1]), 'esquerda'); /* A1 e B1 */
  assert.deepEqual(linhas(st.apply(r.tr)), ['C1||', 'A2|B2|C2', 'A3|B3|C3']);
});

/* v0.6.123: a caneta das bordas (estilo, espessura, cor) */
import { comBordas } from '../../src/documento/estilosTabela.js';
test('caneta: Bordas com estilo, espessura e cor; sem caneta, a linha simples de ½ pt de antes', () => {
  assert.equal(comBordas('<w:tcPr></w:tcPr>', { top: true }, { val: 'dashed', sz: 12, cor: 'C00000' }), '<w:tcPr><w:tcBorders><w:top w:val="dashed" w:sz="12" w:space="0" w:color="C00000"/></w:tcBorders></w:tcPr>');
  assert.equal(comBordas('<w:tcPr></w:tcPr>', { left: true }), '<w:tcPr><w:tcBorders><w:left w:val="single" w:sz="4" w:space="0" w:color="auto"/></w:tcBorders></w:tcPr>');
  assert.match(comBordas('<w:tcPr></w:tcPr>', { top: true, bottom: 'nil' }, { val: 'double', sz: 6 }), /<w:top w:val="double" w:sz="6"[^>]*w:color="auto"\/><w:bottom w:val="nil"\/>/);
});
