/* Vértice Docs · Planilha (v0.6.238): as funções de matemática e trigonometria do Excel que faltavam.
   Recebe os ajudantes de funcoes.js (mesmas regras de número, faixa e erro). */
import { eliminar, fatorial, comb, combLn } from './numerica.js';

const mdc = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const ROM = [['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]];
/** as formas curtas do ROMANO (1 a 4) vão juntando mais pares, como no Excel */
const ROM_EXTRA = [[], [['LM', 950], ['LD', 450], ['VC', 95], ['VL', 45]], [['XM', 990], ['XD', 490], ['IC', 99], ['IL', 49]], [['VM', 995], ['VD', 495]], [['IM', 999], ['ID', 499]]];
export function romano(n, forma = 0) {
  const t = [...ROM]; for (let i = 1; i <= forma; i++) t.push(...ROM_EXTRA[i]); t.sort((a, b) => b[1] - a[1]);
  let s = ''; for (const [l, v] of t) while (n >= v) { s += l; n -= v; } return s;
}
const limpo = (x) => Number(x.toPrecision(15)) + 0;

export const matematicaExtras = ({ esc, N, NI, numeros, ehErro, E, Mat, ehRef }) => {
  const um = (f) => esc((a) => { const x = N(a); return ehErro(x) ? x : f(x); });
  const dois = (f, padrao) => esc((a, b) => { const x = N(a), y = b == null && padrao !== undefined ? padrao : N(b); return ehErro(x) ? x : ehErro(y) ? y : f(x, y); });
  const inv = (f) => (x) => { const d = f(x); return d === 0 ? E.DIV0 : 1 / d; };
  const nums = (f) => (args, ctx) => { const xs = numeros(args, ctx); return ehErro(xs) ? xs : f(xs); };
  /** matriz só de números (vazio ou texto: #VALOR!) */
  const quadrada = (no, ctx, qq) => { const m = ctx.mat(ctx.av(no)); for (const l of m.d) for (const x of l) { if (ehErro(x)) return x; if (typeof x !== 'number') return E.VALOR; } return qq || m.linhas === m.colunas ? m.d : E.VALOR; };
  /** pares de duas faixas do mesmo tamanho (as contas do SOMAX...) */
  const pares = (f) => (args, ctx) => {
    const a = ctx.mat(ctx.av(args[0])), b = ctx.mat(ctx.av(args[1])); if (a.linhas * a.colunas !== b.linhas * b.colunas) return E.NA;
    const x = a.d.flat(), y = b.d.flat(); let s = 0, pares = 0; for (let i = 0; i < x.length; i++) { if (ehErro(x[i])) return x[i]; if (ehErro(y[i])) return y[i]; if (typeof x[i] === 'number' && typeof y[i] === 'number') { s += f(x[i], y[i]); pares++; } } return pares ? s : E.DIV0; /* v0.6.257: sem nenhum par de números, como o Excel */
  };
  const teto = (x, s) => (s === 0 || x === 0 ? 0 : limpo(Math.ceil(limpo(x / Math.abs(s))) * Math.abs(s))), piso = (x, s) => (s === 0 || x === 0 ? 0 : limpo(Math.floor(limpo(x / Math.abs(s))) * Math.abs(s)));
  const comModo = (sobe) => esc((n, s, m) => { const x = N(n), g = s == null ? 1 : N(s), k = m == null ? 0 : N(m); if (ehErro(x)) return x; if (ehErro(g)) return g; if (ehErro(k)) return k; if (!g) return 0; const cima = x < 0 && k !== 0 ? !sobe : sobe; return cima ? teto(x, g) : piso(x, g); });
  const inteiros = (xs) => { const o = []; for (const x of xs) { if (x < 0) return E.NUM; o.push(Math.floor(x)); } return o; };
  const T = {
    SIN: um(Math.sin), COS: um(Math.cos), TAN: um(Math.tan), ASIN: um((x) => (Math.abs(x) > 1 ? E.NUM : Math.asin(x))), ACOS: um((x) => (Math.abs(x) > 1 ? E.NUM : Math.acos(x))), ATAN: um(Math.atan),
    ATAN2: dois((x, y) => (x === 0 && y === 0 ? E.DIV0 : Math.atan2(y, x))),
    SINH: um(Math.sinh), COSH: um(Math.cosh), TANH: um(Math.tanh), ASINH: um(Math.asinh), ACOSH: um((x) => (x < 1 ? E.NUM : Math.acosh(x))), ATANH: um((x) => (Math.abs(x) >= 1 ? E.NUM : Math.atanh(x))),
    COT: um(inv(Math.tan)), COTH: um(inv(Math.tanh)), SEC: um(inv(Math.cos)), SECH: um(inv(Math.cosh)), CSC: um(inv(Math.sin)), CSCH: um(inv(Math.sinh)),
    ACOT: um((x) => Math.PI / 2 - Math.atan(x)), ACOTH: um((x) => (Math.abs(x) <= 1 ? E.NUM : Math.atanh(1 / x))),
    DEGREES: um((x) => x * 180 / Math.PI), RADIANS: um((x) => x * Math.PI / 180), SQRTPI: um((x) => (x < 0 ? E.NUM : Math.sqrt(x * Math.PI))),
    EXP: um(Math.exp), LN: um((x) => (x <= 0 ? E.NUM : Math.log(x))), LOG10: um((x) => (x <= 0 ? E.NUM : Math.log10(x))),
    LOG: dois((x, b) => (x <= 0 || b <= 0 ? E.NUM : b === 1 ? E.DIV0 : b === 10 ? Math.log10(x) : b === 2 ? Math.log2(x) : Math.log(x) / Math.log(b)), 10),
    FACT: um((x) => { const n = Math.floor(x); return n < 0 || n > 170 ? E.NUM : fatorial(n); }),
    FACTDOUBLE: um((x) => { const n = Math.floor(x); if (n < -1 || n > 300) return E.NUM; let r = 1; for (let i = n; i > 1; i -= 2) r *= i; return r; }),
    COMBIN: dois((a, b) => { const n = Math.floor(a), k = Math.floor(b); return n < 0 || k < 0 || k > n ? E.NUM : comb(n, k); }),
    COMBINA: dois((a, b) => { const n = Math.floor(a), k = Math.floor(b); return n < 0 || k < 0 || (n === 0 && k > 0) ? E.NUM : k === 0 ? 1 : comb(n + k - 1, k); }),
    PERMUT: dois((a, b) => { const n = Math.trunc(a), k = Math.trunc(b); if (n <= 0 || k < 0 || k > n) return E.NUM; let r = 1; for (let i = 0; i < k; i++) r *= n - i; return r; }),
    PERMUTATIONA: dois((a, b) => { const n = Math.trunc(a), k = Math.trunc(b); return n < 0 || k < 0 ? E.NUM : n ** k; }),
    MULTINOMIAL: nums((xs) => { const o = inteiros(xs); if (ehErro(o)) return o; let r = 1, s = 0; for (const x of o) { s += x; r *= comb(s, x); } return Number.isFinite(r) ? r : Math.exp(o.reduce((q, x, i) => q + combLn(o.slice(0, i + 1).reduce((a, b) => a + b, 0), x), 0)); }),
    GCD: nums((xs) => { const o = inteiros(xs); return ehErro(o) ? o : o.reduce(mdc, 0); }),
    LCM: nums((xs) => { const o = inteiros(xs); return ehErro(o) ? o : o.reduce((a, b) => (a && b ? a / mdc(a, b) * b : 0), 1); }),
    EVEN: um((x) => { const n = Math.ceil(limpo(Math.abs(x) / 2)) * 2; return x < 0 ? -n : n; }), ODD: um((x) => { const n = Math.ceil(limpo((Math.abs(x) - 1) / 2)) * 2 + 1, q = Math.max(1, n); return x < 0 ? -q : q; }),
    MROUND: dois((x, m) => { if (!m || !x) return 0; if (x * m < 0) return E.NUM; const q = limpo(Math.abs(x / m)); return limpo(Math.floor(q + 0.5) * Math.abs(m)) * Math.sign(x); }),
    'CEILING.MATH': comModo(true), 'FLOOR.MATH': comModo(false),
    'CEILING.PRECISE': dois(teto, 1), 'ISO.CEILING': dois(teto, 1), 'FLOOR.PRECISE': dois(piso, 1), 'ECMA.CEILING': dois(teto, 1),
    BASE: esc((n, b, t) => { const x = N(n), g = NI(b), k = t == null ? 0 : NI(t); for (const e of [x, g, k]) if (ehErro(e)) return e; if (x < 0 || x >= 2 ** 53 || g < 2 || g > 36 || k < 0 || k > 255) return E.NUM; return Math.floor(x).toString(g).toUpperCase().padStart(k, '0'); }),
    DECIMAL: esc((t, b) => { const g = NI(b); if (ehErro(g)) return g; if (g < 2 || g > 36) return E.NUM; const s = String(t == null ? '0' : t).trim().toUpperCase().replace(g === 16 ? /^0X|^X|H$/g : g === 2 ? /B$/ : /^$/, ''); let r = 0; for (const c of s) { const d = parseInt(c, 36); if (Number.isNaN(d) || d >= g) return E.NUM; r = r * g + d; } return r; }),
    ROMAN: esc((n, f) => { const x = NI(n), k = f == null || f === true ? 0 : f === false ? 4 : NI(f); if (ehErro(x)) return x; if (ehErro(k)) return k; return x < 0 || x > 3999 || k < 0 || k > 4 ? E.VALOR : romano(x, k); }),
    ARABIC: esc((t) => { let s = String(t == null ? '' : t).trim().toUpperCase(); const neg = s[0] === '-'; if (neg) s = s.slice(1); if (/[^MDCLXVI]/.test(s)) return E.VALOR; const V = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 }; let r = 0; for (let i = 0; i < s.length; i++) r += V[s[i]] < (V[s[i + 1]] || 0) ? -V[s[i]] : V[s[i]]; return neg ? -r : r; }),
    SUMSQ: nums((xs) => xs.reduce((s, x) => s + x * x, 0)), SUMX2MY2: pares((x, y) => x * x - y * y), SUMX2PY2: pares((x, y) => x * x + y * y), SUMXMY2: pares((x, y) => (x - y) ** 2),
    SERIESSUM: (args, ctx) => { const [x, n, m] = args.slice(0, 3).map((a) => N(ctx.deref(ctx.av(a)))); for (const e of [x, n, m]) if (ehErro(e)) return e; const c = numeros([args[3]], ctx); if (ehErro(c)) return c; return c.reduce((s, k, i) => s + k * x ** (n + i * m), 0); },
    MDETERM: (args, ctx) => { const m = quadrada(args[0], ctx); return ehErro(m) ? m : eliminar(m).det; },
    MINVERSE: (args, ctx) => { const m = quadrada(args[0], ctx); if (ehErro(m)) return m; const r = eliminar(m); return r.inv && Math.abs(r.det) > 1e-300 ? new Mat(r.inv) : E.NUM; },
    MMULT: (args, ctx) => { const a = quadrada(args[0], ctx, true), b = quadrada(args[1], ctx, true); if (ehErro(a)) return a; if (ehErro(b)) return b; if (a[0].length !== b.length) return E.VALOR; return Mat.de(a.length, b[0].length, (i, j) => { let s = 0; for (let k = 0; k < b.length; k++) s += a[i][k] * b[k][j]; return s; }); },
    MUNIT: (args, ctx) => { const n = NI(ctx.deref(ctx.av(args[0]))); return ehErro(n) ? n : n < 1 || n > 2000 ? E.VALOR : Mat.de(n, n, (i, j) => (i === j ? 1 : 0)); },
    RANDARRAY: (args, ctx) => {
      const v = [1, 1, 0, 1, false].map((p, i) => { const a = args[i]; if (!a || a.t === 'vazio') return p; const x = ctx.deref(ctx.av(a)); return x == null ? p : x; });
      const [l, c, a, b] = v.slice(0, 4).map(N); for (const e of [l, c, a, b]) if (ehErro(e)) return e; const int = v[4] && v[4] !== 'FALSO';
      if (l < 1 || c < 1) return E.CALC; if (a > b || l * c > 2e6 || (int && (a % 1 || b % 1))) return E.VALOR;
      return Mat.de(Math.trunc(l), Math.trunc(c), () => (int ? a + Math.floor(Math.random() * (b - a + 1)) : a + Math.random() * (b - a)));
    },
  };
  void ehRef; return T;
};
