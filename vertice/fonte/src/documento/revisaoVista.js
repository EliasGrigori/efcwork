/* Vértice Docs · Documento (v0.6.144, 0.7.5a): a aba Revisão na folha.
   O que precisa estar pronto ao abrir: achar as marcas dos comentários no texto, pintar o trecho comentado (amarelo claro;
   o comentário escolhido mais forte, como no Word) e avisar o painel dos balões quando algo muda. Os comandos (novo, responder,
   resolver, excluir) carregam no uso (comandosRevisao.js). */
import { Plugin, PluginKey } from 'prosemirror-state';
import { Decoration } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
import { lerComentarios, marcaDaIlha, idsNoXml } from './comentariosXml.js';

export const chaveRevisao = new PluginKey('revisao');

/** onde estão as marcas de cada comentário no documento: Map id → { ini, fim, ref } (posições do ProseMirror) */
const ANCORAS = new WeakMap(); /* v0.6.172 (0.8.2a): a mesma conta para o mesmo documento (o ProseMirror não muda um documento já feito) */
export function ancorasDe(doc) {
  const ja = ANCORAS.get(doc);
  if (ja) return ja;
  const m = new Map();
  ANCORAS.set(doc, m);
  const de = (id) => { if (!m.has(id)) m.set(id, {}); return m.get(id); };
  doc.descendants((n, pos) => {
    const b = n.attrs && n.attrs.bruto;
    if (!b || !/<w:comment(?:RangeStart|RangeEnd|Reference)\b/.test(b)) return true;
    const mk = n.type.name === 'ilhaInline' ? marcaDaIlha(b) : null;
    if (mk) { de(mk.id)[mk.tipo] = pos; return false; }
    for (const id of idsNoXml(b)) { const a = de(id); if (a.ini == null) a.ini = pos; a.fim = pos + n.nodeSize; } /* marca dentro de outra ilha: o trecho todo dela */
    return n.type.name !== 'ilhaInline' && n.type.name !== 'ilhaBloco';
  });
  return m;
}

const RE_MARCA = /<w:comment(?:RangeStart|RangeEnd|Reference)\b/;
const temMarca = (n) => !!(n.attrs && n.attrs.bruto && RE_MARCA.test(n.attrs.bruto));
/** v0.6.172: ao escrever, as marcas só andam junto com o texto; leva as posições de antes pelo mapa da transação (sem varrer o
    documento inteiro a cada tecla). Devolve null se a mudança mexeu numa marca (aí faz a conta toda). */
export function ancorasMapeadas(tr, antes) {
  for (let i = 0; i < tr.steps.length; i++) {
    const st = tr.steps[i], d = tr.docs[i];
    if (st.toJSON().stepType !== 'replace' || !st.slice) return null;
    let mexe = false;
    st.slice.content.descendants((n) => { if (temMarca(n)) mexe = true; return !mexe; });
    if (!mexe && st.to > st.from) d.nodesBetween(st.from, st.to, (n) => { if (temMarca(n)) mexe = true; return !mexe; });
    if (mexe) return null;
  }
  const m = new Map(), mp = tr.mapping;
  for (const [id, a] of antes) { const b = {}; if (a.ini != null) b.ini = mp.map(a.ini, 1); if (a.fim != null) b.fim = mp.map(a.fim, 1); if (a.ref != null) b.ref = mp.map(a.ref, 1); m.set(id, b); }
  ANCORAS.set(tr.doc, m);
  return m;
}

export function criarRevisao(ctx) {
  const ouvintes = new Set();
  const est = { ativo: null, mostrar: null, editando: null, cache: null, vista: (() => { try { return localStorage.getItem('vertice-comentarios-vista') === 'lista' ? 'lista' : 'contextual'; } catch { return 'contextual'; } })() }; /* v0.6.213: Contextual (balões) ou Lista (painel), como no Word; fica neste aparelho */
  const comentarios = () => { const p = ctx.partes(); if (!est.cache || est.cache.p !== p) est.cache = { p, l: lerComentarios(p) }; return est.cache.l; };
  /* a lista para o painel: os comentários de cima na ordem do texto, cada um com as respostas */
  function lista(doc = ctx.view.state.doc) {
    const todos = comentarios(), anc = ancorasDe(doc);
    const pos = (c) => { const a = anc.get(c.id) || {}; return a.ini != null ? a.ini : a.ref != null ? a.ref : a.fim != null ? a.fim : Infinity; };
    const topo = todos.filter((c) => !c.pai || !todos.some((x) => x.id === c.pai));
    return topo.map((c) => ({ ...c, pos: pos(c), ancora: anc.get(c.id) || {}, respostas: todos.filter((x) => x.pai === c.id) })).sort((a, b) => a.pos - b.pos || Number(a.id) - Number(b.id));
  }
  /* o comentário do cursor: o trecho comentado mais curto que tem o cursor dentro */
  function doCursor(st, anc) {
    const h = st.selection.head;
    let melhor = null, tam = Infinity;
    for (const [id, a] of anc) if (a.ini != null && a.fim != null && a.ini <= h && h <= a.fim + 1 && a.fim - a.ini < tam) { melhor = id; tam = a.fim - a.ini; }
    return melhor;
  }
  let selVista = null;
  function decos(st) {
    const anc = ancorasDe(st.doc);
    if (st.selection !== selVista) { selVista = st.selection; const c = doCursor(st, anc); if (c && c !== est.ativo && st.selection.empty) est.ativo = c; }
    if (!mostrar(anc)) return null;
    const feitos = new Set(comentarios().filter((c) => c.resolvido).map((c) => c.id));
    const ds = [];
    for (const [id, a] of anc) {
      if (a.ini == null || a.fim == null || a.fim <= a.ini + 1) continue;
      const cls = 'dc-com' + (id === est.ativo ? ' dc-com-ativo' : '') + (feitos.has(id) ? ' dc-com-feito' : '');
      ds.push(Decoration.inline(a.ini + 1, a.fim, { class: cls, 'data-com': id }));
    }
    for (const [id, a] of anc) if (a.ref != null && !feitos.has(id)) ds.push(Decoration.node(a.ref, a.ref + 1, { class: 'dc-com-ref' + (id === est.ativo ? ' dc-com-ativo' : ''), 'data-com-ref': id }));
    return ds.length ? criarDecos(st.doc, ds) : null;
  }
  const mostrar = (anc) => (est.mostrar != null ? est.mostrar : (anc ? anc.size > 0 : comentarios().length > 0));
  let pendente = 0;
  const avisar = () => { if (pendente) return; pendente = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (f) => setTimeout(f, 16))(() => { pendente = 0; for (const f of ouvintes) f(); }); };
  const redesenhar = () => { if (ctx.view) ctx.view.dispatch(ctx.view.state.tr.setMeta(chaveRevisao, true).setMeta('addToHistory', false)); avisar(); };
  const plugin = new Plugin({
    key: chaveRevisao,
    state: { init: (_, st) => ancorasDe(st.doc), apply: (tr, v) => (tr.docChanged ? ancorasMapeadas(tr, v) || ancorasDe(tr.doc) : v) }, /* v0.6.172 */
    props: {
      decorations: (st) => decos(st),
      /* clicar no trecho comentado escolhe o comentário (o painel acende o balão) */
      handleClick: (v, pos) => { const anc = ancorasDe(v.state.doc); const c = doCursor({ selection: { head: pos } }, anc); if (c !== est.ativo) { est.ativo = c; avisar(); } return false; },
    },
    view: () => ({ update: () => avisar() }),
  });
  ctx.revisao = {
    lista, comentarios, ancoras: () => ancorasDe(ctx.view.state.doc),
    ativo: () => est.ativo,
    escolher(id, { rolar = false } = {}) {
      est.ativo = id;
      if (rolar && id != null) { const a = ancorasDe(ctx.view.state.doc).get(String(id)) || {}; const p = a.ini != null ? a.ini : a.ref; if (p != null) { try { const d = ctx.view.domAtPos(Math.min(p + 1, ctx.view.state.doc.content.size)); const el = d.node.nodeType === 1 ? d.node : d.node.parentElement; if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); } catch { /* sem lugar */ } } }
      redesenhar();
    },
    mostrar: () => mostrar(null),
    definirMostrar(v) { est.mostrar = v; redesenhar(); },
    vista: () => est.vista,
    definirVista(v) { est.vista = v === 'lista' ? 'lista' : 'contextual'; try { localStorage.setItem('vertice-comentarios-vista', est.vista); } catch { /* sem guardar */ } est.mostrar = true; redesenhar(); },
    editando: () => est.editando,
    definirEditando(id) { est.editando = id; avisar(); },
    ouvir(f) { ouvintes.add(f); return () => ouvintes.delete(f); },
    avisar, redesenhar,
  };
  return [plugin];
}
