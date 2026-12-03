/* Documento · v0.6.120 (0.7.1e): Classificar, Converter em Texto e Texto em Tabela, sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm, dePm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { novaTabelaXml } from '../../src/documento/tabelaPm.js';
import { tabelaDaSelecao } from '../../src/documento/comandosTabela.js';
import { numeroDe, dataDe, comparar, classificar, infoClassificar, tabelaParaTexto, paragrafosEscolhidos, colunasSugeridas, textoParaTabela, cortar } from '../../src/documento/dadosTabela.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const p = (t) => `<w:p><w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;
const tc = (t) => `<w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr>${p(t)}</w:tc>`;
const tbl = (linhas) => `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/></w:tblPr><w:tblGrid><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/></w:tblGrid>${linhas.map((l) => `<w:tr>${l.map(tc).join('')}</w:tr>`).join('')}</w:tbl>`;
function abrir(corpoXml) {
  const c = lerCorpo(`<w:document ${W}><w:body>${corpoXml}<w:sectPr/></w:body></w:document>`);
  const st = EditorState.create({ doc: paraPm(c, esquema) });
  const cs = []; st.doc.descendants((n, pos) => { if (n.type.name === 'celula') cs.push(pos); });
  return { c, st, cs };
}
const em = (st, a, b = a) => st.apply(st.tr.setSelection(TextSelection.create(st.doc, a + 2, b + 2)));
const linhas = (st) => { const o = []; st.doc.descendants((n) => { if (n.type.name === 'linha') { o.push([]); } if (n.type.name === 'celula') o[o.length - 1].push(n.textContent); }); return o.map((l) => l.join('|')); };
const TAB = [['Fornecedor', 'Cloro'], ['Beta', '0,6'], ['alfa', '10'], ['Gama', '2,5'], ['Delta', '']];

test('números e datas do jeito brasileiro', () => {
  assert.equal(numeroDe('1.234,5'), 1234.5); assert.equal(numeroDe('0,5 mg/L'), 0.5); assert.equal(numeroDe('-3'), -3); assert.equal(numeroDe('10%'), 10); assert.equal(numeroDe('0.5'), 0.5); assert.equal(numeroDe('abc'), null);
  assert.equal(dataDe('03/12/2026'), Date.UTC(2026, 11, 3)); assert.equal(dataDe('3/12/26'), Date.UTC(2026, 11, 3)); assert.equal(dataDe('03/12', 2026), Date.UTC(2026, 11, 3)); assert.equal(dataDe('2026-12-03'), Date.UTC(2026, 11, 3)); assert.equal(dataDe('32/13'), null);
  assert.ok(comparar('2', '10', 'numero') < 0); assert.ok(comparar('2', '10', 'texto') > 0); assert.ok(comparar('', '1', 'numero') < 0); assert.ok(comparar('alfa', 'Beta', 'texto') < 0);
  assert.ok(comparar('31/01/2026', '01/02/2026', 'data') < 0);
});

test('classificar: com cabeçalho, por número crescente e decrescente; por texto sem ligar para maiúsculas', () => {
  let { st, cs } = abrir(tbl(TAB) + '<w:p/>');
  st = em(st, cs[0]);
  const i = tabelaDaSelecao(st), info = infoClassificar(i);
  assert.equal(info.cab, true); assert.deepEqual(info.nomes, ['Fornecedor', 'Cloro']); assert.deepEqual(info.tipos, ['texto', 'numero']);
  let r = classificar(st, i, '1|1,numero,c'); const a = st.apply(r.tr);
  assert.deepEqual(linhas(a), ['Fornecedor|Cloro', 'Delta|', 'Beta|0,6', 'Gama|2,5', 'alfa|10']);
  r = classificar(st, tabelaDaSelecao(st), '1|1,numero,d'); assert.deepEqual(linhas(st.apply(r.tr)), ['Fornecedor|Cloro', 'alfa|10', 'Gama|2,5', 'Beta|0,6', 'Delta|']);
  r = classificar(st, tabelaDaSelecao(st), '1|0,texto,c'); assert.deepEqual(linhas(st.apply(r.tr)), ['Fornecedor|Cloro', 'alfa|10', 'Beta|0,6', 'Delta|', 'Gama|2,5']);
  r = classificar(st, tabelaDaSelecao(st), '0|0,texto,c'); assert.deepEqual(linhas(st.apply(r.tr))[0], 'alfa|10'); /* sem cabeçalho, a 1ª linha entra na ordem */
});

test('classificar: 2ª chave desempata; só as linhas escolhidas; célula mesclada na vertical avisa; XML da linha vai junto', () => {
  let { c, st, cs } = abrir(tbl([['Nome', 'Turno'], ['Ana', 'B'], ['Bia', 'A'], ['Ana', 'A']]) + '<w:p/>');
  st = em(st, cs[0]);
  let r = classificar(st, tabelaDaSelecao(st), '1|0,texto,c|1,texto,c');
  assert.deepEqual(linhas(st.apply(r.tr)), ['Nome|Turno', 'Ana|A', 'Ana|B', 'Bia|A']);
  const s2 = em(st, cs[4], cs[6]); /* da linha 3 à linha 4 */
  r = classificar(s2, tabelaDaSelecao(s2), '1|0,texto,c');
  assert.deepEqual(linhas(s2.apply(r.tr)), ['Nome|Turno', 'Ana|B', 'Ana|A', 'Bia|A']);
  const x = dePm(st.apply(classificar(st, tabelaDaSelecao(st), '1|1,texto,d').tr).doc, c).blocos.find((b) => b.nome === 'w:tbl').bruto;
  assert.match(x, /<w:tblGrid>/); assert.equal((x.match(/<w:tr>/g) || []).length, 4);
  const merg = `<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="3000"/><w:gridCol w:w="3000"/></w:tblGrid><w:tr>${tc('h1')}${tc('h2')}</w:tr><w:tr><w:tc><w:tcPr><w:vMerge w:val="restart"/></w:tcPr>${p('x')}</w:tc>${tc('2')}</w:tr><w:tr><w:tc><w:tcPr><w:vMerge/></w:tcPr><w:p/></w:tc>${tc('1')}</w:tr></w:tbl><w:p/>`;
  const m = abrir(merg); const sm = em(m.st, m.cs[0]);
  assert.match(classificar(sm, tabelaDaSelecao(sm), '1|1,numero,c').aviso, /mescladas/);
});

test('converter em texto: tabulação, ponto e vírgula, outro e marcas de parágrafo', () => {
  const doc = (st) => { const o = []; st.doc.forEach((n) => { if (n.type.name !== 'ilhaBloco') o.push(n.type.name === 'paragrafo' ? n.textContent : '[' + n.type.name + ']'); }); return o; }; /* o sectPr do fim fica como ilha */
  for (const [v, esperado] of [['tab', ['Fornecedor\tCloro', 'Beta\t0,6']], ['pv', ['Fornecedor;Cloro', 'Beta;0,6']], ['outro:-', ['Fornecedor-Cloro', 'Beta-0,6']]]) {
    let { st, cs } = abrir('<w:p/>' + tbl(TAB.slice(0, 2)) + '<w:p/>'); st = em(st, cs[0]);
    const r = tabelaParaTexto(st, tabelaDaSelecao(st), v);
    assert.deepEqual(doc(st.apply(r.tr)), ['', ...esperado, ''], v);
  }
  let { st, cs } = abrir('<w:p/>' + tbl(TAB.slice(0, 2)) + '<w:p/>'); st = em(st, cs[0]);
  assert.deepEqual(doc(st.apply(tabelaParaTexto(st, tabelaDaSelecao(st), 'par').tr)), ['', 'Fornecedor', 'Cloro', 'Beta', '0,6', '']);
  assert.deepEqual(tabelaParaTexto(st, tabelaDaSelecao(st), 'xyz'), {});
});

test('texto em tabela: tabulação, ponto e vírgula, parágrafos; colunas sugeridas; a formatação do trecho vai junto', () => {
  const corpo = `${p('Data\tHora\tCloro')}${p('03/12\t08:00\t0,5')}<w:p><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve">04/12</w:t></w:r><w:r><w:tab/><w:t>08:10</w:t></w:r></w:p><w:p/>`;
  let { st } = abrir(corpo);
  st = st.apply(st.tr.setSelection(TextSelection.create(st.doc, 1, st.doc.child(2).nodeSize + st.doc.child(0).nodeSize + st.doc.child(1).nodeSize - 1)));
  const sel = paragrafosEscolhidos(st);
  assert.equal(sel.pars.length, 3); assert.equal(colunasSugeridas(sel.pars, 'tab'), 3); assert.equal(colunasSugeridas(sel.pars, 'par'), 1);
  assert.equal(cortar(sel.pars[2], '\t').length, 2);
  const modelo = paraPm(lerCorpo(`<w:document ${W}><w:body>${novaTabelaXml(3, 1, 450)}<w:sectPr/></w:body></w:document>`), esquema).firstChild;
  const r = textoParaTabela(st, sel, 'tab', 3, modelo), d = st.apply(r.tr);
  assert.equal(d.doc.child(0).type.name, 'tabela'); assert.equal(d.doc.child(1).type.name, 'paragrafo');
  assert.deepEqual(linhas(d), ['Data|Hora|Cloro', '03/12|08:00|0,5', '04/12|08:10|']);
  let negrito = false; d.doc.child(0).descendants((n) => { if (n.isText && n.text === '04/12' && n.marks.length) negrito = true; });
  assert.ok(negrito, 'o negrito do trecho foi junto');
  const r2 = textoParaTabela(st, sel, 'par', 2, paraPm(lerCorpo(`<w:document ${W}><w:body>${novaTabelaXml(2, 1, 450)}<w:sectPr/></w:body></w:document>`), esquema).firstChild);
  assert.equal(linhas(st.apply(r2.tr)).length, 2);
  /* dentro de tabela não converte */
  const t = abrir(tbl(TAB) + '<w:p/>'); const s3 = em(t.st, t.cs[0]);
  assert.ok(paragrafosEscolhidos(s3).aviso);
});
