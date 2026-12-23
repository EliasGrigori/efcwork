/* Vértice Docs v0.6.225 — CSV vira planilha (src/planilha/csv.js) e vários arquivos soltos (src/nucleo/soltar.js). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { textoDoCsv, lerLinhasCsv, acharSeparador, acharDecimal, valorDoCsv, planilhaDoCsv, nomeSemCsv } from '../../src/planilha/csv.js';
import { separarSoltos, MAX_SOLTOS } from '../../src/nucleo/soltar.js';
import { serialDe } from '../../src/planilha/valores.js';

const abrir = (t, nome) => { const s = acharSeparador(t); return planilhaDoCsv(t, { sep: s, decimal: acharDecimal(lerLinhasCsv(t, s, 200), s), nome }); };
const cels = (r) => r.conteudo.abas[r.conteudo.ordem[0]].cel;

test('CSV: acentos em UTF-8, UTF-8 com marca, Windows antigo e UTF-16', () => {
  assert.equal(textoDoCsv(new TextEncoder().encode('Maçã')), 'Maçã');
  assert.equal(textoDoCsv(new Uint8Array([0xef, 0xbb, 0xbf, 0x41])), 'A');
  assert.equal(textoDoCsv(new Uint8Array([0x4d, 0x61, 0xe7, 0xe3])), 'Maçã');
  assert.equal(textoDoCsv(new Uint8Array([0xff, 0xfe, 0x41, 0, 0xe3, 0])), 'Aã');
});
test('CSV: aspas, separador dentro de aspas, linha nova dentro da célula, \\r\\n e linha "sep="', () => {
  assert.deepEqual(lerLinhasCsv('a;"b;1";"diz ""oi"""\r\n"x\ny";2;\r\n\r\n', ';'), [['a', 'b;1', 'diz "oi"'], ['x\ny', '2', '']]);
  assert.deepEqual(lerLinhasCsv('sep=|\r\na|b\r\n', '|'), [['a', 'b']]); assert.equal(acharSeparador('sep=|\r\na|b\r\n'), '|');
  assert.deepEqual(lerLinhasCsv('a;b\nc;d\ne;f', ';', 2), [['a', 'b'], ['c', 'd']]);
});
test('CSV: acha o separador e o jeito do número', () => {
  assert.equal(acharSeparador('Lote;Peso\nA;1,5\nB;2,75\n'), ';'); assert.equal(acharSeparador('lot,weight\nA,1.5\nB,2.75\n'), ','); assert.equal(acharSeparador('a\tb\n1\t2\n'), '\t');
  assert.equal(acharDecimal([['1,5', '1.234,50']], ';'), ','); assert.equal(acharDecimal([['1.5', '1,234.50']], ','), '.');
  assert.equal(acharDecimal([['1.234']], ';'), ',', 'na dúvida, o ponto é de milhar'); assert.equal(acharDecimal([['1.234']], ','), '.');
});
test('CSV: códigos com zero na frente e o que o Excel costuma estragar ficam como texto', () => {
  for (const t of ['001', '0043', '000', '7891234567890123', '2E10', '10-2', '1/2', '=1+1', "'x", '@soma']) assert.equal(valorDoCsv(t).v, t, t);
  assert.equal(valorDoCsv('0').v, 0); assert.equal(valorDoCsv('0,5').v, 0.5); assert.deepEqual(valorDoCsv('  '), { vazio: true });
});
test('CSV: número, dinheiro, porcentagem, data, hora e lógico', () => {
  assert.equal(valorDoCsv('1.234,56').v, 1234.56); assert.equal(valorDoCsv('1,234.56', '.').v, 1234.56); assert.equal(valorDoCsv('-.5', '.').v, -0.5);
  assert.equal(valorDoCsv('1.234', '.').v, 1.234); assert.equal(valorDoCsv('1.234', ',').v, 1234); assert.equal(valorDoCsv('1,5', '.').v, '1,5');
  assert.equal(valorDoCsv('12,5%').v, 0.125); assert.equal(valorDoCsv('12.5%', '.').v, 0.125); assert.equal(valorDoCsv('R$ 10,50').v, 10.5);
  assert.equal(valorDoCsv('22/12/2026').v, serialDe(2026, 12, 22)); assert.equal(valorDoCsv('2026-12-22').v, serialDe(2026, 12, 22)); assert.equal(valorDoCsv('2026-12-22T06:00').v, serialDe(2026, 12, 22) + 0.25);
  assert.equal(valorDoCsv('31/02/2026').v, '31/02/2026'); assert.equal(valorDoCsv('VERDADEIRO').v, true); assert.equal(valorDoCsv('Mamão').v, 'Mamão');
});
test('CSV: planilha nova com células, formatos, colunas largas e a coluna de código lembrada', () => {
  const r = abrir('Código;Produto;Peso;Data\n001;Mamão formosa orgânico;1,5;22/12/2026\n002;Acerola;2;23/12/2026\n', 'Coletas [dez].csv');
  assert.deepEqual([r.linhas, r.colunas, r.codigos], [3, 4, 2]); const c = cels(r), aba = r.conteudo.abas[r.conteudo.ordem[0]];
  assert.equal(c.A2.v, '001'); assert.equal(c.C2.v, 1.5); assert.equal(r.conteudo.estilos[c.D2.s].nf, 'dd/mm/yyyy'); assert.equal(c.D3.s, c.D2.s);
  assert.deepEqual(aba.zeros, { 0: 't' }); assert.ok(aba.larg[1] > 80); assert.ok(!/[[\]]/.test(aba.nome)); assert.equal(nomeSemCsv('Coletas.CSV'), 'Coletas');
  assert.throws(() => planilhaDoCsv('\n\n', { sep: ';', decimal: ',' }), /vazio/);
});
test('Vários soltos: ordem mantida, os que não abrem saem com aviso, limite por vez', () => {
  const f = (name, type = '') => ({ name, type });
  const r = separarSoltos([f('a.pdf'), f('b.zip'), f('c.docx'), f('d.csv')]); assert.deepEqual(r.abrir.map((x) => x.tipo), ['pdf', 'word', 'csv']); assert.match(r.aviso, /"b\.zip"/);
  assert.match(separarSoltos([f('a.zip'), f('b.exe')]).aviso, /^2 arquivos não abrem/);
  const m = separarSoltos(Array.from({ length: MAX_SOLTOS + 3 }, (_, i) => f(i + '.pdf'))); assert.equal(m.abrir.length, MAX_SOLTOS); assert.match(m.aviso, /3 ficaram de fora/);
});
