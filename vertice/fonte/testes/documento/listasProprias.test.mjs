/* Documento · v0.6.112 (fecha a v0.7.0): listas definidas nas janelas (numbering.xml), sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { garantirLista, niveisDaLista, tipoDaLista, nivelProprio } from '../../src/documento/partesDoc.js';
import { lerEstilos } from '../../src/documento/estilos.js';
import { rotuloDoNivel, NIVEIS_PADRAO, numeroNo } from '../../src/documento/listasDoc.js';

const vazio = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"></w:numbering>';

test('marcador próprio: símbolo, fonte, cor e alinhamento no nível 1; os outros níveis seguem o padrão', () => {
  const g = garantirLista(vazio, 'marcadores', { niveis: [{ fmt: 'bullet', txt: '★', jc: 'center', esq: 720, pend: 360, fonte: 'Georgia', cor: 'FF0000' }] });
  assert.equal(tipoDaLista(g.xml, g.numId), 'marcadores');
  const n = niveisDaLista(g.xml, g.numId);
  assert.deepEqual([n[0].fmt, n[0].txt, n[0].jc, n[0].fonte, n[0].cor], ['bullet', '★', 'center', 'Georgia', 'FF0000']);
  assert.equal(n[1].txt, '◦');
  assert.match(g.xml, /<w:lvlJc w:val="center"\/><w:pPr><w:ind w:left="720" w:hanging="360"\/><\/w:pPr><w:rPr><w:rFonts w:ascii="Georgia" w:hAnsi="Georgia" w:cs="Georgia" w:hint="default"\/><w:color w:val="FF0000"\/><\/w:rPr>/);
});

test('a mesma definição não repete a lista; uma diferente cria outra', () => {
  const d = [{ fmt: 'upperRoman', txt: 'Etapa %1:', negrito: true }];
  const a = garantirLista(vazio, 'numerada', { niveis: d });
  const b = garantirLista(a.xml, 'numerada', { niveis: d });
  const c = garantirLista(b.xml, 'numerada', { niveis: [{ fmt: 'decimal', txt: 'Passo %1 -' }] });
  assert.equal(a.numId, b.numId);
  assert.notEqual(b.numId, c.numId);
  assert.equal((c.xml.match(/<w:abstractNum\b/g) || []).length, 2);
});

test('texto com & < > " vai escapado e volta igual', () => {
  const g = garantirLista(vazio, 'numerada', { niveis: [{ fmt: 'decimal', txt: 'P&D <%1> "x"' }] });
  assert.match(g.xml, /w:lvlText w:val="P&amp;D &lt;%1&gt; &quot;x&quot;"/);
  assert.equal(niveisDaLista(g.xml, g.numId)[0].txt, 'P&D <%1> "x"');
});

test('o desenho do Documento conta como o Word: "Etapa I:", "a)" e "1.a.1.", com a letra e o alinhamento do nível', () => {
  const ns = NIVEIS_PADRAO();
  ns[1] = { ...ns[1], fmt: 'lowerLetter', txt: '%2)' };
  const g = garantirLista(vazio, 'niveis', { niveis: ns });
  const E = lerEstilos({ numeracao: g.xml });
  const pPr = (n) => `<w:pPr><w:numPr><w:ilvl w:val="${n}"/><w:numId w:val="${g.numId}"/></w:numPr></w:pPr>`;
  const r = [0, 1, 2, 0].map((n) => E.paragrafo(pPr(n)).p.marcador);
  assert.deepEqual(r, ['1.', 'a)', '1.a.1.', '2.']);
  const h = garantirLista(vazio, 'numerada', { niveis: [{ fmt: 'upperRoman', txt: 'Etapa %1:', negrito: true, jc: 'right', fonte: 'Georgia' }] });
  const E2 = lerEstilos({ numeracao: h.xml });
  const p = E2.paragrafo(`<w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${h.numId}"/></w:numPr></w:pPr>`).p;
  assert.deepEqual([p.marcador, p.marcadorJc, p.marcadorR.negrito, p.marcadorR.fonte], ['Etapa I:', 'right', true, 'Georgia']);
});

test('prévia das janelas: rotuloDoNivel e numeroNo (romano, letra, 01)', () => {
  assert.equal(rotuloDoNivel('Etapa %1:', [{ fmt: 'upperRoman' }], [4]), 'Etapa IV:');
  assert.equal(rotuloDoNivel('%1.%2.', [{ fmt: 'decimal' }, { fmt: 'lowerLetter' }], [2, 3]), '2.c.');
  assert.equal(numeroNo(7, 'decimalZero'), '07');
});

test('nivelProprio: recuo e pendurado nunca negativos; início pelo número dado', () => {
  const x = nivelProprio(0, { fmt: 'decimal', txt: '%1.', esq: -5, pend: -1, inicio: 3 });
  assert.match(x, /<w:start w:val="3"\/>/);
  assert.match(x, /<w:ind w:left="0" w:hanging="0"\/>/);
});
