/* Vértice Docs · Planilha (v0.6.315): Localizar e Substituir como no Excel: só a aba, só o que está escolhido ou a pasta toda; fórmulas, valores
   ou comentários; maiúsculas; conteúdo inteiro; * e ? (com ~ para procurar o próprio sinal). Trocar mexe no que está digitado e também nas fórmulas.
   Sem tela: devolve a lista ou o lote. */
import { Lote } from './operacoes.js';
import { lerChave } from './ref.js';
import { lerEntrada } from './entrada.js';
import { estiloDe, paraGuardarValor } from './modelo.js';
import { junta, rtDe } from './ricoCelula.js';

export const OPCOES_LOC = { onde: 'aba', em: 'tudo', ordem: 'lin', caso: false, inteira: false };
export const ONDE = [['aba', 'Nesta aba'], ['pasta', 'Em todas as abas'], ['selecao', 'Só no que está escolhido']], EM = [['tudo', 'Fórmulas e valores'], ['formulas', 'Fórmulas'], ['valores', 'Valores'], ['comentarios', 'Comentários']], ORDEM = [['lin', 'Por linhas'], ['col', 'Por colunas']];
/** o que está ligado, numa linha */
export const resumoLoc = (o) => [ONDE.find(([k]) => k === o.onde)[1], o.em !== 'tudo' && EM.find(([k]) => k === o.em)[1], o.ordem === 'col' && 'Por colunas', o.caso && 'Diferenciar maiúsculas', o.inteira && 'Célula inteira'].filter(Boolean).join(' · ');

/** o texto procurado → expressão. * = qualquer coisa, ? = um caractere, ~* ~? ~~ = o próprio sinal */
export function rxDe(q, { caso, inteira } = {}, g = '') {
  let s = ''; for (let i = 0; i < q.length; i++) { const ch = q[i]; if (ch === '~' && /[*?~]/.test(q[i + 1] || '')) { s += '\\' + q[++i]; continue; } s += ch === '*' ? '[\\s\\S]*' : ch === '?' ? '[\\s\\S]' : ch.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&'); }
  s = s.replace(/\\~/g, '~').replace(/\\-/g, '\\x2d').replace(/\\\//g, '\\/'); return new RegExp(inteira ? `^(?:${s})$` : s, (caso ? 'u' : 'iu') + g);
}
const dentro = (p, fs) => fs.some((f) => p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2);

/** t: { formula(x) → '=…' em português, editar(x, est) → o que aparece ao editar, visto(abaId, l, c) → o que aparece na célula } */
export function* passosLocalizar({ c, abaId, faixas, q, op, t }) {
  const o = { ...OPCOES_LOC, ...op }, rx = rxDe(q, o), lista = [], abas = o.onde === 'pasta' ? c.ordem.filter((id) => !c.abas[id].oculta) : [abaId]; let n = 0;
  for (const id of abas) {
    const a = c.abas[id], achadas = [];
    if (o.em === 'comentarios') { for (const k in a.com || {}) { const p = lerChave(k), x = a.com[k]; if (!p || (o.onde === 'selecao' && !dentro(p, faixas))) continue; const s = [x.t, ...(x.r || []).map((r) => r.t)].filter(Boolean); if (s.some((y) => rx.test(y))) achadas.push({ id, ...p, com: s[0] }); } }
    else for (const k in a.cel) {
      if (++n % 4000 === 0) yield n; const x = a.cel[k]; if (x.v === undefined && x.f == null) continue; const p = lerChave(k); if (!p || (o.onde === 'selecao' && !dentro(p, faixas))) continue;
      if ((o.em !== 'valores' && rx.test(x.f != null ? t.formula(x) : t.editar(x, estiloDe(c, x)))) || (o.em !== 'formulas' && rx.test(t.visto(id, p.l, p.c)))) achadas.push({ id, ...p });
    }
    achadas.sort(o.ordem === 'col' ? (x, y) => x.c - y.c || x.l - y.l : (x, y) => x.l - y.l || x.c - y.c); for (const y of achadas) lista.push(y);
  }
  return { lista };
}
/** o próximo (ou o anterior) depois da célula ativa. Volta ao começo quando acaba */
export function proximoDe(lista, c, ativa, op, volta = false) {
  if (!lista.length) return null; const ord = new Map(c.ordem.map((x, i) => [x, i])), col = op && op.ordem === 'col', k = (p) => [ord.get(p.id), col ? p.c : p.l, col ? p.l : p.c], cmp = (x, y) => { const a = k(x), b = k(y); return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; };
  if (volta) { for (let i = lista.length - 1; i >= 0; i--) if (cmp(lista[i], ativa) < 0) return { x: lista[i], i }; return { x: lista[lista.length - 1], i: lista.length - 1, deu: true }; }
  const i = lista.findIndex((x) => cmp(x, ativa) > 0); return i < 0 ? { x: lista[0], i: 0, deu: true } : { x: lista[i], i };
}

/** os pedaços com outra letra depois da troca: o que não foi trocado fica igual; o texto novo pega a letra do que saiu */
export function rtTrocado(rt, rx, novo) {
  const s = rt.map((r) => r.t).join(''), out = []; let p = 0; const corta = (de, ate) => { let k = 0; for (const r of rt) { const i = Math.max(de, k), j = Math.min(ate, k + r.t.length); if (j > i) out.push({ ...r, t: r.t.slice(i - k, j - k) }); k += r.t.length; } }, em = (i) => { let k = 0; for (const r of rt) { k += r.t.length; if (i < k) return r; } return rt[rt.length - 1]; };
  for (const m of s.matchAll(rx)) { corta(p, m.index); if (novo) out.push({ ...em(m.index), t: novo }); p = m.index + m[0].length; } corta(p, s.length); const l = junta(out); return l.length > 1 || (l[0] && l[0].p) ? l : null;
}
/** a célula com a troca feita. { cel } ou { igual } ou { erro } */
export function trocarNaCelula(c, x, q, novo, op, t) {
  const o = { ...OPCOES_LOC, ...op }, e = estiloDe(c, x), rx = rxDe(q, o, 'g'), antes = x.f != null ? t.formula(x) : t.editar(x, e), depois = antes.replace(rx, () => novo); if (depois === antes) return { igual: true };
  const nova = { ...x }; delete nova.v; delete nova.f; delete nova.rt; delete nova.lg; if (x.da) return { erro: 'matriz' };
  if (depois === '') return { cel: nova }; const r = lerEntrada(depois, e.nf || 'General'); if (r.erro) return { erro: 'formula' };
  if (r.f != null) nova.f = r.f; else if (!r.vazio) nova.v = paraGuardarValor(r.v); const rt = typeof nova.v === 'string' && rtDe(x); if (rt) { const l = rtTrocado(rt, rx, novo); if (l && rtDe({ v: nova.v, rt: l })) nova.rt = l; }
  return { cel: nova, nf: r.nf && !e.nf ? r.nf : null };
}
/** Substituir tudo → { lote, n (células), pulou: { presa, matriz, formula }, abas (quantas mudaram) } */
export function* passosSubstituir({ c, abaId, faixas, q, novo, op, t, livre = () => true }) {
  const o = { ...OPCOES_LOC, ...op }, rx = rxDe(q, o), lote = new Lote(c), pulou = { presa: 0, matriz: 0, formula: 0 }, mudou = new Set(); let n = 0, i = 0;
  for (const id of o.onde === 'pasta' ? c.ordem.filter((x) => !c.abas[x].oculta) : [abaId]) {
    const a = c.abas[id]; for (const k in a.cel) {
      if (++i % 4000 === 0) yield i; const x = a.cel[k]; if (x.v === undefined && x.f == null) continue; if (o.onde === 'selecao') { const p = lerChave(k); if (!p || !dentro(p, faixas)) continue; }
      if (!rx.test(x.f != null ? t.formula(x) : t.editar(x, estiloDe(c, x)))) continue; if (!livre(id, k, x)) { pulou.presa++; continue; }
      const r = trocarNaCelula(c, x, q, novo, o, t); if (r.erro) { pulou[r.erro]++; continue; } if (r.igual) continue; if (r.nf) r.cel.s = lote.estilo({ ...estiloDe(c, x), nf: r.nf }); lote.por(id, k, r.cel); n++; mudou.add(id);
    }
  }
  return { lote, n, pulou, abas: mudou.size };
}
