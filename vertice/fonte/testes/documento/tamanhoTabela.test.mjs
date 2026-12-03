/* Documento · v0.6.118 (0.7.1c): Tamanho da Célula e Repetir Linhas de Cabeçalho, sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { novaTabelaXml } from '../../src/documento/tabelaPm.js';
import { comandoTabela } from '../../src/documento/comandosTabela.js';
import { noTrPr, temCabecalho, alturaDe } from '../../src/documento/estilosTabela.js';
import { paginar } from '../../src/documento/paginar.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
function abrir() {
  const c = lerCorpo(`<w:document ${W}><w:body><w:p/>${novaTabelaXml(3, 3, 450)}<w:p/><w:sectPr/></w:body></w:document>`);
  let st = EditorState.create({ doc: paraPm(c, esquema) });
  const cs = []; st.doc.descendants((n, p) => { if (n.type.name === 'celula') cs.push(p); });
  return { c, st, cs };
}
const em = (st, a, b = a) => st.apply(st.tr.setSelection(TextSelection.create(st.doc, a + 2, b + 2)));
const rodar = (st, id, v) => { const r = comandoTabela(st, id, v); assert.ok(r && r.tr, JSON.stringify(r)); return st.apply(r.tr); };
const xml = (st, c) => dePm(st.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;

test('trPr: repetir cabeçalho e altura entram na ordem do Word e saem sem sobrar trPr vazio', () => {
  assert.equal(noTrPr('', 'tblHeader', '<w:tblHeader/>'), '<w:trPr><w:tblHeader/></w:trPr>');
  const a = noTrPr('<w:trPr><w:tblHeader/></w:trPr>', 'trHeight', '<w:trHeight w:val="567"/>');
  assert.equal(a, '<w:trPr><w:trHeight w:val="567"/><w:tblHeader/></w:trPr>');
  assert.equal(temCabecalho(a), true); assert.equal(alturaDe(a), 567);
  assert.equal(noTrPr(noTrPr(a, 'tblHeader', null), 'trHeight', null), '');
  assert.equal(temCabecalho('<w:trPr><w:tblHeader w:val="0"/></w:trPr>'), false);
});

test('Repetir Linhas de Cabeçalho liga e desliga na 1ª linha; fora da 1ª linha avisa', () => {
  const { c, st, cs } = abrir();
  const a = rodar(em(st, cs[0]), 'tabelaDoc.repetirCabecalho');
  assert.match(xml(a, c), /^<w:tbl>[\s\S]*?<w:tr><w:trPr><w:tblHeader\/><\/w:trPr><w:tc>/);
  const b = rodar(em(a, cs[0]), 'tabelaDoc.repetirCabecalho');
  assert.doesNotMatch(xml(b, c), /tblHeader/);
  assert.match(comandoTabela(em(st, cs[4]), 'tabelaDoc.repetirCabecalho').aviso, /1ª linha/);
});

test('Altura 1,5 cm nas linhas escolhidas e Largura 4 cm na coluna; Distribuir Colunas iguala', () => {
  const { c, st, cs } = abrir();
  const a = rodar(em(st, cs[3], cs[7]), 'tabelaDoc.altura', '1,5');
  assert.equal((xml(a, c).match(/<w:trHeight w:val="851"\/>/g) || []).length, 2);
  const b = rodar(em(st, cs[1]), 'tabelaDoc.largura', '4');
  const grade = (s) => [...xml(s, c).matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((m) => Number(m[1]));
  assert.deepEqual(grade(b), [3000, 2268, 3000]);
  assert.match(xml(b, c), /<w:tcW w:w="2268" w:type="dxa"\/>/);
  const d = rodar(em(b, cs[1]), 'tabelaDoc.distribuirColunas');
  assert.deepEqual(grade(d), [2756, 2756, 2756]);
});

test('paginar: tabela com cabeçalho repetido põe a altura do cabeçalho no alto da folha seguinte', () => {
  const linhas = Array.from({ length: 30 }, () => ({ altura: 20 }));
  const m = { i: 0, tipo: 'tabela', linhas, antes: 0, depois: 0, cab: 1 };
  const folhas = paginar([m], 300);
  assert.equal(folhas[0][0].ate, 15);
  assert.deepEqual([folhas[1][0].de, folhas[1][0].y, folhas[1][0].cab, folhas[1][0].altCab], [15, 20, 1, 20]);
  assert.equal(folhas[1][0].ate, 29, 'na folha 2 cabem 14 linhas (uma vaga é do cabeçalho)');
  const sem = paginar([{ ...m, cab: 0 }], 300);
  assert.equal(sem[1][0].y, 0);
  assert.equal(sem.length, 2);
});
