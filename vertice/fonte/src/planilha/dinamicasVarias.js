/* Vértice Docs v0.6.233 — Tabela dinâmica: mais de uma na mesma aba. A primeira continua em aba.din; as outras ficam em
   aba.dins = [{ k: 'd2', ...din }]. O resto do código continua vendo "uma por aba": expandir(c) dá a cada uma das outras um endereço
   próprio ('a3~d2'), como se fosse uma aba com as mesmas células e só aquela tabela dinâmica; recolher(c, mud) leva as mudanças de
   volta para a aba de verdade. Os botões e a linha do tempo guardam esse endereço em seg.din. Sem tela. */
import { dentro } from './ref.js';

export const refDin = (abaId, k) => (k ? abaId + '~' + k : abaId);
export const abaDaRef = (ref) => String(ref).split('~')[0];
export const chaveDaRef = (ref) => String(ref).split('~')[1] || '';
/** Os endereços das tabelas dinâmicas da aba: ['a3', 'a3~d2'] */
export const refsDaAba = (aba, abaId) => (aba ? [...(aba.din ? [abaId] : []), ...(aba.dins || []).map((d) => refDin(abaId, d.k))] : []);
export const dinsDaAba = (aba) => (aba ? [...(aba.din ? [aba.din] : []), ...(aba.dins || [])] : []);

const guarda = new WeakMap();
export function expandir(c) {
  if (!c || !c.ordem || !c.ordem.some((id) => c.abas[id].dins && c.abas[id].dins.length)) return c;
  if (guarda.has(c)) return guarda.get(c);
  const abas = { ...c.abas };
  for (const id of c.ordem) for (const { k, ...din } of c.abas[id].dins || []) abas[refDin(id, k)] = { ...c.abas[id], din, dinK: k, din1: c.abas[id].din };
  const r = { ...c, abas }; guarda.set(c, r); return r;
}
export function recolher(c, mud) {
  if (!mud || !Object.keys(mud).some((p) => p.startsWith('conteudo.abas.') && p.split('.')[2].includes('~'))) return mud;
  const out = {}, novas = {};
  for (const p of Object.keys(mud)) {
    const ps = p.split('.'); if (ps[0] !== 'conteudo' || ps[1] !== 'abas' || !ps[2].includes('~')) { out[p] = mud[p]; continue; }
    const id = abaDaRef(ps[2]), k = chaveDaRef(ps[2]); if (!c.abas[id]) continue;
    if (ps[3] === 'din' && ps.length === 4) { const l = novas[id] || mud[`conteudo.abas.${id}.dins`] || c.abas[id].dins || []; novas[id] = mud[p] === undefined ? l.filter((d) => d.k !== k) : l.some((d) => d.k === k) ? l.map((d) => (d.k === k ? { ...mud[p], k } : d)) : [...l, { ...mud[p], k }]; continue; }
    ps[2] = id; out[ps.join('.')] = mud[p];
  }
  for (const id of Object.keys(novas)) out[`conteudo.abas.${id}.dins`] = novas[id].length ? novas[id] : undefined;
  return out;
}
export const chaveNova = (aba) => { const u = new Set((aba.dins || []).map((d) => d.k)); let n = 2; while (u.has('d' + n)) n++; return 'd' + n; };
/** A tabela dinâmica que contém a célula (null se nenhuma) */
export function refDaCelula(aba, abaId, l, c) {
  if (!aba) return null;
  if (aba.din && aba.din.area && dentro(aba.din.area, l, c)) return abaId;
  const d = (aba.dins || []).find((x) => x.area && dentro(x.area, l, c)); return d ? refDin(abaId, d.k) : null;
}
const ultima = new Map();
/** A que está em uso na aba: a da célula, a última usada ou a primeira. */
export function refAtiva(aba, abaId, l, c) {
  const refs = refsDaAba(aba, abaId); if (!refs.length) return null;
  const novo = (aba.dins || []).find((d) => !d.area && d.em && d.em.l === l && d.em.c === c), aqui = refDaCelula(aba, abaId, l, c) || (novo && refDin(abaId, novo.k)); /* a nova, ainda sem campos, é a da célula onde vai começar */ if (aqui) { ultima.set(abaId, aqui); return aqui; }
  return refs.includes(ultima.get(abaId)) ? ultima.get(abaId) : refs[0];
}
export const usarRef = (abaId, ref) => ultima.set(abaId, ref);
const cruza = (a, b) => !!a && !!b && !(a.l1 > b.l2 || a.l2 < b.l1 || a.c1 > b.c2 || a.c2 < b.c1);
/** A área nova passaria por cima de outra tabela dinâmica da mesma aba? (c pode ser o expandido) */
export function cobreOutra(c, ref, area) {
  const id = abaDaRef(ref), aba = c.abas[id]; if (!aba || !area) return false;
  return refsDaAba(aba, id).some((r) => r !== ref && cruza(area, r === id ? aba.din.area : aba.dins.find((d) => refDin(id, d.k) === r).area));
}
/** Larguras que as outras tabelas dinâmicas da mesma aba puseram na coluna (aba = de verdade ou expandida). */
export const largDasOutras = (aba, cc) => { let m; for (const d of [...(aba.dinK ? [aba.din1] : []), ...(aba.dins || []).filter((x) => x.k !== aba.dinK)]) { const w = d && d.larg && d.larg[cc]; if (w !== undefined && !(m >= w)) m = w; } return m; };
/** A célula para começar mais uma: à direita das que existem (e das caixas de botões), na linha da primeira. */
export function lugarParaMaisUma(aba) {
  const as = dinsDaAba(aba).map((d) => d.area).filter(Boolean); if (!as.length) return { l: 0, c: 0 };
  let c = Math.max(...as.map((a) => a.c2)) + 2; for (const s of aba.seg || []) if (s.c != null) c = Math.max(c, s.c + Math.ceil((s.w || 180) / 80) + 1);
  return { l: Math.min(...as.map((a) => a.l1)), c };
}
/* v0.6.234: botões e linha do tempo ligados a mais de uma tabela dinâmica ("Conexões"): a principal em seg.din, as outras em seg.tb = [ref]. */
export const refsDoSeg = (s) => (s && s.din ? [s.din, ...(s.tb || [])] : []);
export const ligadoA = (s, ref) => !!s.din && (s.din === ref || (!!s.tb && s.tb.includes(ref)));
/** O seg sem a ligação com ref: null se era a única. */
export function semLigacao(s, ref) { const r = refsDoSeg(s).filter((x) => x !== ref); if (!r.length) return null; const { tb: _t, ...x } = s; return { ...x, din: r[0], ...(r.length > 1 ? { tb: r.slice(1) } : {}) }; }
/** As ligadas que ainda existem (ex = c expandido). */
export const refsVivas = (ex, s) => refsDoSeg(s).filter((r) => ex.abas[r] && ex.abas[r].din);
/** Duas tabelas dinâmicas leem a mesma lista? */
export function mesmaLista(c, a, b) { const x = a.src || {}, y = b.src || {}; return x.k != null || y.k != null ? x.k === y.k : x.aba === y.aba && x.l1 === y.l1 && x.c1 === y.c1 && x.c2 === y.c2; }
