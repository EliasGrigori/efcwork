/* Documento · v0.6.115 (0.7.1b): Layout da Tabela (inserir, excluir, mesclar, dividir), sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { filhos } from '../../src/documento/docx/xmlBruto.js';
import { novaTabelaXml } from '../../src/documento/tabelaPm.js';
import { comandoTabela, tabelaDaSelecao } from '../../src/documento/comandosTabela.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const abrir = (tbl) => { const c = lerCorpo(`<w:document ${W}><w:body><w:p/>${tbl}<w:p/><w:sectPr/></w:body></w:document>`); return { c, doc: paraPm(c, esquema) }; };
/** escreve "L1C1"... em cada célula da tabela 3x3 */
function tabela3x3() {
  let { c, doc } = abrir(novaTabelaXml(3, 3, 450));
  let st = EditorState.create({ doc });
  const cel = []; st.doc.descendants((n, p) => { if (n.type.name === 'celula') cel.push(p); });
  const tr = st.tr; [...cel].reverse().forEach((p, k) => { const i = cel.length - 1 - k; tr.insertText(`L${Math.floor(i / 3) + 1}C${(i % 3) + 1}`, p + 2); });
  st = st.apply(tr);
  return { c, st };
}
const celulas = (st) => { const o = []; st.doc.descendants((n, p) => { if (n.type.name === 'celula') o.push(p); }); return o; };
const em = (st, k, k2 = k) => { const cs = celulas(st); return st.apply(st.tr.setSelection(TextSelection.create(st.doc, cs[k] + 2, cs[k2] + 2))); };
const rodar = (st, id, v) => { const r = comandoTabela(st, id, v); assert.ok(r && r.tr, 'sem transação: ' + JSON.stringify(r && r.aviso)); return st.apply(r.tr); };
/** a tabela como texto: linhas de células visíveis ("L1C1|L1C2"), com [span] e ^ para vMerge que continua */
function ver(st, c) {
  const x = dePm(st.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;
  assert.doesNotThrow(() => assert.equal(filhos(x).length, 1));
  return [...x.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map((tr) => [...tr[0].matchAll(/<w:tc>([\s\S]*?)<\/w:tc>/g)].map((tc) => {
    const span = (/<w:gridSpan w:val="(\d+)"/.exec(tc[1]) || [])[1], cont = /<w:vMerge\/>/.test(tc[1]), txt = [...tc[1].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('+');
    return (cont ? '^' : '') + txt + (span ? `[${span}]` : '');
  }).join('|'));
}
const grade = (st, c) => (dePm(st.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto.match(/<w:gridCol w:w="(\d+)"\/>/g) || []).map((m) => Number(/\d+/.exec(m)[0]));

test('inserir acima e abaixo: linha nova vazia com as mesmas células, no lugar certo', () => {
  const { c, st } = tabela3x3();
  const a = rodar(em(st, 4), 'tabelaDoc.inserirAcima');
  assert.deepEqual(ver(a, c), ['L1C1|L1C2|L1C3', '||', 'L2C1|L2C2|L2C3', 'L3C1|L3C2|L3C3']);
  const b = rodar(em(st, 4), 'tabelaDoc.inserirAbaixo');
  assert.deepEqual(ver(b, c), ['L1C1|L1C2|L1C3', 'L2C1|L2C2|L2C3', '||', 'L3C1|L3C2|L3C3']);
});

test('com duas linhas escolhidas, insere duas (como o Word)', () => {
  const { c, st } = tabela3x3();
  const a = rodar(em(st, 0, 3), 'tabelaDoc.inserirAbaixo');
  assert.deepEqual(ver(a, c), ['L1C1|L1C2|L1C3', 'L2C1|L2C2|L2C3', '||', '||', 'L3C1|L3C2|L3C3']);
});

test('inserir à esquerda e à direita: coluna nova e a tabela fica com a mesma largura', () => {
  const { c, st } = tabela3x3();
  const total = grade(st, c).reduce((x, y) => x + y, 0);
  const a = rodar(em(st, 1), 'tabelaDoc.inserirDireita');
  assert.deepEqual(ver(a, c), ['L1C1|L1C2||L1C3', 'L2C1|L2C2||L2C3', 'L3C1|L3C2||L3C3']);
  assert.equal(grade(a, c).length, 4);
  assert.equal(grade(a, c).reduce((x, y) => x + y, 0), total);
  const b = rodar(em(st, 0), 'tabelaDoc.inserirEsquerda');
  assert.deepEqual(ver(b, c)[0], '|L1C1|L1C2|L1C3');
});

test('excluir linhas, colunas e a tabela', () => {
  const { c, st } = tabela3x3();
  assert.deepEqual(ver(rodar(em(st, 4), 'tabelaDoc.excluir', 'linhas'), c), ['L1C1|L1C2|L1C3', 'L3C1|L3C2|L3C3']);
  const col = rodar(em(st, 4), 'tabelaDoc.excluir', 'colunas');
  assert.deepEqual(ver(col, c), ['L1C1|L1C3', 'L2C1|L2C3', 'L3C1|L3C3']);
  assert.equal(grade(col, c).length, 2);
  const sem = rodar(em(st, 4), 'tabelaDoc.excluir', 'tabela');
  assert.equal(dePm(sem.doc, c).blocos.some((b) => b.nome === 'w:tbl'), false);
});

test('mesclar um retângulo 2x2: gridSpan e vMerge como no Word, o texto das quatro junto', () => {
  const { c, st } = tabela3x3();
  const m = rodar(em(st, 0, 4), 'tabelaDoc.mesclar');
  assert.deepEqual(ver(m, c), ['L1C1+L1C2+L2C1+L2C2[2]|L1C3', '^[2]|L2C3', 'L3C1|L3C2|L3C3']);
  const x = dePm(m.doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;
  assert.match(x, /<w:gridSpan w:val="2"\/><w:vMerge w:val="restart"\/>/);
});

test('mesclar e dividir de volta: a célula junta volta às quatro partes', () => {
  const { c, st } = tabela3x3();
  const m = rodar(em(st, 0, 4), 'tabelaDoc.mesclar');
  const d = rodar(em(m, 0), 'tabelaDoc.dividir', '2x2');
  assert.deepEqual(ver(d, c).slice(0, 2).map((l) => l.split('|').length), [3, 3]);
  assert.equal(ver(d, c)[0].split('|')[0], 'L1C1+L1C2+L2C1+L2C2');
});

test('dividir uma célula simples em 2 colunas: a grade ganha uma coluna e as outras linhas esticam', () => {
  const { c, st } = tabela3x3();
  const d = rodar(em(st, 4), 'tabelaDoc.dividir', '2x1');
  assert.deepEqual(ver(d, c), ['L1C1|L1C2[2]|L1C3', 'L2C1|L2C2||L2C3', 'L3C1|L3C2[2]|L3C3']);
  assert.equal(grade(d, c).length, 4);
});

test('dividir uma célula simples em 2 linhas: linha nova, e as outras células da linha ficam juntas na vertical', () => {
  const { c, st } = tabela3x3();
  const d = rodar(em(st, 4), 'tabelaDoc.dividir', '1x2');
  assert.deepEqual(ver(d, c), ['L1C1|L1C2|L1C3', 'L2C1|L2C2|L2C3', '^||^', 'L3C1|L3C2|L3C3']);
});

test('inserir abaixo de uma linha com célula junta na vertical: a célula cresce (como no Word)', () => {
  const { c, st } = tabela3x3();
  const m = rodar(em(st, 0, 3), 'tabelaDoc.mesclar'); /* coluna 1, linhas 1 e 2 */
  /* cursor em L1C2 (linha 1): a linha nova entra entre a 1 e a 2, por dentro da célula junta, que cresce */
  const a = rodar(em(m, 1), 'tabelaDoc.inserirAbaixo');
  assert.deepEqual(ver(a, c), ['L1C1+L2C1|L1C2|L1C3', '^||', '^|L2C2|L2C3', 'L3C1|L3C2|L3C3']);
  /* cursor na própria célula junta: a linha nova entra depois dela inteira */
  const b = rodar(em(m, 0), 'tabelaDoc.inserirAbaixo');
  assert.deepEqual(ver(b, c), ['L1C1+L2C1|L1C2|L1C3', '^|L2C2|L2C3', '||', 'L3C1|L3C2|L3C3']);
});

test('dividir tabela: duas tabelas com um parágrafo entre elas', () => {
  const { c, st } = tabela3x3();
  const d = rodar(em(st, 4), 'tabelaDoc.dividirTabela');
  const bl = dePm(d.doc, c).blocos.map((b) => b.nome || b.tipo);
  assert.deepEqual(bl, ['p', 'w:tbl', 'p', 'w:tbl', 'p', 'w:sectPr']);
  assert.equal(d.selection.$head.parent.type.name, 'paragrafo');
  assert.equal(d.selection.$head.depth, 1);
});

test('selecionar coluna e linha: a seleção vai da 1ª à última célula, e o retângulo é a coluna (ou a linha) inteira', () => {
  const { st } = tabela3x3();
  const col = rodar(em(st, 4), 'tabelaDoc.selecionar', 'coluna');
  assert.deepEqual((({ r0, r1, c0, c1 }) => [r0, r1, c0, c1])(tabelaDaSelecao(col).q), [0, 2, 1, 1]);
  const lin = rodar(em(st, 4), 'tabelaDoc.selecionar', 'linha');
  assert.deepEqual((({ r0, r1, c0, c1 }) => [r0, r1, c0, c1])(tabelaDaSelecao(lin).q), [1, 1, 0, 2]);
});

test('mesclar com uma célula só avisa; tabela torta (gridBefore) avisa e não muda', () => {
  const { st } = tabela3x3();
  assert.match(comandoTabela(em(st, 4), 'tabelaDoc.mesclar').aviso, /duas ou mais/);
  const torta = novaTabelaXml(2, 2, 300).replace('<w:tr>', '<w:tr><w:trPr><w:gridBefore w:val="1"/></w:trPr>');
  const { doc } = abrir(torta);
  let s2 = EditorState.create({ doc }); const cs = celulas(s2); s2 = s2.apply(s2.tr.setSelection(TextSelection.create(s2.doc, cs[0] + 2)));
  assert.match(comandoTabela(s2, 'tabelaDoc.inserirAbaixo').aviso, /tamanhos diferentes/);
});
