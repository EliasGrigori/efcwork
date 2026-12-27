/* Vértice Docs v0.6.288: quando o texto inteiro é trocado por fora (a outra janela, o desfazer do app), o cursor e a seleção ficam no mesmo lugar do
   texto, contando o que entrou ou saiu antes deles. Antes, voltavam para o começo do documento. */
import { TextSelection } from 'prosemirror-state';

/** Onde a posição do documento velho ficou no novo. */
export function andar(velho, novo, pos) {
  const a = velho.content.findDiffStart(novo.content);
  if (a == null || pos <= a) return pos;
  const f = velho.content.findDiffEnd(novo.content), sobra = Math.max(0, a - Math.min(f.a, f.b)); /* letras repetidas: o começo e o fim da mudança podem se cruzar */
  const fimV = f.a + sobra, fimN = f.b + sobra;
  return pos >= fimV ? pos + fimN - fimV : Math.min(pos, fimN);
}

export function mesmoLugar(state, novo) {
  const teto = (p) => Math.max(0, Math.min(novo.content.size, p)), s = state.selection;
  try { return TextSelection.between(novo.resolve(teto(andar(state.doc, novo, s.anchor))), novo.resolve(teto(andar(state.doc, novo, s.head)))); } catch { return undefined; }
}
