/* Vértice Docs · Documento (v0.6.230, retorno do Grok da pasta 6): guardas do texto, sempre ligadas.
   - guardaPagina (165.5): o <w:sectPr> do fim do corpo é a página, não é texto. A seta no fim do documento "escolhia" essa ilha e o
     Enter seguinte abria um parágrafo DEPOIS dela (outra página, e o Word fora do padrão). Agora ela não pode ser escolhida e, se algo
     entrar depois dela, ela volta para o fim.
   - comentariosApagados (144.5): apagou todo o texto comentado, o comentário sai junto (como no Word). O Ctrl+Z traz os dois.
   - ultimaEdicao(view) (160.14): onde foi a última mudança no texto, para o Shift+F5. */
import { Plugin, PluginKey, NodeSelection, Selection, TextSelection } from 'prosemirror-state';
import { marcaDaIlha } from './comentariosXml.js';

const ehPagina = (n) => !!n && n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr';

export const guardaPagina = new Plugin({
  appendTransaction(trs, velho, novo) {
    let tr = null;
    if (trs.some((t) => t.docChanged)) {
      let pos = -1, no = null;
      novo.doc.forEach((n, p) => { if (ehPagina(n)) { pos = p; no = n; } });
      if (no && pos + no.nodeSize < novo.doc.content.size) { tr = novo.tr.delete(pos, pos + no.nodeSize); tr.insert(tr.doc.content.size, no); }
    }
    const s = novo.selection, d = tr ? tr.doc : novo.doc;
    if (s instanceof NodeSelection && ehPagina(s.node)) {
      const p = Selection.findFrom(d.resolve(Math.max(0, d.content.size - d.lastChild.nodeSize)), -1, true) || TextSelection.near(d.resolve(0));
      tr = (tr || novo.tr).setSelection(p);
    }
    return tr;
  },
});

/* as marcas de comentário grudadas na posição: para trás (começos) e para a frente (fins) */
function grudadas(doc, pos) {
  const $p = doc.resolve(pos), pai = $p.parent, ini = new Set(), fim = new Set();
  if (!pai.inlineContent) return { ini, fim };
  const marca = (n) => (n && n.type.name === 'ilhaInline' ? marcaDaIlha(n.attrs.bruto || '') : null);
  let i = $p.index() - ($p.textOffset ? 0 : 1);
  if ($p.textOffset) return { ini, fim };
  for (; i >= 0; i--) { const m = marca(pai.child(i)); if (!m) break; if (m.tipo === 'ini') ini.add(m.id); }
  for (i = $p.index(); i < pai.childCount; i++) { const m = marca(pai.child(i)); if (!m) break; if (m.tipo === 'fim') fim.add(m.id); }
  return { ini, fim };
}
export const comentariosApagados = (controlando) => new Plugin({
  appendTransaction(trs, velho, novo) {
    if (controlando()) return null; /* com Controlar Alterações o texto só fica riscado: o comentário continua */
    const uso = trs.filter((t) => t.docChanged && !t.getMeta('history$'));
    if (!uso.length) return null;
    const ids = new Set();
    trs.forEach((t, ti) => {
      if (!uso.includes(t)) return;
      t.steps.forEach((st, k) => {
        if (st.from == null || st.to == null || st.to <= st.from || !st.slice || st.slice.content.size) return; /* só o que apagou */
        const sai = { ini: new Set(), fim: new Set() }; let texto = false;
        t.docs[k].nodesBetween(st.from, st.to, (n) => { if (n.isText) texto = true; const m = n.type.name === 'ilhaInline' ? marcaDaIlha(n.attrs.bruto || '') : null; if (m && sai[m.tipo]) sai[m.tipo].add(m.id); return true; });
        if (!texto) return;
        let p = t.mapping.slice(k + 1).map(st.from, -1); for (let j = ti + 1; j < trs.length; j++) p = trs[j].mapping.map(p, -1);
        const g = grudadas(novo.doc, Math.min(p, novo.doc.content.size));
        for (const id of new Set([...g.ini, ...sai.ini])) if (g.fim.has(id) || sai.fim.has(id)) ids.add(id);
      });
    });
    if (!ids.size) return null;
    const lugares = [];
    novo.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline') { const m = marcaDaIlha(n.attrs.bruto || ''); if (m && ids.has(m.id)) lugares.push(pos); } return true; });
    if (!lugares.length) return null;
    const tr = novo.tr; for (const p of lugares.reverse()) tr.delete(p, p + 1);
    return tr;
  },
});

/** Backspace e Delete passam por cima das marcas que não aparecem (comentário e indicador): antes, a primeira tecla apagava a marca e
    nada mudava na tela. Só move o cursor; quem apaga é a tecla de sempre. Entra antes do teclado comum. */
const invisivel = (n) => !!n && n.type.name === 'ilhaInline' && (!!marcaDaIlha(n.attrs.bruto || '') || /^<w:bookmark(?:Start|End)\b[^>]*\/>$/.test(n.attrs.bruto || ''));
export const passaMarcas = new Plugin({
  props: {
    handleKeyDown(v, ev) {
      if ((ev.key !== 'Backspace' && ev.key !== 'Delete') || !v.editable) return false;
      const st = v.state; if (!st.selection.empty || !(st.selection instanceof TextSelection)) return false;
      const tras = ev.key === 'Backspace'; let p = st.selection.head;
      for (;;) { const $p = st.doc.resolve(p), n = tras ? $p.nodeBefore : $p.nodeAfter; if (!invisivel(n)) break; p += tras ? -n.nodeSize : n.nodeSize; }
      if (p !== st.selection.head) v.dispatch(st.tr.setSelection(TextSelection.create(st.doc, p)).setMeta('addToHistory', false));
      return false;
    },
  },
});

/** v0.6.285 (Grok 173.O1): com um desenho escolhido (um clique), digitar nunca apaga o desenho. Na forma e na caixa de texto a letra entra
    dentro dela, no fim do que já está escrito; na foto e no gráfico ela entra logo depois. Quem apaga é o Delete e o Backspace. */
const ehDesenho = (n) => !!n && /^ilha/.test(n.type.name) && /<(?:w:drawing|w:pict|w:object|mc:AlternateContent)\b/.test(n.attrs.bruto || '') && !/<w:sdt\b/.test((n.attrs.bruto || '').slice(0, 40));
const digitarNoDesenho = (ctx) => {
  let fila = '', indo = false;
  const depois = (view, pos, texto) => { const n = view.state.doc.nodeAt(pos); if (!n) return; const p = Math.min(pos + n.nodeSize, view.state.doc.content.size), s = Selection.findFrom(view.state.doc.resolve(p), 1, true) || Selection.findFrom(view.state.doc.resolve(p), -1, true); if (!s) return; const tr = view.state.tr.setSelection(n.isInline ? TextSelection.create(view.state.doc, p) : s); view.dispatch(tr.insertText(texto).scrollIntoView()); };
  return new Plugin({ props: { handleTextInput(view, de, ate, texto) {
    const s = view.state.selection; if (!(s instanceof NodeSelection) || !ehDesenho(s.node)) return false;
    if (!view.editable) return true;
    if (!/<wps:wsp\b/.test(s.node.attrs.bruto) || /<(?:wpg:wgp|wpc:wpc|dgm:relIds)\b/.test(s.node.attrs.bruto) || !ctx.formaDoc) { depois(view, s.from, texto); return true; }
    fila += texto; if (indo) return true;
    indo = true; const pos = s.from;
    Promise.resolve(ctx.formaDoc.editarTexto(pos)).catch(() => false).then((ok) => {
      const t = fila; fila = ''; indo = false; const v = ctx.view;
      if (ok && v && v !== view) v.dispatch(v.state.tr.setSelection(Selection.atEnd(v.state.doc)).insertText(t).scrollIntoView());
    });
    return true;
  } } });
};

const chave = new PluginKey('ultimaEdicao');
const guardaEdicao = new Plugin({
  key: chave,
  state: {
    init: () => null,
    apply: (tr, v) => {
      if (!tr.docChanged) return v;
      if (tr.getMeta('addToHistory') === false) return v == null ? v : tr.mapping.map(v);
      let p = null; tr.steps.forEach((st, k) => { if (st.from != null) p = tr.mapping.slice(k + 1).map(st.from + (st.slice ? st.slice.size : 0), -1); });
      return p != null ? p : tr.selection.head;
    },
  },
});
export const ultimaEdicao = (view) => chave.getState(view.state);
export const guardas = (ctx) => [guardaPagina, comentariosApagados(() => !!(ctx.alteracoes && ctx.alteracoes.controlando())), guardaEdicao, digitarNoDesenho(ctx)];
