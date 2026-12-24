/* Vértice Docs · Planilha (v0.6.238): finanças: prestações, taxa de retorno, depreciação, títulos e cupons. */
import { dataDe, serialDe, diasNoMes } from './valores.js';

/* ---------- prestações ---------- */
export const vf = (i, n, p, v, t) => (i === 0 ? -(v + p * n) : -(v * (1 + i) ** n + p * (1 + i * t) * ((1 + i) ** n - 1) / i));
export const pgto = (i, n, v, f, t) => (i === 0 ? -(v + f) / n : -(v * (1 + i) ** n + f) * i / ((1 + i * t) * ((1 + i) ** n - 1)));
const ipgto = (i, k, n, v, f, t) => { const p = pgto(i, n, v, f, t); if (t === 1 && k === 1) return 0; const s = vf(i, k - 1, p, v, t); return t === 1 ? s * i / (1 + i) : s * i; };
/** acha a raiz de f perto do palpite: Newton e, se fugir, procura troca de sinal e divide ao meio */
export function raizDe(f, x0, min = -0.99999999) {
  let x = x0; for (let k = 0; k < 60; k++) { const y = f(x), h = Math.max(1e-7, Math.abs(x) * 1e-7), d = (f(x + h) - f(x - h)) / (2 * h); if (!Number.isFinite(y) || !Number.isFinite(d) || d === 0) break; const nx = x - y / d; if (nx <= min || !Number.isFinite(nx)) break; if (Math.abs(nx - x) < 1e-13 * Math.max(1, Math.abs(nx))) return nx; x = nx; }
  if (Math.abs(f(x)) < 1e-9) return x;
  const g = [min, -0.9999, -0.99, -0.9, -0.75, -0.5, -0.25, -0.1, -0.01, 0, 0.01, 0.05, 0.1, 0.2, 0.35, 0.5, 1, 2, 5, 10, 50, 100, 1000, 1e5, 1e7]; let melhor = null;
  for (let k = 1; k < g.length; k++) { let a = g[k - 1], b = g[k], fa = f(a), fb = f(b); if (!Number.isFinite(fa) || !Number.isFinite(fb) || fa * fb > 0) continue; for (let q = 0; q < 200; q++) { const m = (a + b) / 2, y = f(m); if (m === a || m === b) break; if (fa * y <= 0) { b = m; fb = y; } else { a = m; fa = y; } } const r = (a + b) / 2; if (melhor == null || Math.abs(r - x0) < Math.abs(melhor - x0)) melhor = r; }
  return melhor;
}

/* ---------- contagem de dias (base 0 a 4) ---------- */
const bissexto = (a) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0, fimFev = (d) => d.mes === 2 && d.dia === diasNoMes(d.ano, 2);
export function dias360(s, e, europa) { const a = dataDe(s), b = dataDe(e); let d1 = a.dia, d2 = b.dia; if (europa) { if (d1 === 31) d1 = 30; if (d2 === 31) d2 = 30; } else { if (d1 === diasNoMes(a.ano, a.mes) && (a.dia === 31 || fimFev(a))) d1 = 30; if (d2 === 31 && d1 >= 30) d2 = 30; } return (b.ano - a.ano) * 360 + (b.mes - a.mes) * 30 + d2 - d1; }
/** como o Excel conta na base 0 (NASD) nos títulos e no FRAÇÃOANO: os dois fins de fevereiro contam como 30 */
const d360us = (s, e) => { const a = dataDe(s), b = dataDe(e); let d1 = a.dia, d2 = b.dia; if (fimFev(a) && fimFev(b)) d2 = 30; if (fimFev(a)) d1 = 30; if (d2 === 31 && d1 >= 30) d2 = 30; if (d1 === 31) d1 = 30; return (b.ano - a.ano) * 360 + (b.mes - a.mes) * 30 + d2 - d1; };
export function fracaoAno(s, e, base) {
  if (s > e) [s, e] = [e, s]; if (s === e) return 0; if (base === 0) return d360us(s, e) / 360; if (base === 2) return (e - s) / 360; if (base === 3) return (e - s) / 365; if (base === 4) return dias360(s, e, true) / 360;
  const a = dataDe(s), b = dataDe(e), umAno = a.ano === b.ano || (b.ano === a.ano + 1 && (a.mes > b.mes || (a.mes === b.mes && a.dia >= b.dia)));
  if (umAno) { let q = 365; if (a.ano === b.ano) { if (bissexto(a.ano)) q = 366; } else if ((bissexto(a.ano) && s <= serialDe(a.ano, 2, 29)) || (bissexto(b.ano) && e >= serialDe(b.ano, 2, 29)) || (b.mes === 2 && b.dia === 29)) q = 366; return (e - s) / q; }
  let t = 0; for (let y = a.ano; y <= b.ano; y++) t += bissexto(y) ? 366 : 365; return (e - s) / (t / (b.ano - a.ano + 1));
}
const diasBase = (s, e, b) => (b === 0 ? d360us(s, e) : b === 4 ? dias360(s, e, true) : e - s), anoBase = (s, b) => (b === 1 ? (bissexto(dataDe(s).ano) ? 366 : 365) : b === 3 ? 365 : 360);

/* ---------- cupons ---------- */
/** a data k meses depois de v; se o vencimento é fim de mês, todas são */
const mesDe = (v, k) => { const d = dataDe(v), t = d.ano * 12 + d.mes - 1 + k, a = Math.floor(t / 12), m = t % 12 + 1, u = diasNoMes(a, m); return serialDe(a, m, d.dia === diasNoMes(d.ano, d.mes) ? u : Math.min(d.dia, u)); };
function cupom(l, v, f, b) { const p = 12 / f; let k = 0; while (mesDe(v, -(k + 1) * p) > l) k++; const prox = mesDe(v, -k * p), ant = mesDe(v, -(k + 1) * p); const E0 = b === 1 ? prox - ant : b === 3 ? 365 / f : 360 / f, A = diasBase(ant, l, b), DSC = b === 0 || b === 4 ? E0 - A : prox - l; return { prox, ant, num: k + 1, E: E0, A, DSC }; }
export function preco(l, v, tx, y, r, f, b) { const c = cupom(l, v, f, b), q = 100 * tx / f, w = c.DSC / c.E; if (c.num === 1) return (r + q) / (1 + w * y / f) - q * c.A / c.E; let s = r / (1 + y / f) ** (c.num - 1 + w); for (let k = 0; k < c.num; k++) s += q / (1 + y / f) ** (k + w); return s - q * c.A / c.E; }
const duracao = (l, v, tx, y, f, b) => { const c = cupom(l, v, f, b), w = c.DSC / c.E, q = 100 * tx / f; let p = 0, t = 0; for (let k = 0; k < c.num; k++) { const e = k + w, x = (q + (k === c.num - 1 ? 100 : 0)) / (1 + y / f) ** e; p += x; t += x * e / f; } return t / p; };

/* títulos com o primeiro ou o último período fora do padrão */
function impar1(l, v, em, pc, tx, y, r, f, b) {
  const p = 12 / f, q = 100 * tx / f, c = cupom(l, v, f, b); const z = 1 + y / f; let N0 = 0; { let d = pc; while (d < v) { N0++; d = mesDe(v, -(Math.round(((dataDe(v).ano - dataDe(pc).ano) * 12 + dataDe(v).mes - dataDe(pc).mes) / p) - N0) * p); if (N0 > 2000) break; } }
  const n = N0 + 1; const ant = mesDe(pc, -p), norm = (a, e) => (b === 1 ? e - a : b === 3 ? 365 / f : 360 / f);
  if (em >= ant) { const Eq = norm(ant, pc), DFC = diasBase(em, pc, b), A = diasBase(em, l, b), DSC = b === 0 || b === 4 ? DFC - A : pc - l, w = DSC / Eq; let s = r / z ** (n - 1 + w) + q * DFC / Eq / z ** w; for (let k = 1; k < n; k++) s += q / z ** (k + w); return s - q * A / Eq; }
  /* primeiro período comprido: soma por pedaços do tamanho de um período */
  const qs = []; let fim = pc; while (fim > em) { const ini = mesDe(pc, -(qs.length + 1) * p); qs.push({ ini, fim }); fim = ini; if (qs.length > 2000) break; } qs.reverse(); let dc = 0, a = 0, Nq = 0, w = 0;
  for (const { ini, fim: ff } of qs) { const nl = norm(ini, ff); dc += diasBase(Math.max(em, ini), ff, b) / nl; if (l > ini) a += diasBase(Math.max(em, ini), Math.min(l, ff), b) / nl; if (l >= ini && l < ff) w = (b === 0 || b === 4 ? nl - diasBase(ini, l, b) : ff - l) / nl; if (ini > l) Nq++; }
  let s = r / z ** (n - 1 + Nq + w) + q * dc / z ** (Nq + w); for (let k = 1; k < n; k++) s += q / z ** (k + Nq + w); void c; return s - q * a;
}
function impar2(l, v, uc, tx, r, f, b) { const p = 12 / f; let ini = uc, dc = 0, a = 0, ds = 0, k = 0; while (ini < v && k < 5000) { const fim = mesDe(uc, (k + 1) * p), nl = b === 1 ? fim - ini : b === 3 ? 365 / f : 360 / f, e = Math.min(v, fim); dc += diasBase(ini, e, b) / nl; if (l > ini) a += diasBase(ini, Math.min(l, e), b) / nl; if (l < e) ds += (b === 0 || b === 4 ? diasBase(ini, e, b) - (l > ini ? diasBase(ini, l, b) : 0) : e - Math.max(l, ini)) / nl; ini = fim; k++; } return { dc, a, ds, q: 100 * tx / f, r }; }

export const financasExtras = ({ esc, N, numeros, ehErro, E, dataNum, aLogico }) => {
  /** f(...números): o que falta vira undefined; vazio vira 0 */
  const nm = (f) => esc((...a) => { const v = a.map((x) => (x == null ? 0 : N(x))), e = v.find(ehErro); if (e) return e; const r = f(...v); return r == null || (typeof r === 'number' && !Number.isFinite(r)) ? E.NUM : r; });
  /** as d primeiras posições são datas; o último número é a base (0 a 4) quando existe */
  const dt = (d, f) => esc((...a) => { const v = a.map((x, i) => (i < d ? dataNum(x == null ? 0 : x) : x == null ? 0 : N(x))), e = v.find(ehErro); if (e) return e; const r = f(...v); return r == null || (typeof r === 'number' && !Number.isFinite(r)) ? E.NUM : r; });
  const B = (b) => { const k = Math.trunc(b ?? 0); return k >= 0 && k <= 4 ? k : null; }, F = (f) => { const k = Math.trunc(f); return k === 1 || k === 2 || k === 4 ? k : null; };
  const cup = (g) => dt(2, (l, v, f, b) => { const q = F(f), k = B(b); return q == null || k == null || l >= v ? null : g(cupom(l, v, q, k), l); });
  const tp = (t) => (t ? 1 : 0);
  const listaDe = (no, ctx) => numeros([no], ctx), um = (args, ctx, i, p) => { const a = args[i]; if (!a || a.t === 'vazio') return p; const x = ctx.deref(ctx.av(a)); return x == null ? p : N(x); };
  const vpl = (i, xs) => xs.reduce((s, x, k) => s + x / (1 + i) ** (k + 1), 0);
  const comDatas = (args, ctx, iv, id) => { const a = ctx.mat(ctx.av(args[iv])).d.flat(), d = ctx.mat(ctx.av(args[id])).d.flat(); if (a.length !== d.length) return E.NUM; const v = [], t = []; for (let k = 0; k < a.length; k++) { const x = a[k] == null ? 0 : N(a[k]), y = dataNum(d[k]); if (ehErro(x)) return x; if (ehErro(y)) return E.VALOR; v.push(x); t.push(y); } if (t.some((y) => y < t[0])) return E.NUM; return { v, t: t.map((y) => (y - t[0]) / 365) }; };
  const xvpl = (i, s) => s.v.reduce((a, x, k) => a + x / (1 + i) ** s.t[k], 0);
  /* depreciação */
  const bdd = (c, s, v, p, f) => { const tx = f / v; if (tx >= 1) return p <= 1 ? Math.min(c, c - s) : 0; const antes = c * (1 - tx) ** (p - 1), dep = c * (1 - tx) ** p; return Math.max(0, antes - Math.max(dep, s)); };
  const bdv = (c, s, v, a, b, f, sem) => {
    if (c < 0 || s < 0 || v <= 0 || a < 0 || b < a || b > v || f <= 0) return null; let r = 0; const ini = Math.floor(a), fim = Math.ceil(b);
    if (sem) { for (let k = ini + 1; k <= fim; k++) { let t = bdd(c, s, v, k, f); if (k === ini + 1) t *= Math.min(b, ini + 1) - a; else if (k === fim) t *= b + 1 - fim; r += t; } return r; }
    /* com troca para a linha reta: o saldo decrescente usa a vida toda; a linha reta, só o que resta dela */
    const conta = (cc, resta, per) => { let t = 0, falta = cc - s, reta = false, q = 0; const n = Math.ceil(per); for (let k = 1; k <= n; k++) { if (!reta) { const d = bdd(cc, s, v, k, f), sl = falta / (resta - (k - 1)); if (sl > d) { q = sl; reta = true; } else { q = d; falta -= d; } } t += k === n ? q * (per + 1 - n) : q; } return t; };
    let x = a, y = b; if (a !== ini && f > 1 && a >= v / 2) { y = b - (a - v / 2); x = v / 2; }
    return conta(c - conta(c, v, x), v - x, y - x);
  };
  const amort = (deg) => esc((...a) => {
    const c = N(a[0]), d1 = dataNum(a[1]), d2 = dataNum(a[2]), s = N(a[3] ?? 0), p = N(a[4] ?? 0), tx = N(a[5] ?? 0), bb = a[6] == null ? 0 : N(a[6]); for (const e of [c, d1, d2, s, p, tx, bb]) if (ehErro(e)) return e; const b = Math.trunc(bb); if (![0, 1, 3, 4].includes(b) || c <= 0 || s < 0 || s > c || p < 0 || tx <= 0 || d1 > d2) return E.NUM; const per = Math.trunc(p), fr = fracaoAno(d1, d2, b);
    if (!deg) { const um1 = c * tx, dif = c - s, p0 = fr * tx * c || um1, n = Math.trunc((c - s - p0) / um1); return per === 0 ? p0 : per <= n ? um1 : per === n + 1 ? dif - um1 * n - p0 : 0; }
    const vida = 1 / tx; if (vida < 3 || (vida > 4 && vida < 5)) return E.NUM; const co = vida < 5 ? 1.5 : vida <= 6 ? 2 : 2.5, t = tx * co, ar = (x) => Math.floor(x + 0.5); let val = c, n = ar(fr * t * c), rest = val - s; if (!n) n = ar(t * c); if (per === 0) return n; val -= n; rest -= n;
    for (let k = 0; k < per; k++) { n = ar(t * val); rest -= n; if (rest < 0) return per - k === 0 || per - k === 1 ? ar(val * 0.5) : 0; val -= n; } return n;
  });
  const precoDesc = (l, v, d, r, b) => r - d * r * fracaoAno(l, v, b), jurosVenc = (l, v, em, tx, y, b) => { const A = anoBase(em, b), DIM = diasBase(em, v, b) / A, DSM = diasBase(l, v, b) / A, a = diasBase(em, l, b) / A; return (100 + DIM * tx * 100) / (1 + DSM * y) - a * tx * 100; };
  const fr = (f) => nm((x, d) => { const q = Math.trunc(d); return q < 0 ? null : q < 1 ? E.DIV0 : f(x, q); });
  const T = {
    PMT: nm((i, n, v, f = 0, t = 0) => (n === 0 ? null : pgto(i, n, v, f, tp(t)))), FV: nm((i, n, p, v = 0, t = 0) => vf(i, n, p, v, tp(t))), PV: nm((i, n, p, f = 0, t = 0) => (i === 0 ? -(f + p * n) : -(f + p * (1 + i * tp(t)) * ((1 + i) ** n - 1) / i) / (1 + i) ** n)),
    NPER: nm((i, p, v, f = 0, t = 0) => { if (i === 0) return p ? -(v + f) / p : null; const k = p * (1 + i * tp(t)) / i, q = (k - f) / (v + k); return q <= 0 ? null : Math.log(q) / Math.log1p(i); }),
    RATE: nm((n, p, v, f = 0, t = 0, g = 0.1) => (n <= 0 ? null : (() => { const r = raizDe((i) => (Math.abs(i) < 1e-10 ? v + p * n + f + i * (v * n + p * n * (n - 1) / 2) : v * (1 + i) ** n + p * (1 + i * tp(t)) * ((1 + i) ** n - 1) / i + f), g); return r != null && Math.abs(r) < 1e-12 ? 0 : r; })())),
    IPMT: nm((i, k, n, v, f = 0, t = 0) => (k < 1 || k > n ? null : ipgto(i, k, n, v, f, tp(t)))), PPMT: nm((i, k, n, v, f = 0, t = 0) => (k < 1 || k > n ? null : pgto(i, n, v, f, tp(t)) - ipgto(i, k, n, v, f, tp(t)))), ISPMT: nm((i, k, n, v) => (n ? -v * i * (1 - k / n) : E.DIV0)),
    CUMIPMT: nm((i, n, v, a, b, t) => { a = Math.ceil(a); b = Math.trunc(b); if (i <= 0 || n <= 0 || v <= 0 || a < 1 || b < a || b > n || (t !== 0 && t !== 1)) return null; let s = 0; for (let k = a; k <= b; k++) s += ipgto(i, k, n, v, 0, t); return s; }),
    CUMPRINC: nm((i, n, v, a, b, t) => { a = Math.ceil(a); b = Math.trunc(b); if (i <= 0 || n <= 0 || v <= 0 || a < 1 || b < a || b > n || (t !== 0 && t !== 1)) return null; const p = pgto(i, n, v, 0, t); let s = 0; for (let k = a; k <= b; k++) s += p - ipgto(i, k, n, v, 0, t); return s; }),
    EFFECT: nm((i, n) => { const k = Math.trunc(n); return i <= 0 || k < 1 ? null : (1 + i / k) ** k - 1; }), NOMINAL: nm((i, n) => { const k = Math.trunc(n); return i <= 0 || k < 1 ? null : k * ((1 + i) ** (1 / k) - 1); }), RRI: nm((n, v, f) => (n <= 0 || v === 0 ? null : (f / v) ** (1 / n) - 1)), PDURATION: nm((i, v, f) => (i <= 0 || v <= 0 || f <= 0 ? null : Math.log(f / v) / Math.log1p(i))),
    FVSCHEDULE: (args, ctx) => { const p = um(args, ctx, 0, 0), xs = listaDe(args[1], ctx); if (ehErro(p)) return p; return ehErro(xs) ? xs : xs.reduce((s, x) => s * (1 + x), p); },
    NPV: (args, ctx) => { const i = um(args, ctx, 0, 0), xs = numeros(args.slice(1), ctx); if (ehErro(i)) return i; if (ehErro(xs)) return xs; return i === -1 ? E.DIV0 : vpl(i, xs); },
    IRR: (args, ctx) => { const xs = listaDe(args[0], ctx), g = um(args, ctx, 1, 0.1); if (ehErro(xs)) return xs; if (ehErro(g)) return g; if (!xs.some((x) => x > 0) || !xs.some((x) => x < 0)) return E.NUM; const r = raizDe((i) => xs.reduce((s, x, k) => s + x / (1 + i) ** k, 0), g); return r == null ? E.NUM : r; },
    MIRR: (args, ctx) => { const xs = listaDe(args[0], ctx), a = um(args, ctx, 1, 0), b = um(args, ctx, 2, 0); for (const e of [xs, a, b]) if (ehErro(e)) return e; if (!xs.some((x) => x > 0) || !xs.some((x) => x < 0)) return E.DIV0; const n = xs.length; return (-vpl(b, xs.map((x) => Math.max(0, x))) * (1 + b) ** n / (vpl(a, xs.map((x) => Math.min(0, x))) * (1 + a))) ** (1 / (n - 1)) - 1; },
    XNPV: (args, ctx) => { const i = um(args, ctx, 0, 0), s = comDatas(args, ctx, 1, 2); if (ehErro(i)) return i; if (ehErro(s)) return s; return i <= -1 ? E.NUM : xvpl(i, s); }, XIRR: (args, ctx) => { const s = comDatas(args, ctx, 0, 1), g = um(args, ctx, 2, 0.1); if (ehErro(s)) return s; if (ehErro(g)) return g; if (!s.v.some((x) => x > 0) || !s.v.some((x) => x < 0)) return E.NUM; const r = raizDe((i) => xvpl(i, s), g); return r == null ? E.NUM : r; },
    SLN: nm((c, s, v) => (v ? (c - s) / v : E.DIV0)), SYD: nm((c, s, v, p) => (v <= 0 || p < 1 || p > v ? null : (c - s) * (v - p + 1) * 2 / (v * (v + 1)))), DDB: nm((c, s, v, p, f = 2) => (c < 0 || s < 0 || v <= 0 || p < 1 || p > v || f <= 0 ? null : bdd(c, s, v, p, f))),
    DB: nm((c, s, v, p, m = 12) => { m = Math.trunc(m); p = Math.trunc(p); if (c < 0 || s < 0 || v <= 0 || p < 1 || m < 1 || m > 12 || p > v + (m < 12 ? 1 : 0)) return null; if (c === 0) return 0; const t = Math.round((1 - (s / c) ** (1 / v)) * 1000) / 1000; let ac = c * t * m / 12; if (p === 1) return ac; let d = 0; for (let k = 2; k <= Math.min(p, v); k++) { d = (c - ac) * t; ac += d; } return p > v ? (c - ac) * t * (12 - m) / 12 : d; }),
    VDB: esc((...a) => { const v = a.slice(0, 5).map((x) => N(x)), f = a[5] == null ? 2 : N(a[5]), l = a[6] == null ? false : aLogico(a[6]), e = [...v, f, l].find(ehErro); if (e) return e; const r = bdv(...v, f, l); return r == null || !Number.isFinite(r) ? E.NUM : r; }), AMORLINC: amort(false), AMORDEGRC: amort(true),
    DOLLARDE: fr((x, d) => { const i = Math.trunc(x); return i + (x - i) * 10 ** Math.ceil(Math.log10(d)) / d; }), DOLLARFR: fr((x, d) => { const i = Math.trunc(x); return i + (x - i) * d / 10 ** Math.ceil(Math.log10(d)); }),
    COUPNCD: cup((c) => c.prox), COUPPCD: cup((c) => c.ant), COUPNUM: cup((c) => c.num), COUPDAYS: cup((c) => c.E), COUPDAYBS: cup((c) => c.A), COUPDAYSNC: cup((c) => c.DSC),
    PRICE: dt(2, (l, v, tx, y, r, f, b) => { const q = F(f), k = B(b); return q == null || k == null || l >= v || tx < 0 || y < 0 || r <= 0 ? null : preco(l, v, tx, y, r, q, k); }), YIELD: dt(2, (l, v, tx, p, r, f, b) => { const q = F(f), k = B(b); if (q == null || k == null || l >= v || tx < 0 || p <= 0 || r <= 0) return null; return raizDe((y) => preco(l, v, tx, y, r, q, k) - p, tx || 0.05, -0.99 * q); }),
    DURATION: dt(2, (l, v, tx, y, f, b) => { const q = F(f), k = B(b); return q == null || k == null || l >= v || tx < 0 || y < 0 ? null : duracao(l, v, tx, y, q, k); }), MDURATION: dt(2, (l, v, tx, y, f, b) => { const q = F(f), k = B(b); return q == null || k == null || l >= v || tx < 0 || y < 0 ? null : duracao(l, v, tx, y, q, k) / (1 + y / q); }),
    PRICEDISC: dt(2, (l, v, d, r, b) => { const k = B(b); return k == null || l >= v || d <= 0 || r <= 0 ? null : precoDesc(l, v, d, r, k); }), DISC: dt(2, (l, v, p, r, b) => { const k = B(b); return k == null || l >= v || p <= 0 || r <= 0 ? null : (r - p) / r / fracaoAno(l, v, k); }), INTRATE: dt(2, (l, v, p, r, b) => { const k = B(b); return k == null || l >= v || p <= 0 || r <= 0 ? null : (r - p) / p / fracaoAno(l, v, k); }), RECEIVED: dt(2, (l, v, i, d, b) => { const k = B(b); if (k == null || l >= v || i <= 0 || d <= 0) return null; const q = 1 - d * fracaoAno(l, v, k); return q <= 0 ? null : i / q; }), YIELDDISC: dt(2, (l, v, p, r, b) => { const k = B(b); return k == null || l >= v || p <= 0 || r <= 0 ? null : (r / p - 1) / fracaoAno(l, v, k); }),
    PRICEMAT: dt(3, (l, v, em, tx, y, b) => { const k = B(b); return k == null || l >= v || tx < 0 || y < 0 ? null : jurosVenc(l, v, em, tx, y, k); }), YIELDMAT: dt(3, (l, v, em, tx, p, b) => { const k = B(b); if (k == null || l >= v || tx < 0 || p <= 0) return null; const DIM = fracaoAno(em, v, k), DSM = fracaoAno(l, v, k), a = fracaoAno(em, l, k); return ((1 + DIM * tx) / (p / 100 + a * tx) - 1) / DSM; }),
    ACCRINT: esc((...a) => { const em = dataNum(a[0]), pj = dataNum(a[1]), l = dataNum(a[2]), tx = N(a[3]), vn = a[4] == null ? 1000 : N(a[4]), f = N(a[5]), b = B(a[6] == null ? 0 : N(a[6])), calc = a[7] == null ? true : aLogico(a[7]); for (const e of [em, pj, l, tx, vn, f, calc]) if (ehErro(e)) return e; const q = F(f); if (q == null || b == null || tx <= 0 || vn <= 0 || em >= l) return E.NUM; const ini = !calc && l > pj ? pj : em; let s = 0, k = 0, p = 12 / q; while (mesDe(pj, k * p) < l) k++; for (; k > -5000; k--) { const fim = mesDe(pj, k * p), de = mesDe(pj, (k - 1) * p); if (fim <= ini) break; const nl = b === 1 ? fim - de : b === 3 ? 365 / q : 360 / q; s += diasBase(Math.max(ini, de), Math.min(l, fim), b) / nl; } return vn * tx / q * s; }),
    ACCRINTM: dt(2, (em, l, tx, vn = 1000, b) => { const k = B(b); return k == null || tx <= 0 || vn <= 0 || em >= l ? null : vn * tx * fracaoAno(em, l, k); }),
    TBILLEQ: dt(2, (l, v, d) => { const n = v - l; if (d <= 0 || n <= 0 || n > 366) return null; if (n <= 182) return 365 * d / (360 - d * n); const p = 1 - d * n / 360, t = n / (n === 366 ? 366 : 365); return (-2 * t + 2 * Math.sqrt(t * t - (2 * t - 1) * (1 - 1 / p))) / (2 * t - 1); }), TBILLPRICE: dt(2, (l, v, d) => { const n = v - l, p = 100 * (1 - d * n / 360); return d <= 0 || n <= 0 || n > 366 || p < 0 ? null : p; }), TBILLYIELD: dt(2, (l, v, p) => { const n = v - l; return p <= 0 || n <= 0 || n > 366 ? null : (100 - p) / p * 360 / n; }),
    ODDFPRICE: dt(4, (l, v, em, pc, tx, y, r, f, b) => { const q = F(f), k = B(b); return q == null || k == null || !(v > pc && pc > l && l > em) || tx < 0 || y < 0 || r <= 0 ? null : impar1(l, v, em, pc, tx, y, r, q, k); }), ODDFYIELD: dt(4, (l, v, em, pc, tx, p, r, f, b) => { const q = F(f), k = B(b); if (q == null || k == null || !(v > pc && pc > l && l > em) || tx < 0 || p <= 0 || r <= 0) return null; return raizDe((y) => impar1(l, v, em, pc, tx, y, r, q, k) - p, tx || 0.05, -0.99 * q); }),
    ODDLPRICE: dt(3, (l, v, uc, tx, y, r, f, b) => { const q = F(f), k = B(b); if (q == null || k == null || !(v > l && l > uc) || tx < 0 || y < 0 || r <= 0) return null; const c = impar2(l, v, uc, tx, r, q, k); return (r + c.dc * c.q) / (1 + c.ds * y / q) - c.a * c.q; }), ODDLYIELD: dt(3, (l, v, uc, tx, p, r, f, b) => { const q = F(f), k = B(b); if (q == null || k == null || !(v > l && l > uc) || tx < 0 || p <= 0 || r <= 0) return null; const c = impar2(l, v, uc, tx, r, q, k); return ((r + c.dc * c.q) / (p + c.a * c.q) - 1) * q / c.ds; }),
  };
  return T;
};
