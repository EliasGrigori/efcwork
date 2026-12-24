/* Vértice Docs · Planilha (v0.6.238): engenharia: bases, bits, números complexos, Bessel, erro e CONVERTER. */
import { erf, erfc, lnGama } from './numerica.js';

/* ---------- CONVERTER: valor da unidade na unidade de base do grupo ---------- */
const LB = 453.59237, POL = 0.0254, PE = 0.3048, L_IN = POL ** 3 * 1000, GAL = 3.785411784, GALUK = 4.54609, CAL = 4.184, BTU = 1055.05585262;
const U = {
  massa: { g: 1, sg: 14593.90293720636, lbm: LB, u: 1.66053906660e-24, ozm: LB / 16, grain: LB / 7000, cwt: LB * 100, shweight: LB * 100, uk_cwt: LB * 112, lcwt: LB * 112, hweight: LB * 112, stone: LB * 14, ton: LB * 2000, uk_ton: LB * 2240, LTON: LB * 2240, brton: LB * 2240 },
  comp: { m: 1, mi: 1609.344, Nmi: 1852, in: POL, ft: PE, yd: PE * 3, ang: 1e-10, ell: 1.143, ly: 9460730472580800, parsec: 3.085677581491367e16, pc: 3.085677581491367e16, Picapt: POL / 72, Pica: POL / 72, pica: POL / 6, survey_mi: 6336000 / 3937 },
  tempo: { yr: 31557600, day: 86400, d: 86400, hr: 3600, mn: 60, min: 60, sec: 1, s: 1 },
  pressao: { Pa: 1, p: 1, atm: 101325, at: 101325, mmHg: 133.322, psi: 6894.757293168362, Torr: 101325 / 760 },
  forca: { N: 1, dyn: 1e-5, dy: 1e-5, lbf: 4.4482216152605, pond: 0.00980665 },
  energia: { J: 1, e: 1e-7, c: CAL, cal: 4.1868, eV: 1.602176634e-19, ev: 1.602176634e-19, HPh: 2684519.5376961732, hh: 2684519.5376961732, Wh: 3600, wh: 3600, flb: 1.3558179483314004, BTU, btu: BTU },
  pot: { HP: 745.6998715822702, h: 745.6998715822702, PS: 735.49875, W: 1, w: 1 }, mag: { T: 1, ga: 1e-4 },
  temp: { C: 1, cel: 1, F: 1, fah: 1, K: 1, kel: 1, Rank: 1, Reau: 1 },
  vol: { tsp: GAL / 768, tspm: 0.005, tbs: GAL / 256, oz: GAL / 128, cup: GAL / 16, pt: GAL / 8, us_pt: GAL / 8, uk_pt: GALUK / 8, qt: GAL / 4, uk_qt: GALUK / 4, gal: GAL, uk_gal: GALUK, l: 1, L: 1, lt: 1, ang3: 1e-27, 'ang^3': 1e-27, barrel: GAL * 42, bushel: 2150.42 * L_IN, ft3: PE ** 3 * 1000, 'ft^3': PE ** 3 * 1000, in3: L_IN, 'in^3': L_IN, ly3: 9460730472580800 ** 3 * 1000, 'ly^3': 9460730472580800 ** 3 * 1000, m3: 1000, 'm^3': 1000, mi3: 1609.344 ** 3 * 1000, 'mi^3': 1609.344 ** 3 * 1000, yd3: 0.9144 ** 3 * 1000, 'yd^3': 0.9144 ** 3 * 1000, Nmi3: 1852 ** 3 * 1000, 'Nmi^3': 1852 ** 3 * 1000, Picapt3: (POL / 72) ** 3 * 1000, 'Picapt^3': (POL / 72) ** 3 * 1000, Pica3: (POL / 72) ** 3 * 1000, 'Pica^3': (POL / 72) ** 3 * 1000, GRT: 100 * PE ** 3 * 1000, regton: 100 * PE ** 3 * 1000, MTON: 40 * PE ** 3 * 1000 },
  area: { uk_acre: 4046.8564224, us_acre: 4046.872609874252, ang2: 1e-20, 'ang^2': 1e-20, ar: 100, ft2: PE ** 2, 'ft^2': PE ** 2, ha: 10000, in2: POL ** 2, 'in^2': POL ** 2, ly2: 9460730472580800 ** 2, 'ly^2': 9460730472580800 ** 2, m2: 1, 'm^2': 1, Morgen: 2500, mi2: 1609.344 ** 2, 'mi^2': 1609.344 ** 2, Nmi2: 1852 ** 2, 'Nmi^2': 1852 ** 2, Picapt2: (POL / 72) ** 2, 'Picapt^2': (POL / 72) ** 2, Pica2: (POL / 72) ** 2, 'Pica^2': (POL / 72) ** 2, yd2: 0.9144 ** 2, 'yd^2': 0.9144 ** 2 },
  info: { bit: 1, byte: 8 }, vel: { admkn: 6080 * PE / 3600, kn: 1852 / 3600, 'm/h': 1 / 3600, 'm/hr': 1 / 3600, 'm/s': 1, 'm/sec': 1, mph: 0.44704 },
};
const COM_PREFIXO = new Set('g u m ang ly parsec pc s sec Pa p atm at mmHg Torr N dyn dy pond J e c cal eV ev Wh wh W w T ga K kel l L lt ang3 ang^3 m3 m^3 ang2 ang^2 ar m2 m^2 bit byte m/h m/hr m/s m/sec'.split(' '));
const PRE = { Y: 1e24, Z: 1e21, E: 1e18, P: 1e15, T: 1e12, G: 1e9, M: 1e6, k: 1e3, h: 100, da: 10, e: 10, d: 0.1, c: 0.01, m: 1e-3, u: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15, a: 1e-18, z: 1e-21, y: 1e-24 }, PRE2 = { Yi: 2 ** 80, Zi: 2 ** 70, Ei: 2 ** 60, Pi: 2 ** 50, Ti: 2 ** 40, Gi: 2 ** 30, Mi: 2 ** 20, ki: 1024 };
function unidade(t) {
  for (const g of Object.keys(U)) if (Object.hasOwn(U[g], t)) return { g, f: U[g][t], u: t };
  for (const [P, bin] of [[PRE2, true], [PRE, false]]) for (const p of Object.keys(P).sort((a, b) => b.length - a.length)) if (t.startsWith(p)) { const r = t.slice(p.length); if (!COM_PREFIXO.has(r)) continue; for (const g of Object.keys(U)) if (Object.hasOwn(U[g], r) && (!bin || g === 'info')) { const e = /3$/.test(r) && g === 'vol' ? 3 : /2$/.test(r) && g === 'area' ? 2 : 1; return { g, f: U[g][r] * P[p] ** e, u: r, k: P[p] }; } }
  return null;
}
const KELVIN = { C: [(x) => x + 273.15, (k) => k - 273.15], F: [(x) => (x + 459.67) / 1.8, (k) => k * 1.8 - 459.67], K: [(x) => x, (k) => k], Rank: [(x) => x / 1.8, (k) => k * 1.8], Reau: [(x) => x * 1.25 + 273.15, (k) => (k - 273.15) / 1.25] }; KELVIN.cel = KELVIN.C; KELVIN.fah = KELVIN.F; KELVIN.kel = KELVIN.K;
export function converter(x, de, para) {
  const a = unidade(de), b = unidade(para); if (!a || !b || a.g !== b.g) return null; if (a.g === 'temp') return de === para ? x : Number((KELVIN[b.u][1](KELVIN[a.u][0](x * (a.k || 1))) / (b.k || 1)).toPrecision(14)); return x * a.f / b.f;
}

/* ---------- complexos ---------- */
const enxuto = (x) => { const r = Number(x.toPrecision(15)); return Object.is(r, -0) ? 0 : r; };
const tx = (x) => String(enxuto(x)).replace('e', 'E').replace('.', ',');
export function lerComplexo(t) {
  if (typeof t === 'number') return { a: t, b: 0, u: '' }; const s = String(t == null ? '0' : t).trim().replace(/,/g, '.'); const N0 = '\\d+(?:\\.\\d*)?(?:[eE][+-]?\\d+)?|\\.\\d+(?:[eE][+-]?\\d+)?'; if (s === '') return null;
  let m = new RegExp(`^([+-]?(?:${N0}))$`).exec(s); if (m) return { a: Number(m[1]), b: 0, u: '' };
  m = new RegExp(`^([+-]?(?:${N0}))?(?:([+-]?)(${N0})?([ij]))$`).exec(s); if (!m) return null; let [, re, sg, im, u] = m;
  if (re !== undefined && !sg && im === undefined) { im = re.replace(/^[+-]/, ''); sg = re[0] === '-' ? '-' : ''; re = undefined; } else if (re !== undefined && !sg) return null;
  return { a: re === undefined ? 0 : Number(re), b: (sg === '-' ? -1 : 1) * (im === undefined ? 1 : Number(im)), u };
}
export function escreverComplexo(a, b, u = 'i') { a = enxuto(a); b = enxuto(b); if (!b) return tx(a); const p = b === 1 ? '' : b === -1 ? '-' : tx(b); return a ? tx(a) + (b > 0 ? '+' : '') + p + u : p + u; }
const mul = (x, y) => ({ a: x.a * y.a - x.b * y.b, b: x.a * y.b + x.b * y.a }), div = (x, y) => { const d = y.a * y.a + y.b * y.b; return d ? { a: (x.a * y.a + x.b * y.b) / d, b: (x.b * y.a - x.a * y.b) / d } : null; };
const cexp = (z) => ({ a: Math.exp(z.a) * Math.cos(z.b), b: Math.exp(z.a) * Math.sin(z.b) }), csin = (z) => ({ a: Math.sin(z.a) * Math.cosh(z.b), b: Math.cos(z.a) * Math.sinh(z.b) }), ccos = (z) => ({ a: Math.cos(z.a) * Math.cosh(z.b), b: -Math.sin(z.a) * Math.sinh(z.b) }), csinh = (z) => ({ a: Math.sinh(z.a) * Math.cos(z.b), b: Math.cosh(z.a) * Math.sin(z.b) }), ccosh = (z) => ({ a: Math.cosh(z.a) * Math.cos(z.b), b: Math.sinh(z.a) * Math.sin(z.b) });
const UM = { a: 1, b: 0 };

/* ---------- Bessel (pelas integrais, com muitos pontos: precisão de 10 casas ou mais) ---------- */
const simpson = (f, a, b, n) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const seriB = (x, n, sinal) => { let t = Math.exp(n * Math.log(Math.abs(x) / 2) - lnGama(n + 1)), s = t; for (let k = 1; k < 500; k++) { t *= sinal * (x * x / 4) / (k * (k + n)); s += t; if (Math.abs(t) < 1e-17 * Math.abs(s)) break; } return x < 0 && n % 2 ? -s : s; };
const besJ = (x, n) => (x === 0 ? (n ? 0 : 1) : Math.abs(x) < 12 ? seriB(x, n, -1) : simpson((t) => Math.cos(n * t - x * Math.sin(t)), 0, Math.PI, 2 * Math.ceil(200 + 4 * (Math.abs(x) + n))) / Math.PI);
const besI = (x, n) => (x === 0 ? (n ? 0 : 1) : Math.abs(x) < 50 ? seriB(x, n, 1) : simpson((t) => Math.exp(x * Math.cos(t)) * Math.cos(n * t), 0, Math.PI, 2 * Math.ceil(400 + 4 * Math.abs(x) + n)) / Math.PI);
const besK = (x, n) => { let fim = 1; while (x * Math.cosh(fim) - n * fim < 750 && fim < 60) fim += 0.25; return simpson((t) => Math.exp(-x * Math.cosh(t)) * Math.cosh(n * t), 0, fim, 4000); };
const EUL = 0.5772156649015329;
const besY01 = (x) => { /* Y0 e Y1: série para x pequeno, integral para o resto */
  if (x < 12) { const J0 = seriB(x, 0, -1), J1 = seriB(x, 1, -1), q = x * x / 4; let s = 0, t = 1, h = 0; for (let k = 1; k < 200; k++) { t *= -q / (k * k); h += 1 / k; s -= t * h; } const Y0 = 2 / Math.PI * ((Math.log(x / 2) + EUL) * J0 + s); /* Y1 pelo Wronskiano: J1·Y0 - J0·Y1 = 2/(πx) */ if (Math.abs(J0) > 1e-3) return [Y0, (J1 * Y0 - 2 / (Math.PI * x)) / J0]; }
  const y = (n) => { let fim = 1; while (x * Math.sinh(fim) - n * fim < 750 && fim < 60) fim += 0.25; return simpson((t) => Math.sin(x * Math.sin(t) - n * t), 0, Math.PI, 2 * Math.ceil(400 + 6 * (x + n))) / Math.PI - simpson((t) => (Math.exp(n * t) + (n % 2 ? -1 : 1) * Math.exp(-n * t)) * Math.exp(-x * Math.sinh(t)), 0, fim, 20000) / Math.PI; }; return [y(0), y(1)]; };
const besY = (x, n) => { let [a, b] = besY01(x); if (n === 0) return a; for (let k = 1; k < n; k++) [a, b] = [b, 2 * k / x * b - a]; return b; };

export const engenhariaExtras = ({ esc, N, NI, ehErro, E, numeros }) => {
  const um = (f) => esc((a) => { const x = N(a); return ehErro(x) ? x : f(x); });
  /* bases: 10 algarismos, o primeiro bit é o sinal */
  const lerBase = (v, b) => { const s = String(v == null ? 0 : v).trim().toUpperCase(); if (s.length > 10 || !(b === 2 ? /^[01]*$/ : b === 8 ? /^[0-7]*$/ : /^[0-9A-F]*$/).test(s)) return null; const n = s === '' ? 0 : parseInt(s, b), m = b ** 10; return s.length === 10 && n >= m / 2 ? n - m : n; };
  const porBase = (n, b, casas) => { const m = b ** 10; if (n < -m / 2 || n >= m / 2) return E.NUM; if (n < 0) return (n + m).toString(b).toUpperCase(); const s = n.toString(b).toUpperCase(); if (casas == null) return s; const c = NI(casas); if (ehErro(c)) return c; return c < s.length || c > 10 || c < 0 ? E.NUM : s.padStart(c, '0'); };
  const bb = (de, para) => esc((v, c) => { const n = de === 10 ? (() => { const x = N(v); return ehErro(x) ? x : Math.trunc(x); })() : lerBase(v, de); if (n == null) return E.NUM; if (ehErro(n)) return n; return para === 10 ? n : porBase(n, para, c); });
  const bits = (f) => esc((a, b) => { const x = N(a), y = N(b); if (ehErro(x)) return x; if (ehErro(y)) return y; return f(x, y); });
  const M48 = 2 ** 48, ok48 = (x) => x >= 0 && x < M48 && Number.isInteger(x), bit = (op) => bits((x, y) => (ok48(x) && ok48(y) ? Number(op(BigInt(x), BigInt(y))) : E.NUM));
  const desl = (s) => bits((x, y) => { const k = Math.trunc(y) * s; if (!ok48(x) || Math.abs(k) > 53) return E.NUM; const r = k >= 0 ? x * 2 ** k : Math.floor(x / 2 ** -k); return r >= M48 ? E.NUM : r; });
  const C = (f) => esc((z) => { const c = lerComplexo(z); return c && typeof z !== 'boolean' ? f(c) : E.NUM; }), CC = (f) => C((c) => { const r = f(c); return r === null ? E.NUM : ehErro(r) ? r : escreverComplexo(r.a, r.b, c.u || 'i'); });
  const inv = (f) => CC((z) => div(UM, f(z)));
  const varios = (f, z0) => (args, ctx) => { let r = z0, u = '', e = null; for (const a of args) { if (a.t === 'vazio') continue; const v = ctx.av(a); const p = (x) => { if (e || x == null || x === '') return; if (ehErro(x)) { e = x; return; } const c = lerComplexo(x); if (!c || typeof x === 'boolean') { e = E.NUM; return; } if (c.u) { if (u && u !== c.u) { e = E.VALOR; return; } u = c.u; } r = f(r, c); }; ctx.cada(v, p); if (e) return e; } return escreverComplexo(r.a, r.b, u || 'i'); };
  const doisC = (f) => esc((x, y) => { const p = lerComplexo(x), q = lerComplexo(y); if (!p || !q) return E.NUM; if (p.u && q.u && p.u !== q.u) return E.VALOR; const r = f(p, q); return r ? escreverComplexo(r.a, r.b, p.u || q.u || 'i') : E.NUM; });
  const ln = (z) => (z.a || z.b ? { a: Math.log(Math.hypot(z.a, z.b)), b: Math.atan2(z.b, z.a) } : null), lg = (k) => (z) => { const l = ln(z); return l && { a: l.a / k, b: l.b / k }; };
  const pot = (z, n) => { if (!z.a && !z.b) return n > 0 ? { a: 0, b: 0 } : null; const r = Math.hypot(z.a, z.b) ** n, t = Math.atan2(z.b, z.a) * n; return { a: r * Math.cos(t), b: r * Math.sin(t) }; };
  const bes = (f, pos) => bits((x, n) => { const k = Math.trunc(n); return k < 0 || (pos && x <= 0) ? E.NUM : f(x, k); });
  void numeros;
  return {
    BIN2DEC: bb(2, 10), BIN2HEX: bb(2, 16), BIN2OCT: bb(2, 8), DEC2BIN: bb(10, 2), DEC2HEX: bb(10, 16), DEC2OCT: bb(10, 8), HEX2BIN: bb(16, 2), HEX2DEC: bb(16, 10), HEX2OCT: bb(16, 8), OCT2BIN: bb(8, 2), OCT2DEC: bb(8, 10), OCT2HEX: bb(8, 16),
    BITAND: bit((a, b) => a & b), BITOR: bit((a, b) => a | b), BITXOR: bit((a, b) => a ^ b), BITLSHIFT: desl(1), BITRSHIFT: desl(-1),
    DELTA: esc((a, b) => { const x = N(a), y = b == null ? 0 : N(b); return ehErro(x) ? x : ehErro(y) ? y : x === y ? 1 : 0; }), GESTEP: esc((a, b) => { const x = N(a), y = b == null ? 0 : N(b); return ehErro(x) ? x : ehErro(y) ? y : x >= y ? 1 : 0; }),
    ERF: esc((a, b) => { const x = N(a), y = b == null ? null : N(b); return ehErro(x) ? x : ehErro(y) ? y : y == null ? erf(x) : erf(y) - erf(x); }), 'ERF.PRECISE': um(erf), ERFC: um(erfc), 'ERFC.PRECISE': um(erfc),
    BESSELJ: bes(besJ), BESSELI: bes(besI), BESSELK: bes(besK, true), BESSELY: bes(besY, true),
    CONVERT: esc((v, de, para) => { const x = N(v); if (ehErro(x)) return x; const r = converter(x, String(de), String(para)); return r == null ? E.NA : r; }),
    COMPLEX: esc((a, b, u) => { const x = N(a), y = N(b), s = u == null ? 'i' : u; if (ehErro(x)) return x; if (ehErro(y)) return y; return s === 'i' || s === 'j' ? escreverComplexo(x, y, s) : E.VALOR; }),
    IMREAL: C((z) => z.a), IMAGINARY: C((z) => z.b), IMABS: C((z) => Math.hypot(z.a, z.b)), IMARGUMENT: C((z) => (z.a || z.b ? Math.atan2(z.b, z.a) : E.DIV0)), IMCONJUGATE: CC((z) => ({ a: z.a, b: -z.b })),
    IMSUM: varios((r, z) => ({ a: r.a + z.a, b: r.b + z.b }), { a: 0, b: 0 }), IMPRODUCT: varios(mul, UM), IMSUB: doisC((p, q) => ({ a: p.a - q.a, b: p.b - q.b })), IMDIV: doisC(div), IMPOWER: esc((z, n) => { const c = lerComplexo(z), k = N(n); if (!c) return E.NUM; if (ehErro(k)) return k; const r = pot(c, k); return r ? escreverComplexo(r.a, r.b, c.u || 'i') : E.NUM; }),
    IMSQRT: CC((z) => (z.a || z.b ? pot(z, 0.5) : z)), IMEXP: CC(cexp), IMLN: CC(ln), IMLOG10: CC(lg(Math.LN10)), IMLOG2: CC(lg(Math.LN2)), IMSIN: CC(csin), IMCOS: CC(ccos), IMTAN: CC((z) => div(csin(z), ccos(z))), IMSINH: CC(csinh), IMCOSH: CC(ccosh), IMSEC: inv(ccos), IMCSC: inv(csin), IMCOT: CC((z) => div(ccos(z), csin(z))), IMSECH: inv(ccosh), IMCSCH: inv(csinh),
  };
};
