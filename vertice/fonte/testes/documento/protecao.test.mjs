/* Vértice Docs v0.6.141 (0.7.4b): regras da proteção (protecaoDoc.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../../src/documento/protecaoDoc.js';

test('hash antigo do Word: o exemplo do padrão ("Example" = 64CEED7E, invertido 7EEDCE64) e senha vazia', () => {
  assert.equal(P.hashAntigo('Example').toString(16).toUpperCase(), '64CEED7E');
  assert.equal(P.hexInvertido(P.hashAntigo('Example')), '7EEDCE64');
  assert.equal(P.hashAntigo(''), 0);
});
test('comProtecao: no lugar do Word (antes do defaultTabStop), troca e tira; lerProtecao lê', async () => {
  const s = '<w:settings xmlns:w="x"><w:zoom w:percent="100"/><w:defaultTabStop w:val="708"/><w:compat/></w:settings>';
  const p = await P.protecaoNova('forms', 'abc');
  const s1 = P.comProtecao(s, p);
  assert.match(s1, /<w:zoom w:percent="100"\/><w:documentProtection w:edit="forms" w:formatting="1" w:enforcement="1" w:cryptProviderType="rsaAES"[^>]*w:cryptSpinCount="100000" w:hash="[^"]{88}" w:salt="[^"]{24}"\/><w:defaultTabStop/);
  const l = P.lerProtecao(s1);
  assert.deepEqual([l.edit, l.ligada, l.temSenha, l.sid], ['forms', true, true, '14']);
  assert.equal(P.modoDe(l), 'campos');
  assert.ok(await P.senhaConfere(l, 'abc')); assert.ok(!(await P.senhaConfere(l, 'abd')));
  assert.equal(P.lerProtecao(P.comProtecao(s1, null)).ligada, false);
  assert.match(P.comProtecao(s1, { edit: 'readOnly' }), /<w:documentProtection w:edit="readOnly" w:enforcement="1"\/>/);
  assert.equal(P.modoDe(P.lerProtecao(P.comProtecao(s, { edit: 'readOnly' }))), 'nada');
  assert.equal(P.modoDe(P.lerProtecao('<w:settings><w:documentProtection w:edit="forms" w:enforcement="0"/></w:settings>')), 'tudo');
});
