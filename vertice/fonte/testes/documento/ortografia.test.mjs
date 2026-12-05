/* v0.6.146 (0.7.5c): revisão de texto (Editor), AutoCorreção, sinônimos (lista do VERO) e idioma do trecho */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { verificarTexto, autoCorrigir, AUTO_PADRAO, sinonimosDe, naCaixaDe, achadosNoDoc } from '../../src/documento/revisaoTexto.js';
import { esquema, idiomaDoTrecho } from '../../src/documento/esquema.js';

const tipos = (t) => verificarTexto(t).map((a) => a.tipo + ':' + a.trecho + (a.troca != null ? '=' + a.troca : ''));

test('Editor: espaço a mais, palavra repetida, espaço antes da pontuação, falta de espaço e minúscula no começo da frase', () => {
  assert.deepEqual(tipos('a análise  foi feita feita hoje .ok,então'), ['maiuscula:a=A', 'espacoDuplo:  = ', 'repetida:feita feita=feita', 'antesPontuacao: .=.', 'depoisPontuacao:,=, ']);
  assert.deepEqual(tipos('O valor foi 1,5 mg/L. Depois, a Dra. Ana conferiu. www.site.com.br'), []);
  assert.deepEqual(tipos('Fim da coleta. depois veio o laudo.'), ['maiuscula:d=D']);
  assert.deepEqual(tipos('Ver p. ex. a tabela; o Sr. dono assinou.'), []);
});

test('Editor: frase com mais de 40 palavras é longa; o texto excluído (\\ufffc) não vira achado', () => {
  const longa = 'Palavra ' + Array.from({ length: 45 }, (_, i) => 'palavra' + i).join(' ') + '.';
  assert.deepEqual(verificarTexto('Curta. ' + longa).map((a) => a.tipo), ['longa']);
  const d = esquema.nodes.doc.create(null, [esquema.nodes.paragrafo.create(null, [esquema.text('Texto '), esquema.text('o o', [esquema.marks.revisao.create({ t: 'del', autor: 'A' })]), esquema.text(' certo  aqui.')])]);
  const a = achadosNoDoc(d);
  assert.deepEqual(a.map((x) => [x.tipo, x.de, x.ate]), [['espacoDuplo', 16, 18]]);
});

test('AutoCorreção: lista de trocas (com a maiúscula do começo), DUas INiciais, cAPS LOCK e primeira letra da frase', () => {
  const o = AUTO_PADRAO;
  assert.equal(autoCorrigir('nao', 'Ele ', o), 'não');
  assert.equal(autoCorrigir('Nao', 'Ele disse. ', o), 'Não');
  assert.equal(autoCorrigir('(c)', 'Texto ', o), '©');
  assert.equal(autoCorrigir('ANotação', 'A ', o), 'Anotação');
  assert.equal(autoCorrigir('vOCÊ', 'E ', o), 'Você');
  assert.equal(autoCorrigir('depois', 'Fim. ', o), 'Depois');
  assert.equal(autoCorrigir('depois', '', o), 'Depois');
  assert.equal(autoCorrigir('depois', 'A Dra. ', o), null);
  assert.equal(autoCorrigir('NASA', 'A ', o), null);
  assert.equal(autoCorrigir('nao', 'Ele ', { ...o, ligada: false }), null);
  assert.equal(autoCorrigir('nao', 'Ele ', { ...o, trocar: false }), null);
});

test('sinônimos: a lista do VERO acha a palavra, o singular e o masculino; troca com a maiúscula do original', () => {
  const dados = JSON.parse(readFileSync(new URL('../../src/documento/dados/sinonimos-pt-BR.json', import.meta.url), 'utf8'));
  const r = sinonimosDe(dados, 'Rápido');
  assert.ok(r && r.sentidos.length && r.sentidos.some((s) => s.lista.includes('veloz')), JSON.stringify(r && r.sentidos.slice(0, 2)));
  assert.ok(sinonimosDe(dados, 'análises'), 'plural');
  assert.equal(sinonimosDe(dados, 'xyzw'), null);
  assert.equal(naCaixaDe('Rápido', 'veloz'), 'Veloz');
  assert.equal(naCaixaDe('RÁPIDO', 'veloz'), 'VELOZ');
  assert.equal(naCaixaDe('rápido', 'veloz'), 'veloz');
  assert.match(dados.fonte, /VERO/);
});

test('idioma do trecho: w:lang vira lang e w:noProof vira spellcheck="false" na tela', () => {
  assert.deepEqual(idiomaDoTrecho('<w:rPr><w:lang w:val="en-US"/><w:noProof/></w:rPr>'), { lang: 'en-US', spellcheck: 'false' });
  assert.deepEqual(idiomaDoTrecho('<w:rPr><w:b/></w:rPr>'), {});
});
