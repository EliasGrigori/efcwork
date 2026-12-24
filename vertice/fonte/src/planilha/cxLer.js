/* Vértice Docs v0.6.247 — lê o texto "A1:C20" ou "Aba!A1:C20" como matriz { v, t } para os gráficos novos (até 20 mil células). */
import { lerEndereco, normalFaixa } from './ref.js';
import { estiloDe } from './modelo.js';
import { formatar } from './formato.js';
import { chave } from './ref.js';
import { ehFxResumo } from './graficos.js';

export function lerMatriz(c, motor, texto, abaPadrao) {
  let t = String(texto || '').trim().replace(/\$/g, ''), aba = abaPadrao; const m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(t);
  if (m) { const n = (m[1] ? m[1].replace(/''/g, "'") : m[2]).trim().toLocaleLowerCase('pt-BR'); aba = c.ordem.find((x) => c.abas[x].nome.toLocaleLowerCase('pt-BR') === n); if (!aba) return { erro: `Não achei a aba "${(m[1] || m[2]).trim()}".` }; t = m[3].trim(); }
  if (ehFxResumo(t)) return { erro: 'Este tipo lê células: diga a área do resumo, por exemplo A3:B12.' };
  const e = lerEndereco(t.toUpperCase()); if (!e) return { erro: 'Diga as células, por exemplo A1:C20.' }; const f = normalFaixa(e), u = motor.usado(aba); f.l2 = Math.min(f.l2, Math.max(f.l1, u.lMax)); f.c2 = Math.min(f.c2, Math.max(f.c1, u.cMax));
  if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 20000) return { erro: 'São células demais para um gráfico (até 20 mil).' };
  const out = []; for (let l = f.l1; l <= f.l2; l++) { const r = []; for (let k = f.c1; k <= f.c2; k++) { let v; try { v = motor.valor(aba, l, k); } catch { v = null; } if (v && typeof v === 'object') v = null; let x = ''; if (v != null && v !== '') { try { x = formatar(v, estiloDe(c, c.abas[aba].cel[chave(l, k)] || {}).nf).t; } catch { x = String(v); } } r.push({ v, t: x }); } out.push(r); }
  return { aba, f, m: out };
}
