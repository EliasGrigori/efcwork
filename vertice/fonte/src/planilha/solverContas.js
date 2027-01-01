/* Vértice Docs · Planilha (v0.6.335): os três métodos do Solver do Excel, sem tela e sem planilha.
   Problema p = { n, x0, lo[], hi[], int: Set, grupos: [[índices que devem ser todos diferentes]], f(x) → { z, g: [[esquerda, direita, op]] } }.
   Sempre minimiza z. Cada método é um gerador: entrega { it, z } de vez em quando (a tela respira) e devolve { ok, x, motivo }.
   LP: simplex de duas fases com ramificação para os inteiros. Não linear: lagrangiano aumentado com gradiente por diferenças (BFGS) dentro dos
   limites. Evolucionário: evolução diferencial com sorteio repetível. */
const INF = Infinity, EPS = 1e-9;
const viola = (e, d, op) => { const q = op === '<=' ? e - d : op === '>=' ? d - e : Math.abs(e - d); return q > 0 ? q : 0; };
export const TOL = 1e-6;
export const falta = (g) => g.reduce((m, [e, d, op]) => Math.max(m, viola(e, d, op) / Math.max(1, Math.abs(d))), 0);
const bom = (r) => Number.isFinite(r.z) && r.g.every((q) => Number.isFinite(q[0]) && Number.isFinite(q[1]));

/* ---------- linear ---------- */
/** Acha os coeficientes andando um passo em cada variável. null = a conta não é linear. */
export function linearizar(p, x0 = p.x0) {
  const n = p.n, base = Array.from({ length: n }, (_, i) => (Number.isFinite(p.lo[i]) ? p.lo[i] : Number.isFinite(p.hi[i]) ? p.hi[i] : 0)), r0 = p.f(base); if (!bom(r0)) return null; const c = [], m = r0.g.length, A = Array.from({ length: m }, () => new Array(n).fill(0)), esc = base.map((b, i) => { const q = Number.isFinite(p.hi[i]) && Number.isFinite(p.lo[i]) ? (p.hi[i] - p.lo[i]) / 2 : Math.max(1, Math.abs((x0[i] || 0) - b)); return (q > 0 ? q : 1) * (Number.isFinite(p.lo[i]) || !Number.isFinite(p.hi[i]) ? 1 : -1); });
  for (let i = 0; i < n; i++) { const x = base.slice(); x[i] += esc[i]; const r = p.f(x); if (!bom(r) || r.g.length !== m) return null; c.push((r.z - r0.z) / esc[i]); for (let j = 0; j < m; j++) A[j][i] = (r.g[j][0] - r.g[j][1] - r0.g[j][0] + r0.g[j][1]) / esc[i]; }
  /* confere em pontos no meio do caminho */
  for (const t of [0.37, 1.6]) { const x = base.map((b, i) => b + esc[i] * t * (1 + (i % 3) * 0.21)), r = p.f(x); if (!bom(r)) return null; const ver = (a, b, s) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b), s); let z = r0.z, s = Math.abs(z); c.forEach((q, i) => { z += q * (x[i] - base[i]); s += Math.abs(q * (x[i] - base[i])); }); if (!ver(z, r.z, s)) return null; for (let j = 0; j < m; j++) { let v = r0.g[j][0] - r0.g[j][1], sj = Math.abs(v); A[j].forEach((q, i) => { v += q * (x[i] - base[i]); sj += Math.abs(q * (x[i] - base[i])); }); if (!ver(v, r.g[j][0] - r.g[j][1], sj)) return null; } }
  /* passa para: A x (op) b */
  const limpa = (v) => (Math.abs(v) < 1e-13 ? 0 : v); return { c: c.map(limpa), z0: r0.z - c.reduce((a, q, i) => a + q * base[i], 0), A: A.map((l) => l.map(limpa)), b: A.map((l, j) => l.reduce((a, q, i) => a + q * base[i], 0) - (r0.g[j][0] - r0.g[j][1])), op: r0.g.map((q) => q[2]) };
}
/** Simplex de duas fases, com limites nas variáveis. → { st: 'otimo' | 'semSolucao' | 'semLimite', x, z, sombra, reduzido } */
export function simplex({ c, A, b, op }, lo, hi) {
  const n = c.length, col = [], fixo = lo.map((l, i) => (Number.isFinite(l) ? l : Number.isFinite(hi[i]) ? hi[i] : 0)); /* x = fixo + soma(sinal·y) */
  for (let i = 0; i < n; i++) { if (lo[i] > hi[i] + EPS) return { st: 'semSolucao' }; if (Number.isFinite(lo[i])) col.push([i, 1]); else if (Number.isFinite(hi[i])) col.push([i, -1]); else { col.push([i, 1]); col.push([i, -1]); } }
  const L = A.map((l, j) => ({ a: col.map(([i, s]) => s * l[i]), b: b[j] - l.reduce((q, v, i) => q + v * fixo[i], 0), op: op[j], j })); for (let k = 0; k < col.length; k++) { const [i] = col[k]; if (Number.isFinite(lo[i]) && Number.isFinite(hi[i])) { const a = new Array(col.length).fill(0); a[k] = 1; L.push({ a, b: hi[i] - lo[i], op: '<=', j: -1 - i }); } }
  for (const l of L) { const s = Math.max(...l.a.map(Math.abs), 0) || 1; l.s = s; l.a = l.a.map((v) => v / s); l.b /= s; l.neg = l.b < 0; if (l.neg) { l.a = l.a.map((v) => -v); l.b = -l.b; l.op = l.op === '<=' ? '>=' : l.op === '>=' ? '<=' : '='; } }
  const m = L.length, nv = col.length; let nc = nv; const folga = L.map((l) => (l.op === '=' ? -1 : nc++)), art = L.map((l) => (l.op === '<=' ? -1 : nc++)), T = L.map((l, r) => { const v = new Float64Array(nc + 1); l.a.forEach((q, k) => { v[k] = q; }); if (folga[r] >= 0) v[folga[r]] = l.op === '<=' ? 1 : -1; if (art[r] >= 0) v[art[r]] = 1; v[nc] = l.b; return v; }), B = L.map((_, r) => (art[r] >= 0 ? art[r] : folga[r])), ehArt = new Set(art.filter((q) => q >= 0));
  const pivo = (z, r, k) => { const q = T[r][k], lr = T[r]; for (let j = 0; j <= nc; j++) lr[j] /= q; for (let i = 0; i < m; i++) if (i !== r) { const f = T[i][k]; if (f) for (let j = 0; j <= nc; j++) T[i][j] -= f * lr[j]; } const f = z[k]; if (f) for (let j = 0; j <= nc; j++) z[j] -= f * lr[j]; B[r] = k; };
  const roda = (custo, proib) => { const z = new Float64Array(nc + 1); custo.forEach((v, k) => { z[k] = v; }); for (let i = 0; i < m; i++) { const f = z[B[i]]; if (f) for (let j = 0; j <= nc; j++) z[j] -= f * T[i][j]; }
    for (let it = 0; it < 50000; it++) { let k = -1, me = -1e-9; for (let j = 0; j < nc; j++) { if (proib.has(j)) continue; if (z[j] < me) { k = j; if (it > 2000) break; me = z[j]; } } if (k < 0) return { z, ok: true }; let r = -1, q = INF; for (let i = 0; i < m; i++) if (T[i][k] > 1e-9) { const t = T[i][nc] / T[i][k]; if (t < q - 1e-12 || (Math.abs(t - q) <= 1e-12 && B[i] < B[r])) { q = t; r = i; } } if (r < 0) return { z, ok: false }; pivo(z, r, k); } return { z, ok: true }; };
  if (ehArt.size) { const c1 = new Array(nc).fill(0); for (const k of ehArt) c1[k] = 1; const q = roda(c1, new Set()); if (-q.z[nc] > 1e-7 * Math.max(1, ...L.map((l) => l.b))) return { st: 'semSolucao' }; for (let i = 0; i < m; i++) if (ehArt.has(B[i])) { let k = -1; for (let j = 0; j < nc; j++) if (!ehArt.has(j) && Math.abs(T[i][j]) > 1e-9) { k = j; break; } if (k >= 0) pivo(new Float64Array(nc + 1), i, k); } }
  const c2 = new Array(nc).fill(0); col.forEach(([i, s], k) => { c2[k] = s * c[i]; }); const r2 = roda(c2, ehArt); if (!r2.ok) return { st: 'semLimite' };
  const y = new Array(nc).fill(0); B.forEach((k, i) => { y[k] = T[i][nc]; }); const x = fixo.slice(); col.forEach(([i, s], k) => { x[i] += s * y[k]; });
  /* preço-sombra: quanto o objetivo muda se a restrição ganhar uma unidade (o custo reduzido da folga ou da artificial) */
  const sombra = new Array(A.length).fill(0), lim = new Array(n).fill(0); L.forEach((l, r) => { let v = folga[r] >= 0 ? (l.op === '<=' ? -r2.z[folga[r]] : r2.z[folga[r]]) : -r2.z[art[r]]; v = (l.neg ? -v : v) / l.s; if (Math.abs(v) < 1e-10) v = 0; if (l.j >= 0) sombra[l.j] = v; else lim[-1 - l.j] += v; });
  const reduzido = c.map((q, i) => { const v = q - A.reduce((a, l, j) => a + l[i] * sombra[j], 0); return Math.abs(v) < 1e-9 * Math.max(1, Math.abs(q)) ? 0 : v; }); void lim;
  return { st: 'otimo', x, z: x.reduce((a, v, i) => a + v * c[i], 0), sombra, reduzido };
}
const inteiro = (v) => Math.abs(v - Math.round(v)) < 1e-6;
/** LP com inteiros: ramifica na variável mais longe de um número inteiro. */
export function* resolverLP(p, op = {}) {
  const L = linearizar(p); if (!L) return { ok: false, motivo: 'naoLinear' }; const r0 = simplex(L, p.lo, p.hi); if (r0.st !== 'otimo') return { ok: false, motivo: r0.st }; if (!p.int.size) return { ok: true, x: r0.x, motivo: 'otimo', sombra: r0.sombra, reduzido: r0.reduzido, linear: L };
  let melhor = null, nos = 0; const fila = [{ lo: p.lo, hi: p.hi, r: r0 }], max = op.maxNos || 20000, tol = op.tolInt ?? 0; /* 0 = o melhor de todos */
  while (fila.length) {
    if (++nos % 20 === 0) yield { it: nos, z: melhor && melhor.z }; if (nos > max) break; fila.sort((a, b) => b.r.z - a.r.z); const q = fila.pop(); if (melhor && q.r.z >= melhor.z - Math.max(1e-9, tol * Math.abs(melhor.z))) continue;
    let k = -1, d = 1e-6; for (const i of p.int) { const v = Math.abs(q.r.x[i] - Math.round(q.r.x[i])); if (v > d) { d = v; k = i; } } if (k < 0) { melhor = { x: q.r.x.map((v, i) => (p.int.has(i) ? Math.round(v) : v)), z: q.r.z }; continue; }
    for (const s of [0, 1]) { const lo = q.lo.slice(), hi = q.hi.slice(); if (s) lo[k] = Math.ceil(q.r.x[k] - 1e-9); else hi[k] = Math.floor(q.r.x[k] + 1e-9); if (lo[k] > hi[k]) continue; const r = simplex(L, lo, hi); if (r.st === 'otimo' && (!melhor || r.z < melhor.z - 1e-9)) fila.push({ lo, hi, r }); }
  }
  return melhor ? { ok: true, x: melhor.x, motivo: nos > max ? 'limite' : 'otimo', linear: L } : { ok: false, motivo: nos > max ? 'limite' : 'semInteiro' };
}

/* ---------- não linear ---------- */
/** minimiza phi dentro dos limites, com BFGS e projeção. */
function* dentroDosLimites(phi, x0, lo, hi, tol, maxIt) {
  const n = x0.length, pr = (x) => x.map((v, i) => Math.min(hi[i], Math.max(lo[i], v))); let x = pr(x0), fx = phi(x), H = null, g = null;
  const grad = (x1, f1) => x1.map((v, i) => { const h = 6e-6 * Math.max(1, Math.abs(v)), a = x1.slice(), b = x1.slice(); a[i] = Math.min(hi[i], v + h); b[i] = Math.max(lo[i], v - h); const d = a[i] - b[i]; if (d <= 0) return 0; const fa = a[i] === v ? f1 : phi(a), fb = b[i] === v ? f1 : phi(b); if (Number.isFinite(fa) && Number.isFinite(fb)) return (fa - fb) / d; if (Number.isFinite(fa)) return (fa - f1) / (a[i] - v || 1); if (Number.isFinite(fb)) return (f1 - fb) / (v - b[i] || 1); return 0; });
  if (!Number.isFinite(fx)) return { x, fx }; g = grad(x, fx); let parado = 0;
  for (let it = 0; it < maxIt; it++) {
    if (it % 4 === 3) yield null; const livre = x.map((v, i) => !((v <= lo[i] + 1e-12 && g[i] > 0) || (v >= hi[i] - 1e-12 && g[i] < 0)));
    if (!H) H = Array.from({ length: n }, (_, i) => { const l = new Float64Array(n); l[i] = 1; return l; }); let d = H.map((l, i) => { if (!livre[i]) return 0; let s = 0; for (let j = 0; j < n; j++) if (livre[j]) s -= l[j] * g[j]; return s; }), gd = d.reduce((a, v, i) => a + v * g[i], 0), gn = Math.sqrt(g.reduce((a, v, i) => a + (livre[i] ? v * v : 0), 0));
    if (gn < tol * Math.max(1, Math.abs(fx)) * 1e-2) break; if (!(gd < -1e-12 * gn * gn)) { H = null; d = g.map((v, i) => (livre[i] ? -v : 0)); gd = -gn * gn; if (!H) H = Array.from({ length: n }, (_, i) => { const l = new Float64Array(n); l[i] = 1; return l; }); }
    let t = 1, x2 = null, f2 = INF; if (it === 0) t = Math.min(1, Math.max(1, Math.sqrt(x.reduce((a, v) => a + v * v, 0))) / (gn || 1)); for (let k = 0; k < 50; k++, t /= 2) { x2 = pr(x.map((v, i) => v + t * d[i])); f2 = phi(x2); if (Number.isFinite(f2) && f2 <= fx + 1e-4 * x2.reduce((a, v, i) => a + g[i] * (v - x[i]), 0)) break; x2 = null; }
    if (!x2) { if (parado++) break; H = null; continue; } const g2 = grad(x2, f2), s = x2.map((v, i) => v - x[i]), y = g2.map((v, i) => v - g[i]), sy = s.reduce((a, v, i) => a + v * y[i], 0), dx = Math.max(...s.map((v, i) => Math.abs(v) / Math.max(1, Math.abs(x[i])))), df = fx - f2;
    if (H && sy > 1e-12) { const Hy = H.map((l) => l.reduce((a, v, j) => a + v * y[j], 0)), yHy = y.reduce((a, v, i) => a + v * Hy[i], 0), q = (1 + yHy / sy) / sy; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) H[i][j] += q * s[i] * s[j] - (Hy[i] * s[j] + s[i] * Hy[j]) / sy; } else H = null;
    x = x2; fx = f2; g = g2; if (dx < 1e-11 || df < 1e-14 * Math.max(1, Math.abs(fx))) { if (parado++ > 1) break; } else parado = 0;
  }
  return { x, fx };
}
/** começa de novo de onde parou (com a escala de lá) até não melhorar mais */
function* umInicio(p, x0, lo, hi, op) {
  let m = null, x = x0; for (let k = 0; k < 12; k++) {
    /* cada variável na medida dela: um raio de 5 e uma altura de 8.000 andam igual */
    const e = x.map((v) => Math.max(1e-3, Math.abs(v))), q = { f: (y) => p.f(y.map((v, i) => v * e[i])) }, r = yield* umaVez(q, x.map((v, i) => v / e[i]), lo.map((v, i) => v / e[i]), hi.map((v, i) => v / e[i]), op); if (!r) return m; r.x = r.x.map((v, i) => Math.min(hi[i], Math.max(lo[i], v * e[i])));
    const antes = m, melhora = !m || (m.v > TOL ? r.v < m.v : r.v <= TOL && r.z < m.z); if (melhora) m = r; x = m.x; if (antes && (!melhora || (antes.v <= TOL && antes.z - m.z < 1e-9 * Math.max(1, Math.abs(m.z))))) break;
  } return m;
}
function* umaVez(p, x0, lo, hi, op) {
  const r0 = p.f(x0); if (!Number.isFinite(r0.z)) return null; const m = r0.g.length, esc = r0.g.map(([, d]) => Math.max(1, Math.abs(d) || 0)), ez = Math.max(1, Math.abs(r0.z)); let lam = new Array(m).fill(0), mu = 10, x = x0.slice(), antes = INF, melhor = null;
  const h = (g) => g.map(([e, d, o], j) => (o === '>=' ? d - e : e - d) / esc[j]);
  for (let fora = 0; fora < (m ? 40 : 1); fora++) {
    const phi = (q) => { const r = p.f(q); if (!bom(r)) return NaN; let s = r.z / ez; h(r.g).forEach((v, j) => { if (r.g[j][2] === '=') s += lam[j] * v + (mu / 2) * v * v; else { const t = Math.max(0, lam[j] + mu * v); s += (t * t - lam[j] * lam[j]) / (2 * mu); } }); return s; };
    const r = yield* dentroDosLimites(phi, x, lo, hi, op.tol || 1e-6, 400); x = r.x; const q = p.f(x), v = h(q.g), viol = falta(q.g); if (viol <= TOL && (!melhor || q.z < melhor.z - 1e-12 * Math.max(1, Math.abs(melhor.z)) || fora < 3)) melhor = { x: x.slice(), z: q.z, v: viol }; if (!m) return { x, z: q.z, v: 0 };
    let muda = 0; lam = lam.map((l, j) => { const n = q.g[j][2] === '=' ? l + mu * v[j] : Math.max(0, l + mu * v[j]); muda = Math.max(muda, Math.abs(n - l)); return n; }); if (viol < 1e-10 && muda < 1e-7 * Math.max(1, ...lam)) break; if (viol > 0.25 * antes) mu = Math.min(mu * 6, 1e9); antes = viol; yield null;
    if (fora === 39 && !melhor) return { x, z: q.z, v: viol };
  }
  return melhor || { x, z: p.f(x).z, v: falta(p.f(x).g) };
}
function sorteio(s) { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function* resolverGRG(p, op = {}) {
  /* conta linear: o simplex dá a resposta exata */
  if (!op.soCurva) { const L = linearizar(p); if (L) { const r = yield* resolverLP(p, op); if (r.motivo !== 'naoLinear') return r; } }
  const al = sorteio(op.semente || 7), prende = (x, lo, hi) => x.map((v, i) => Math.min(hi[i], Math.max(lo[i], v)));
  const livre = function* (lo, hi, x0) {
    let m = yield* umInicio(p, prende(x0, lo, hi), lo, hi, op); const outros = op.varios ? 12 : !m || m.v > TOL ? 5 : 0;
    for (let k = 0; k < outros; k++) { const x = x0.map((v, i) => { const a = Number.isFinite(lo[i]) ? lo[i] : v - 10 * Math.max(1, Math.abs(v)), b = Number.isFinite(hi[i]) ? hi[i] : Math.max(a, v) + 10 * Math.max(1, Math.abs(v)); return a + (b - a) * al(); }), r = yield* umInicio(p, x, lo, hi, op); yield { it: k + 1, z: m && m.z }; if (r && (!m || (m.v > TOL ? r.v < m.v : r.v <= TOL && r.z < m.z - 1e-9 * Math.max(1, Math.abs(m.z))))) m = r; } return m;
  };
  const r = yield* livre(p.lo, p.hi, p.x0); if (!r) return { ok: false, motivo: 'erroNaConta' }; if (r.v > TOL) return { ok: false, x: r.x, motivo: 'semSolucao' }; if (r.z < -1e15) return { ok: false, x: r.x, motivo: 'semLimite' };
  if (!p.int.size) return { ok: true, x: r.x, motivo: 'otimo' };
  let melhor = null, nos = 0; const fila = [{ lo: p.lo, hi: p.hi, r }];
  while (fila.length && nos++ < 400) { yield { it: nos, z: melhor && melhor.z }; fila.sort((a, b) => b.r.z - a.r.z); const q = fila.pop(); if (melhor && q.r.z >= melhor.z - 1e-9 * Math.max(1, Math.abs(melhor.z))) continue; let k = -1, d = 1e-5; for (const i of p.int) { const v = Math.abs(q.r.x[i] - Math.round(q.r.x[i])); if (v > d) { d = v; k = i; } } if (k < 0) { const x = q.r.x.map((v, i) => (p.int.has(i) ? Math.round(v) : v)), t = p.f(x); if (falta(t.g) <= TOL * 10 && (!melhor || t.z < melhor.z)) melhor = { x, z: t.z }; continue; } for (const s of [0, 1]) { const lo = q.lo.slice(), hi = q.hi.slice(); if (s) lo[k] = Math.ceil(q.r.x[k]); else hi[k] = Math.floor(q.r.x[k]); if (lo[k] > hi[k]) continue; const t = yield* umInicio(p, prende(q.r.x, lo, hi), lo, hi, op); if (t && t.v <= TOL && (!melhor || t.z < melhor.z)) fila.push({ lo, hi, r: t }); } }
  return melhor ? { ok: true, x: melhor.x, motivo: nos >= 400 ? 'limite' : 'otimo' } : { ok: false, motivo: 'semInteiro' };
}

/* ---------- evolucionário ---------- */
export function* resolverEvo(p, op = {}) {
  const n = p.n, al = sorteio(op.semente || 11), emGrupo = new Map(); p.grupos.forEach((g) => g.forEach((i) => emGrupo.set(i, g))); for (let i = 0; i < n; i++) if (!emGrupo.has(i) && (!Number.isFinite(p.lo[i]) || !Number.isFinite(p.hi[i]))) return { ok: false, motivo: 'semLimites' };
  const lo = p.lo.map((v, i) => (emGrupo.has(i) ? 0 : v)), hi = p.hi.map((v, i) => (emGrupo.has(i) ? 1 : v));
  /* "todos diferentes": a ordem dos números sorteados vira 1, 2, 3… */
  const traduz = (q) => { const x = q.map((v, i) => (p.int.has(i) && !emGrupo.has(i) ? Math.min(Math.floor(p.hi[i]), Math.max(Math.ceil(p.lo[i]), Math.round(v))) : v)); for (const g of p.grupos) g.slice().sort((a, b) => q[a] - q[b]).forEach((i, k) => { x[i] = k + 1; }); return x; };
  const nota = (q) => { const x = traduz(q), r = p.f(x); if (!bom(r)) return { x, z: INF, v: INF }; return { x, z: r.z, v: falta(r.g) }; }, vence = (a, b) => (a.v <= TOL && b.v <= TOL ? a.z <= b.z : a.v <= b.v);
  const N = Math.min(120, Math.max(24, 8 * n)), pop = Array.from({ length: N }, (_, k) => { const q = Array.from({ length: n }, (_, i) => (k === 0 && !emGrupo.has(i) ? Math.min(hi[i], Math.max(lo[i], p.x0[i])) : lo[i] + (hi[i] - lo[i]) * al())); return { q, ...nota(q) }; }); let m = pop.reduce((a, b) => (vence(b, a) ? b : a)), parado = 0;
  const gmax = op.geracoes || 1500; for (let g = 0; g < gmax && parado < 150; g++) {
    let melhorou = false; for (let k = 0; k < N; k++) { const a = pop[Math.floor(al() * N)], b = pop[Math.floor(al() * N)], F = 0.4 + 0.5 * al(), CR = al() < 0.5 ? 0.9 : 0.3, j0 = Math.floor(al() * n), base = al() < 0.5 ? m.q : pop[k].q, q = pop[k].q.map((v, i) => { if (i !== j0 && al() > CR) return v; let t = (al() < 0.5 ? base[i] : pop[Math.floor(al() * N)].q[i]) + F * (a.q[i] - b.q[i]); if (t < lo[i] || t > hi[i]) t = lo[i] + (hi[i] - lo[i]) * al(); return t; }), r = { q, ...nota(q) }; if (vence(r, pop[k])) pop[k] = r; if (vence(r, m) && (r.z < m.z - 1e-10 * Math.max(1, Math.abs(m.z)) || r.v < m.v - 1e-12)) { m = r; melhorou = true; } }
    parado = melhorou ? 0 : parado + 1; if (g % 5 === 4) yield { it: g + 1, z: m.v <= TOL ? m.z : null };
  }
  if (m.v > TOL) return { ok: false, x: m.x, motivo: 'semSolucao' };
  /* acerto fino, quando dá */
  if (!p.int.size && !p.grupos.length && n <= 30) { const r = yield* umInicio(p, m.x, p.lo, p.hi, op); if (r && r.v <= TOL && r.z < m.z) m = { x: r.x, z: r.z }; } return { ok: true, x: m.x, motivo: 'melhorAchado' };
}
