/* Vértice Docs · Documento (v0.6.126, 0.7.2a): a edição do cabeçalho ou do rodapé na própria folha, como no Word.
   Um ProseMirror pequeno, por cima do cabeçalho daquela folha, com o mesmo esquema do corpo: a faixa (letra, negrito, alinhamento,
   tabela) vale nele porque o editor troca o ctx.view enquanto ele está aberto. O desenho de cada parágrafo e de cada tabela
   é o mesmo da folha (paginar.js), posto por decorações. */
/* S1: o ProseMirror e o desenho vêm do editor (deps), não daqui: assim esta carga leva só o código do cabeçalho
   e o editor continua numa parte só (se este arquivo importasse o ProseMirror, ele viraria uma parte dividida entre os dois). */
import { tabsPlugin } from './tabsDoc.js';
import { daFila } from './espacos.js'; import { aposentar } from './aposentar.js';
import * as CR from './cabecalhoRodape.js'; /* v0.6.126 (S1): vem junto, na mesma carga, só quando o cabeçalho abre */
export { CR };

const VAZIO = { tipo: 'p', abre: '<w:p>', pPr: '', itens: [], bruto: '', assin: '' };

/** abre a edição dentro de "raiz". deps: as peças do ProseMirror e do desenho, que o editor passa. blocos: os do cabeçalho (lerCabecalho); css(f, r, lh): o estilo do parágrafo do corpo.
    Devolve { view, blocos(), destruir() } */
export function abrirEdicao(deps, { doc, raiz, blocos, E, largura, imagem, numero, css, teclas = {}, editavel = () => true, aoSair, aoMudar = () => {} }) {
  const { EditorState, Plugin, PluginKey, EditorView, Decoration, DecorationSet, history, undo, redo, keymap, baseKeymap, splitBlockAs, chainCommands, createParagraphNear, liftEmptyBlock,
    esquema, paraPm, dePm, desenharParagrafo, desenharTabela, desenharCaixa, decosDaTabela, selecaoTabela, elementoDoDesenho, vistaImagem, ehImagemEditavel, colar } = deps;
  const base = { antes: '', depois: '', blocos: blocos.length ? blocos : [VAZIO] };
  const chave = new PluginKey('cabecalhoVista');
  function enfeitar(pmDoc) {
    const corpo = dePm(pmDoc, base), decos = [], fila = [];
    let i = 0;
    pmDoc.forEach((n, pos) => {
      const b = corpo.blocos[i++];
      if (!b) return;
      if (n.type.name === 'paragrafo') {
        const m = desenharParagrafo(doc, b, E, numero, imagem), r = m.rl ? { ...m.r, fonte: m.rl.fonte, pt: m.rl.pt } : m.r;
        const lh = m.f.linha.tipo === 'minima' ? 'normal' : (m.el.style.lineHeight || 'normal');
        fila.push({ f: m.f, pos, n, style: css(m.f, r, lh) });
      } else if (n.type.name === 'tabela') {
        const el = desenharTabela(doc, b.bruto, E, largura, { imagem });
        fila.push({ f: null, pos, n, style: el.style.cssText }); decos.push(...decosDaTabela(n, pos, el));
      }
    });
    daFila(fila.map((x) => x.f), E.somaEspaco).forEach((v, q) => { const x = fila[q]; decos.push(Decoration.node(x.pos, x.pos + x.n.nodeSize, { style: `${x.style};margin-top:${v.cima}pt;margin-bottom:${v.baixo}pt` })); }); /* v0.6.325 (D-285) */
    return DecorationSet.create(pmDoc, decos);
  }
  const enfeites = new Plugin({
    key: chave,
    state: { init: (_, st) => enfeitar(st.doc), apply: (tr, velho, _, novo) => (tr.docChanged ? enfeitar(novo.doc) : velho.map(tr.mapping, tr.doc)) },
    props: { decorations: (st) => chave.getState(st) },
  });
  const nodeViews = {
    ilhaBloco: (node) => { const d = doc.createElement('div'); d.className = 'dc-ilha'; d.setAttribute('contenteditable', 'false'); return { dom: d, ignoreMutation: () => true }; },
    ilhaInline: (node, v, getPos) => {
      const des = elementoDoDesenho(doc, node.attrs.bruto, imagem, (xml, larg) => desenharCaixa(doc, xml, E, larg, imagem)); /* o logotipo e as caixas do cabeçalho */
      if (des && ehImagemEditavel(node.attrs.bruto) && (des.tagName === 'IMG' || des.querySelector('.dc-flut'))) { const vv = vistaImagem(node, getPos, des, v); return { ...vv, update: (n2) => n2.type === node.type && n2.attrs.bruto === node.attrs.bruto }; } /* v0.6.293: com as alças, como no texto */
      if (des) return { dom: des, ignoreMutation: () => true };
      const s = doc.createElement('span'); s.className = 'dc-ilha-i'; s.setAttribute('data-ilha', node.attrs.nome);
      const b = node.attrs.bruto || '';
      s.textContent = /w:instr="\s*PAGE\b/.test(b) ? numero() : /w:instr="\s*NUMPAGES\b/.test(b) && numero.total ? numero.total() : node.attrs.texto;
      if (/w:instr="\s*(PAGE|NUMPAGES)\b/.test(b)) s.classList.add('dc-campo');
      return { dom: s, ignoreMutation: () => true };
    },
  };
  const novoParagrafo = splitBlockAs((n) => ({ type: n.type, attrs: { ...n.attrs, bruto: '', assin: '', abre: '<w:p>' } }));
  let view = null, mudou = false;
  const estado = EditorState.create({
    doc: paraPm(base, esquema, E),
    plugins: [selecaoTabela, colar, history(), keymap({ ...teclas, Escape: () => { aoSair(); return true; }, 'Mod-z': undo, 'Mod-y': redo, 'Shift-Mod-z': redo, Enter: chainCommands(createParagraphNear, liftEmptyBlock, novoParagrafo) }), keymap(baseKeymap), enfeites, tabsPlugin({ E: () => E })], /* v0.6.257: as tabulações também ao editar o cabeçalho */
  });
  view = new EditorView(raiz, {
    state: estado,
    nodeViews,
    editable: editavel,
    attributes: { class: 'dc-texto dc-cr-texto', spellcheck: 'true', lang: 'pt-BR', 'aria-label': 'Texto do cabeçalho ou do rodapé' },
    dispatchTransaction(tr) { view.updateState(view.state.apply(tr)); if (tr.docChanged) mudou = true; aoMudar(); },
  });
  return {
    view,
    blocos: () => dePm(view.state.doc, base).blocos,
    mudou: () => mudou, /* abrir e fechar sem escrever não regrava a parte (a do Word fica igual, letra por letra) */
    destruir: () => aposentar(view),
  };
}
