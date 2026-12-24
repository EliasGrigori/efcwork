/* Vértice Docs · Planilha (v0.6.238): estatística do Excel que faltava: distribuições, testes, regressão e previsão. */
import { lnGama, gama, gamaPQ, betaI, normFda, normFdp, normInv, inverter, tCauda, tFda, fCauda, fFda, binomPmf, binomFda, combLn, regressao } from './numerica.js';
import { ajustarEts, sazonalidadeDe, prepararSerie } from './previsaoEts.js';

export const estatisticaMais = ({ esc, N, numeros, ehErro, E, Mat, ehRef, ehMat, aLogico }) => {
  /** função de números soltos: f(...números); opc = quantos do fim podem faltar (viram undefined); lógico no fim vira true/false */
  const nm = (f, { log = false } = {}) => esc((...a) => {
    const v = a.map((x, i) => (log && i === a.length - 1 ? aLogico(x) : x == null ? 0 : N(x))); const e = v.find(ehErro); if (e) return e;
    const r = f(...v); return typeof r === 'number' && Number.isNaN(r) ? E.NUM : r;
  });
  const lista = (f) => (args, ctx) => { const xs = numeros(args, ctx); return ehErro(xs) ? xs : f(xs); };
  /** como o MÉDIAA: em faixa, texto vale 0 e VERDADEIRO vale 1 */
  const listaA = (f) => (args, ctx) => {
    const xs = []; for (const a of args) { if (a.t === 'vazio') continue; const v = ctx.av(a);
      if (ehRef(v) || ehMat(v)) { let e = null; ctx.cada(v, (x) => { if (e || x == null) return; if (ehErro(x)) e = x; else xs.push(typeof x === 'number' ? x : x === true ? 1 : 0); }); if (e) return e; } else { const n = N(v); if (ehErro(n)) return n; xs.push(n); } }
    return f(xs);
  };
  const num = (args, ctx, i, p) => { const a = args[i]; if (!a || a.t === 'vazio') return p; const x = ctx.deref(ctx.av(a)); return x == null ? (p === undefined ? 0 : p) : N(x); };
  /** duas faixas do mesmo tamanho, só os pares com número dos dois lados */
  const duas = (args, ctx, i = 0, j = 1) => {
    const a = ctx.mat(ctx.av(args[i])), b = ctx.mat(ctx.av(args[j])); if (a.linhas * a.colunas !== b.linhas * b.colunas) return E.NA;
    const p = a.d.flat(), q = b.d.flat(), x = [], y = []; for (let k = 0; k < p.length; k++) { if (ehErro(p[k])) return p[k]; if (ehErro(q[k])) return q[k]; if (typeof p[k] === 'number' && typeof q[k] === 'number') { x.push(p[k]); y.push(q[k]); } } return { x, y };
  };
  const med = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
  const dq = (xs) => { const m = med(xs); return xs.reduce((s, x) => s + (x - m) ** 2, 0); };
  const variancia = (xs, am) => (xs.length < (am ? 2 : 1) ? E.DIV0 : dq(xs) / (am ? xs.length - 1 : xs.length));
  const raiz = (v) => (ehErro(v) ? v : Math.sqrt(v));
  const reta = (args, ctx, f) => { const p = duas(args, ctx); if (ehErro(p)) return p; const y = p.x, x = p.y, n = x.length; if (!n) return E.DIV0; const mx = med(x), my = med(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return f({ n, mx, my, sxy, sx, sy }); };
  const inc = (o, x) => { /* posição (0 a n-1, com fração) de x na lista em ordem */ const n = o.length; if (x < o[0] || x > o[n - 1]) return null; let i = o.indexOf(x); if (i >= 0) return i; i = o.findIndex((v) => v > x); return i - 1 + (x - o[i - 1]) / (o[i] - o[i - 1]); };
  const corta = (v, dig) => { const f = 10 ** dig; return Math.trunc(Number((v * f).toPrecision(14))) / f; };
  const posPct = (exc) => (args, ctx) => { const xs = numeros([args[0]], ctx); if (ehErro(xs)) return xs; const x = num(args, ctx, 1), d = num(args, ctx, 2, 3); if (ehErro(x)) return x; if (ehErro(d)) return d; if (!xs.length || d < 1) return E.NUM; const o = [...xs].sort((a, b) => a - b), p = inc(o, x); if (p == null) return E.NA; if (!exc && o.length === 1) return 1; return corta(exc ? (p + 1) / (o.length + 1) : p / (o.length - 1), Math.floor(d)); };
  const pctExc = (xs, k) => { const n = xs.length; if (!n || k <= 0 || k >= 1) return E.NUM; const o = [...xs].sort((a, b) => a - b), p = k * (n + 1); if (p < 1 || p > n) return E.NUM; const i = Math.floor(p); return o[i - 1] + (p - i) * ((o[i] ?? o[i - 1]) - o[i - 1]); };
  const prob = (p) => p < 0 || p > 1;

  /* ----- distribuições ----- */
  const norm = (x, m, s, ac) => (s <= 0 ? E.NUM : ac ? normFda((x - m) / s) : normFdp((x - m) / s) / s), normI = (p, m, s) => (p <= 0 || p >= 1 || s <= 0 ? E.NUM : m + s * normInv(p));
  const lognorm = (x, m, s, ac) => (x <= 0 || s <= 0 ? E.NUM : ac ? normFda((Math.log(x) - m) / s) : normFdp((Math.log(x) - m) / s) / (x * s));
  const binom = (k, n, p, ac) => { k = Math.trunc(k); n = Math.trunc(n); return k < 0 || k > n || prob(p) ? E.NUM : ac ? binomFda(k, n, p) : binomPmf(k, n, p); };
  const binInv = (n, p, a) => { n = Math.trunc(n); if (n < 0 || p < 0 || p > 1 || a < 0 || a > 1) return E.NUM; let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (binomFda(m, n, p) >= a - 1e-15) hi = m; else lo = m + 1; } return lo; };
  const negBin = (f, s, p, ac) => { f = Math.trunc(f); s = Math.trunc(s); return f < 0 || s < 1 || prob(p) ? E.NUM : ac ? betaI(p, s, f + 1) : Math.exp(combLn(f + s - 1, s - 1)) * p ** s * (1 - p) ** f; };
  const poisson = (k, m, ac) => { k = Math.trunc(k); return k < 0 || m < 0 ? E.NUM : m === 0 ? (ac || k === 0 ? 1 : 0) : ac ? gamaPQ(k + 1, m)[1] : Math.exp(k * Math.log(m) - m - lnGama(k + 1)); };
  const expon = (x, l, ac) => (x < 0 || l <= 0 ? E.NUM : ac ? -Math.expm1(-l * x) : l * Math.exp(-l * x));
  const gamaD = (x, a, b, ac) => (x < 0 || a <= 0 || b <= 0 ? E.NUM : ac ? gamaPQ(a, x / b)[0] : x === 0 ? (a < 1 ? E.NUM : a === 1 ? 1 / b : 0) : Math.exp((a - 1) * Math.log(x) - x / b - a * Math.log(b) - lnGama(a)));
  const gamaI = (p, a, b) => (p < 0 || p >= 1 || a <= 0 || b <= 0 ? E.NUM : p === 0 ? 0 : b * inverter((x) => gamaPQ(a, x)[0], p, 0, Infinity));
  const betaD = (x, a, b, ac, A = 0, B = 1) => { if (a <= 0 || b <= 0 || x < A || x > B || A === B) return E.NUM; const z = (x - A) / (B - A); return ac ? betaI(z, a, b) : (z === 0 && a < 1) || (z === 1 && b < 1) ? E.NUM : z === 0 || z === 1 ? ((z === 0 ? a : b) === 1 ? Math.exp(lnGama(a + b) - lnGama(a) - lnGama(b)) / (B - A) : 0) : Math.exp(lnGama(a + b) - lnGama(a) - lnGama(b) + (a - 1) * Math.log(z) + (b - 1) * Math.log1p(-z)) / (B - A); };
  const betaInv = (p, a, b, A = 0, B = 1) => (p <= 0 || p > 1 || a <= 0 || b <= 0 ? E.NUM : p === 1 ? B : A + (B - A) * inverter((x) => betaI(x, a, b), p, 0, 1));
  const weib = (x, a, b, ac) => (x < 0 || a <= 0 || b <= 0 ? E.NUM : ac ? -Math.expm1(-((x / b) ** a)) : (a / b) * (x / b) ** (a - 1) * Math.exp(-((x / b) ** a)));
  const g1 = (n) => { const k = Math.trunc(n); return k < 1 || k > 1e10 ? null : k; };
  const quiCd = (x, n) => { const g = g1(n); return x < 0 || !g ? E.NUM : gamaPQ(g / 2, x / 2)[1]; };
  const quiD = (x, n, ac) => { const g = g1(n); return x < 0 || !g ? E.NUM : ac ? gamaPQ(g / 2, x / 2)[0] : x === 0 ? (g === 2 ? 0.5 : g === 1 ? E.NUM : 0) : Math.exp((g / 2 - 1) * Math.log(x) - x / 2 - (g / 2) * Math.LN2 - lnGama(g / 2)); };
  const quiI = (p, n) => { const g = g1(n); return prob(p) || p === 1 || !g ? E.NUM : p === 0 ? 0 : 2 * inverter((x) => gamaPQ(g / 2, x)[0], p, 0, Infinity); }, quiIcd = (p, n) => { const g = g1(n); return p <= 0 || p > 1 || !g ? E.NUM : p === 1 ? 0 : 2 * inverter((x) => -gamaPQ(g / 2, x)[1], -p, 0, Infinity); };
  const tD = (x, n, ac) => { const g = g1(n); return !g ? E.NUM : ac ? tFda(x, g) : Math.exp(lnGama((g + 1) / 2) - lnGama(g / 2)) / Math.sqrt(g * Math.PI) * (1 + x * x / g) ** (-(g + 1) / 2); };
  const t2 = (x, n) => { const g = g1(n); return x < 0 || !g ? E.NUM : 2 * tCauda(x, g); }, tI2 = (p, n) => { const g = g1(n); return p <= 0 || p > 1 || !g ? E.NUM : p === 1 ? 0 : inverter((x) => -2 * tCauda(x, g), -p, 0, Infinity); };
  const tI = (p, n) => { const g = g1(n); if (p <= 0 || p >= 1 || !g) return E.NUM; if (p === 0.5) return 0; const r = tI2(2 * Math.min(p, 1 - p), g); return p < 0.5 ? -r : r; };
  const fCd = (x, a, b) => { const g = g1(a), h = g1(b); return x < 0 || !g || !h ? E.NUM : fCauda(x, g, h); };
  const fD = (x, a, b, ac) => { const g = g1(a), h = g1(b); if (x < 0 || !g || !h) return E.NUM; if (ac) return fFda(x, g, h); if (x === 0) return g === 2 ? 1 : g === 1 ? E.NUM : 0; return Math.exp(lnGama((g + h) / 2) - lnGama(g / 2) - lnGama(h / 2) + (g / 2) * Math.log(g / h) + (g / 2 - 1) * Math.log(x) - ((g + h) / 2) * Math.log1p(g * x / h)); };
  const fIcd = (p, a, b) => { const g = g1(a), h = g1(b); return p <= 0 || p > 1 || !g || !h ? E.NUM : p === 1 ? 0 : inverter((x) => -fCauda(x, g, h), -p, 0, Infinity); }, fI = (p, a, b) => { const g = g1(a), h = g1(b); return p < 0 || p >= 1 || !g || !h ? E.NUM : p === 0 ? 0 : inverter((x) => fFda(x, g, h), p, 0, Infinity); };
  const hiper = (x, n, M, T, ac) => { [x, n, M, T] = [x, n, M, T].map(Math.trunc); if (x < 0 || x > Math.min(n, M) || x < Math.max(0, n - T + M) || n <= 0 || n > T || M <= 0 || M > T || T <= 0) return E.NUM; const pm = (k) => (k < Math.max(0, n - T + M) ? 0 : Math.exp(combLn(M, k) + combLn(T - M, n - k) - combLn(T, n))); if (!ac) return pm(x); let s = 0; for (let k = 0; k <= x; k++) s += pm(k); return s; };

  /* ----- testes ----- */
  const testeT = (args, ctx) => {
    const ca = num(args, ctx, 2), tp = num(args, ctx, 3); if (ehErro(ca)) return ca; if (ehErro(tp)) return tp; const c = Math.trunc(ca), t = Math.trunc(tp); if (c < 1 || c > 2 || t < 1 || t > 3) return E.NUM; let est, gl;
    if (t === 1) { const p = duas(args, ctx); if (ehErro(p)) return p; const d = p.x.map((x, i) => x - p.y[i]), n = d.length; if (n < 2) return E.DIV0; const v = dq(d) / (n - 1); if (!v) return E.DIV0; est = Math.abs(med(d)) / Math.sqrt(v / n); gl = n - 1; } else {
      const a = numeros([args[0]], ctx), b = numeros([args[1]], ctx); if (ehErro(a)) return a; if (ehErro(b)) return b; const n = a.length, m = b.length; if (n < 2 || m < 2) return E.DIV0;
      if (t === 2) { const s = (dq(a) + dq(b)) / (n + m - 2); if (!s) return E.DIV0; est = Math.abs(med(a) - med(b)) / Math.sqrt(s * (1 / n + 1 / m)); gl = n + m - 2; } else { const va = dq(a) / (n - 1) / n, vb = dq(b) / (m - 1) / m; if (!(va + vb)) return E.DIV0; est = Math.abs(med(a) - med(b)) / Math.sqrt(va + vb); gl = (va + vb) ** 2 / (va * va / (n - 1) + vb * vb / (m - 1)); }
    } return c * tCauda(est, gl);
  };
  const testeF = (args, ctx) => { const a = numeros([args[0]], ctx), b = numeros([args[1]], ctx); if (ehErro(a)) return a; if (ehErro(b)) return b; if (a.length < 2 || b.length < 2) return E.DIV0; const va = dq(a) / (a.length - 1), vb = dq(b) / (b.length - 1); if (!va || !vb) return E.DIV0; const p = fCauda(va / vb, a.length - 1, b.length - 1); return 2 * Math.min(p, 1 - p); };
  const testeQui = (args, ctx) => { const a = ctx.mat(ctx.av(args[0])), b = ctx.mat(ctx.av(args[1])); if (a.linhas !== b.linhas || a.colunas !== b.colunas || a.linhas * a.colunas === 1) return E.NA; let s = 0; for (let i = 0; i < a.linhas; i++) for (let j = 0; j < a.colunas; j++) { const o = a.d[i][j], q = b.d[i][j]; if (ehErro(o)) return o; if (ehErro(q)) return q; if (typeof o !== 'number' || typeof q !== 'number') continue; if (q === 0) return E.DIV0; if (q < 0) return E.NUM; s += (o - q) ** 2 / q; } const g = a.linhas > 1 && a.colunas > 1 ? (a.linhas - 1) * (a.colunas - 1) : a.linhas * a.colunas - 1; return gamaPQ(g / 2, s / 2)[1]; };
  const testeZ = (args, ctx) => { const xs = numeros([args[0]], ctx); if (ehErro(xs)) return xs; const m = num(args, ctx, 1), s0 = num(args, ctx, 2, null); if (ehErro(m)) return m; if (ehErro(s0)) return s0; if (!xs.length) return E.NA; if (s0 != null && s0 <= 0) return E.NUM; const s = s0 == null ? raiz(variancia(xs, true)) : s0; if (ehErro(s)) return s; if (!s) return E.DIV0; return normFda(-(med(xs) - m) / (s / Math.sqrt(xs.length))); };
  const confN = (a, s, n) => { n = Math.trunc(n); return a <= 0 || a >= 1 || s <= 0 || n < 1 ? E.NUM : -normInv(a / 2) * s / Math.sqrt(n); };

  /* ----- regressão ----- */
  /** y, x (com colunas ou linhas de variáveis), constante? → { X, y, novo(x) } ou erro */
  const dados = (args, ctx, log) => {
    const my = ctx.mat(ctx.av(args[0])), y = my.d.flat(); if (y.some((v) => typeof v !== 'number')) return y.find(ehErro) || E.VALOR; if (log && y.some((v) => v <= 0)) return E.NUM;
    const semX = !args[1] || args[1].t === 'vazio'; let X, porLinha = false;
    if (semX) X = y.map((_, i) => [i + 1]); else {
      const mx = ctx.mat(ctx.av(args[1])); if (mx.d.flat().some((v) => typeof v !== 'number')) return mx.d.flat().find(ehErro) || E.VALOR;
      if (mx.linhas === my.linhas && mx.colunas === my.colunas) X = mx.d.flat().map((v) => [v]);
      else if (my.colunas === 1 && mx.linhas === my.linhas) X = mx.d; else if (my.linhas === 1 && mx.colunas === my.colunas) { porLinha = true; X = y.map((_, i) => mx.d.map((l) => l[i])); } else return E.REF;
    }
    return { my, X, y: log ? y.map(Math.log) : y, semX, porLinha };
  };
  const logico = (args, ctx, i, p) => { const a = args[i]; if (!a || a.t === 'vazio') return p; const x = ctx.deref(ctx.av(a)); return x == null ? p : aLogico(x); };
  const projecao = (log) => (args, ctx) => {
    const d = dados(args, ctx, log); if (ehErro(d)) return d; const c = logico(args, ctx, 2, true), st = logico(args, ctx, 3, false); if (ehErro(c)) return c; if (ehErro(st)) return st;
    const r = regressao(d.X, d.y, c), k = d.X[0].length, sai = (v) => (log ? Math.exp(v) : v); const b = c ? r.b.slice(1) : r.b, ep = c ? r.ep.slice(1) : r.ep;
    const l1 = [...b].reverse().map(sai); l1.push(c ? sai(r.b[0]) : log ? 1 : 0); if (!st) return new Mat([l1]);
    const l2 = [...ep].reverse(); l2.push(c ? r.ep[0] : E.NA); const cheia = (a, x) => { const o = [a, x]; while (o.length < k + 1) o.push(E.NA); return o.slice(0, Math.max(2, k + 1)); };
    const usadas = d.X.length - r.gl - (c ? 1 : 0); return new Mat([l1, l2, cheia(r.sqTot ? r.sqReg / r.sqTot : 1, Math.sqrt(r.s2)), cheia(r.sqRes ? (r.sqReg / usadas) / r.s2 : E.NUM, r.gl), cheia(r.sqReg, r.sqRes)]);
  };
  const tendencia = (log) => (args, ctx) => {
    const d = dados(args, ctx, log); if (ehErro(d)) return d; const c = logico(args, ctx, 3, true); if (ehErro(c)) return c; const r = regressao(d.X, d.y, c), k = d.X[0].length;
    const f = (x) => { let s = c ? r.b[0] : 0; for (let j = 0; j < k; j++) s += x[j] * r.b[j + (c ? 1 : 0)]; return log ? Math.exp(s) : s; };
    if (!args[2] || args[2].t === 'vazio') { let i = 0; return Mat.de(d.my.linhas, d.my.colunas, () => f(d.X[i++])); }
    const n = ctx.mat(ctx.av(args[2])); if (n.d.flat().some((v) => typeof v !== 'number')) return n.d.flat().find(ehErro) || E.VALOR;
    if (k === 1) return Mat.de(n.linhas, n.colunas, (i, j) => f([n.d[i][j]])); if (d.porLinha) return n.linhas !== k ? E.REF : new Mat([n.d[0].map((_, j) => f(n.d.map((l) => l[j])))]); return n.colunas !== k ? E.REF : new Mat(n.d.map((l) => [f(l)]));
  };
  const previsao = (args, ctx) => { const p = duas(args, ctx, 1, 2); if (ehErro(p)) return p; if (!p.x.length) return E.DIV0; const y = p.x, x = p.y, mx = med(x), my = med(y); let a = 0, b = 0; for (let i = 0; i < x.length; i++) { a += (x[i] - mx) * (y[i] - my); b += (x[i] - mx) ** 2; } if (!b) return E.DIV0; const v = ctx.av(args[0]), f = (q) => { const n = N(q); return ehErro(n) ? n : my + a / b * (n - mx); }; return ehRef(v) && !v.unica ? (() => { const m = ctx.mat(v); return Mat.de(m.linhas, m.colunas, (i, j) => f(m.d[i][j])); })() : ehMat(v) ? Mat.de(v.linhas, v.colunas, (i, j) => f(v.d[i][j])) : f(ctx.deref(v)); };

  /* ----- PREVISÃO.ETS (suavização exponencial com tendência e estação) ----- */
  /** iv, il: onde estão os valores e a linha do tempo; is: a sazonalidade; ic: completar os buracos; ia: como juntar datas repetidas */
  const serie = (args, ctx, iv, il, is, ic, ia) => {
    const v = ctx.mat(ctx.av(args[iv])).d.flat(), t = ctx.mat(ctx.av(args[il])).d.flat(); if (v.length !== t.length) return E.NA; for (const x of [...v, ...t]) if (ehErro(x)) return x;
    const s = num(args, ctx, is, 1), c = num(args, ctx, ic, 1), a = num(args, ctx, ia, 1); for (const e of [s, c, a]) if (ehErro(e)) return e;
    if (s < 0 || s > 8760 || s % 1 || ![0, 1].includes(c) || a < 1 || a > 7) return E.NUM; const p = prepararSerie(t.map(Number), v.map((x) => (typeof x === 'number' ? x : null)), c, Math.trunc(a)); return typeof p === 'string' ? (p === 'valor' ? E.VALOR : E.NUM) : { ...p, saz: s };
  };
  const ets = (args, ctx, f) => { const s = serie(args, ctx, 1, 2, f.is, f.is + 1, f.is + 2); if (ehErro(s)) return s; const m = ajustarEts(s.y, s.saz), v = ctx.av(args[0]); const um = (q) => { const n = N(q); if (ehErro(n)) return n; const h = (n - s.t0) / s.passo - (s.y.length - 1); return h < -1e-9 - (s.y.length - 1) ? E.NUM : f.valor(m, h, args, ctx); }; if ((ehRef(v) && !v.unica) || ehMat(v)) { const q = ctx.mat(v); return Mat.de(q.linhas, q.colunas, (i, j) => um(q.d[i][j])); } return um(ctx.deref(v)); };

  const T = {
    AVERAGEA: listaA((xs) => (xs.length ? med(xs) : E.DIV0)), MAXA: listaA((xs) => (xs.length ? xs.reduce((a, b) => Math.max(a, b)) : 0)), MINA: listaA((xs) => (xs.length ? xs.reduce((a, b) => Math.min(a, b)) : 0)),
    STDEVA: listaA((xs) => raiz(variancia(xs, true))), STDEVPA: listaA((xs) => raiz(variancia(xs, false))), VARA: listaA((xs) => variancia(xs, true)), VARPA: listaA((xs) => variancia(xs, false)),
    STDEVP: lista((xs) => raiz(variancia(xs, false))), VAR: lista((xs) => variancia(xs, true)), VARP: lista((xs) => variancia(xs, false)),
    AVEDEV: lista((xs) => { if (!xs.length) return E.NUM; const m = med(xs); return xs.reduce((s, x) => s + Math.abs(x - m), 0) / xs.length; }), DEVSQ: lista((xs) => (xs.length ? dq(xs) : E.NUM)),
    GEOMEAN: lista((xs) => (!xs.length || xs.some((x) => x <= 0) ? E.NUM : Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / xs.length))), HARMEAN: lista((xs) => (!xs.length || xs.some((x) => x <= 0) ? E.NUM : xs.length / xs.reduce((s, x) => s + 1 / x, 0))),
    'MODE.MULT': lista((xs) => { const c = new Map(); for (const x of xs) c.set(x, (c.get(x) || 0) + 1); const m = Math.max(0, ...c.values()); return m < 2 ? E.NA : new Mat([...c].filter(([, n]) => n === m).map(([x]) => [x])); }),
    'RANK.AVG': (args, ctx) => { const xs = numeros([args[1]], ctx); if (ehErro(xs)) return xs; const x = num(args, ctx, 0), o = num(args, ctx, 2, 0); if (ehErro(x)) return x; if (ehErro(o)) return o; const ig = xs.filter((v) => v === x).length; return ig ? xs.filter((v) => (o ? v < x : v > x)).length + (ig + 1) / 2 : E.NA; },
    TRIMMEAN: (args, ctx) => { const xs = numeros([args[0]], ctx); if (ehErro(xs)) return xs; const p = num(args, ctx, 1); if (ehErro(p)) return p; if (p < 0 || p >= 1 || !xs.length) return E.NUM; const c = Math.floor(Number((xs.length * p / 2).toPrecision(14))), o = [...xs].sort((a, b) => a - b); return med(o.slice(c, o.length - c)); },
    PERCENTRANK: posPct(false), 'PERCENTRANK.INC': posPct(false), 'PERCENTRANK.EXC': posPct(true),
    'PERCENTILE.EXC': (args, ctx) => { const xs = numeros([args[0]], ctx); if (ehErro(xs)) return xs; const k = num(args, ctx, 1); return ehErro(k) ? k : pctExc(xs, k); }, 'QUARTILE.EXC': (args, ctx) => { const xs = numeros([args[0]], ctx); if (ehErro(xs)) return xs; const k = num(args, ctx, 1); if (ehErro(k)) return k; const q = Math.trunc(k); return q < 1 || q > 3 ? E.NUM : pctExc(xs, q / 4); },
    COVAR: (a, c) => reta(a, c, (r) => r.sxy / r.n), 'COVARIANCE.P': (a, c) => reta(a, c, (r) => r.sxy / r.n), 'COVARIANCE.S': (a, c) => reta(a, c, (r) => (r.n < 2 ? E.DIV0 : r.sxy / (r.n - 1))),
    PEARSON: (a, c) => reta(a, c, (r) => (r.sx && r.sy ? r.sxy / Math.sqrt(r.sx * r.sy) : E.DIV0)), RSQ: (a, c) => reta(a, c, (r) => (r.sx && r.sy ? r.sxy ** 2 / (r.sx * r.sy) : E.DIV0)),
    SLOPE: (a, c) => reta(a, c, (r) => (r.sx ? r.sxy / r.sx : E.DIV0)), INTERCEPT: (a, c) => reta(a, c, (r) => (r.sx ? r.my - r.mx * r.sxy / r.sx : E.DIV0)), STEYX: (a, c) => reta(a, c, (r) => (r.n < 3 || !r.sx ? E.DIV0 : Math.sqrt(Math.max(0, r.sy - r.sxy ** 2 / r.sx) / (r.n - 2)))),
    FORECAST: previsao, 'FORECAST.LINEAR': previsao, LINEST: projecao(false), LOGEST: projecao(true), TREND: tendencia(false), GROWTH: tendencia(true),
    PROB: (args, ctx) => { const p = duas(args, ctx); if (ehErro(p)) return p; const a = num(args, ctx, 2), b = num(args, ctx, 3, null); if (ehErro(a)) return a; if (ehErro(b)) return b; if (p.y.some((v) => v <= 0 || v > 1) || Math.abs(p.y.reduce((s, v) => s + v, 0) - 1) > 1e-7) return E.NUM; return p.x.reduce((s, x, i) => s + (b == null ? x === a : x >= a && x <= b ? 1 : 0) * p.y[i], 0); },
    STANDARDIZE: nm((x, m, s) => (s <= 0 ? E.NUM : (x - m) / s)), FISHER: nm((x) => (Math.abs(x) >= 1 ? E.NUM : Math.atanh(x))), FISHERINV: nm((x) => Math.tanh(x)),
    GAMMA: nm((x) => (x === 0 || (x < 0 && Number.isInteger(x)) ? E.NUM : gama(x))), GAMMALN: nm((x) => (x <= 0 ? E.NUM : lnGama(x))), 'GAMMALN.PRECISE': nm((x) => (x <= 0 ? E.NUM : lnGama(x))), GAUSS: nm((z) => normFda(z) - 0.5), PHI: nm(normFdp),
    'NORM.DIST': nm(norm, { log: true }), NORMDIST: nm(norm, { log: true }), 'NORM.INV': nm(normI), NORMINV: nm(normI), 'NORM.S.DIST': nm((z, ac) => (ac ? normFda(z) : normFdp(z)), { log: true }), NORMSDIST: nm(normFda), 'NORM.S.INV': nm((p) => normI(p, 0, 1)), NORMSINV: nm((p) => normI(p, 0, 1)),
    'LOGNORM.DIST': nm(lognorm, { log: true }), LOGNORMDIST: nm((x, m, s) => lognorm(x, m, s, true)), 'LOGNORM.INV': nm((p, m, s) => { const r = normI(p, m, s); return ehErro(r) ? r : Math.exp(r); }), LOGINV: nm((p, m, s) => { const r = normI(p, m, s); return ehErro(r) ? r : Math.exp(r); }),
    'BINOM.DIST': nm(binom, { log: true }), BINOMDIST: nm(binom, { log: true }), 'BINOM.DIST.RANGE': nm((n, p, a, b = a) => { [n, a, b] = [n, a, b].map(Math.trunc); if (n < 0 || prob(p) || a < 0 || a > n || b < a || b > n) return E.NUM; let s = 0; for (let k = a; k <= b; k++) s += binomPmf(k, n, p); return s; }), 'BINOM.INV': nm(binInv), CRITBINOM: nm(binInv),
    'NEGBINOM.DIST': nm(negBin, { log: true }), NEGBINOMDIST: nm((f, s, p) => negBin(f, s, p, false)), 'POISSON.DIST': nm(poisson, { log: true }), POISSON: nm(poisson, { log: true }), 'EXPON.DIST': nm(expon, { log: true }), EXPONDIST: nm(expon, { log: true }),
    'GAMMA.DIST': nm(gamaD, { log: true }), GAMMADIST: nm(gamaD, { log: true }), 'GAMMA.INV': nm(gamaI), GAMMAINV: nm(gamaI), 'BETA.DIST': esc((x, a, b, ac, A, B) => { const v = [x, a, b, A == null ? 0 : A, B == null ? 1 : B].map(N), l = aLogico(ac), e = [...v, l].find(ehErro); return e || betaD(v[0], v[1], v[2], l, v[3], v[4]); }), BETADIST: nm((x, a, b, A, B) => betaD(x, a, b, true, A, B)), 'BETA.INV': nm(betaInv), BETAINV: nm(betaInv),
    'WEIBULL.DIST': nm(weib, { log: true }), WEIBULL: nm(weib, { log: true }), 'CHISQ.DIST': nm(quiD, { log: true }), 'CHISQ.DIST.RT': nm(quiCd), CHIDIST: nm(quiCd), 'CHISQ.INV': nm(quiI), 'CHISQ.INV.RT': nm(quiIcd), CHIINV: nm(quiIcd), 'CHISQ.TEST': testeQui, CHITEST: testeQui,
    'T.DIST': nm(tD, { log: true }), 'T.DIST.2T': nm(t2), 'T.DIST.RT': nm((x, n) => (g1(n) ? tCauda(x, g1(n)) : E.NUM)), TDIST: nm((x, n, c) => { const g = g1(n), k = Math.trunc(c); return x < 0 || !g || k < 1 || k > 2 ? E.NUM : k * tCauda(x, g); }), 'T.INV': nm(tI), 'T.INV.2T': nm(tI2), TINV: nm(tI2), 'T.TEST': testeT, TTEST: testeT,
    'F.DIST': nm(fD, { log: true }), 'F.DIST.RT': nm(fCd), FDIST: nm(fCd), 'F.INV': nm(fI), 'F.INV.RT': nm(fIcd), FINV: nm(fIcd), 'F.TEST': testeF, FTEST: testeF, 'HYPGEOM.DIST': nm(hiper, { log: true }), HYPGEOMDIST: nm((x, n, M, t) => hiper(x, n, M, t, false)),
    'Z.TEST': testeZ, ZTEST: testeZ, CONFIDENCE: nm(confN), 'CONFIDENCE.NORM': nm(confN), 'CONFIDENCE.T': nm((a, s, n) => { n = Math.trunc(n); return a <= 0 || a >= 1 || s <= 0 || n < 1 ? E.NUM : n === 1 ? E.DIV0 : tI2(a, n - 1) * s / Math.sqrt(n); }),
    'FORECAST.ETS': (a, c) => ets(a, c, { is: 3, valor: (m, h) => m.prever(h) }),
    'FORECAST.ETS.CONFINT': (a, c) => ets(a, c, { is: 4, valor: (m, h, args, ctx) => { const p = num(args, ctx, 3, 0.95); return ehErro(p) ? p : p <= 0 || p >= 1 ? E.NUM : h <= 0 ? E.NUM : m.margem(h, p); } }),
    'FORECAST.ETS.SEASONALITY': (a, c) => { const s = serie(a, c, 0, 1, 99, 2, 3); return ehErro(s) ? s : sazonalidadeDe(s.y); },
    'FORECAST.ETS.STAT': (a, c) => { const s = serie(a, c, 0, 1, 3, 4, 5); if (ehErro(s)) return s; const t = num(a, c, 2); if (ehErro(t)) return t; const k = Math.trunc(t); if (k < 1 || k > 8) return E.NUM; const m = ajustarEts(s.y, s.saz); return k === 8 ? s.passo : m.medidas[k - 1]; },
  };
  void raiz; return T;
};
