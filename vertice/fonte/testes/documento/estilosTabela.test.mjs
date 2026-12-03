/* Documento · v0.6.117 (0.7.1c): Design da Tabela (estilos, opções, sombreamento, bordas), sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ESTILOS_TABELA, garantirEstiloTabela, lerLook, comLook, comEstilo, opcaoLigada, noTcPr, comBordas, comFundo, ladosDaBorda } from '../../src/documento/estilosTabela.js';
import { AMOSTRAS_TABELA } from '../../src/documento/amostrasTabela.js';
import { lerEstilos } from '../../src/documento/estilos.js';
import { filhos } from '../../src/documento/docx/xmlBruto.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const vazio = `<w:styles ${W}></w:styles>`;

test('cada estilo pronto entra no styles.xml com XML inteiro, o nome do Word e uma amostra na galeria', () => {
  let s = vazio;
  for (const e of ESTILOS_TABELA) {
    const g = garantirEstiloTabela(s, e);
    assert.equal(g.id, e.id); s = g.xml;
    assert.ok(AMOSTRAS_TABELA.some((a) => a.k === e.k), 'amostra ' + e.k);
  }
  assert.doesNotThrow(() => filhos(s));
  assert.equal((s.match(/<w:style /g) || []).length, ESTILOS_TABELA.length);
  assert.equal(garantirEstiloTabela(s, ESTILOS_TABELA[3]).xml, s, 'não duplica');
  const doWord = `<w:styles ${W}><w:style w:type="table" w:styleId="GridTable4-Accent1"><w:name w:val="Grid Table 4 Accent 1"/></w:style></w:styles>`;
  assert.equal(garantirEstiloTabela(doWord, ESTILOS_TABELA.find((e) => e.k === 'grade4azul')).id, 'GridTable4-Accent1', 'usa o que o Word já pôs');
});

test('o estilo lido dá a formatação condicional: cabeçalho azul e branco em negrito, tiras', () => {
  const s = garantirEstiloTabela(vazio, ESTILOS_TABELA.find((e) => e.k === 'grade4azul')).xml;
  const E = lerEstilos({ estilos: s });
  const c = E.condicional('TabeladeGrade4-nfase1');
  assert.equal(c.tipos.get('firstRow').r.negrito, true);
  assert.equal(c.tipos.get('firstRow').r.cor, '#FFFFFF');
  assert.ok(c.tipos.get('band1Horz').tcPr.length);
  assert.equal(c.bandaLin, 1);
});

test('tblLook: ler, mudar uma opção e escrever (val em hexa e os atributos)', () => {
  const cab = '<w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr>';
  const l = lerLook(cab);
  assert.deepEqual([l.firstRow, l.lastRow, l.firstColumn, l.noHBand, l.noVBand], [true, false, true, false, true]);
  assert.equal(opcaoLigada(l, 'tabelaDoc.tirasLinhas'), true);
  assert.equal(opcaoLigada(l, 'tabelaDoc.tirasColunas'), false);
  const n = comLook(cab, { ...l, lastRow: true });
  assert.match(n, /<w:tblLook w:val="04E0" w:firstRow="1" w:lastRow="1"/);
  assert.equal(lerLook('<w:tblPr/>').firstRow, true, 'sem tblLook: o padrão do Word');
  assert.match(comEstilo(cab, 'X'), /^<w:tblPr><w:tblStyle w:val="X"\/><w:tblW/);
  assert.match(comEstilo('<w:tblPr><w:tblStyle w:val="Y"/></w:tblPr>', 'X'), /<w:tblStyle w:val="X"\/><\/w:tblPr>/);
});

test('tcPr: sombreamento e bordas no lugar certo, sem estragar o resto', () => {
  const tc = '<w:tcPr><w:tcW w:w="3000" w:type="dxa"/><w:gridSpan w:val="2"/><w:vAlign w:val="center"/></w:tcPr>';
  const f = comFundo(tc, 'D9E2F3');
  assert.equal(f, '<w:tcPr><w:tcW w:w="3000" w:type="dxa"/><w:gridSpan w:val="2"/><w:shd w:val="clear" w:color="auto" w:fill="D9E2F3"/><w:vAlign w:val="center"/></w:tcPr>');
  assert.equal(comFundo(f, null), tc);
  const b = comBordas(f, { top: true, left: 'nil' });
  assert.match(b, /<w:gridSpan w:val="2"\/><w:tcBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="auto"\/><w:left w:val="nil"\/><\/w:tcBorders><w:shd/);
  assert.equal(noTcPr('', 'shd', '<w:shd w:val="clear" w:fill="FF0000"/>'), '<w:tcPr><w:shd w:val="clear" w:fill="FF0000"/></w:tcPr>');
});

test('Bordas: quais lados cada opção pinta no retângulo 2x2', () => {
  const q = { r0: 0, r1: 1, c0: 0, c1: 1 }, a = { r0: 0, c0: 0, rs: 1, cs: 1 }, d = { r0: 1, c0: 1, rs: 1, cs: 1 };
  assert.deepEqual(ladosDaBorda('externas', a, q), { top: true, left: true });
  assert.deepEqual(ladosDaBorda('internas', a, q), { bottom: true, right: true });
  assert.deepEqual(ladosDaBorda('inferior', d, q), { bottom: true });
  assert.deepEqual(ladosDaBorda('nenhuma', d, q), { top: 'nil', bottom: 'nil', left: 'nil', right: 'nil' });
  assert.deepEqual(ladosDaBorda('vertInterna', d, q), { left: true });
});
