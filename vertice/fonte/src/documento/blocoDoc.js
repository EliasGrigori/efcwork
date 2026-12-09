/* Vértice Docs · Documento (v0.6.161, 0.7.8c): Alt + arrastar escolhe um bloco de texto em coluna, como no Word.
   Cada linha da tela que o retângulo pega vira um trecho (do lado esquerdo ao direito do retângulo); os trechos ficam
   numa seleção de vários (SelecaoVarios). Formatar vale para todos; Delete apaga o bloco; Ctrl+C copia uma linha por trecho. */
import { SelectionRange, TextSelection } from 'prosemirror-state';
import { SelecaoVarios } from './comandosLocalizar.js';
import { chaveBusca } from './buscaDoc.js';

/** os trechos do bloco entre dois pontos da tela: [{ de, ate }] (um por linha, sem repetir) */
export function trechosDoBloco(view, x1, y1, x2, y2) {
  const esq = Math.min(x1, x2), dir = Math.max(x1, x2), cima = Math.min(y1, y2), baixo = Math.max(y1, y2);
  const out = [], vistos = new Set();
  for (let y = cima; y <= baixo + 0.5; y += 3) {
    const a = view.posAtCoords({ left: esq, top: y }), b = view.posAtCoords({ left: dir, top: y });
    if (!a || !b) continue;
    const de = Math.min(a.pos, b.pos), ate = Math.max(a.pos, b.pos);
    const $de = view.state.doc.resolve(de), $ate = view.state.doc.resolve(ate);
    if (!$de.parent.isTextblock || $de.parent !== $ate.parent) continue;
    /* só o que está na mesma linha da tela */
    try { const ca = view.coordsAtPos(de, 1), cb = view.coordsAtPos(ate, -1); if (Math.abs(ca.top - cb.top) > Math.max(3, (ca.bottom - ca.top) / 2)) continue; } catch { continue; }
    if (ate <= de) continue;
    const k = de + ':' + ate;
    if (vistos.has(k) || out.some((t) => t.de < ate && t.ate > de)) continue;
    vistos.add(k); out.push({ de, ate });
  }
  return out.sort((p, q) => p.de - q.de);
}

/** liga o Alt + arrastar no editor; devolve a função que desliga */
export function ligarBloco(view, { aoAviso } = {}) {
  const dom = view.dom;
  const marcar = (trechos) => {
    const s = view.state, tr = s.tr;
    if (!trechos.length) return;
    if (trechos.length === 1) tr.setSelection(TextSelection.create(s.doc, trechos[0].de, trechos[0].ate));
    else tr.setSelection(new SelecaoVarios(trechos.map((t) => new SelectionRange(s.doc.resolve(t.de), s.doc.resolve(t.ate))))).setMeta(chaveBusca, { achados: trechos, estilo: 'selecao', atual: -1 });
    view.dispatch(tr.setMeta('addToHistory', false).setMeta('bloco', true));
  };
  const descer = (e) => {
    if (!e.altKey || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    view.focus();
    const x0 = e.clientX, y0 = e.clientY;
    const mover = (ev) => { ev.preventDefault(); marcar(trechosDoBloco(view, x0, y0, ev.clientX, ev.clientY)); };
    const soltar = (ev) => { removeEventListener('mousemove', mover, true); removeEventListener('mouseup', soltar, true); const t = trechosDoBloco(view, x0, y0, ev.clientX, ev.clientY); marcar(t); if (t.length > 1 && aoAviso) aoAviso(`Bloco de ${t.length} linhas escolhido (Alt + arrastar). Formatar vale para todas; Delete apaga o bloco.`); };
    addEventListener('mousemove', mover, true); addEventListener('mouseup', soltar, true);
  };
  /* copiar e recortar: uma linha por trecho (o navegador sozinho copiaria tudo do primeiro ao último) */
  const textoDoBloco = (s) => s.selection.ranges.map((r) => s.doc.textBetween(r.$from.pos, r.$to.pos, ' ', ' ')).join('\n');
  const copiar = (e) => {
    const s = view.state; if (!(s.selection instanceof SelecaoVarios)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const t = textoDoBloco(s);
    if (e.clipboardData) { e.clipboardData.setData('text/plain', t); e.clipboardData.setData('text/html', t.split('\n').map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('')); }
    if (e.type === 'cut' && view.editable) view.dispatch(s.tr.deleteSelection().scrollIntoView());
  };
  /* Delete e Backspace apagam o bloco (cada trecho) */
  const tecla = (e) => {
    const s = view.state; if (!(s.selection instanceof SelecaoVarios) || !(e.key === 'Delete' || e.key === 'Backspace')) return;
    if (!chaveBusca.getState(s) || chaveBusca.getState(s).estilo !== 'selecao') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!view.editable) return;
    const p = s.selection.ranges[0].$from.pos, tr = s.tr.deleteSelection();
    view.dispatch(tr.setSelection(TextSelection.create(tr.doc, tr.mapping.map(p))).scrollIntoView());
  };
  dom.addEventListener('mousedown', descer, true);
  dom.addEventListener('copy', copiar, true); dom.addEventListener('cut', copiar, true);
  dom.addEventListener('keydown', tecla, true);
  return () => { dom.removeEventListener('mousedown', descer, true); dom.removeEventListener('copy', copiar, true); dom.removeEventListener('cut', copiar, true); dom.removeEventListener('keydown', tecla, true); };
}
