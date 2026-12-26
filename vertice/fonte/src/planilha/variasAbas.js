/* Vértice Docs · Planilha (v0.6.258): conta que usa a mesma célula de várias abas, como no Excel: SOMA(Jan:Dez!C1).
   A árvore guarda a primeira aba em aba e a última em ate. As abas do meio são as que estão entre elas na barra, na hora da conta: aba
   nova no meio entra sozinha. Como no Excel, só vale dentro das funções desta lista; fora delas dá #VALOR!. */
import { E } from './valores.js';
import { Mat } from './tipos.js';

/* recebem uma lista de valores: cada aba vira um argumento */
const ABERTAS = new Set(('SUM AVERAGE AVERAGEA COUNT COUNTA MAX MAXA MIN MINA PRODUCT SUMSQ MEDIAN MODE MODE.SNGL MODE.MULT GEOMEAN HARMEAN STDEV STDEVA STDEVP STDEVPA STDEV.S STDEV.P '
  + 'VAR VARA VARP VARPA VAR.S VAR.P SKEW SKEW.P KURT AVEDEV DEVSQ AND OR XOR CONCAT CONCATENATE TEXTJOIN VSTACK HSTACK GCD LCM').split(' '));
/* recebem uma faixa só: as abas são empilhadas numa matriz */
const JUNTAS = new Set('LARGE SMALL PERCENTILE PERCENTILE.INC PERCENTILE.EXC QUARTILE QUARTILE.INC QUARTILE.EXC PERCENTRANK PERCENTRANK.INC PERCENTRANK.EXC TRIMMEAN TOCOL TOROW'.split(' '));
export const aceitaVariasAbas = (fn) => ABERTAS.has(fn) || JUNTAS.has(fn);

/** os ids das abas de "de" até "ate", na ordem da barra ([] se uma delas não existe) */
export function abasEntre(ordem, a, b) {
  const i = ordem.indexOf(a), j = ordem.indexOf(b); return i < 0 || j < 0 ? [] : ordem.slice(Math.min(i, j), Math.max(i, j) + 1);
}
const solta = (n) => { while (n && n.t === 'paren') n = n.a; return n; };
export const ehVarias = (n) => { const x = solta(n); return !!x && (x.t === 'ref' || x.t === 'area') && x.ate != null; };

/** os argumentos da função com as várias abas abertas, ou um erro (#REF! se a aba não existe; #VALOR! se a função não aceita) */
export function abrirVarias(motor, n, ctx) {
  if (!aceitaVariasAbas(n.n)) return E.VALOR; const out = [];
  for (const a of n.args) {
    if (!ehVarias(a)) { out.push(a); continue; }
    const x = solta(a), ids = abasEntre(motor.c.ordem, motor.abaId(x.aba, ctx.abaId), motor.abaId(x.ate, ctx.abaId)); if (!ids.length) return E.REF;
    const nos = ids.map((id) => ({ ...x, aba: motor.c.abas[id].nome, ate: undefined }));
    if (ABERTAS.has(n.n)) out.push(...nos); else out.push({ t: 'pronto', v: new Mat(nos.flatMap((y) => motor.matriz(motor.avaliar(y, ctx)).d)) });
  }
  return out;
}

/** aba renomeada: as duas pontas acompanham */
export const renomearVarias = (r, velho, novo) => { const q = (x) => (x != null && x.toLowerCase() === velho.toLowerCase() ? novo : x); const aba = q(r.aba), ate = q(r.ate); return aba === r.aba && ate === r.ate ? r : { ...r, aba, ate }; };
/** aba excluída: a do meio só sai da conta; a da ponta passa para a vizinha de dentro (como no Excel). null = não sobrou aba nenhuma. nomes = na ordem da barra, antes de excluir */
export function excluirVarias(r, nome, nomes) {
  const k = nome.toLowerCase(), l = nomes.map((x) => x.toLowerCase()), a = l.indexOf(r.aba.toLowerCase()), b = l.indexOf(r.ate.toLowerCase()), x = l.indexOf(k); if (x < 0 || (x !== a && x !== b)) return r;
  if (a === b || a < 0 || b < 0) return null; const passo = x === a ? (b > a ? 1 : -1) : (a > b ? 1 : -1), viz = nomes[x + passo], n = x === a ? { ...r, aba: viz } : { ...r, ate: viz };
  if (n.aba.toLowerCase() !== n.ate.toLowerCase()) return n; const { ate, ...uma } = n; return uma;
}
