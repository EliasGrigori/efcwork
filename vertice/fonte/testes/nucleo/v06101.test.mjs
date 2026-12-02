/* v0.6.101: regra de segurança (CSP) da página, como a do Cwork. Falha na v0.6.100 (sem a regra) e passa na v0.6.101. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const modelo = readFileSync(new URL('../../scripts/index.modelo.html', import.meta.url), 'utf8');
const csp = await import('../../scripts/csp.mjs').catch(() => null);

test('o modelo da página traz a regra de segurança logo depois do charset', () => {
  assert.match(modelo, /<meta charset="UTF-8">\s*<meta http-equiv="Content-Security-Policy" content="\{\{CSP\}\}">/);
});

test('script só do próprio site e o script de dentro da página pelo resumo sha256; sem unsafe-inline nem eval', () => {
  assert.ok(csp, 'falta scripts/csp.mjs');
  const html = modelo.replace('{{CSP}}', ''), r = csp.politicaCsp(html);
  const dentro = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(dentro.length >= 1, 'o modelo tem o script que tira a abertura dentro do Cwork');
  const script = r.split('; ').find((x) => x.startsWith('script-src '));
  for (const s of dentro) assert.ok(script.includes("'sha256-" + createHash('sha256').update(s).digest('base64') + "'"), 'falta o resumo de um script de dentro');
  assert.ok(!/unsafe-inline|unsafe-eval|https?:/.test(script), script);
  for (const d of ["default-src 'self'", "base-uri 'none'", "form-action 'self'", "worker-src 'self' blob:", "frame-src 'self' blob:"]) assert.ok(r.includes(d), 'falta: ' + d);
});

test('a montagem recusa um modelo sem o marcador (para a regra não sumir sem aviso)', () => {
  assert.ok(csp, 'falta scripts/csp.mjs');
  assert.throws(() => csp.comCsp('<html><head></head></html>'), /marcador/);
  assert.ok(!csp.comCsp(modelo).includes('{{CSP}}'));
});
