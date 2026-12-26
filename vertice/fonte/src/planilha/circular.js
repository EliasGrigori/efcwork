/* Vértice Docs · Planilha (v0.6.258): cálculo iterativo, como em Opções > Fórmulas do Excel. Com ele ligado (conteudo.iter = { n, d }), a conta
   que usa ela mesma não fica em 0: as células do círculo são refeitas até n vezes, ou até nenhuma mudar mais que d. */
import { ehErro } from './valores.js';
import { valorGuardado } from './modelo.js';

export const ITER_PADRAO = { n: 100, d: 0.001 };
export const normalizarIter = (x) => { if (!x || typeof x !== 'object') return undefined; const n = Math.round(Number(x.n)), d = Number(x.d); return { n: n >= 1 && n <= 32767 ? n : 100, d: d >= 0 && Number.isFinite(d) ? d : 0.001 }; };

/** o valor de agora de uma célula do círculo: o da última conta ou, na primeira vez, o que veio no arquivo */
export function ultimoValor(m, fm) {
  if (!m.itv) m.itv = new Map(); if (m.itv.has(fm.fk)) return m.itv.get(fm.fk);
  const v = valorGuardado(m.cel(fm.abaId, fm.l, fm.c)); return v == null || ehErro(v) ? 0 : v;
}
/** chamado depois que tudo foi calculado uma vez: refaz o círculo e, no fim, quem depende dele */
export function iterar(m) {
  m.circNova = false; const { n, d } = m.c.iter, ordem = new Map(m.c.ordem.map((id, i) => [id, i])), fms = [];
  for (const fk of m.circ) { const i = fk.lastIndexOf('|'), f = m.form[fk.slice(0, i)], fm = f && f.get(+fk.slice(i + 1)); if (fm) fms.push(fm); }
  fms.sort((a, b) => (ordem.get(a.abaId) - ordem.get(b.abaId)) || (a.k - b.k)); if (!m.itv) m.itv = new Map();
  const val = (fm) => m.vals[fm.abaId].get(fm.k), mudou = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) > d : ehErro(a) && ehErro(b) ? a.cod !== b.cod : a !== b);
  for (const fm of fms) m.itv.set(fm.fk, val(fm));
  for (let v = 1; v < n; v++) {
    let segue = false; m.limparCacheMat();
    for (const fm of fms) { const a = val(fm); m.itv.set(fm.fk, a); m.vals[fm.abaId].delete(fm.k); const b = m.valorFormula(fm); m.itv.set(fm.fk, b); if (mudou(a, b)) segue = true; }
    if (!segue) break;
  }
  m.circNova = false; const dentro = new Set(fms.map((f) => f.fk)), fora = [...m.espalhar(new Set(dentro))].filter((fk) => !dentro.has(fk)), lista = [];
  for (const fk of fora) { const i = fk.lastIndexOf('|'), f = m.form[fk.slice(0, i)], fm = f && f.get(+fk.slice(i + 1)); if (fm) { m.vals[fm.abaId].delete(fm.k); lista.push(fm); } }
  m.limparCacheMat(); for (const fm of lista) m.valorFormula(fm);
}
