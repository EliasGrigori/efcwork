/* v0.6.275 (0.8.71): arrastar a borda da tabela: as contas da coluna e da linha, no arquivo do Word. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { moverColuna, mudarLinha } from '../../src/documento/arrastarTabela.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const cel = (t, w, extra = '') => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${extra}</w:tcPr><w:p><w:r><w:rPr><w:b/></w:rPr><w:t>${t}</w:t></w:r></w:p></w:tc>`;
const TAB = `<w:tbl><w:tblPr><w:tblW w:w="6000" w:type="dxa"/><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid><w:gridCol w:w="2000"/><w:gridCol w:w="2000"/><w:gridCol w:w="2000"/></w:tblGrid><w:tr>${cel('A', 2000)}${cel('BC', 4000, '<w:gridSpan w:val="2"/>')}</w:tr><w:tr><w:trPr><w:trHeight w:val="400" w:hRule="exact"/></w:trPr>${cel('D', 2000)}${cel('E', 2000)}${cel('F', 2000)}</w:tr></w:tbl>`;
function abrir() { const c = lerCorpo(`<w:document ${W}><w:body><w:p/>${TAB}<w:p/><w:sectPr/></w:body></w:document>`); let pos = -1; const st = EditorState.create({ doc: paraPm(c, esquema) }); st.doc.descendants((n, p) => { if (n.type.name === 'tabela' && pos < 0) pos = p; }); return { c, st, pos }; }
const xml = (st, c) => dePm(st.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;
const grade = (x) => [...x.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((m) => +m[1]), tcw = (x) => [...x.matchAll(/<w:tcW w:w="(\d+)"/g)].map((m) => +m[1]);

test('a borda de dentro divide o espaço; a tabela fica do mesmo tamanho e o texto não muda', () => {
  const { c, st, pos } = abrir(), r = moverColuna(st, pos, 0, 500), x = xml(st.apply(r.tr), c);
  assert.deepEqual(grade(x), [2500, 1500, 2000]); assert.deepEqual(tcw(x), [2500, 3500, 2500, 1500, 2000]); assert.match(x, /<w:tblW w:w="6000"/); assert.deepEqual([...x.matchAll(/<w:t>(\w+)</g)].map((m) => m[1]), ['A', 'BC', 'D', 'E', 'F']); assert.equal((x.match(/<w:b\/>/g) || []).length, 5);
});
test('com Shift, e na última borda, a tabela cresce', () => {
  const { c, st, pos } = abrir(); assert.deepEqual(grade(xml(st.apply(moverColuna(st, pos, 0, 300, true).tr), c)), [2300, 2000, 2000]);
  const x = xml(st.apply(moverColuna(st, pos, 2, -700).tr), c); assert.deepEqual(grade(x), [2000, 2000, 1300]); assert.match(x, /<w:tblW w:w="5300"/);
});
test('a coluna não fica menor que 3 mm nem passa por cima da vizinha', () => {
  const { c, st, pos } = abrir(); assert.deepEqual(grade(xml(st.apply(moverColuna(st, pos, 0, -9000).tr), c)), [170, 3830, 2000]); assert.deepEqual(grade(xml(st.apply(moverColuna(st, pos, 0, 9000).tr), c)), [3830, 170, 2000]); assert.deepEqual(moverColuna(st, pos, 7, 100), {}); assert.deepEqual(moverColuna(st, pos, 0, 0), {}); assert.deepEqual(moverColuna(st, 0, 0, 100), {});
});
test('a altura da linha entra no arquivo, e a exata continua exata; o cursor fica onde estava', () => {
  const { c, st, pos } = abrir(); let x = xml(st.apply(mudarLinha(st, pos, 0, 900).tr), c); assert.match(x, /<w:trPr><w:trHeight w:val="900"\/><\/w:trPr>/); x = xml(st.apply(mudarLinha(st, pos, 1, 700).tr), c); assert.match(x, /<w:trHeight w:val="700" w:hRule="exact"\/>/); assert.equal((x.match(/trHeight/g) || []).length, 1);
  const s2 = st.apply(st.tr.setSelection(TextSelection.create(st.doc, pos + 5))), r = moverColuna(s2, pos, 0, 100); assert.equal(s2.apply(r.tr).selection.from, pos + 5); assert.deepEqual(mudarLinha(st, pos, 9, 100), {});
});
