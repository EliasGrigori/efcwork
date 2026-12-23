/* v0.6.235: rapidez: a leitura rápida do endereço da célula dá o mesmo que a de antes, e nenhuma folha de estilo volta a ter [style...] dentro de :has() (cada mudança de style refazia a tela inteira). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { MAX_LIN, chave, lerChave, numCol } from '../../src/planilha/ref.js';

const RX = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/, antes = (k) => { const m = RX.exec(k); if (!m) return null; const c = numCol(m[1]), l = Number(m[2]) - 1; return c < 0 || l < 0 || l >= MAX_LIN ? null : { l, c }; };
test('lerChave: igual ao de antes nos casos comuns, nas pontas e nos inválidos', () => {
  for (const k of ['A1', 'Z9', 'AA10', 'XFD1048576', 'XFE1', 'ZZZ1', 'A0', 'A01', 'A1048577', 'a1', 'aB3', '$A$1', 'A$1', '$A1', 'AAAA1', 'A', '1', '', 'A1b', 'A12345678', 'A0000001', 'AB 1', ' A1', null, undefined, 12]) assert.deepEqual(lerChave(k), antes(k), String(k));
  for (let l = 0; l < MAX_LIN; l += 9973) for (let c = 0; c < 16384; c += 1231) assert.deepEqual(lerChave(chave(l, c)), { l, c });
});
test('nenhum :has() olha o atributo style', () => {
  const ruins = [], ver = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) ver(p); else if (/\.css$/.test(n)) for (const m of readFileSync(p, 'utf8').replace(/\/\*[^]*?\*\//g, '').matchAll(/:has\([^{]*\[style/g)) ruins.push(n + ' ' + m[0]); } };
  ver(new URL('../../src', import.meta.url).pathname); assert.deepEqual(ruins, []);
});
