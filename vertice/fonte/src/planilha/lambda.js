/* Vértice Docs · Planilha (v0.6.238): LAMBDA e as funções que a usam (MAP, REDUCE, SCAN, BYROW, BYCOL, MAKEARRAY, ISOMITTED).
   Uma LAMBDA guarda os parâmetros, a conta e os nomes do LET que valiam onde ela nasceu. */
import { E, ehErro, aNumero } from './valores.js';
import { Mat } from './tipos.js';

export class Lambda { constructor(pars, corpo, lets) { this.pars = pars; this.corpo = corpo; this.lets = lets; } }
/** v0.6.244: a função do Excel usada como conta (SOMA, MÉDIA): uma LAMBDA que aceita quantos valores vierem */
const etas = new Map();
export function daFuncao(en) { if (!etas.has(en)) { const l = new Lambda([{ n: 'a0' }], null, []); l.eta = en; etas.set(en, l); } return etas.get(en); }
export const ehLambda = (v) => v instanceof Lambda;
const FALTA = Symbol('faltou'); /* o argumento opcional que não veio */

/** chama a LAMBDA com os valores já calculados */
export function chamar(lam, vals, ctx) {
  if (lam.eta) { const ns = vals.map((_, i) => ({ n: 'a' + i })); lam = new Lambda(ns, { t: 'fn', n: lam.eta, args: ns.map((p) => ({ t: 'nome', n: p.n })) }, []); }
  if (vals.length > lam.pars.length) return E.VALOR;
  const m = new Map(); for (let i = 0; i < lam.pars.length; i++) { const p = lam.pars[i]; if (i >= vals.length && !p.opc) return E.VALOR; m.set(p.n, i < vals.length ? vals[i] : FALTA); }
  const antes = ctx.lets; ctx.fundo = (ctx.fundo || 0) + 1; if (ctx.fundo > 900) { ctx.fundo--; return E.NUM; }
  ctx.lets = [...lam.lets, m];
  try { return ctx.av(lam.corpo); } catch (e) { if (e instanceof RangeError) return E.NUM; throw e; } finally { ctx.lets = antes; ctx.fundo--; }
}
/** o valor de um nome do LET ou da LAMBDA: undefined = não existe aqui */
export function local(ctx, nome) { const k = nome.toLowerCase(); for (let i = ctx.lets.length - 1; i >= 0; i--) if (ctx.lets[i].has(k)) { const v = ctx.lets[i].get(k); return v === FALTA ? null : v; } return undefined; }
/** f(1;2) onde f é um nome (do LET, da LAMBDA ou um nome definido); undefined = não é nome nenhum */
export function chamarNome(motor, n, ctx) {
  let f = local(ctx, n.n); if (f === undefined) { const a = motor.arvNome(n.n.toLowerCase(), ctx.abaId); if (!a) return E.NOME; const antes = ctx.lets; ctx.lets = []; try { f = ctx.av(a); } finally { ctx.lets = antes; } }
  if (ehErro(f)) return f; return ehLambda(f) ? chamar(f, n.args.map((a) => (a.t === 'vazio' ? null : ctx.av(a))), ctx) : E.REF;
}
export function chamarArvore(n, ctx) { const f = ctx.av(n.f); if (ehErro(f)) return f; return ehLambda(f) ? chamar(f, n.args.map((a) => (a.t === 'vazio' ? null : ctx.av(a))), ctx) : E.REF; }

/** os nomes criados dentro da própria conta (LET e parâmetros da LAMBDA) */
export function nomesLocais(arv) { const s = new Set(); (function vai(n) { if (!n || typeof n !== 'object') return; if (n.t === 'fn' && (n.n === 'LET' || n.n === 'LAMBDA')) n.args.slice(0, -1).forEach((a, i) => { if (a.t === 'nome' && (n.n === 'LAMBDA' || i % 2 === 0)) s.add(a.n.toLowerCase()); }); for (const f of [n.a, n.b, n.f]) if (f && f.t) vai(f); if (Array.isArray(n.args)) n.args.forEach(vai); })(arv); return s; }
/** a fórmula só tem "funções desconhecidas" que são nomes (definidos ou do LET)? */
export function soNomes(motor, fm) { if (!fm.arv) return false; const s = nomesLocais(fm.arv); return fm.desc.every((n) => s.has(n.toLowerCase()) || motor.nomesArv.has(n.toLowerCase()) || !!motor.arvNome(n.toLowerCase(), fm.abaId)); }
/** o corpo pergunta por ÉOMITIDO(x)? então x pode faltar */
const omissiveis = new WeakMap();
function podeFaltar(corpo) { if (!corpo || typeof corpo !== 'object') return new Set(); if (!omissiveis.has(corpo)) { const s = new Set(); (function vai(n) { if (!n || typeof n !== 'object') return; if (n.t === 'fn' && n.n === 'ISOMITTED' && n.args[0] && n.args[0].t === 'nome') s.add(n.args[0].n.toLowerCase()); for (const f of [n.a, n.b, n.f]) if (f && f.t) vai(f); if (Array.isArray(n.args)) n.args.forEach(vai); })(corpo); omissiveis.set(corpo, s); } return omissiveis.get(corpo); }

const unico = (v, ctx) => { const x = ctx.deref(v); return ehLambda(x) ? E.CALC : x; };
export const lambdaExtras = () => ({
  LAMBDA: (args, ctx) => {
    const pars = [], corpo = args[args.length - 1], pode = podeFaltar(corpo); for (const a of args.slice(0, -1)) { const n = a.t === 'nome' ? a.n.toLowerCase() : null; if (n == null || pars.some((p) => p.n === n)) return E.VALOR; pars.push({ n, opc: pode.has(n) }); }
    return new Lambda(pars, corpo, [...ctx.lets]);
  },
  ISOMITTED: (args, ctx) => { if (args[0].t !== 'nome') return false; const k = args[0].n.toLowerCase(); for (let i = ctx.lets.length - 1; i >= 0; i--) if (ctx.lets[i].has(k)) return ctx.lets[i].get(k) === FALTA; return E.NOME; },
  MAP: (args, ctx) => { const f = ctx.av(args[args.length - 1]); if (ehErro(f)) return f; if (!ehLambda(f)) return E.VALOR; const ms = args.slice(0, -1).map((a) => ctx.mat(ctx.av(a))); if (!f.eta && f.pars.length !== ms.length) return E.VALOR; const L = Math.max(...ms.map((m) => m.linhas)), C = Math.max(...ms.map((m) => m.colunas)); return Mat.de(L, C, (i, j) => (ms.some((m) => i >= m.linhas || j >= m.colunas) ? E.NA : unico(chamar(f, ms.map((m) => m.d[i][j]), ctx), ctx))); },
  REDUCE: (args, ctx) => { const [a, b, c] = args.length === 2 ? [null, ...args] : args; const f = ctx.av(c); if (ehErro(f)) return f; if (!ehLambda(f)) return E.VALOR; const xs = ctx.mat(ctx.av(b)).d.flat(); let i = 0, r = !a || a.t === 'vazio' ? xs[i++] : ctx.av(a); for (; i < xs.length; i++) { r = chamar(f, [r, xs[i]], ctx); if (ehErro(r)) return r; } return r; },
  SCAN: (args, ctx) => { const [a, b, c] = args.length === 2 ? [null, ...args] : args; const f = ctx.av(c); if (ehErro(f)) return f; if (!ehLambda(f)) return E.VALOR; const m = ctx.mat(ctx.av(b)); let r = !a || a.t === 'vazio' ? undefined : ctx.deref(ctx.av(a)); return Mat.de(m.linhas, m.colunas, (i, j) => { r = r === undefined ? m.d[i][j] : unico(chamar(f, [r, m.d[i][j]], ctx), ctx); return r; }); },
  BYROW: (args, ctx) => { const f = ctx.av(args[1]); if (ehErro(f)) return f; if (!ehLambda(f)) return E.VALOR; const m = ctx.mat(ctx.av(args[0])); return Mat.de(m.linhas, 1, (i) => { const r = chamar(f, [new Mat([m.d[i]])], ctx); return r instanceof Mat && (r.linhas > 1 || r.colunas > 1) ? E.CALC : unico(r, ctx); }); },
  BYCOL: (args, ctx) => { const f = ctx.av(args[1]); if (ehErro(f)) return f; if (!ehLambda(f)) return E.VALOR; const m = ctx.mat(ctx.av(args[0])); return Mat.de(1, m.colunas, (_, j) => { const r = chamar(f, [new Mat(m.d.map((l) => [l[j]]))], ctx); return r instanceof Mat && (r.linhas > 1 || r.colunas > 1) ? E.CALC : unico(r, ctx); }); },
  MAKEARRAY: (args, ctx) => { const l = aNumero(ctx.deref(ctx.av(args[0]))), c = aNumero(ctx.deref(ctx.av(args[1]))), f = ctx.av(args[2]); for (const e of [l, c, f]) if (ehErro(e)) return e; if (!ehLambda(f) || l < 1 || c < 1 || l * c > 1e6) return E.VALOR; return Mat.de(Math.trunc(l), Math.trunc(c), (i, j) => unico(chamar(f, [i + 1, j + 1], ctx), ctx)); },
});
