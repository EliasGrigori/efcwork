/* Vértice Docs v0.6.247 — lê o texto "A1:C20" ou "Aba!A1:C20" como matriz { v, t } para os gráficos novos (até 20 mil células). */
import { lerEndereco, normalFaixa } from './ref.js';
import { estiloDe } from './modelo.js';
import { formatar } from './formato.js';
import { chave } from './ref.js';
import { ehFxResumo, faixaDoResumo } from './graficos.js';

/* v0.6.260: ligado à tabela dinâmica: 'resumo#c' = os itens de Linhas; 'resumo#0', '#1'... = cada coluna de números; 'resumo#t0' = o nome dela ('resumo~d2#c' na segunda tabela da aba) */
export const ehRefResumo = (fx) => /^resumo(~d\d+)?#(c|t?\d+)$/i.test(String(fx || ''));
/** O que o resumo mostra ao gráfico: { ls: linhas, cs: colunas (a primeira é a dos itens), l1 (títulos), nomes } ou null. */
function partesDoResumo(aba, fx) {
  const rs = faixaDoResumo(aba, fx); if (!rs || !rs.f) return null; const { f, ocultos: o } = rs, ls = [], cs = [f.c1];
  for (let l = f.l1 + 1; l <= f.l2; l++) if (!o.l[l]) ls.push(l); for (let k = f.c1 + 1; k <= f.c2; k++) if (!o.c[k]) cs.push(k); return ls.length && cs.length > 1 ? { ls, cs, l1: f.l1, nomes: cs.map((k) => (rs.resumo.nomes || [])[k - f.c1] || '') } : null;
}
/** As células de verdade de uma referência ao resumo: { ls, c, nome (só no título) } ou null. */
export function celulasDoResumo(aba, fx) {
  const [base, p] = String(fx).split('#'), q = partesDoResumo(aba, base); if (!q) return null; if (p.toLowerCase() === 'c') return { ls: q.ls, c: q.cs[0] };
  const t = /^t/i.test(p), k = q.cs[+p.replace(/\D/g, '') + 1]; return k == null ? null : t ? { ls: [q.l1], c: k, nome: q.nomes[q.cs.indexOf(k)] } : { ls: q.ls, c: k };
}
/** "resumo#0" → "B4:B7 B9" (para gravar no Excel); null se o resumo não tem mais essa parte. */
export function enderecoDoResumo(aba, fx) {
  const q = celulasDoResumo(aba, fx); if (!q) return null; const out = []; for (let i = 0; i < q.ls.length;) { let j = i; while (j + 1 < q.ls.length && q.ls[j + 1] === q.ls[j] + 1) j++; const a = chave(q.ls[i], q.c), b = chave(q.ls[j], q.c); out.push(a === b ? a : a + ':' + b); i = j + 1; } return out.join(' ');
}

/** v0.6.285 (Grok 260.3): gráfico novo que veio do arquivo preso às células do resumo: volta a acompanhar a tabela dinâmica (senão, com menos
    itens no filtro, o "Total geral" subia para dentro dele). Só quando as células são exatamente as do resumo. */
export function religarAoResumo(abas, aba, dims) {
  for (const d of dims) {
    if (!d.r || ehRefResumo(d.r.fx)) continue; const A = abas[d.r.aba || aba.id]; if (!A) continue;
    const refs = [[A.din, 'resumo'], ...(A.dins || []).map((x) => [x, 'resumo~' + x.k])].filter(([x]) => x && x.graf); let achou = null;
    for (const [x, base] of refs) { const n = x.graf.c2 - x.graf.c1; for (const p of ['c', ...Array.from({ length: Math.min(60, n) }, (_, i) => String(i))]) if (enderecoDoResumo(A, `${base}#${p}`) === d.r.fx) { achou = `${base}#${p}`; break; } if (achou) break; }
    if (achou) d.pronto = achou;
  }
  /* todas as partes (nomes e números) ou nenhuma: metade presa e metade solta misturaria as linhas */
  const com = dims.filter((d) => d.r); if (com.length && com.every((d) => d.pronto)) for (const d of com) d.r = { ...d.r, fx: d.pronto }; for (const d of dims) delete d.pronto;
}

export function lerMatriz(c, motor, texto, abaPadrao) {
  let t = String(texto || '').trim().replace(/\$/g, ''), aba = abaPadrao; const m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(t);
  if (m) { const n = (m[1] ? m[1].replace(/''/g, "'") : m[2]).trim().toLocaleLowerCase('pt-BR'); aba = c.ordem.find((x) => c.abas[x].nome.toLocaleLowerCase('pt-BR') === n); if (!aba) return { erro: `Não achei a aba "${(m[1] || m[2]).trim()}".` }; t = m[3].trim(); }
  const cel = (l, k) => { let v; try { v = motor.valor(aba, l, k); } catch { v = null; } if (v && typeof v === 'object') v = null; let x = ''; if (v != null && v !== '') { try { x = formatar(v, estiloDe(c, c.abas[aba].cel[chave(l, k)] || {}).nf).t; } catch { x = String(v); } } return { v, t: x }; };
  if (ehFxResumo(t)) { const q = partesDoResumo(c.abas[aba], t); if (!q) return { erro: 'O resumo precisa de um campo em Linhas e outro em Valores para virar gráfico.' }; return { aba, res: t.toLowerCase(), m: [q.nomes.map((n) => ({ v: n, t: n })), ...q.ls.map((l) => q.cs.map((k) => cel(l, k)))] }; }
  const e = lerEndereco(t.toUpperCase()); if (!e) return { erro: 'Diga as células, por exemplo A1:C20.' }; const f = normalFaixa(e), u = motor.usado(aba); f.l2 = Math.min(f.l2, Math.max(f.l1, u.lMax)); f.c2 = Math.min(f.c2, Math.max(f.c1, u.cMax));
  if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 20000) return { erro: 'São células demais para um gráfico (até 20 mil).' };
  const out = []; for (let l = f.l1; l <= f.l2; l++) { const r = []; for (let k = f.c1; k <= f.c2; k++) r.push(cel(l, k)); out.push(r); }
  return { aba, f, m: out };
}
