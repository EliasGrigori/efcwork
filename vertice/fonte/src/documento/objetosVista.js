/* Vértice Docs · Documento (v0.6.135, 0.7.3e; v0.6.137, S2): o que precisa responder já no primeiro clique: quais objetos estão
   escolhidos (o Ctrl + clique mora no editor), a referência do Alinhar, escolher pelo Painel e acender o Selecionar Objetos.
   Alinhar, Agrupar, o Painel e o laço ficam em objetosAcoes.js, carregado no primeiro uso. */
import { NodeSelection } from 'prosemirror-state';
import { imagemSelecionada } from './imagemVista.js';

/** ed: { view, multi() (posições), porMulti(lista), alternar(pos), papel(), geometria(), podeEditar(), aviso(m), aoModo(), esquema } */
export function criarObjetos(ed) {
  let A = null, indo = null;
  let ref = 'auto';
  const v = () => ed.view;
  /** os escolhidos: os do Ctrl+clique; senão, o da seleção comum */
  const escolhidos = () => { const m = ed.multi(); if (m.length) return m; const s = imagemSelecionada(v().state); return s ? [s.from] : []; };
  const selecionar = (pos) => { const view = v(), n = view.state.doc.nodeAt(Number(pos)); if (!n) return false; ed.porMulti([]); view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, Number(pos))).scrollIntoView()); view.focus(); return true; };
  const base = { escolhidos, selecionar, referencia: () => ref };
  const acoes = () => (A ? Promise.resolve(A) : (indo = indo || import('./objetosAcoes.js').then((m) => (A = m.criarAcoes({ ...ed, NodeSelection, get view() { return ed.view; } }, base)))));
  const papel = () => ed.papel();
  return {
    escolhidos,
    quantos: () => escolhidos().length,
    referencia: () => ref,
    selecionar,
    /** Alinhar e Distribuir; v: esq, centro, dir, topo, meio, base, distH, distV, ou ref:pagina | ref:margem | ref:objetos */
    async alinhar(acao) { if (acao.startsWith('ref:')) { ref = acao.slice(4); return true; } return (await acoes()).alinhar(acao); },
    async agrupar(acao = 'agrupar') { return (await acoes()).agrupar(acao); },
    async lista() { return (await acoes()).lista(); },
    async renomear(pos, nome) { return (await acoes()).renomear(pos, nome); },
    async ocultar(pos, sim) { return (await acoes()).ocultar(pos, sim); },
    async todos(sim) { return (await acoes()).todos(sim); },
    /** Selecionar Objetos: acende na hora; o laço e as teclas chegam com objetosAcoes.js */
    modo() {
      const p = papel();
      if (p.classList.contains('dc-sel-objetos')) { p.classList.remove('dc-sel-objetos'); return false; }
      p.classList.add('dc-sel-objetos');
      acoes().then((a) => a.ligarModo());
      return true;
    },
    ativo: () => !!(papel() && papel().classList.contains('dc-sel-objetos')),
    carregar: acoes,
  };
}
