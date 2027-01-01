/* v0.6.321 (D-250): post-it feito sai riscado e mais claro no papel e na imagem também com as caixinhas escondidas, como na tela. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { quadroTudo } from '../../scripts/gerar-quadro-tudo.mjs'; import { desenharQuadro } from '../../src/quadro/desenho.js'; import { estaFeito } from '../../src/quadro/postit.js';
const papel = () => { const cores = [], est = {}; const ctx = new Proxy(est, { get: (o, k) => (k === 'fillText' ? () => cores.push(o.fillStyle) : k === 'measureText' ? (t) => ({ width: String(t).length * 6 }) : k in o ? o[k] : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => { o[k] = v; return true; } }); return { ctx, cores }; };
test('feito sai riscado com e sem as caixinhas', () => {
  const c = quadroTudo(), f = Object.values(c.itens).find((i) => i.tipo === 'postit' && estaFeito(c, i)), n = Object.values(c.itens).find((i) => i.tipo === 'postit' && !estaFeito(c, i)); assert.ok(f && n);
  for (const caixas of [true, false]) { const q = { ...c, caixas }; const a = papel(); desenharQuadro(a.ctx, { ...q, itens: { [f.id]: f }, setas: {} }); assert.ok(a.cores.includes('rgba(31,35,40,.55)'), 'caixinhas ' + caixas); const b = papel(); desenharQuadro(b.ctx, { ...q, itens: { [n.id]: n }, setas: {} }); assert.ok(!b.cores.includes('rgba(31,35,40,.55)')); }
});
