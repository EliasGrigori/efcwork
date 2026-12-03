/* Documento · v0.6.119 (0.7.1d): Alinhamento, Direção do Texto, Margens da Célula e AutoAjuste, sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { novaTabelaXml } from '../../src/documento/tabelaPm.js';
import { comandoTabela } from '../../src/documento/comandosTabela.js';
import { noTblPr, margensDe, comMargens, direcaoDe, PROXIMA_DIRECAO } from '../../src/documento/estilosTabela.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
function abrir() {
  const c = lerCorpo(`<w:document ${W}><w:body><w:p/>${novaTabelaXml(3, 3, 450)}<w:p/><w:sectPr/></w:body></w:document>`);
  let st = EditorState.create({ doc: paraPm(c, esquema) });
  const cs = []; st.doc.descendants((n, p) => { if (n.type.name === 'celula') cs.push(p); });
  return { c, st, cs };
}
const em = (st, a, b = a) => st.apply(st.tr.setSelection(TextSelection.create(st.doc, a + 2, b + 2)));
const jcPar = (pPr, jc) => { const s = (pPr || '').replace(/<w:jc [^>]*\/>/, ''); const x = `<w:jc w:val="${jc}"/>`; return s ? s.replace('</w:pPr>', x + '</w:pPr>') : `<w:pPr>${x}</w:pPr>`; };
const rodar = (st, id, v, o = {}) => { const r = comandoTabela(st, id, v, { alinharPar: jcPar, largura: 450, ...o }); assert.ok(r && r.tr, JSON.stringify(r)); return st.apply(r.tr); };
const xml = (st, c) => dePm(st.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;
const tcs = (x) => [...x.matchAll(/<w:tc>([\s\S]*?)<\/w:tc>/g)].map((m) => m[1]);

test('tblPr: o filho entra na ordem do Word, troca sem duplicar e sai', () => {
  const a = noTblPr('<w:tblPr><w:tblStyle w:val="X"/><w:tblW w:w="0" w:type="auto"/><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid/>', 'tblLayout', '<w:tblLayout w:type="fixed"/>');
  assert.match(a, /<w:tblW [^>]*\/><w:tblLayout w:type="fixed"\/><w:tblLook/);
  const b = noTblPr(a, 'tblCellMar', '<w:tblCellMar><w:left w:w="0" w:type="dxa"/></w:tblCellMar>');
  assert.match(b, /<w:tblLayout[^>]*\/><w:tblCellMar>[\s\S]*<\/w:tblCellMar><w:tblLook/);
  assert.equal((noTblPr(b, 'tblLayout', '<w:tblLayout w:type="autofit"/>').match(/tblLayout/g) || []).length, 1);
  assert.doesNotMatch(noTblPr(b, 'tblLayout', null), /tblLayout/);
  assert.match(noTblPr('<w:tblGrid/>', 'tblW', '<w:tblW w:w="5000" w:type="pct"/>'), /^<w:tblPr><w:tblW w:w="5000" w:type="pct"\/><\/w:tblPr>/);
});

test('margens: as do Word quando a tabela não diz, e as escolhidas em twips', () => {
  assert.deepEqual(margensDe(''), { top: 0, bottom: 0, left: 108, right: 108 });
  const c = comMargens('<w:tblPr></w:tblPr>', { top: 57, bottom: 57, left: 170, right: 170 });
  assert.deepEqual(margensDe(c), { top: 57, bottom: 57, left: 170, right: 170 });
  assert.deepEqual(margensDe('<w:tblCellMar><w:start w:w="10" w:type="dxa"/><w:end w:w="20" w:type="dxa"/></w:tblCellMar>'), { top: 0, bottom: 0, left: 10, right: 20 });
  let { c: corpo, st, cs } = abrir();
  st = rodar(em(st, cs[0]), 'tabelaDoc.margens', '0,2;0,1;0,3;0,4');
  assert.match(xml(st, corpo), /<w:tblCellMar><w:top w:w="113" w:type="dxa"\/><w:left w:w="170" w:type="dxa"\/><w:bottom w:w="57" w:type="dxa"\/><w:right w:w="227" w:type="dxa"\/><\/w:tblCellMar>/);
  assert.deepEqual(comandoTabela(st, 'tabelaDoc.margens', 'x;1;1;1'), {});
});

test('alinhar: as 9 posições, vAlign na célula e jc nos parágrafos, só nas células escolhidas', () => {
  for (const [k, va, jc] of [['tl', null, 'left'], ['tc', null, 'center'], ['tr', null, 'right'], ['cl', 'center', 'left'], ['cc', 'center', 'center'], ['cr', 'center', 'right'], ['bl', 'bottom', 'left'], ['bc', 'bottom', 'center'], ['br', 'bottom', 'right']]) {
    let { c, st, cs } = abrir();
    st = rodar(em(st, cs[0], cs[4]), 'tabelaDoc.alinhar', k); /* A1 até B2 */
    const t = tcs(xml(st, c));
    for (const i of [0, 1, 3, 4]) {
      if (va) assert.match(t[i], new RegExp(`<w:vAlign w:val="${va}"/>`), k + i); else assert.doesNotMatch(t[i], /vAlign/, k + i);
      assert.match(t[i], new RegExp(`<w:jc w:val="${jc}"/>`), k + i);
    }
    for (const i of [2, 5, 6, 7, 8]) assert.doesNotMatch(t[i], /vAlign|<w:jc /, k + ' fora ' + i);
  }
  let { st, cs } = abrir();
  assert.deepEqual(comandoTabela(em(st, cs[0]), 'tabelaDoc.alinhar', 'zz', { alinharPar: jcPar }), {});
});

test('direção do texto: normal, de cima para baixo, de baixo para cima e volta', () => {
  assert.equal(direcaoDe(''), 'lrTb'); assert.equal(PROXIMA_DIRECAO.lrTb, 'tbRl'); assert.equal(PROXIMA_DIRECAO.tbRl, 'btLr'); assert.equal(PROXIMA_DIRECAO.btLr, 'lrTb');
  let { c, st, cs } = abrir();
  st = rodar(em(st, cs[1]), 'tabelaDoc.direcao');
  assert.match(tcs(xml(st, c))[1], /<w:textDirection w:val="tbRl"\/>/); assert.doesNotMatch(tcs(xml(st, c))[0], /textDirection/);
  st = rodar(st, 'tabelaDoc.direcao'); assert.match(tcs(xml(st, c))[1], /<w:textDirection w:val="btLr"\/>/);
  st = rodar(st, 'tabelaDoc.direcao'); assert.doesNotMatch(xml(st, c), /textDirection/);
});

test('autoajuste: janela ocupa a largura do texto, fixa trava, conteúdo segue o texto', () => {
  let { c, st, cs } = abrir();
  st = rodar(em(st, cs[0]), 'tabelaDoc.autoajuste', 'janela', { largura: 480 });
  let x = xml(st, c);
  assert.match(x, /<w:tblW w:w="5000" w:type="pct"\/>/); assert.doesNotMatch(x, /tblLayout/);
  const g = [...x.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((m) => Number(m[1]));
  assert.equal(g.reduce((a, b) => a + b, 0), 9600);
  st = rodar(st, 'tabelaDoc.autoajuste', 'fixa'); x = xml(st, c);
  assert.match(x, /<w:tblW w:w="9600" w:type="dxa"\/>/); assert.match(x, /<w:tblLayout w:type="fixed"\/>/);
  st = rodar(st, 'tabelaDoc.autoajuste', 'conteudo', { naturais: () => [40, 100, 60] }); x = xml(st, c);
  assert.match(x, /<w:tblW w:w="0" w:type="auto"\/>/); assert.doesNotMatch(x, /tblLayout/);
  assert.deepEqual([...x.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((m) => Number(m[1])), [800, 2000, 1200]);
  assert.match(tcs(x)[1], /<w:tcW w:w="2000" w:type="dxa"\/>/);
  st = rodar(st, 'tabelaDoc.autoajuste', 'conteudo', { naturais: () => [400, 400, 400], largura: 480 }); x = xml(st, c); /* maior que a folha: encolhe na proporção */
  assert.equal([...x.matchAll(/<w:gridCol w:w="(\d+)"/g)].map((m) => Number(m[1])).reduce((a, b) => a + b, 0), 9600);
});
