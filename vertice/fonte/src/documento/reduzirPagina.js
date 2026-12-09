/* Vértice Docs · Documento (v0.6.169, 0.8.1a): Reduzir uma Página, como no Word: diminui a letra de cada trecho do documento, meio
   ponto por vez, até o documento ficar com uma página a menos (no máximo 4 pontos). Um Ctrl+Z volta tudo. */
import { AllSelection, Selection } from 'prosemirror-state';
import { mudarTrechos, TAMANHO } from './formatar.js';
import { porPPr, porRPr, filhoXml } from './docx/propsXml.js';

const quadro = () => new Promise((r) => (typeof requestAnimationFrame === 'function' ? requestAnimationFrame(() => r()) : setTimeout(r, 16)));
/** espera a paginação terminar (o número de folhas parar de mudar) */
async function folhasDepois(ctx) {
  let ant = -1, n = ctx.estatisticas().paginas, iguais = 0;
  for (let i = 0; i < 60 && iguais < 4; i++) { await new Promise((r) => setTimeout(r, 60)); await quadro(); n = ctx.estatisticas().paginas; iguais = n === ant ? iguais + 1 : 0; ant = n; }
  return n;
}
/** meio ponto a menos em todos os trechos (cada um a partir do tamanho que tem agora) */
export function menosMeioPonto(state, E) {
  const s2 = state.apply(state.tr.setSelection(new AllSelection(state.doc)));
  const tr = mudarTrechos(s2, E, (rPr, rp) => { const pt = (E.trecho(rp, rPr) || {}).pt || rp.pt || 11; return TAMANHO(Math.max(1, Math.round((pt - 0.5) * 2) / 2))(rPr, rp); });
  if (!tr) return tr;
  /* a marca ¶ também (no Word, a altura da linha vem do texto e da marca do parágrafo) */
  tr.doc.descendants((n, pos) => {
    if (n.type.name !== 'paragrafo') return true;
    const f = E.paragrafo(n.attrs.pPr), pt = ((f.rMarca || f.r) || {}).pt || 11, v = String(Math.max(2, Math.round((pt - 0.5) * 2)));
    const pPr = n.attrs.pPr || '<w:pPr/>', rPr = filhoXml(pPr, 'w:pPr', 'w:rPr') || '<w:rPr/>';
    tr.setNodeMarkup(pos, null, { ...n.attrs, pPr: porPPr(pPr, 'w:rPr', porRPr(porRPr(rPr, 'w:sz', `<w:sz w:val="${v}"/>`), 'w:szCs', `<w:szCs w:val="${v}"/>`)) });
    return false;
  });
  return tr;
}
export async function reduzirUmaPagina(ctx) {
  const v = ctx.view, aviso = (m) => ctx.aoAviso && ctx.aoAviso(m);
  const n0 = await folhasDepois(ctx);
  if (n0 < 2) { aviso('O documento já tem uma página só.'); return false; }
  const E = ctx.E(), orig = v.state.doc, sel = v.state.selection.toJSON();
  let k = 0, n = n0;
  while (k < 8 && n >= n0) {
    const t = menosMeioPonto(v.state, E);
    if (!t || !t.docChanged) break;
    v.dispatch(t.setMeta('addToHistory', false));
    k++; n = await folhasDepois(ctx);
  }
  const final = v.state.doc;
  v.dispatch(v.state.tr.replaceWith(0, v.state.doc.content.size, orig.content).setMeta('addToHistory', false));
  if (n >= n0) { await folhasDepois(ctx); aviso('Não deu para reduzir uma página: as letras ficariam pequenas demais.'); return false; }
  const tr = v.state.tr.replaceWith(0, v.state.doc.content.size, final.content);
  try { tr.setSelection(Selection.fromJSON(tr.doc, sel)); } catch { /* o cursor fica onde der */ }
  v.dispatch(tr);
  await folhasDepois(ctx);
  aviso(`Pronto: de ${n0} para ${n} ${n === 1 ? "página" : "páginas"}, com as letras ${String(k / 2).replace('.', ',')} pt menores. Ctrl+Z desfaz.`);
  return true;
}
