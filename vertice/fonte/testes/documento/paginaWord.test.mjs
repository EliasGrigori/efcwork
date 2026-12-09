/* Testes da v0.6.169 (0.8.1a): Efeitos do tema, Grade do documento e Direção da seção (no sectPr), colunas espelhadas, Guia
   Fonético e Circundar Caracteres (só para ver) e os Numerais. Falha na v0.6.168. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comEfeitos, efeitosAtuais, EFEITOS } from '../../src/documento/temasDoc.js';
import { sectCom, paginaAtual } from '../../src/documento/formatar.js';
import { lerColunas } from '../../src/documento/secoes.js';
import { lerRuby, lerCircundar } from '../../src/documento/asiaDoc.js';
import { trechosHindi, paraHindi } from '../../src/documento/numeraisDoc.js';

const TEMA = '<a:theme name="Office"><a:themeElements><a:fmtScheme name="Office"><a:fillStyleLst/><a:lnStyleLst/><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst/></a:fmtScheme></a:themeElements></a:theme>';
const SECT = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr>';

test('v0.6.169: Design › Efeitos troca o effectStyleLst e o nome do conjunto, mantendo o resto do tema', () => {
  assert.equal(Object.keys(EFEITOS).length, 8);
  const t = comEfeitos(TEMA, 'Sombra Extrema');
  assert.equal(efeitosAtuais(t), 'Sombra Extrema');
  assert.equal((t.match(/<a:effectStyle>/g) || []).length, 3);
  assert.ok(t.includes('<a:outerShdw blurRad="127000"') && t.includes('<a:fillStyleLst/>') && t.includes('<a:theme name="Office">'));
  assert.ok(comEfeitos(TEMA, 'Brilho na Borda').includes('<a:glow rad="101600">'));
  assert.equal(comEfeitos(TEMA, 'Não existe'), TEMA);
});

test('v0.6.169: Grade do documento e Direção da seção vão para o sectPr na ordem do Word e voltam na janela', () => {
  const s = sectCom(SECT, { valores: { grade: { tipo: 'linesAndChars', linhas: 20, chars: 30 }, bidi: true } });
  assert.match(s, /<w:bidi\/><w:docGrid w:type="linesAndChars" w:linePitch="700" w:charSpace="-?\d+"\/>/);
  const a = paginaAtual(s);
  assert.deepEqual([a.grade.tipo, a.grade.linhas, a.grade.chars, a.bidi], ['linesAndChars', 20, 30, true]);
  const sem = sectCom(s, { valores: { grade: { tipo: 'nenhuma', linhas: 1, chars: 1 }, bidi: false } });
  assert.ok(!sem.includes('<w:bidi') && sem.includes('<w:docGrid w:linePitch="360"/>'));
  assert.equal(paginaAtual(sem).grade.tipo, 'nenhuma');
});

test('v0.6.169: na seção da direita para a esquerda, a 1.ª coluna fica à direita', () => {
  const ltr = lerColunas('<w:sectPr><w:cols w:num="2" w:space="720"/></w:sectPr>', 400);
  const rtl = lerColunas('<w:sectPr><w:cols w:num="2" w:space="720"/><w:bidi/></w:sectPr>', 400);
  assert.deepEqual(ltr.x, [0, 218]);
  assert.deepEqual(rtl.x, [218, 0]);
  assert.ok(rtl.rtl && !ltr.rtl);
  assert.ok(!lerColunas('<w:sectPr><w:bidi w:val="0"/></w:sectPr>', 400).rtl);
});

test('v0.6.169: Guia Fonético e Circundar Caracteres são lidos do XML do Word', () => {
  const r = lerRuby('<w:r><w:ruby><w:rubyPr><w:hps w:val="10"/></w:rubyPr><w:rt><w:r><w:t>かん</w:t></w:r></w:rt><w:rubyBase><w:r><w:t>漢</w:t></w:r></w:rubyBase></w:ruby></w:r>');
  assert.deepEqual(r, { base: '漢', guia: 'かん', pt: 5 });
  assert.deepEqual(lerCircundar('<w:r><w:instrText xml:space="preserve"> eq \\o\\ac(○,字)</w:instrText></w:r>'), { forma: '○', texto: '字' });
  assert.deepEqual(lerCircundar('<w:r><w:instrText> EQ \\o(□,A)</w:instrText></w:r>'), { forma: '□', texto: 'A' });
  assert.equal(lerCircundar('<w:r><w:instrText> PAGE </w:instrText></w:r>'), null);
});

test('v0.6.169: Numerais: Hindi em todos, Contexto só perto de texto árabe ou em parágrafo da direita para a esquerda', () => {
  assert.equal(paraHindi('Lote 2026'), 'Lote ٢٠٢٦');
  assert.deepEqual(trechosHindi('Lote 123 e 45', 'hindi'), [[5, 8], [11, 13]]);
  assert.deepEqual(trechosHindi('Lote 123', 'arabe'), []);
  assert.deepEqual(trechosHindi('Lote 123', 'contexto'), []);
  assert.deepEqual(trechosHindi('مرحبا 45', 'contexto'), [[6, 8]]);
  assert.deepEqual(trechosHindi('Lote 7', 'contexto', true), [[5, 6]]);
});
