import test from 'node:test';
import assert from 'node:assert/strict';
import { formatarData, resultadoDoCampo, campoXml, avaliarFormula, formatarNumero, codigoDaFormula, lerFormula, entradaXml, lerEntrada, linhasDoIndice, indiceRemissivoXml, ehIndiceRemissivo, propriedades } from '../../src/documento/camposWord.js';

const d = new Date(2026, 11, 6, 9, 5);
test('campos: datas no formato do Word e os resultados', () => {
  assert.equal(formatarData(d, 'dd/MM/yyyy'), '06/12/2026'); assert.equal(formatarData(d, "d 'de' MMMM 'de' yyyy"), '6 de dezembro de 2026'); assert.equal(formatarData(d, 'HH:mm'), '09:05');
  const info = { agora: d.toISOString(), total: 4, palavras: 120, autor: 'Ana', titulo: 'POP de teste', arquivo: 'POP.docx', usuario: 'Bia' };
  assert.equal(resultadoDoCampo(' DATE \\@ "dd/MM/yy" ', info), '06/12/26'); assert.equal(resultadoDoCampo('NUMPAGES', info), '4'); assert.equal(resultadoDoCampo('AUTHOR', info), 'Ana'); assert.equal(resultadoDoCampo('SEQ Figura', info), null);
  assert.match(campoXml('DATE \\@ "dd/MM/yyyy"', '06/12/2026'), /w:instr=" DATE \\@ &quot;dd\/MM\/yyyy&quot; "/);
  assert.deepEqual(propriedades('<dc:creator>Ana</dc:creator><dc:title>T</dc:title>'), { autor: 'Ana', titulo: 'T', assunto: '', criado: '', salvo: '' });
});
test('fórmula: SUM(ABOVE), LEFT, AVERAGE de faixa, conta com células e erros', () => {
  const g = [['Talhão', 'pH', 'Ca'], ['T1', '5,5', '1.200'], ['T2', '6,5', '800'], ['Total', '', '']];
  assert.equal(avaliarFormula('=SUM(ABOVE)', g, 3, 1), 12); assert.equal(avaliarFormula('=SUM(ABOVE)', g, 3, 2), 2000);
  assert.equal(avaliarFormula('=AVERAGE(B2:B3)', g, 3, 1), 6); assert.equal(avaliarFormula('=SUM(LEFT)', g, 1, 3), 1205.5);
  assert.equal(avaliarFormula('=C2/B2*2', g, 3, 0).toFixed(2), '436.36'); assert.equal(avaliarFormula('=1/0', g, 0, 0), '!Divisão por zero'); assert.equal(avaliarFormula('=FOO(1)', g, 0, 0), '!Erro de sintaxe');
  assert.equal(formatarNumero(1205.5, '#.##0,00'), '1.205,50'); assert.equal(formatarNumero(0.25, '0%'), '25%'); assert.equal(formatarNumero(12, ''), '12');
  const c = codigoDaFormula('=SUM(ABOVE)', '#.##0,00'); assert.equal(c, '=SUM(ABOVE) \\# "#,##0.00"'); assert.deepEqual(lerFormula(c), { formula: '=SUM(ABOVE)', fmt: '#.##0,00' });
});
test('índice remissivo: entrada XE, linhas por letra com páginas juntas e subentrada', () => {
  assert.deepEqual(lerEntrada(entradaXml('Solo', 'pH')), { entrada: 'Solo', sub: 'pH' });
  const l = linhasDoIndice([{ entrada: 'Cálcio', pagina: 3 }, { entrada: 'cálcio', pagina: 1 }, { entrada: 'Acerola', pagina: 2 }, { entrada: 'Solo', sub: 'pH', pagina: 4 }, { entrada: 'Cálcio', pagina: 3 }]);
  assert.deepEqual(l, [{ letra: 'A' }, { entrada: 'Acerola', sub: '', paginas: '2' }, { letra: 'C' }, { entrada: 'Cálcio', sub: '', paginas: '1, 3' }, { letra: 'S' }, { entrada: 'Solo', sub: '', paginas: '' }, { entrada: 'Solo', sub: 'pH', paginas: '4' }]);
  const x = indiceRemissivoXml(l); assert.ok(ehIndiceRemissivo(x)); assert.match(x, /INDEX/); assert.match(x, /Cálcio, 1, 3/);
});
