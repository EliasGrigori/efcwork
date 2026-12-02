/* v0.6.102 (item 9 do pacote de 01/12): o Quadro.jsx volta para baixo do limite de 800 linhas, sem mudar o que faz.
   Falha na v0.6.101 (1132 linhas) e passa na v0.6.102. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const linhas = (f) => readFileSync(new URL('../../src/quadro/' + f, import.meta.url), 'utf8').split('\n').length;
const PARTES = ['gestosQuadro.js', 'tecladoQuadro.js', 'barraQuadro.jsx', 'painelQuadro.jsx', 'comumQuadro.js'];

test('Quadro.jsx com até 800 linhas', () => { assert.ok(linhas('Quadro.jsx') <= 800, 'Quadro.jsx tem ' + linhas('Quadro.jsx') + ' linhas'); });

test('as partes tiradas existem, cada uma com até 800 linhas', () => {
  for (const f of PARTES) { assert.ok(existsSync(new URL('../../src/quadro/' + f, import.meta.url)), 'falta ' + f); assert.ok(linhas(f) <= 800, f); }
});

test('a área de transferência do quadro é uma só (comumQuadro.js), para copiar no teclado e colar pelo menu verem a mesma', async () => {
  const m = await import('../../src/quadro/comumQuadro.js');
  assert.deepEqual(Object.keys(m.clipQ).sort(), ['interno', 'marca']);
  for (const f of ['Quadro.jsx', 'tecladoQuadro.js']) {
    const s = readFileSync(new URL('../../src/quadro/' + f, import.meta.url), 'utf8');
    assert.ok(!/\bclipInterno\b|\bmarcaClip\b/.test(s), f + ' ainda tem a variável antiga');
  }
  assert.ok(m.limitarZ(9) === 3 && m.limitarZ(0) === 0.2);
});
