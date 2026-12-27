/* v0.6.286: os consertos do retorno dos testes da v0.6.265 (a parte sem tela). */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { transporFormula } from '../../src/planilha/operacoes.js'; import { relampago } from '../../src/planilha/relampago.js'; import { valorDoCsv } from '../../src/planilha/csv.js';
import { formatoDoCampo } from '../../src/documento/camposPagina.js'; import { comDiferencas } from '../../src/documento/notaFormato.js'; import { garantirVinculo } from '../../src/documento/estilosDoc.js';
import { mudancasArvore } from '../../src/quadro/organizarMapa.js'; import { mudancasDosLigados } from '../../src/quadro/graficoLigado.js'; import { lerXlsx } from '../../src/planilha/xlsx/ler.js';

test('Transpor: a referência troca linha por coluna; com $ fica', () => {
  assert.equal(transporFormula('B2*2', 1, 2, 5, 3), 'D5*2'); /* C2 (=B2*2, a da esquerda) colada em D6: a de cima */
  assert.equal(transporFormula('SUM(A1:C1)', 0, 3, 3, 0), 'SUM(A1:A3)');
  assert.equal(transporFormula('$B$2*2', 1, 2, 5, 3), '$B$2*2');
  assert.equal(transporFormula('A1', 1, 2, 0, 0), '#REF!');
});
test('Preenchimento Relâmpago: iniciais pelo nome e dúvida avisada', () => {
  const N = [['Ana Souza', 'A-98'], ['Bruno Costa', 'B-7'], ['Carla Dias', 'C-33'], ['Davi Nunes', 'A-12']], r = (e) => relampago(N.map((x, l) => ({ l: l + 1, linha: x, sai: l ? '' : e })));
  assert.deepEqual(r('AS').novos.map((n) => n.t), ['BC', 'CD', 'DN']); assert.equal(r('AS').duvida, null);
  assert.ok(r('a').duvida); assert.deepEqual(r('Ana').novos.map((n) => n.t), ['Bruno', 'Carla', 'Davi']);
});
test('CSV: código de 13 dígitos aparece inteiro; número comum continua Geral', () => { assert.deepEqual(valorDoCsv('7891234567890'), { v: 7891234567890, nf: '0' }); assert.deepEqual(valorDoCsv('1234'), { v: 1234 }); });
test('número da página: o formato do campo', () => { assert.equal(formatoDoCampo('PAGE \\* ROMAN'), 'upperRoman'); assert.equal(formatoDoCampo(' PAGE  \\* roman '), 'lowerRoman'); assert.equal(formatoDoCampo('PAGE \\* ALPHABETIC'), 'upperLetter'); assert.equal(formatoDoCampo('PAGE \\* MERGEFORMAT'), null); });
test('nota: negrito num pedaço divide o trecho e guarda o resto', () => {
  const x = comDiferencas('<w:p><w:r><w:footnoteRef/></w:r><w:r><w:rPr><w:sz w:val="18"/></w:rPr><w:t xml:space="preserve"> um dois</w:t></w:r></w:p>', [{ de: 3, ate: 7, k: 'b', liga: true }], 1);
  assert.match(x, /<w:footnoteRef\/>/); assert.match(x, /<w:b\/><w:sz w:val="18"\/><\/w:rPr><w:t xml:space="preserve">dois</); assert.match(x, /<w:rPr><w:sz w:val="18"\/><\/w:rPr><w:t xml:space="preserve"> um </);
});
test('estilo vinculado: Título 1 ganha o par de caractere uma vez só; estilo da pessoa não', () => {
  const s = '<w:styles><w:style w:type="paragraph" w:styleId="T1"><w:name w:val="heading 1"/><w:basedOn w:val="N"/><w:next w:val="N"/><w:qFormat/><w:rPr><w:b/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="X"><w:name w:val="Meu"/></w:style></w:styles>';
  const g = garantirVinculo(s, 'T1'); assert.equal(g.vinculo, 'T1Char'); assert.match(g.xml, /<w:next w:val="N"\/><w:link w:val="T1Char"\/>/); assert.equal(garantirVinculo(g.xml, 'T1').xml, g.xml); assert.equal(garantirVinculo(s, 'X').vinculo, '');
});
test('Organizar em árvore com seta de volta: começa no da esquerda e avisa', () => {
  const it = (id, x) => ({ id, tipo: 'postit', x, y: 0, w: 100, h: 50, texto: id }), seta = (id, a, b) => ({ id, de: { id: a }, para: { id: b } });
  const c = { itens: { r: it('r', 0), a: it('a', 200), b: it('b', 400) }, setas: { s1: seta('s1', 'r', 'a'), s2: seta('s2', 'a', 'b'), s3: seta('s3', 'b', 'r') }, ordem: ['r', 'a', 'b'] };
  const q = mudancasArvore(c, ['a']); assert.equal(q.volta, 'r'); assert.ok(!q.mud['itens.r']);
});
test('gráfico ligado: segue a aba com o nome trocado e a planilha de uma aba só', () => {
  const cont = { abas: { x1: { id: 'x1', nome: 'Coletas', cel: { A1: { v: 'Mês' }, B1: { v: 'Peso' }, A2: { v: 'Jan' }, B2: { v: 7 } } } }, ordem: ['x1'], estilos: [{}] }, it = (lig) => ({ id: 'g', tipo: 'grafico', origem: 'planilha', grade: [['']], lig });
  for (const lig of [{ id: 'p', nome: 'P', aba: 'Planilha1', abaId: 'x1', faixa: 'A1:B2' }, { id: 'p', nome: 'P', aba: 'Planilha1', faixa: 'A1:B2' }]) { const r = mudancasDosLigados([it(lig)], new Map([['p', { conteudo: cont, nome: 'P' }]])), n = r.mudancas['itens.g']; assert.equal(n.lig.aba, 'Coletas'); assert.equal(n.lig.abaId, 'x1'); assert.equal(n.grade[1][1], 7); assert.ok(!n.lig.sumiu); }
  const r = mudancasDosLigados([it({ id: 'p', nome: 'P', aba: 'Outra', abaId: 'zz', faixa: 'A1:B2' })], new Map([['p', { conteudo: cont, nome: 'P' }]])); assert.equal(r.semAba, 1); assert.equal(r.sumiram, 0);
});
test('o arquivo de teste abre com o zoom de cada aba', async () => { const r = await lerXlsx(readFileSync(new URL('../amostras/amostra-retorno265.xlsx', import.meta.url)), { aoProgresso() {} }); assert.deepEqual(Object.values(r.conteudo.abas).slice(0, 2).map((a) => a.vistaXl.z), [80, 120]); });
