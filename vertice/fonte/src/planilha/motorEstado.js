/* Vértice Docs · Planilha (v0.6.249): o motor pronto de antes. Inserir ou excluir linha numa planilha gigante prepara o motor novo aos
   poucos (à parte, sem mexer no que está na tela) e a troca é na hora. O estado de antes fica guardado: o Desfazer logo depois também é
   na hora, sem levar os valores de volta um por um. */
import { vigiar } from '../nucleo/diario.js';
import { lerChave, MAX_COL } from './ref.js'; import { porFotos } from './fotoInternet.js'; import { E } from './valores.js';
const FORA = new Set(['dica', 'pronto', 'guardados', 'andada']);
export const fotografar = (m) => { const o = {}; for (const k of Object.keys(m)) if (!FORA.has(k)) o[k] = m[k]; return o; };
/** v0.6.251: guarda como o motor está agora, para o Desfazer na hora (os três últimos; um só em aparelho com pouca memória) */
const QUANTOS = typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory < 4 ? 1 : 3;
export const guardarEstado = (m, est = fotografar(m), sai = null) => { m.guardados = [est, ...(m.guardados || []).filter((x) => x !== sai)].slice(0, QUANTOS); };
/** o estado guardado é o deste conteúdo? (as mesmas células de cada aba, sem mudança nenhuma desde então, e o mesmo escondido) */
export function serve(est, novo) {
  if (!est || !est.c || est.c.nomes !== novo.nomes || est.c.iter !== novo.iter || est.c.ordem.length !== novo.ordem.length) return false;
  return novo.ordem.every((id, j) => { const a = novo.abas[id], b = est.c.abas[id], v = est.visto[id]; return id === est.c.ordem[j] && b && v && a.nome === b.nome && a.ocL === b.ocL && a.ocF === b.ocF && a.cel === v.cel && vigiar(a.cel).rev === v.rev; });
}
/** troca o motor pelo estado pronto (ou pelo guardado), se for o deste conteúdo; false = segue o caminho de sempre */
export function trocarSeServe(m, novo) {
  const est = serve(m.pronto, novo) ? m.pronto : (m.guardados || []).find((x) => serve(x, novo)); m.pronto = null; if (!est) return false;
  const antes = fotografar(m), rev = Math.max(m.rev || 0, est.rev || 0) + 1, vs = Math.max(m.versaoSpill || 0, est.versaoSpill || 0) + 1;
  for (const k of Object.keys(m)) if (!FORA.has(k) && !(k in est)) delete m[k];
  Object.assign(m, est, { c: novo, rev }); m.limparCacheMat(); m.versaoSpill = vs; m.spillPendente = []; for (const id of Object.keys(m.usados)) m.usados[id] = null;
  guardarEstado(m, antes, est); if (m.volateis.size) m.recalcularSujos(m.espalhar(new Set(m.volateis)), true, true); /* HOJE, AGORA e ALEATÓRIO mudam a cada passo, como sempre */
  return true;
}
function* formulasDe(cel) { for (const k of Object.keys(cel)) { const x = cel[k]; if (x.f != null) { const p = lerChave(k); if (p) yield [p.l, p.c, x.f, !!x.lg]; } } }
/** gerador: o estado do motor depois de inserir ou excluir (d, como em avisarInsercao), sem tocar no motor de agora. Com conta circular
    calcula tudo de novo, também aos poucos. */
export function* preparar(m0, novo, d) {
  const m = Object.assign(Object.create(Object.getPrototypeOf(m0)), fotografar(m0)); m.limparCacheMat();
  if (!m0.circ.size) yield* m.passosDeslocar(novo, d, m0.vals, m0.form);
  else { yield* m.passosCarregar(novo, true, (id) => formulasDe(novo.abas[id].cel)); m.spillPendente = []; let q = 0; for (const fm of m.todasFormulas()) { m.valorFormula(fm); if (++q % 40 === 0) yield; } m.resolverSpill(); }
  return fotografar(m);
}

/** v0.6.251: gerador: o estado do motor depois de trocar muitas células de lugar ou de valor (colar, ordenar, deslocar células).
    trocadas = { idDaAba: lista das células que mudaram, sem repetir }. As outras contas levam o valor que já tinham; calcula de novo só
    quem mudou, quem usa o que mudou, quem derrama e as voláteis. */
export function* prepararTroca(m0, novo, trocadas) {
  const m = Object.assign(Object.create(Object.getPrototypeOf(m0)), fotografar(m0)); m.limparCacheMat();
  const K = (l, c) => l * MAX_COL + c, mudou = {}, cols = {}; let q = 0;
  for (const id of Object.keys(trocadas)) { const s = mudou[id] = new Set(), f = cols[id] = new Map(); for (const ch of trocadas[id]) { if (++q % 8000 === 0) yield; const p = lerChave(ch); if (!p) continue; s.add(K(p.l, p.c)); const x = f.get(p.c); if (!x) f.set(p.c, [p.l, p.l]); else { if (p.l < x[0]) x[0] = p.l; if (p.l > x[1]) x[1] = p.l; } } }
  const formas = function* (id) { const cel = novo.abas[id].cel, s = mudou[id]; for (const fm of m0.form[id].values()) if (!s || !s.has(fm.k)) yield [fm.l, fm.c, fm.f, fm.lg]; if (s) for (const ch of trocadas[id]) { const x = cel[ch]; if (x && x.f != null) { const p = lerChave(ch); if (p) yield [p.l, p.c, x.f, !!x.lg]; } } };
  yield* m.passosCarregar(novo, true, formas); m.spillPendente = [];
  const sujos = new Set(), circular = m0.circ.size > 0;
  for (const id of novo.ordem) {
    const s = mudou[id], velhos = m0.vals[id], vals = m.vals[id], derr = m0.spillDe[id];
    for (const [k, fm] of m.form[id]) {
      if (++q % 3000 === 0) yield;
      if (circular || (s && s.has(k)) || fm.vol || fm.erro || fm.desc.length || m.usaSpill.has(fm.fk) || !velhos.has(k) || (derr && derr.has(k)) || velhos.get(k) === E.DESPEJAR) { sujos.add(fm.fk); continue; }
      vals.set(k, velhos.get(k)); const v = m0.form[id].get(k); if (v && v.fotos) porFotos(m, fm, v.fotos);
    }
    if (derr) for (const [k, a] of derr) for (let l = a.l1; l <= a.l2; l++) for (let c = a.c1; c <= a.c2; c++) if (K(l, c) !== k) for (const x of m.quemUsa(id, l, c)) sujos.add(x);
    if (!s) continue;
    const um = m.dep1[id]; for (const k of s) { if (++q % 4000 === 0) yield; const t = um.get(k); if (typeof t === 'string') sujos.add(t); else if (t) for (const x of t) sujos.add(x); }
    for (const [c, [a, b]] of cols[id]) { for (const d of m.depCol[id].get(c) || []) { if (++q % 4000 === 0) yield; if (d.l1 <= b && d.l2 >= a) sujos.add(d.fk); } for (const d of m.depLargo[id]) if (d.c1 <= c && d.c2 >= c && d.l1 <= b && d.l2 >= a) sujos.add(d.fk); }
  }
  const todos = yield* m.passosEspalhar(sujos), ordem = new Map(novo.ordem.map((id, i) => [id, i])), lista = [];
  for (const fk of todos) { if (++q % 4000 === 0) yield; const j = fk.lastIndexOf('|'), id = fk.slice(0, j), k = +fk.slice(j + 1), fm = m.form[id] && m.form[id].get(k); if (fm) { m.vals[id].delete(k); lista.push(fm); } }
  yield; lista.sort((a, b) => (ordem.get(a.abaId) - ordem.get(b.abaId)) || (a.k - b.k)); yield;
  for (const fm of lista) { m.valorFormula(fm); yield; }
  m.resolverSpill(); return fotografar(m);
}
