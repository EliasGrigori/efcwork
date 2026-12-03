/* Documento · v0.6.113 (0.7.1a): tabela editável e tabela nova, sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { corpoXml } from '../../src/documento/docx/gravarDocx.js';
import { filhos } from '../../src/documento/docx/xmlBruto.js';
import { novaTabelaXml, irCelula, garantirTabelaComGrade, lerTabela } from '../../src/documento/tabelaPm.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const TBL = '<w:tbl><w:tblPr><w:tblStyle w:val="Tabelacomgrade"/><w:tblW w:w="0" w:type="auto"/></w:tblPr><w:tblGrid><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/></w:tblGrid>'
  + '<w:tr w:rsidR="00AB"><w:trPr><w:trHeight w:val="400"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="D9E2F3"/></w:tcPr><w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Amostra</w:t></w:r></w:p></w:tc>'
  + '<w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr><w:p><w:r><w:t>Cloro</w:t></w:r></w:p></w:tc></w:tr>'
  + '<w:tr><w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr><w:p/></w:tc><w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr><w:p><w:r><w:t>0,5 mg/L</w:t></w:r></w:p></w:tc></w:tr></w:tbl>';
const docXml = (corpo) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body><w:p><w:r><w:t>Antes</w:t></w:r></w:p>${corpo}<w:p/><w:sectPr/></w:body></w:document>`;
const abrir = (corpo) => { const c = lerCorpo(docXml(corpo)); return { c, doc: paraPm(c, esquema) }; };
const nomes = (doc) => { const o = []; doc.forEach((n) => o.push(n.type.name)); return o; };
const valido = (xml) => assert.doesNotThrow(() => { const f = filhos(xml); assert.equal(f.length, 1); }, 'XML da tabela inteiro');

test('a tabela do Word abre editável (tabela › linha › célula › parágrafo) e, sem mudança, volta letra por letra', () => {
  const { c, doc } = abrir(TBL);
  assert.deepEqual(nomes(doc), ['paragrafo', 'tabela', 'paragrafo', 'ilhaBloco']);
  const t = doc.child(1);
  assert.equal(t.childCount, 2);
  assert.equal(t.child(0).childCount, 2);
  assert.equal(t.child(0).child(1).textContent, 'Cloro');
  assert.equal(corpoXml(dePm(doc, c)), corpoXml(c));
});

test('escrever numa célula: só aquele parágrafo muda; tblPr, trPr, tcPr (cor de fundo) e o resto ficam iguais', () => {
  const { c, doc } = abrir(TBL);
  let pos = null;
  doc.descendants((n, p) => { if (n.isText && n.text === 'Cloro') pos = p + n.nodeSize; });
  const st = EditorState.create({ doc });
  const novo = st.apply(st.tr.insertText(' livre', pos)).doc;
  const tbl = dePm(novo, c).blocos[1];
  assert.equal(tbl.nome, 'w:tbl');
  valido(tbl.bruto);
  assert.match(tbl.bruto, /Cloro livre/);
  assert.ok(tbl.bruto.includes('<w:shd w:val="clear" w:color="auto" w:fill="D9E2F3"/>'));
  assert.ok(tbl.bruto.includes('<w:tr w:rsidR="00AB"><w:trPr><w:trHeight w:val="400"/></w:trPr>'));
  assert.ok(tbl.bruto.includes('<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Amostra</w:t></w:r></w:p>'), 'parágrafo sem mudança sai igual');
});

test('célula com <w:p/> vazio: escrever nela gera XML certo (antes saía "<w:p/>…</w:p>")', () => {
  const { c, doc } = abrir(TBL);
  let pos = null;
  doc.descendants((n, p) => { if (pos == null && n.type.name === 'celula' && !n.textContent) pos = p + 2; });
  const st = EditorState.create({ doc });
  const tbl = dePm(st.apply(st.tr.insertText('Ponto 1', pos)).doc, c).blocos[1];
  valido(tbl.bruto);
  assert.match(tbl.bruto, /<w:p><w:r><w:t xml:space="preserve">Ponto 1<\/w:t><\/w:r><\/w:p>/);
});

test('tabela com algo entre as linhas que o editor não põe no lugar continua ilha (só para ver)', () => {
  const estranha = TBL.replace('<w:tr><w:tc>', '<w:bookmarkStart w:id="0" w:name="x"/><w:tr><w:tc>');
  assert.equal(lerTabela(estranha), null);
  assert.deepEqual(nomes(abrir(estranha).doc), ['paragrafo', 'ilhaBloco', 'paragrafo', 'ilhaBloco']);
});

test('tabela nova como a do Word: colunas iguais na largura do texto, Tabela com Grade, um parágrafo por célula', () => {
  const x = novaTabelaXml(3, 2, 450);
  valido(x);
  assert.equal((x.match(/<w:gridCol w:w="3000"\/>/g) || []).length, 3);
  assert.equal((x.match(/<w:tr>/g) || []).length, 2);
  assert.equal((x.match(/<w:tc>/g) || []).length, 6);
  assert.match(x, /<w:tblStyle w:val="Tabelacomgrade"\/>/);
  assert.deepEqual(nomes(abrir(x).doc), ['paragrafo', 'tabela', 'paragrafo', 'ilhaBloco']);
});

test('o estilo Tabela com Grade entra no styles.xml só se faltar', () => {
  const s = `<w:styles ${W}></w:styles>`;
  const a = garantirTabelaComGrade(s);
  assert.equal(a.id, 'Tabelacomgrade');
  assert.match(a.xml, /<w:name w:val="Table Grid"\/>[\s\S]*<w:insideV w:val="single"/);
  const b = garantirTabelaComGrade(a.xml);
  assert.equal(b.xml, a.xml);
  const outro = `<w:styles ${W}><w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/></w:style></w:styles>`;
  assert.equal(garantirTabelaComGrade(outro).id, 'TableGrid');
});

test('Tab vai para a próxima célula; Shift+Tab volta; Tab na última cria uma linha nova com as mesmas células', () => {
  const { c, doc } = abrir(TBL);
  let st = EditorState.create({ doc });
  const celulas = [];
  doc.descendants((n, p) => { if (n.type.name === 'celula') celulas.push(p); });
  const daCelula = (s) => { const $h = s.selection.$head; for (let d = $h.depth; d > 0; d--) if ($h.node(d).type.name === 'celula') return celulas.indexOf($h.before(d)); return -1; };
  st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, celulas[0] + 2)));
  const ir = (sent) => { let novo = null; assert.ok(irCelula(sent)(st, (tr) => { novo = st.apply(tr); })); st = novo; };
  ir(1); assert.equal(daCelula(st), 1); assert.equal(st.doc.textBetween(st.selection.from, st.selection.to), 'Cloro', 'o texto da célula fica escolhido');
  ir(-1); assert.equal(daCelula(st), 0);
  ir(1); ir(1); ir(1); assert.equal(daCelula(st), 3, 'última célula'); ir(1);
  const t = st.doc.child(1);
  assert.equal(t.childCount, 3, 'linha nova');
  st = st.apply(st.tr.insertText('Fim'));
  const tbl = dePm(st.doc, c).blocos[1];
  valido(tbl.bruto);
  assert.equal((tbl.bruto.match(/<w:tr[ >]/g) || []).length, 3);
  assert.match(tbl.bruto, /<\/w:tr><w:tr><w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"\/><\/w:tcPr><w:p><w:r><w:t xml:space="preserve">Fim<\/w:t>/);
});

test('fora da tabela, Tab não é da tabela (fica para a lista ou a tabulação)', () => {
  const { doc } = abrir(TBL);
  const st = EditorState.create({ doc, selection: TextSelection.create(doc, 2) });
  assert.equal(irCelula(1)(st, () => {}), false);
});
