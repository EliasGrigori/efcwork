/* v0.6.293: tabela torta, imagem no cabeçalho (ligações da parte) e controle que ocupa parágrafos. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { comandoTabela } from '../../src/documento/comandosTabela.js';
import { figurasNaParte, limparDePassagem } from '../../src/documento/imagemCabecalho.js';
import { daParaEscrever } from '../../src/documento/controlesBase.js';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', doc = (x) => lerCorpo(`<w:document ${NS}><w:body>${x}</w:body></w:document>`);
const tc = (t, n = 1, w = 1000) => `<w:tc><w:tcPr><w:tcW w:w="${w * n}" w:type="dxa"/>${n > 1 ? `<w:gridSpan w:val="${n}"/>` : ''}</w:tcPr><w:p><w:r><w:t>${t}</w:t></w:r></w:p></w:tc>`;
const abre = (x, k) => { const c = doc(x), d = paraPm(c); let st = EditorState.create({ doc: d }); const cs = []; d.descendants((n, p) => { if (n.type.name === 'celula') cs.push(p); }); st = st.apply(st.tr.setSelection(TextSelection.create(d, cs[k] + 2))); return { st, xml: (s) => dePm(s.doc, c).blocos.map((b) => b.bruto).join('') }; };
const T = `<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="1000"/><w:gridCol w:w="1000"/><w:gridCol w:w="1000"/></w:tblGrid><w:tr>${tc('A')}${tc('B')}${tc('C')}</w:tr><w:tr><w:trPr><w:gridBefore w:val="1"/><w:wBefore w:w="1000" w:type="dxa"/></w:trPr>${tc('D')}${tc('E')}</w:tr><w:tr>${tc('F', 2)}</w:tr></w:tbl><w:p/>`;
test('tabela com linha que começa depois ou acaba antes: as operações funcionam e o vão fica no lugar', () => {
  const a = abre(T, 3), x = a.xml(a.st.apply(comandoTabela(a.st, 'tabelaDoc.inserirAbaixo').tr)); assert.equal((x.match(/<w:tr[ >]/g) || []).length, 4); assert.equal((x.match(/<w:gridBefore w:val="1"\/>/g) || []).length, 2);
  const y = a.xml(a.st.apply(comandoTabela(a.st, 'tabelaDoc.inserirEsquerda').tr)); assert.equal((y.match(/<w:gridCol\b/g) || []).length, 4); assert.match(y, /<w:gridBefore w:val="1"\/>/); assert.match(y, /<w:gridAfter w:val="1"\/>/);
  const b = abre(T, 0), z = b.xml(b.st.apply(comandoTabela(b.st, 'tabelaDoc.excluir', 'colunas').tr)); assert.ok(!/gridBefore|>A</.test(z) && />D</.test(z) && />F</.test(z));
  const s = a.xml(a.st.apply(comandoTabela(a.st, 'tabelaDoc.sombrear', '#ff0000').tr)); assert.match(s, /<w:gridBefore w:val="1"\/><w:wBefore/); assert.equal((s.match(/w:fill="ff0000"/gi) || []).length, 1);
});
test('linha mais comprida que a grade: a grade cresce', () => { const a = abre(`<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="1000"/></w:tblGrid><w:tr>${tc('A')}${tc('B', 1, 700)}</w:tr></w:tbl><w:p/>`, 1), x = a.xml(a.st.apply(comandoTabela(a.st, 'tabelaDoc.inserirAbaixo').tr)); assert.match(x, /<w:gridCol w:w="1000"\/><w:gridCol w:w="700"\/>/); });
test('imagem no cabeçalho: a ligação vai para a parte, sem repetir, e a de passagem some', () => {
  const R = 'word/_rels/document.xml.rels', ps = [{ nome: R, texto: '<Relationships><Relationship Id="rId1" Type="x" Target="styles.xml"/><Relationship Id="rIdCab1" Type="t/image" Target="media/imagem1.png"/><Relationship Id="rIdCab2" Type="t/image" Target="media/imagem2.png"/></Relationships>' }, { nome: 'word/media/imagem1.png', b64: 'a' }, { nome: 'word/media/imagem2.png', b64: 'b' }];
  const um = figurasNaParte(ps, 'word/header1.xml', '<a:blip r:embed="rIdCab1"/>'); assert.equal(um.dentro, '<a:blip r:embed="rIdFig1"/>'); const dois = figurasNaParte(um.partes, 'word/header1.xml', '<a:blip r:embed="rIdCab1"/>'); assert.equal(dois.dentro, um.dentro); assert.equal(dois.partes.find((p) => p.nome === 'word/_rels/header1.xml.rels').texto.match(/<Relationship /g).length, 1);
  const f = limparDePassagem(dois.partes); assert.ok(!/rIdCab/.test(f.find((p) => p.nome === R).texto)); assert.deepEqual(f.filter((p) => /media/.test(p.nome)).map((p) => p.nome), ['word/media/imagem1.png']); assert.equal(limparDePassagem(f), f);
});
test('qual controle dá para escrever na folha', () => {
  const s = (pr, m = '<w:p/>') => `<w:sdt><w:sdtPr>${pr}</w:sdtPr><w:sdtContent>${m}</w:sdtContent></w:sdt>`;
  assert.deepEqual([s(''), s('<w:text/>'), s('<w:docPartObj><w:docPartGallery w:val="Cover Pages"/></w:docPartObj>'), s('<w:docPartObj><w:docPartGallery w:val="Table of Contents"/></w:docPartObj>'), s('<w:lock w:val="contentLocked"/>'), s('<w:date/>')].map(daParaEscrever), [true, true, true, false, false, false]);
});
