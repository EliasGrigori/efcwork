/* Vértice Docs · Planilha (v0.6.249): o motor pronto de antes. Inserir ou excluir linha numa planilha gigante prepara o motor novo aos
   poucos (à parte, sem mexer no que está na tela) e a troca é na hora. O estado de antes fica guardado: o Desfazer logo depois também é
   na hora, sem levar os valores de volta um por um. */
import { vigiar } from '../nucleo/diario.js';
import { lerChave } from './ref.js';
const FORA = new Set(['dica', 'pronto', 'guardado', 'andada']);
export const fotografar = (m) => { const o = {}; for (const k of Object.keys(m)) if (!FORA.has(k)) o[k] = m[k]; return o; };
/** o estado guardado é o deste conteúdo? (as mesmas células de cada aba, sem mudança nenhuma desde então, e o mesmo escondido) */
export function serve(est, novo) {
  if (!est || !est.c || est.c.nomes !== novo.nomes || est.c.ordem.length !== novo.ordem.length) return false;
  return novo.ordem.every((id, j) => { const a = novo.abas[id], b = est.c.abas[id], v = est.visto[id]; return id === est.c.ordem[j] && b && v && a.nome === b.nome && a.ocL === b.ocL && a.ocF === b.ocF && a.cel === v.cel && vigiar(a.cel).rev === v.rev; });
}
/** troca o motor pelo estado pronto (ou pelo guardado), se for o deste conteúdo; false = segue o caminho de sempre */
export function trocarSeServe(m, novo) {
  const est = serve(m.pronto, novo) ? m.pronto : serve(m.guardado, novo) ? m.guardado : null; m.pronto = null; if (!est) return false;
  const antes = fotografar(m), rev = Math.max(m.rev || 0, est.rev || 0) + 1, vs = Math.max(m.versaoSpill || 0, est.versaoSpill || 0) + 1;
  for (const k of Object.keys(m)) if (!FORA.has(k) && !(k in est)) delete m[k];
  Object.assign(m, est, { c: novo, rev }); m.limparCacheMat(); m.versaoSpill = vs; m.spillPendente = []; for (const id of Object.keys(m.usados)) m.usados[id] = null;
  m.guardado = antes; if (m.volateis.size) m.recalcularSujos(m.espalhar(new Set(m.volateis)), true, true); /* HOJE, AGORA e ALEATÓRIO mudam a cada passo, como sempre */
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
