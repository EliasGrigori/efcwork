/* Documento · v0.6.105 (2ª parte da v0.7.0): a formatação grava o XML que o Word espera, no lugar certo. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { porRPr, porPPr } from '../../src/documento/docx/propsXml.js';
import { garantirTitulo, garantirLista, comParteNumeracao, tipoDaLista, idNormal } from '../../src/documento/partesDoc.js';
import { lerEstilos } from '../../src/documento/estilos.js';
import * as F from '../../src/documento/formatar.js';
import { paraPm, dePm, esquema } from '../../src/documento/esquema.js';
import { documentoEmBranco, parteTexto } from '../../src/documento/conteudo.js';
import { paginar, terminaEmQuebra } from '../../src/documento/paginar.js';

test('rPr e pPr: o filho entra na ordem do Word e os outros ficam como vieram', () => {
  assert.equal(porRPr('<w:rPr><w:sz w:val="28"/></w:rPr>', 'w:b', '<w:b/>'), '<w:rPr><w:b/><w:sz w:val="28"/></w:rPr>');
  assert.equal(porRPr('<w:rPr><w:rFonts w:ascii="Arial"/><w:lang w:val="pt-BR"/></w:rPr>', 'w:color', '<w:color w:val="FF0000"/>'), '<w:rPr><w:rFonts w:ascii="Arial"/><w:color w:val="FF0000"/><w:lang w:val="pt-BR"/></w:rPr>');
  assert.equal(porRPr('<w:rPr><w:b/></w:rPr>', 'w:b', null), '');
  assert.equal(porPPr('<w:pPr><w:pStyle w:val="X"/><w:spacing w:after="0"/><w:rPr><w:b/></w:rPr></w:pPr>', 'w:jc', '<w:jc w:val="center"/>'),
    '<w:pPr><w:pStyle w:val="X"/><w:spacing w:after="0"/><w:jc w:val="center"/><w:rPr><w:b/></w:rPr></w:pPr>');
  assert.equal(porPPr('', 'w:numPr', '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'), '<w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>');
});

test('Título 1 num arquivo sem o estilo: acrescenta uma vez, baseado no Normal do arquivo', () => {
  const xml = '<w:styles><w:style w:type="paragraph" w:default="1" w:styleId="Padrao"><w:name w:val="Normal"/></w:style></w:styles>';
  const a = garantirTitulo(xml, 1);
  assert.equal(a.id, 'Ttulo1');
  assert.match(a.xml, /<w:name w:val="heading 1"\/><w:basedOn w:val="Padrao"\/>/);
  assert.equal(garantirTitulo(a.xml, 1).xml, a.xml);
  assert.equal(idNormal(a.xml), 'Padrao');
});

test('listas: a definição entra antes das "num"; pedir de novo usa a mesma; reiniciar cria outra que volta ao 1', () => {
  let xml = '<w:numbering><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';
  const a = garantirLista(xml, 'niveis');
  assert.equal(a.numId, '2');
  assert.ok(a.xml.indexOf('w:abstractNumId="1"') < a.xml.indexOf('<w:num w:numId="1"'), 'abstractNum antes de num');
  assert.equal(garantirLista(a.xml, 'niveis').numId, '2');
  assert.equal(tipoDaLista(a.xml, '2'), 'niveis');
  assert.equal(tipoDaLista(a.xml, '1'), 'marcadores');
  const r = garantirLista(a.xml, null, { reiniciarDe: '2' });
  assert.equal(r.numId, '3');
  assert.match(r.xml, /<w:num w:numId="3"><w:abstractNumId w:val="1"\/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"\/>/);
  xml = r.xml;
});

test('documento sem numbering.xml: a parte entra com a ligação e o tipo', () => {
  const c = documentoEmBranco();
  const ps = comParteNumeracao(c.partes);
  assert.ok(ps.some((p) => p.nome === 'word/numbering.xml'));
  assert.match(parteTexto({ partes: ps }, 'word/_rels/document.xml.rels'), /relationships\/numbering" Target="numbering.xml"/);
  assert.match(parteTexto({ partes: ps }, '[Content_Types].xml'), /PartName="\/word\/numbering.xml"/);
  assert.equal(comParteNumeracao(ps), ps);
});

test('vários níveis: 1. / 1.1. / 1.2. / 2. / 2.1. (subir de nível zera o de baixo)', () => {
  const g = garantirLista('', 'niveis');
  const E = lerEstilos({ estilos: parteTexto(documentoEmBranco(), 'word/styles.xml'), numeracao: g.xml });
  const p = (lv) => E.paragrafo(`<w:pPr><w:numPr><w:ilvl w:val="${lv}"/><w:numId w:val="${g.numId}"/></w:numPr></w:pPr>`).p.marcador;
  assert.deepEqual([p(0), p(1), p(1), p(0), p(1), p(2)], ['1.', '1.1.', '1.2.', '2.', '2.1.', '2.1.1.']);
  const n = garantirLista('', 'numerada');
  const E2 = lerEstilos({ numeracao: n.xml });
  const q = (lv) => E2.paragrafo(`<w:pPr><w:numPr><w:ilvl w:val="${lv}"/><w:numId w:val="${n.numId}"/></w:numPr></w:pPr>`).p.marcador;
  assert.deepEqual([q(0), q(1), q(1), q(2), q(0)], ['1.', 'a.', 'b.', 'i.', '2.']);
});

/* v0.6.108: paginaAtual também devolve os números (para a janela Configurar Página); aqui conferimos as três escolhas */
const tres = ({ papel, orientacao, margens }) => ({ papel, orientacao, margens });
test('página: paisagem gira folha e margens; margens Normal do Word; tamanho Carta mantém a orientação', () => {
  const s0 = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>';
  const s1 = F.sectCom(s0, { orientacao: 'paisagem' });
  assert.match(s1, /<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"\/>/);
  assert.match(s1, /w:top="1701" w:right="1417" w:bottom="1701" w:left="1417" w:header="708"/);
  assert.deepEqual(tres(F.paginaAtual(s1)), { papel: 'a4', orientacao: 'paisagem', margens: '' });
  const s2 = F.sectCom(s1, { papel: 'carta' });
  assert.match(s2, /<w:pgSz w:w="15840" w:h="12240" w:orient="landscape"\/>/);
  const s3 = F.sectCom(F.sectCom(s2, { orientacao: 'retrato' }), { margens: 'estreita' });
  assert.deepEqual(tres(F.paginaAtual(s3)), { papel: 'carta', orientacao: 'retrato', margens: 'estreita' });
  assert.ok(s3.indexOf('<w:pgSz') < s3.indexOf('<w:pgMar') && s3.indexOf('<w:pgMar') < s3.indexOf('<w:cols'));
});

function estadoCom(textos) {
  const c = documentoEmBranco();
  c.corpo.blocos = [...textos.map((t) => ({ tipo: 'p', abre: '<w:p>', pPr: '', itens: [{ tipo: 'texto', texto: t, rPr: '' }], bruto: '', assin: '' })), c.corpo.blocos[1]];
  const E = lerEstilos({ estilos: parteTexto(c, 'word/styles.xml') });
  return { c, E, st: EditorState.create({ doc: paraPm(c.corpo, esquema, E) }) };
}

test('negrito e tamanho num trecho: o rPr do Word vai para o corpo; desligar tira', () => {
  const { c, E, st } = estadoCom(['Objetivo do procedimento']);
  let s = st.apply(st.tr.setSelection(TextSelection.create(st.doc, 1, 9)));
  s = s.apply(F.mudarTrechos(s, E, F.NEGRITO(true)));
  s = s.apply(F.mudarTrechos(s, E, F.TAMANHO(14)));
  const itens = dePm(s.doc, c.corpo).blocos[0].itens;
  assert.deepEqual(itens.map((i) => [i.texto, i.rPr]), [['Objetivo', '<w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>'], [' do procedimento', '']]);
  assert.equal(F.estadoDoc(s, E, (n) => parteTexto(c, n)).negrito, true);
  s = s.apply(F.mudarTrechos(s, E, F.NEGRITO(false)));
  assert.equal(dePm(s.doc, c.corpo).blocos[0].itens[0].rPr, '<w:rPr><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr>');
});

test('alinhar e estilo: o pPr do parágrafo muda e o trecho refaz o estilo de tela', () => {
  const { c, E, st } = estadoCom(['Um', 'Dois']);
  let s = st.apply(st.tr.setSelection(TextSelection.create(st.doc, 1, 8)));
  s = s.apply(F.mudarParagrafos(s, E, F.ALINHAR(E, 'center')));
  assert.deepEqual(dePm(s.doc, c.corpo).blocos.slice(0, 2).map((b) => b.pPr), ['<w:pPr><w:jc w:val="center"/></w:pPr>', '<w:pPr><w:jc w:val="center"/></w:pPr>']);
  s = s.apply(F.mudarParagrafos(s, E, F.ALINHAR(E, 'left')));
  assert.equal(dePm(s.doc, c.corpo).blocos[0].pPr, '');
  s = s.apply(F.mudarParagrafos(s, E, F.ESTILO('Ttulo1', 'Normal')));
  assert.equal(F.estadoDoc(s, E, (n) => parteTexto(c, n)).estilo, 't1');
});

test('quebra de página (Ctrl+Enter): a quebra fica no fim do parágrafo e o resto vai para a folha seguinte', () => {
  const { c, st } = estadoCom(['AntesDepois']);
  const s = st.apply(F.quebraDePagina(st.apply(st.tr.setSelection(TextSelection.create(st.doc, 6)))));
  const bl = dePm(s.doc, c.corpo).blocos;
  assert.equal(bl[0].itens.map((i) => i.texto || i.bruto).join(''), 'Antes' + F.QUEBRA_XML);
  assert.equal(bl[1].itens[0].texto, 'Depois');
  assert.ok(terminaEmQuebra(bl[0]) && !terminaEmQuebra(bl[1]));
  const linha = { altura: 15 };
  const folhas = paginar([{ i: 0, tipo: 'p', f: {}, linhas: [linha], antes: 0, depois: 0, quebraDepois: true }, { i: 1, tipo: 'p', f: {}, linhas: [linha], antes: 0, depois: 0 }], 700);
  assert.equal(folhas.length, 2);
});
