/* Documento · v0.6.107 (4ª parte da v0.7.0): localizar, link, maiúsculas e teclado, sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { acharTodos } from '../../src/documento/buscaDoc.js';
import * as Ed from '../../src/documento/edicaoDoc.js';
import { textoVisivel } from '../../src/documento/docx/xmlBruto.js';
import { lerEstilos } from '../../src/documento/estilos.js';
import { paraPm, dePm, esquema } from '../../src/documento/esquema.js';
import { documentoEmBranco, parteTexto } from '../../src/documento/conteudo.js';

function estadoCom(textos) {
  const c = documentoEmBranco();
  c.corpo.blocos = [...textos.map((t) => ({ tipo: 'p', abre: '<w:p>', pPr: '', itens: [{ tipo: 'texto', texto: t, rPr: '' }], bruto: '', assin: '' })), c.corpo.blocos[1]];
  const E = lerEstilos({ estilos: parteTexto(c, 'word/styles.xml') });
  return { c, st: EditorState.create({ doc: paraPm(c.corpo, esquema, E) }) };
}

test('localizar: com e sem diferenciar maiúsculas, e palavra inteira', () => {
  const { st } = estadoCom(['A água e a Água.', 'aguaceiro e água']);
  assert.equal(acharTodos(st.doc, 'água').length, 3);
  assert.equal(acharTodos(st.doc, 'água', { caso: true }).length, 2);
  assert.equal(acharTodos(st.doc, 'agua').length, 1);
  assert.equal(acharTodos(st.doc, 'agua', { palavra: true }).length, 0);
  const [a] = acharTodos(st.doc, 'água');
  assert.equal(st.doc.textBetween(a.de, a.ate), 'água');
});

test('link: endereço sem http vira https, e-mail vira mailto; a ligação é reaproveitada e escapa as aspas', () => {
  assert.equal(Ed.normalizarEndereco('exemplo.com.br'), 'https://exemplo.com.br');
  assert.equal(Ed.normalizarEndereco('nome@exemplo.com'), 'mailto:nome@exemplo.com');
  const rels = '<Relationships><Relationship Id="rId3" Type="x" Target="styles.xml"/></Relationships>';
  const a = Ed.garantirRelLink(rels, 'https://exemplo.com.br/?a=1&b="2"');
  assert.equal(a.id, 'rId4');
  assert.match(a.xml, /Target="https:\/\/exemplo.com.br\/\?a=1&amp;b=&quot;2&quot;" TargetMode="External"/);
  assert.equal(Ed.garantirRelLink(a.xml, 'https://exemplo.com.br/?a=1&b="2"').id, 'rId4');
  assert.equal(Ed.enderecoDoLink('<w:hyperlink r:id="rId4"><w:r><w:t>x</w:t></w:r></w:hyperlink>', a.xml), 'https://exemplo.com.br/?a=1&b="2"');
  const est = Ed.garantirEstiloLink('<w:styles></w:styles>');
  assert.equal(est.id, 'Hyperlink');
  assert.match(est.xml, /w:type="character" w:styleId="Hyperlink"/);
  assert.equal(Ed.garantirEstiloLink(est.xml).xml, est.xml);
});

test('maiúsculas e minúsculas: frase, MAIÚSCULAS, Cada Palavra e o ciclo do Shift+F3', () => {
  assert.equal(Ed.CAIXAS.frase('o POP. a água'), 'O pop. A água');
  assert.equal(Ed.CAIXAS.palavras('água tratada do poço'), 'Água Tratada Do Poço');
  assert.deepEqual(['abc', 'ABC', 'Abc'].map(Ed.proximaCaixa), ['maiusculas', 'palavras', 'minusculas']);
  const { c, st } = estadoCom(['água limpa']);
  const s = st.apply(Ed.mudarCaixa(st.apply(st.tr.setSelection(TextSelection.create(st.doc, 1, 11))), 'maiusculas'));
  assert.equal(dePm(s.doc, c.corpo).blocos[0].itens[0].texto, 'ÁGUA LIMPA');
});

test('teclado: Shift+Enter grava <w:br/>; o Word com <w:br/> mostra a linha nova; Alt+Shift+↓ troca os parágrafos', () => {
  const { c, st } = estadoCom(['um', 'dois']);
  const s = st.apply(Ed.quebraDeLinha(st.apply(st.tr.setSelection(TextSelection.create(st.doc, 2)))));
  assert.equal(dePm(s.doc, c.corpo).blocos[0].itens.map((i) => (i.tipo === 'ilha' ? i.bruto : i.texto)).join('|'), 'u|' + Ed.QUEBRA_LINHA_XML + '|m');
  assert.equal(textoVisivel('<w:r><w:t>a</w:t><w:br/><w:t>b</w:t></w:r>'), 'a\nb');
  assert.equal(textoVisivel('<w:r><w:br w:type="page"/></w:r>'), '');
  const m = st.apply(Ed.moverParagrafo(st.apply(st.tr.setSelection(TextSelection.create(st.doc, 2))), 1));
  assert.deepEqual(dePm(m.doc, c.corpo).blocos.slice(0, 2).map((b) => b.itens[0].texto), ['dois', 'um']);
  assert.equal(Ed.moverParagrafo(m.apply(m.tr.setSelection(TextSelection.create(m.doc, m.doc.child(0).nodeSize + 2))), 1), null);
});
