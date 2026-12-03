/* Vértice Docs · Documento (v0.6.107, 4ª parte da v0.7.0): Localizar e Substituir, como no Word.
   Procura no texto dos parágrafos (um achado não atravessa ilha: link, campo, imagem). Todos os achados ficam pintados
   na folha; o atual fica mais forte. Substituir mantém a formatação do texto trocado; Substituir tudo é um passo só no Desfazer. */
import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import { CAIXAS } from './tabelaPm.js';

export const chaveBusca = new PluginKey('busca');
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** todos os achados: [{ de, ate }] em posições do editor */
export function acharTodos(doc, q, { caso = false, palavra = false } = {}) {
  const out = [];
  if (!q) return out;
  const rx = new RegExp((palavra ? '(?<![\\p{L}\\p{N}_])' : '') + escapar(q) + (palavra ? '(?![\\p{L}\\p{N}_])' : ''), 'g' + (caso ? '' : 'i') + 'u');
  doc.descendants((n, pos) => {
    if (n.type.name !== 'paragrafo') return CAIXAS.has(n.type.name); /* v0.6.113: procura também nas células */
    /* o texto do parágrafo, pedaço por pedaço; ilha vira um separador que não casa com nada */
    let txt = '';
    const mapa = [];
    n.forEach((f, off) => {
      if (f.isText) { for (let i = 0; i < f.text.length; i++) mapa.push(pos + 1 + off + i); txt += f.text; }
      else { mapa.push(-1); txt += '\u0000'; }
    });
    let m;
    rx.lastIndex = 0;
    while ((m = rx.exec(txt))) {
      if (!m[0].length) { rx.lastIndex++; continue; }
      const de = mapa[m.index], ate = mapa[m.index + m[0].length - 1];
      if (de >= 0 && ate >= 0) out.push({ de, ate: ate + 1 });
    }
    return false;
  });
  return out;
}

export const buscaPlugin = new Plugin({
  key: chaveBusca,
  state: {
    init: () => ({ q: '', caso: false, palavra: false, achados: [], atual: -1 }),
    apply(tr, v) {
      const meta = tr.getMeta(chaveBusca);
      let s = meta ? { ...v, ...meta } : v;
      if (meta || (tr.docChanged && s.q)) s = { ...s, achados: acharTodos(tr.doc, s.q, s) };
      if (s.atual >= s.achados.length) s = { ...s, atual: s.achados.length ? 0 : -1 };
      return s;
    },
  },
  props: {
    decorations(st) {
      const s = chaveBusca.getState(st);
      if (!s.q || !s.achados.length) return null;
      return DecorationSet.create(st.doc, s.achados.map((a, i) => Decoration.inline(a.de, a.ate, { class: i === s.atual ? 'dc-achado dc-achado-atual' : 'dc-achado' })));
    },
  },
});

/** liga a busca às ações: devolve { procurar, proxima, anterior, substituir, substituirTudo, fechar, estado } */
export function criarBusca(getView) {
  const st = () => getView().state;
  const est = () => chaveBusca.getState(st());
  const ir = (i) => {
    const v = getView(), s = est();
    if (!s.achados.length) return;
    const a = s.achados[i];
    v.dispatch(v.state.tr.setMeta(chaveBusca, { atual: i }).setSelection(TextSelection.create(v.state.doc, a.de, a.ate)).scrollIntoView());
  };
  const indiceDepois = (pos, voltar) => {
    const ac = est().achados;
    if (!ac.length) return -1;
    if (voltar) { for (let i = ac.length - 1; i >= 0; i--) if (ac[i].ate <= pos) return i; return ac.length - 1; }
    const i = ac.findIndex((a) => a.de >= pos);
    return i < 0 ? 0 : i;
  };
  return {
    estado: () => { const s = est(); return { total: s.achados.length, atual: s.atual }; },
    procurar(q, opcoes = {}) {
      const v = getView();
      v.dispatch(v.state.tr.setMeta(chaveBusca, { q, caso: !!opcoes.caso, palavra: !!opcoes.palavra, atual: -1 }));
      const i = indiceDepois(v.state.selection.from, false);
      if (i >= 0) ir(i);
      return est().achados.length;
    },
    proxima() { const s = est(); if (!s.achados.length) return; const sel = st().selection; ir(s.atual >= 0 && s.achados[s.atual].de === sel.from ? (s.atual + 1) % s.achados.length : indiceDepois(sel.to, false)); },
    anterior() { const s = est(); if (!s.achados.length) return; const sel = st().selection; ir(s.atual >= 0 && s.achados[s.atual].de === sel.from ? (s.atual - 1 + s.achados.length) % s.achados.length : indiceDepois(sel.from, true)); },
    /* troca o achado escolhido e vai para o próximo */
    substituir(novo) {
      const v = getView(), s = est(), sel = v.state.selection;
      const a = s.achados.find((x) => x.de === sel.from && x.ate === sel.to);
      if (!a) { this.proxima(); return false; }
      v.dispatch(v.state.tr.insertText(novo, a.de, a.ate));
      const i = indiceDepois(a.de + novo.length, false);
      if (i >= 0 && est().achados.length) ir(i);
      return true;
    },
    substituirTudo(novo) {
      const v = getView(), ac = est().achados;
      if (!ac.length) return 0;
      const tr = v.state.tr;
      for (let i = ac.length - 1; i >= 0; i--) tr.insertText(novo, ac[i].de, ac[i].ate);
      v.dispatch(tr);
      return ac.length;
    },
    fechar() { const v = getView(); v.dispatch(v.state.tr.setMeta(chaveBusca, { q: '', achados: [], atual: -1 })); },
  };
}
