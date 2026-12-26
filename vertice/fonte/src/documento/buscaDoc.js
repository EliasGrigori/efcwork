/* Vértice Docs · Documento (v0.6.107, 4ª parte da v0.7.0): Localizar e Substituir, como no Word.
   Procura no texto dos parágrafos (um achado não atravessa ilha: link, campo, imagem). Todos os achados ficam pintados
   na folha; o atual fica mais forte. Substituir mantém a formatação do texto trocado; Substituir tudo é um passo só no Desfazer. */
import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { Decoration } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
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
    const ilhas = [];
    n.forEach((f, off) => {
      if (f.isText) { for (let i = 0; i < f.text.length; i++) mapa.push(pos + 1 + off + i); txt += f.text; }
      else { mapa.push(-1); txt += '\u0000'; if (f.attrs && f.attrs.texto && /^w:(hyperlink|fldSimple|smartTag|sdt)$|^w:r$/.test(f.attrs.nome || '')) ilhas.push({ de: pos + 1 + off, ate: pos + 1 + off + f.nodeSize, t: String(f.attrs.texto) }); }
    });
    /* v0.6.174 (0.8.2c, fecha o L-26 a): procura também no texto dos links e dos campos; o achado é o link ou o campo inteiro (Substituir pula esses) */
    for (const il of ilhas) { rx.lastIndex = 0; const m = rx.exec(il.t); if (m && m[0].length) out.push({ de: il.de, ate: il.ate, ilha: true }); }
    let m;
    rx.lastIndex = 0;
    while ((m = rx.exec(txt))) {
      if (!m[0].length) { rx.lastIndex++; continue; }
      const de = mapa[m.index], ate = mapa[m.index + m[0].length - 1];
      if (de >= 0 && ate >= 0) out.push({ de, ate: ate + 1 });
    }
    return false;
  });
  return out.sort((a, b) => a.de - b.de);
}

export const buscaPlugin = new Plugin({
  key: chaveBusca,
  state: {
    init: () => ({ q: '', caso: false, palavra: false, achados: [], atual: -1, fixos: false, topicos: null }),
    apply(tr, v) {
      const meta = tr.getMeta(chaveBusca);
      let s = meta ? { ...v, ...meta } : v;
      /* v0.6.160: a Localização Avançada e o Selecionar Semelhante mandam os achados prontos (fixos): só acompanham as mudanças */
      if (meta && meta.achados) s = { ...s, fixos: true };
      else if (meta && 'q' in meta) s = { ...s, fixos: false };
      if (s.fixos) { if (tr.docChanged && !(meta && meta.achados)) s = { ...s, achados: s.achados.map((a) => ({ de: tr.mapping.map(a.de, 1), ate: tr.mapping.map(a.ate, -1) })).filter((a) => a.ate > a.de) }; }
      else if (meta || (tr.docChanged && s.q)) s = { ...s, achados: acharTodos(tr.doc, s.q, s) };
      if (s.atual >= s.achados.length) s = { ...s, atual: s.achados.length ? 0 : -1 };
      if (s.estilo === 'selecao' && !(meta && meta.estilo) && tr.selection.ranges.length < 2) s = { ...s, estilo: '', achados: [], fixos: false, q: '' }; /* a seleção de vários trechos acabou */
      if (s.topicos && tr.docChanged && s.topicos.recolhidos.length) s = { ...s, topicos: { ...s.topicos, recolhidos: s.topicos.recolhidos.map((p) => tr.mapping.map(p)) } };
      return s;
    },
  },
  props: {
    decorations(st) {
      const s = chaveBusca.getState(st), decos = [];
      if (s.achados.length && (s.q || s.fixos)) for (let i = 0; i < s.achados.length; i++) { const a = s.achados[i]; decos.push(Decoration.inline(a.de, a.ate, { class: s.estilo === 'selecao' ? 'dc-sel-sem' : s.estilo === 'voz' ? (i === 0 ? 'dc-voz-par' : 'dc-voz') : i === s.atual ? 'dc-achado dc-achado-atual' : 'dc-achado' })); }
      if (s.topicos) decos.push(...decosTopicos(st.doc, s.topicos));
      return decos.length ? criarDecos(st.doc, decos) : null;
    },
    attributes(st) { const s = chaveBusca.getState(st); return s.estilo === 'selecao' ? { class: 'dc-com-semelhante' } : s.topicos ? { class: 'dc-topicos' + (s.topicos.formatacao === false ? ' sem-formato' : '') + (s.topicos.primeira ? ' so-primeira' : '') } : null; },
  },
});

/* ---- v0.6.160 (0.7.8b): Estrutura de Tópicos: o nível de cada parágrafo (Título 1 a 9 ou Corpo de Texto), recolher e Mostrar Nível ---- */
/** nível do parágrafo: 1 a 9 (Título) ou 10 (Corpo de Texto). nomes: Map id do estilo => nome */
export function nivelTopico(pPr, nomes) {
  const st = /<w:pStyle w:val="([^"]+)"/.exec(pPr || ''), m = st && /^heading (\d)$/i.exec(nomes.get(st[1]) || '');
  if (m) return Number(m[1]);
  const o = /<w:outlineLvl w:val="(\d)"/.exec(pPr || '');
  return o && Number(o[1]) < 9 ? Number(o[1]) + 1 : 10;
}
function decosTopicos(doc, t) {
  const nomes = t.nomes instanceof Map ? t.nomes : new Map(t.nomes || []), lista = [];
  doc.forEach((n, pos) => { if (n.type.name === 'paragrafo') lista.push({ n, pos, nivel: nivelTopico(n.attrs.pPr, nomes) }); else lista.push({ n, pos, nivel: 10, outro: true }); });
  const rec = new Set(t.recolhidos), out = [];
  let escondeAte = 0; /* nível do Título recolhido que está escondendo os de baixo (0 = nenhum) */
  let pai = 0; /* o nível do último Título (o Corpo de Texto fica recuado embaixo dele) */
  lista.forEach((x, i) => {
    if (escondeAte && x.nivel <= escondeAte) escondeAte = 0;
    const oculto = !!escondeAte || x.nivel > (t.mostrar || 10);
    const temFilhos = x.nivel < 10 && lista[i + 1] && lista[i + 1].nivel > x.nivel;
    if (x.nivel < 10) pai = x.nivel;
    const cls = `dc-top dc-top-${x.nivel < 10 ? 'n' + x.nivel : 'corpo' + (pai ? ' pai-n' + pai : '')}${temFilhos ? ' tem' : ''}${rec.has(x.pos) && temFilhos ? ' recolhido' : ''}${oculto ? ' dc-top-oculto' : ''}`;
    out.push(Decoration.node(x.pos, x.pos + x.n.nodeSize, { class: cls, 'data-top': String(x.nivel) }));
    if (!escondeAte && rec.has(x.pos) && temFilhos) escondeAte = x.nivel;
  });
  return out;
}

/** liga a busca às ações: devolve { procurar, proxima, anterior, substituir, substituirTudo, fechar, estado } */
export function criarBusca(getView) { /* v0.6.277: getView devolve o texto do documento mesmo com o cabeçalho aberto (o Localizar com o cabeçalho aberto derrubava a tela) */
  const st = () => getView().state;
  const est = () => chaveBusca.getState(st()) || { achados: [], atual: -1 };
  const ir = (i) => {
    const v = getView(), s = est();
    if (!s.achados.length) return;
    const a = s.achados[i];
    v.dispatch(v.state.tr.setMeta(chaveBusca, { atual: i }).setSelection(TextSelection.create(v.state.doc, a.de, a.ate)).scrollIntoView());
    /* v0.6.174 (0.8.2c): com o cursor na caixa Localizar, o editor não rolava até o achado (ele só rola quando o foco está no texto);
       agora o achado da vez vem para o meio da tela quando está fora dela */
    try {
      const el = v.dom.querySelector('.dc-achado-atual'), r = el && el.getBoundingClientRect();
      if (r && (r.top < 200 || r.bottom > innerHeight - 40)) el.scrollIntoView({ block: 'center' });
    } catch { /* sem tela */ }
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
      if (a.ilha) { this.proxima(); return false; } /* v0.6.174: link ou campo: troque o texto nele (o Word também não troca dentro do campo) */
      v.dispatch(v.state.tr.insertText(novo, a.de, a.ate));
      const i = indiceDepois(a.de + novo.length, false);
      if (i >= 0 && est().achados.length) ir(i);
      return true;
    },
    substituirTudo(novo) {
      const v = getView(), ac = est().achados.filter((a) => !a.ilha); /* v0.6.174: links e campos ficam como estão */
      if (!ac.length) return 0;
      const tr = v.state.tr;
      for (let i = ac.length - 1; i >= 0; i--) tr.insertText(novo, ac[i].de, ac[i].ate);
      v.dispatch(tr);
      return ac.length;
    },
    fechar() { const v = getView(); v.dispatch(v.state.tr.setMeta(chaveBusca, { q: '', achados: [], atual: -1 })); },
  };
}
