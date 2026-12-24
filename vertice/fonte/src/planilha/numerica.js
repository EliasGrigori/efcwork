/* Vértice Docs · Planilha (v0.6.238): as contas de base das distribuições (gama, beta, normal) e as inversas.
   Tudo em dupla precisão; conferido com o LibreOffice e com o SciPy (testes/planilha/v06238.test.mjs). */

const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
/** ln Γ(x), x > 0 */
export function lnGama(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lnGama(1 - x);
  x -= 1; let a = LG[0]; const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
const FAT = [1]; for (let i = 1; i <= 170; i++) FAT[i] = FAT[i - 1] * i;
export const fatorial = (n) => FAT[n];
export function gama(x) {
  if (Number.isInteger(x) && x > 0 && x <= 171) return FAT[x - 1];
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gama(1 - x));
  return Math.exp(lnGama(x));
}

/** gama incompleta regularizada: P(a, x) e Q(a, x) = 1 - P, cada uma pela conta que não perde casas */
export function gamaPQ(a, x) {
  if (x <= 0) return [0, 1];
  if (!Number.isFinite(x)) return [1, 0];
  const pre = Math.exp(-x + a * Math.log(x) - lnGama(a));
  if (x < a + 1) {
    let s = 1 / a, d = s, n = a;
    for (let i = 0; i < 10000; i++) { n++; d *= x / n; s += d; if (Math.abs(d) < Math.abs(s) * 1e-17) break; }
    const p = Math.min(1, s * pre); return [p, 1 - p];
  }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 10000; i++) {
    const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break;
  }
  const q = Math.min(1, pre * h); return [1 - q, q];
}

/** beta incompleta regularizada I_x(a, b) */
export function betaI(x, a, b) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const pre = Math.exp(lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log1p(-x));
  const fr = (y, p, q) => {
    let c = 1, d = 1 - (p + q) * y / (p + 1); if (Math.abs(d) < 1e-300) d = 1e-300; d = 1 / d; let h = d;
    for (let m = 1; m < 20000; m++) {
      const m2 = 2 * m; let aa = m * (q - m) * y / ((p - 1 + m2) * (p + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; h *= d * c;
      aa = -(p + m) * (p + q + m) * y / ((p + m2) * (p + 1 + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300; c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-16) break;
    }
    return h;
  };
  return x < (a + 1) / (a + b + 2) ? pre * fr(x, a, b) / a : 1 - pre * fr(1 - x, b, a) / b;
}

export const erf = (x) => (x < 0 ? -gamaPQ(0.5, x * x)[0] : gamaPQ(0.5, x * x)[0]);
export const erfc = (x) => (x < 0 ? 1 + gamaPQ(0.5, x * x)[0] : gamaPQ(0.5, x * x)[1]);
export const normFdp = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
export const normFda = (z) => 0.5 * erfc(-z / Math.SQRT2);
export function normInv(p) {
  if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
  const A = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], B = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const C = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], D = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  let x; const cauda = (q) => (((((C[0] * q + C[1]) * q + C[2]) * q + C[3]) * q + C[4]) * q + C[5]) / ((((D[0] * q + D[1]) * q + D[2]) * q + D[3]) * q + 1);
  if (p < 0.02425) x = cauda(Math.sqrt(-2 * Math.log(p)));
  else if (p > 1 - 0.02425) x = -cauda(Math.sqrt(-2 * Math.log(1 - p)));
  else { const q = p - 0.5, r = q * q; x = (((((A[0] * r + A[1]) * r + A[2]) * r + A[3]) * r + A[4]) * r + A[5]) * q / (((((B[0] * r + B[1]) * r + B[2]) * r + B[3]) * r + B[4]) * r + 1); }
  for (let i = 0; i < 3; i++) { const e = (p < 0.5 ? normFda(x) - p : (1 - p) - normFda(-x)), u = e / normFdp(x); x -= u / (1 + x * u / 2); }
  return x;
}

/** acha x com f(x) = alvo, f crescente entre lo e hi (hi pode ser Infinity): bisseção até acabar a precisão */
export function inverter(f, alvo, lo, hi) {
  if (!Number.isFinite(hi)) { hi = Math.max(1, lo + 1); while (f(hi) < alvo && hi < 1e300) { lo = hi; hi *= 2; } }
  if (!Number.isFinite(lo)) { lo = Math.min(-1, hi - 1); while (f(lo) > alvo && lo > -1e300) { hi = lo; lo *= 2; } }
  for (let i = 0; i < 2000; i++) { const m = lo + (hi - lo) / 2; if (m === lo || m === hi) break; if (f(m) < alvo) lo = m; else hi = m; }
  return lo + (hi - lo) / 2;
}

/** cauda direita da t de Student (n graus), t ≥ 0 */
export const tCauda = (t, n) => (t < 0 ? 1 - tCauda(-t, n) : 0.5 * betaI(n / (n + t * t), n / 2, 0.5));
export const tFda = (t, n) => (t < 0 ? tCauda(-t, n) : 1 - tCauda(t, n));
export const fCauda = (f, a, b) => (f <= 0 ? 1 : betaI(b / (b + a * f), b / 2, a / 2));
export const fFda = (f, a, b) => (f <= 0 ? 0 : betaI(a * f / (b + a * f), a / 2, b / 2));
export const combLn = (n, k) => lnGama(n + 1) - lnGama(k + 1) - lnGama(n - k + 1);
export function comb(n, k) { if (k > n - k) k = n - k; if (k > 1000) return Math.exp(combLn(n, k)); let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r) < 9e15 ? Math.round(r) : r; }
export const binomPmf = (k, n, p) => (k < 0 || k > n ? 0 : p === 0 ? (k === 0 ? 1 : 0) : p === 1 ? (k === n ? 1 : 0) : Math.exp(combLn(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p)));
export const binomFda = (k, n, p) => (k < 0 ? 0 : k >= n ? 1 : betaI(1 - p, n - k, k + 1));

/* ---------- matrizes ---------- */
/** resolve por eliminação com pivô; devolve { det, inv } (inv null quando a matriz não tem inversa) */
export function eliminar(m) {
  const n = m.length, a = m.map((l, i) => [...l, ...l.map((_, j) => (i === j ? 1 : 0))]); let det = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i;
    if (a[p][c] === 0) return { det: 0, inv: null };
    if (p !== c) { [a[p], a[c]] = [a[c], a[p]]; det = -det; }
    const v = a[c][c]; det *= v; for (let j = 0; j < 2 * n; j++) a[c][j] /= v;
    for (let i = 0; i < n; i++) if (i !== c && a[i][c] !== 0) { const k = a[i][c]; for (let j = 0; j < 2 * n; j++) a[i][j] -= k * a[c][j]; }
  }
  return { det, inv: a.map((l) => l.slice(n)) };
}

/** mínimos quadrados por QR (Householder). X: linhas com as colunas; y: valores. Coluna repetida fica com 0, como no Excel.
    → { b, ep (erros-padrão), sqRes, sqReg, gl } */
export function regressao(X, y, comConst) {
  const n = X.length, linhas = X.map((l) => (comConst ? [1, ...l] : [...l])), k = linhas[0].length;
  const R = linhas.map((l) => [...l]), q = [...y], usa = []; let r = 0;
  const esc = Array.from({ length: k }, (_, j) => Math.sqrt(R.reduce((s, l) => s + l[j] * l[j], 0)) || 1);
  for (let j = 0; j < k && r < n; j++) {
    let s = 0; for (let i = r; i < n; i++) s += R[i][j] * R[i][j]; s = Math.sqrt(s);
    if (s < 1e-10 * esc[j]) continue; /* coluna que já é combinação das outras */
    const al = R[r][j] > 0 ? -s : s, v = []; for (let i = r; i < n; i++) v.push(R[i][j]); v[0] -= al;
    const vv = v.reduce((t, x) => t + x * x, 0);
    if (vv) { for (let c = j; c < k; c++) { let p = 0; for (let i = r; i < n; i++) p += v[i - r] * R[i][c]; p = 2 * p / vv; for (let i = r; i < n; i++) R[i][c] -= p * v[i - r]; } let p = 0; for (let i = r; i < n; i++) p += v[i - r] * q[i]; p = 2 * p / vv; for (let i = r; i < n; i++) q[i] -= p * v[i - r]; }
    usa.push(j); r++;
  }
  const b = new Array(k).fill(0), t = usa.length;
  for (let i = t - 1; i >= 0; i--) { let s = q[i]; for (let m = i + 1; m < t; m++) s -= R[i][usa[m]] * b[usa[m]]; b[usa[i]] = s / R[i][usa[i]]; }
  let sqRes = 0; linhas.forEach((l, i) => { const e = y[i] - l.reduce((s, x, j) => s + x * b[j], 0); sqRes += e * e; });
  const my = comConst ? y.reduce((a, c) => a + c, 0) / n : 0, sqTot = y.reduce((a, c) => a + (c - my) ** 2, 0), gl = n - t;
  /* (RᵀR)⁻¹ pela inversa do triângulo */
  const Ri = Array.from({ length: t }, () => new Array(t).fill(0));
  for (let c = 0; c < t; c++) for (let i = c; i >= 0; i--) { let s = i === c ? 1 : 0; for (let m = i + 1; m <= c; m++) s -= R[i][usa[m]] * Ri[m][c]; Ri[i][c] = s / R[i][usa[i]]; }
  const s2 = gl > 0 ? sqRes / gl : 0, ep = new Array(k).fill(0); usa.forEach((j, i) => { ep[j] = Math.sqrt(s2 * Ri[i].reduce((a, x) => a + x * x, 0)); });
  return { b, ep, sqRes, sqReg: Math.max(0, sqTot - sqRes), sqTot, gl, s2 };
}
