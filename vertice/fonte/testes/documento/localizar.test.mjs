/* v0.6.160 (0.7.8b): Localização Avançada sem tela: opções, curingas, códigos especiais, troca e Ir Para */
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarRegex, textoDaTroca, escolherAlvo, ESPECIAIS, ALVOS } from '../../src/documento/localizarAvancado.js';

const acha = (q, o, t) => (t.match(montarRegex(q, o)) || []);

test('opções: maiúsculas, palavras inteiras, prefixo e sufixo', () => {
  const t = 'Lote lote loteamento colote';
  assert.deepEqual(acha('lote', {}, t), ['Lote', 'lote', 'lote', 'lote']);
  assert.deepEqual(acha('lote', { caso: true }, t), ['lote', 'lote', 'lote']);
  assert.deepEqual(acha('lote', { palavra: true }, t), ['Lote', 'lote']);
  assert.deepEqual(acha('lote', { prefixo: true }, t).length, 3);
  assert.deepEqual(acha('lote', { sufixo: true }, t).length, 3);
});

test('ignorar pontuação e espaços', () => {
  assert.deepEqual(acha('um dois', { semPontuacao: true }, 'um, dois'), ['um, dois']);
  assert.deepEqual(acha('pH7', { semEspacos: true }, 'pH 7'), ['pH 7']);
});

test('curingas do Word: ? * [ ] [!] < > {n,m} @', () => {
  const t = 'lote late 123 4567 ab aab casa';
  assert.deepEqual(acha('l?te', { curinga: true }, t), ['lote', 'late']);
  assert.deepEqual(acha('[0-9]{3,4}', { curinga: true }, t), ['123', '4567']);
  assert.deepEqual(acha('<a@b>', { curinga: true }, t), ['ab', 'aab']);
  assert.deepEqual(acha('<c*a>', { curinga: true, caso: true }, t), ['casa']);
  assert.deepEqual(acha('[!l]ate', { curinga: true }, 'late bate'), ['bate']);
});

test('códigos especiais: ^p, ^t, ^#, ^$, ^?', () => {
  assert.deepEqual(acha('^p^p', {}, 'a\n\nb'), ['\n\n']);
  assert.deepEqual(acha('^t', {}, 'a\tb'), ['\t']);
  assert.deepEqual(acha('^#^#', {}, 'lote 42'), ['42']);
  assert.deepEqual(acha('^$^#', {}, 'A1 22 b3'), ['A1', 'b3']);
  assert.equal(ESPECIAIS.length, 12);
});

test('o texto da troca: ^p, ^t, ^& e \\1 com curingas', () => {
  const a = { texto: 'lote 12', grupos: ['lote', '12'] };
  assert.equal(textoDaTroca('[^&]', a), '[lote 12]');
  assert.equal(textoDaTroca('a^pb^tc', a), 'a\nb\tc');
  assert.equal(textoDaTroca('\\2-\\1', a, true), '12-lote');
});

test('Ir Para: próximo, anterior, número e +n / -n', () => {
  assert.equal(ALVOS.length, 13);
  assert.equal(escolherAlvo(5, '', 1), 2);
  assert.equal(escolherAlvo(5, '', 1, true), 0);
  assert.equal(escolherAlvo(5, '3', 0), 2);
  assert.equal(escolherAlvo(5, '+2', 1), 3);
  assert.equal(escolherAlvo(5, '-9', 3), 0);
  assert.equal(escolherAlvo(0, '1', 0), -1);
  assert.equal(escolherAlvo(5, 'x', 0), -1);
});
