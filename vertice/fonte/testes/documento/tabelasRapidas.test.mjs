/* Documento · v0.6.124 (0.7.1h): Tabelas Rápidas (os modelos e o XML do Word), sem navegador. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modelos, xmlDoModelo } from '../../src/documento/tabelasRapidas.js';
import { esquema, paraPm } from '../../src/documento/esquema.js';

const LARG = 481.9; /* A4 com margens de 2,5 cm, em pt */
const conta = (s, re) => (s.match(re) || []).length;

test('cinco modelos, cada um com nome, descrição, estilo e colunas; nenhuma linha mais larga que as colunas', () => {
  const ms = modelos(new Date(2026, 11, 4));
  assert.deepEqual(ms.map((m) => m.k), ['registro', 'checklist', 'matriz', 'secoes', 'calendario']);
  for (const m of ms) {
    assert.ok(m.nome && m.desc && m.estilo && m.cols.length >= 3, m.k);
    for (const l of m.linhas) assert.ok(l.length === 1 || l.length === m.cols.length, `${m.k}: ${l.length}`);
  }
});

test('a largura das colunas soma a largura do texto da folha (em vigésimos de pt), na grade e nas células', () => {
  for (const m of modelos(new Date(2026, 11, 4))) {
    const x = xmlDoModelo(m, LARG, 'X');
    const grade = [...x.matchAll(/<w:gridCol w:w="(\d+)"\/>/g)].map((r) => Number(r[1]));
    assert.equal(grade.length, m.cols.length, m.k);
    assert.equal(grade.reduce((a, b) => a + b, 0), Math.round(LARG * 20), m.k);
    assert.match(x, new RegExp(`<w:tblW w:w="${Math.round(LARG * 20)}" w:type="dxa"/>`));
    assert.match(x, /<w:tblStyle w:val="X"\/>/);
  }
});

test('cabeçalho repete (tblHeader) só nas linhas de cabeçalho; seções e título mesclados (gridSpan) com a seção em cinza', () => {
  const ms = modelos(new Date(2026, 11, 4)), por = (k) => xmlDoModelo(ms.find((m) => m.k === k), LARG, 'X');
  assert.equal(conta(por('registro'), /<w:tblHeader\/>/g), 1);
  const s = por('secoes');
  assert.equal(conta(s, /<w:gridSpan w:val="3"\/>/g), 2);
  assert.equal(conta(s, /w:fill="F2F2F2"/g), 2);
  const c = por('calendario');
  assert.equal(conta(c, /<w:tblHeader\/>/g), 2);
  assert.equal(conta(c, /<w:gridSpan w:val="7"\/>/g), 1);
  assert.match(por('matriz'), /w:firstColumn="1"/);
  assert.match(por('registro'), /w:firstColumn="0"/);
});

test('calendário de dezembro de 2026: começa na terça, 31 dias, 5 semanas; texto com < e & escapado', () => {
  const cal = modelos(new Date(2026, 11, 4)).find((m) => m.k === 'calendario');
  assert.equal(cal.nome, 'Calendário de dezembro');
  const sem = cal.linhas.slice(2);
  assert.equal(sem.length, 5);
  assert.deepEqual(sem[0], ['', '', '1', '2', '3', '4', '5']);
  assert.equal(sem.flat().filter(Boolean).length, 31);
  const x = xmlDoModelo({ k: 't', cols: [1, 1], linhas: [['a<b', 'c&d']] }, 100, '');
  assert.match(x, /a&lt;b/); assert.match(x, /c&amp;d/); assert.doesNotMatch(x, /tblStyle/);
});

test('o XML vira tabela editável (nós de tabela, linha e célula) sem perder linha nem coluna', () => {
  for (const m of modelos(new Date(2026, 11, 4))) {
    const t = paraPm({ blocos: [{ tipo: 'ilha', nome: 'w:tbl', bruto: xmlDoModelo(m, LARG, 'X'), texto: '' }] }, esquema).firstChild;
    assert.equal(t.type.name, 'tabela', m.k);
    assert.equal(t.childCount, m.linhas.length, m.k);
  }
});
