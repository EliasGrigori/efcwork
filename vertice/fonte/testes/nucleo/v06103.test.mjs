/* v0.6.103 (item 10 do pacote de 01/12): o App.jsx ganha folga (estava com 799 linhas, limite 800), sem mudar o que faz.
   Falha na v0.6.102 (799 linhas) e passa na v0.6.103. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const linhas = (f) => readFileSync(new URL('../../src/' + f, import.meta.url), 'utf8').split('\n').length;

test('App.jsx com até 700 linhas (folga de 100 para as próximas versões)', () => { assert.ok(linhas('App.jsx') <= 700, 'App.jsx tem ' + linhas('App.jsx')); });

test('as partes tiradas existem, cada uma com até 800 linhas', () => {
  for (const f of ['ui/appPartes.jsx', 'ui/tecladoCelular.js', 'ui/conteudoApp.jsx', 'ui/telaApp.jsx']) {
    assert.ok(existsSync(new URL('../../src/' + f, import.meta.url)), 'falta ' + f); assert.ok(linhas(f) <= 800, f);
  }
});
