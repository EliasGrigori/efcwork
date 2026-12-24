/* Vértice Docs · Planilha (v0.6.238): a conta da PREVISÃO.ETS (suavização exponencial tripla, versão somada: nível, tendência e estação)
   e da Planilha de Previsão. O Excel não publica a escolha exata dos pesos; aqui eles saem do menor erro, então o número pode diferir um pouco do dele. */
import { normInv } from './numerica.js';

/** datas e valores soltos → série com passo igual: { y, t0, passo } ou 'num' | 'valor' */
export function prepararSerie(t, v, completar = 1, juntar = 1) {
  const g = new Map(); t.forEach((x, i) => { if (Number.isFinite(x)) { if (!g.has(x)) g.set(x, []); if (v[i] != null) g.get(x).push(v[i]); } });
  const ts = [...g.keys()].sort((a, b) => a - b); if (ts.length < 2) return 'num';
  const J = { 1: (a) => a.reduce((s, x) => s + x, 0) / a.length, 2: (a) => a.length, 3: (a) => a.length, 4: (a) => Math.max(...a), 5: (a) => { const o = [...a].sort((x, y) => x - y), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; }, 6: (a) => Math.min(...a), 7: (a) => a.reduce((s, x) => s + x, 0) }[juntar] || ((a) => a[0]);
  /* mês a mês (28 a 31 dias, sempre no mesmo dia do mês) conta como passo igual */
  const difs = ts.slice(1).map((x, i) => x - ts[i]); let passo = Math.min(...difs); const mensal = passo >= 28 && difs.every((d) => d >= 28 && d <= 31);
  let pos = mensal ? ts.map((_, i) => i) : ts.map((x) => Math.round((x - ts[0]) / passo)); if (!mensal && ts.some((x, i) => Math.abs(ts[0] + pos[i] * passo - x) > passo * 0.02)) { const anual = passo >= 365 && difs.every((d) => d % 365 <= 3 || d % 365 >= 362); const mes = (x) => { const d = new Date(Date.UTC(1899, 11, 30) + x * 864e5); return d.getUTCFullYear() * 12 + d.getUTCMonth(); }; if (anual) { passo = 365.25; pos = ts.map((x) => Math.round((x - ts[0]) / passo)); } else if (passo >= 28) { pos = ts.map((x) => mes(x) - mes(ts[0])); passo = 30.4375; } else return 'num'; }
  if (mensal) passo = (ts[ts.length - 1] - ts[0]) / (ts.length - 1);
  const n = pos[pos.length - 1] + 1; if (n > 1e5) return 'num'; const y = new Array(n).fill(null); ts.forEach((x, i) => { const a = g.get(x); if (a.length) y[pos[i]] = J(a); });
  const faltam = y.filter((x) => x == null).length; if (faltam > n * 0.3 + 1e-9 && faltam) return 'valor';
  for (let i = 0; i < n; i++) if (y[i] == null) { if (!completar) { y[i] = 0; continue; } let a = i - 1, b = i + 1; while (b < n && y[b] == null) b++; y[i] = a < 0 ? y[b] : b >= n ? y[a] : y[a] + (y[b] - y[a]) * (i - a) / (b - a); }
  return { y, t0: ts[0], passo, ts, ultimo: ts[ts.length - 1] };
}

/** o tamanho do ciclo que mais se repete (1 = sem estação) */
export function sazonalidadeDe(y) {
  const n = y.length; if (n < 4) return 1;
  /* tira a reta e procura o atraso com a maior semelhança */
  const mx = (n - 1) / 2, my = y.reduce((a, b) => a + b, 0) / n; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (i - mx) * (y[i] - my); b += (i - mx) ** 2; } const r = y.map((v, i) => v - my - a / b * (i - mx)), v0 = r.reduce((s, x) => s + x * x, 0); if (v0 < 1e-12 * (1 + my * my) * n) return 1;
  const ac = []; for (let k = 1; k <= Math.floor(n / 2); k++) { let s = 0, p = 0, q = 0; for (let i = k; i < n; i++) { s += r[i] * r[i - k]; p += r[i] ** 2; q += r[i - k] ** 2; } ac[k] = p && q ? s / Math.sqrt(p * q) : 0; }
  let melhor = 1, nota = Math.max(0.3, 1.96 / Math.sqrt(n)); for (let k = 2; k < ac.length; k++) if (ac[k] > nota + 0.02 && ac[k] >= (ac[k - 1] ?? -1) && ac[k] >= (ac[k + 1] ?? -1)) { nota = ac[k]; melhor = k; } return melhor;
}

function passar(y, m, al, be, ga, guarda) {
  const n = y.length; let L, T; const S = [];
  if (m > 1) { const c = Math.floor(n / m), med = (k) => { let s = 0; for (let i = 0; i < m; i++) s += y[k * m + i]; return s / m; }; T = c > 1 ? (med(c - 1) - med(0)) / ((c - 1) * m) : 0; L = med(0) - T * (m + 1) / 2; for (let i = 0; i < m; i++) { let s = 0; for (let k = 0; k < c; k++) s += y[k * m + i] - (med(k) + T * (i - (m - 1) / 2)); S.push(s / c); } } else { const q = Math.min(n, 10); let a = 0, b = 0; const mx = (q - 1) / 2, my = y.slice(0, q).reduce((s, x) => s + x, 0) / q; for (let i = 0; i < q; i++) { a += (i - mx) * (y[i] - my); b += (i - mx) ** 2; } T = b ? a / b : 0; L = my - T * mx - T; }
  let sq = 0; const er = guarda ? [] : null;
  for (let i = 0; i < n; i++) { const s = m > 1 ? S[i % m] : 0, p = L + T + s, e = y[i] - p; sq += e * e; if (er) er.push([y[i], p]); const L1 = al * (y[i] - s) + (1 - al) * (L + T); T = be * (L1 - L) + (1 - be) * T; if (m > 1) S[i % m] = ga * (y[i] - L1) + (1 - ga) * s; L = L1; }
  return { sq, L, T, S, er };
}

/* as mesmas contas pedidas por várias células (uma por data prevista): guarda as últimas */
const guardadas = new Map();
/** saz: 0 = sem estação; 1 = descobrir sozinho; >1 = o tamanho do ciclo */
export function ajustarEts(y, saz = 1) { const k = saz + ':' + y.join(','); let r = guardadas.get(k); if (!r) { r = ajustar(y, saz); if (guardadas.size > 20) guardadas.delete(guardadas.keys().next().value); guardadas.set(k, r); } return r; }
/** v0.6.239: as próximas n datas (mesmo dia dos meses seguintes quando a série é mensal; o último dia quando é fim de mês) */
export function proximas(ts, n) {
  const D = (x) => new Date(Date.UTC(1899, 11, 30) + x * 864e5), S = (a, m, d) => Math.round((Date.UTC(a, m, d) - Date.UTC(1899, 11, 30)) / 864e5), dif = ts.slice(1).map((x, i) => x - ts[i]), u = ts[ts.length - 1], out = [];
  if (dif.every((x) => x >= 28) && ts.every((x) => x > 60 && x % 1 === 0)) {
    const ms = ts.map((x) => D(x).getUTCFullYear() * 12 + D(x).getUTCMonth()), pm = Math.min(...ms.slice(1).map((m, i) => m - ms[i])), ult = (m) => new Date(Date.UTC(Math.floor(m / 12), m % 12 + 1, 0)).getUTCDate(), dias = ts.map((x) => D(x).getUTCDate()), fim = dias.every((d, i) => d === ult(ms[i])), dia = Math.max(...dias);
    if (pm > 0 && (fim || dias.every((d, i) => d === Math.min(dia, ult(ms[i]))))) { for (let k = 1; k <= n; k++) { const m = ms[ms.length - 1] + k * pm; out.push(S(Math.floor(m / 12), m % 12, fim ? ult(m) : Math.min(dia, ult(m)))); } return out; }
  }
  const p = Math.min(...dif); for (let k = 1; k <= n; k++) out.push(u + k * p); return out;
}
function ajustar(y, saz) {
  const n = y.length; let m = saz === 1 ? sazonalidadeDe(y) : saz === 0 ? 1 : saz; if (m > 1 && n < 2 * m) m = 1;
  /* menor erro: grade grossa e depois passos cada vez menores */
  let best = null; const teste = (a, b, g) => { const s = passar(y, m, a, b, g).sq; if (!best || s < best.s - 1e-12 * Math.abs(best.s)) { best = { s, a, b, g }; return true; } return false; };
  const G = [0.001, 0.1, 0.25, 0.5, 0.75, 0.9]; for (const a of [...G, 0.999]) for (const b of [0, ...G]) for (const g of m > 1 ? [0, ...G] : [0]) teste(a, b, g);
  for (let p = 0.1; p > 5e-4; p /= 2) { let mexe = true, voltas = 0; while (mexe && voltas++ < 60) { mexe = false; const { a, b, g } = best; for (const [da, db, dg] of [[p, 0, 0], [-p, 0, 0], [0, p, 0], [0, -p, 0], ...(m > 1 ? [[0, 0, p], [0, 0, -p]] : [])]) { const x = Math.min(0.999, Math.max(0.001, a + da)), w = Math.min(0.999, Math.max(0, b + db)), z = Math.min(0.999, Math.max(0, g + dg)); if (teste(x, w, z)) mexe = true; } } }
  const f = passar(y, m, best.a, best.b, best.g, true), er = f.er, gl = Math.max(1, n - (m > 1 ? 3 : 2)), s2 = f.sq / gl, dif = m > 1 ? m : 1;
  const mae = er.reduce((s, [r, p]) => s + Math.abs(r - p), 0) / n; let ing = 0, k = 0; for (let i = dif; i < n; i++) { ing += Math.abs(y[i] - y[i - dif]); k++; } const smape = er.reduce((s, [r, p]) => s + (Math.abs(r) + Math.abs(p) ? 2 * Math.abs(r - p) / (Math.abs(r) + Math.abs(p)) : 0), 0) / n;
  const prever = (h) => { const um = (q) => { if (q <= 0) return er[n - 1 + q] ? er[n - 1 + q][1] : f.L; return f.L + q * f.T + (m > 1 ? f.S[(n + q - 1) % m] : 0); }; const a = Math.floor(h + 1e-9), d = h - a; return Math.abs(d) < 1e-6 ? um(a) : um(a) + d * (um(a + 1) - um(a)); };
  const margem = (h, conf) => { h = Math.max(1, Math.round(h)); let v = 1; for (let j = 1; j < h; j++) { const c = best.a * (1 + j * best.b) + (m > 1 && j % m === 0 ? best.g * (1 - best.a) : 0); v += c * c; } return -normInv((1 - conf) / 2) * Math.sqrt(s2 * v); };
  return { m, alfa: best.a, beta: best.b, gama: best.g, prever, margem, medidas: [best.a, best.b, best.g, ing ? mae / (ing / k) : 0, smape, mae, Math.sqrt(f.sq / n)] };
}
