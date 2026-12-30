/* Vértice Docs v0.6.291: o Desfazer do Documento vai junto quando a edição passa de uma janela para a outra (Exibir › Nova Janela), como no Word.
   Quem solta desfaz tudo numa cópia sem tela, anotando os passos; quem recebe refaz os passos em cima do mesmo começo. Se o texto não
   ficar igual ao que está na tela (mudou no meio do caminho), o histórico não entra: melhor nenhum do que um errado. */
import { EditorState } from 'prosemirror-state';
import { Node } from 'prosemirror-model';
import { Step } from 'prosemirror-transform';
import { undo, redo, undoDepth, closeHistory } from 'prosemirror-history';

const MAX_PASSOS = 120, MAX_LETRAS = 6e6;
const doHistorico = (state) => state.plugins.find((p) => p.key.startsWith('history$'));

/** state → { base, grupos: [[passo, ...], ...], atras } ou null (nada para levar). atras = quantos do fim estão desfeitos (o Refazer) */
export function levarHistorico(state) {
  const plug = doHistorico(state); if (!plug) return null;
  let s = state.reconfigure({ plugins: [plug] }), atras = 0;
  while (atras < MAX_PASSOS) { let tr = null; if (!redo(s, (t) => { tr = t; }) || !tr) break; s = s.apply(tr); atras += 1; }
  const grupos = []; let letras = 0;
  while (undoDepth(s) > 0 && grupos.length < MAX_PASSOS + atras) {
    let tr = null; if (!undo(s, (t) => { tr = t; }) || !tr) break;
    const g = tr.steps.map((p, i) => p.invert(tr.docs[i])).reverse().map((p) => p.toJSON()); letras += JSON.stringify(g).length; if (letras > MAX_LETRAS) break;
    grupos.unshift(g); s = s.apply(tr);
  }
  return grupos.length > atras ? { base: s.doc.toJSON(), grupos, atras } : null;
}

/** Põe o histórico no estado de agora (mesmo texto). Devolve o estado novo, ou null se não casou. */
export function trazerHistorico(state, h) {
  const plug = doHistorico(state); if (!plug || !h || !h.grupos) return null;
  try {
    let s = EditorState.create({ doc: Node.fromJSON(state.schema, h.base), plugins: [plug] });
    for (const g of h.grupos) { const tr = closeHistory(s.tr); for (const p of g) tr.step(Step.fromJSON(state.schema, p)); s = s.apply(tr); }
    s = s.apply(closeHistory(s.tr)); /* o que for digitado agora é um passo novo */
    for (let i = 0; i < h.atras; i++) undo(s, (t) => { s = s.apply(t); });
    if (!mesmoTexto(s.doc, state.doc)) return null;
    const novo = EditorState.create({ doc: s.doc, selection: state.selection.constructor.fromJSON(s.doc, state.selection.toJSON()), plugins: state.plugins });
    novo[plug.key] = s[plug.key]; /* o único jeito de entregar um histórico pronto ao estado novo */
    return novo;
  } catch { return null; }
}
/* igual no que se vê e no que vai para o arquivo; o XML guardado de cada parágrafo (bruto, assin) é só lembrança de como ele veio */
const limpo = (n) => JSON.stringify(n.toJSON(), (k, v) => (k === 'bruto' && v && v.startsWith('<w:p') ? '' : k === 'assin' || k === 'css' ? '' : v));
const mesmoTexto = (a, b) => a.eq(b) || limpo(a) === limpo(b);
