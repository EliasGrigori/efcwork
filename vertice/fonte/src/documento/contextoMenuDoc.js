/* Vértice Docs v0.6.201 (etapa 0.8.11, R52): o que o botão direito do Documento precisa saber, como no Word: leva o cursor para
   onde foi o clique (se não foi dentro do trecho escolhido; numa imagem, escolhe a imagem), diz se é texto, tabela ou imagem e
   traz as correções do Editor do Vértice na palavra do clique. Carrega junto com o editor. */
import { TextSelection, NodeSelection } from 'prosemirror-state';
import { imagemSelecionada } from './imagemVista.js';
import { celulaDoCursor } from './tabelaPm.js';
import { achadosNoDoc } from './revisaoTexto.js'; import { situacaoDoTitulo } from './recolherTitulos.js'; /* v0.6.236 */

export function prepararMenu(view, x, y, alvo) {
  const st0 = view.state, sel = st0.selection, p = view.posAtCoords({ left: x, top: y });
  if (p) {
    const dentro = !sel.empty && p.pos >= sel.from && p.pos <= sel.to;
    const naImagem = alvo && alvo.closest && alvo.closest('img, svg, canvas, picture, [data-img], .dc-img, .dc-fig');
    if (!dentro) {
      let nova = null;
      if (naImagem && p.inside >= 0) { const n = st0.doc.nodeAt(p.inside); if (n && !n.isText && NodeSelection.isSelectable(n) && (n.isAtom || n.isLeaf)) nova = NodeSelection.create(st0.doc, p.inside); }
      if (!nova && !(sel instanceof NodeSelection && naImagem)) nova = TextSelection.near(st0.doc.resolve(p.pos));
      if (nova) view.dispatch(st0.tr.setSelection(nova));
    }
  }
  const st = view.state;
  const tipo = imagemSelecionada(st) ? 'imagem' : celulaDoCursor(st) ? 'tabela' : 'texto';
  let achados = [];
  if (tipo !== 'imagem') {
    const pos = p ? p.pos : st.selection.from, $p = st.doc.resolve(pos);
    if ($p.depth > 0 && $p.parent.isTextblock) achados = achadosNoDoc({ descendants: (f) => f($p.parent, $p.before()) }).filter((a) => pos >= a.de && pos <= a.ate);
  }
  const n = tipo === 'imagem' && st.selection.node; /* v0.6.215: a Linha de Assinatura ganha Assinar e Configuração da Assinatura */
  return { tipo, titulo: situacaoDoTitulo(st), temSelecao: !st.selection.empty, achados, assinatura: !!(n && n.attrs && /<wp:docPr\b[^>]*\btitle="VerticeAssinatura:/.test(n.attrs.bruto || '')) };
}
