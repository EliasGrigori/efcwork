/* Vértice Docs · Documento (v0.6.236): recolher Títulos na folha, como no Word: a setinha ao lado do Título esconde o que está embaixo dele até
   o próximo Título do mesmo nível ou acima. O texto escondido sai da conta das folhas (e da impressão, como no Word), mas continua no documento.
   Título com "Recolhido por padrão" (w15:collapsed) já abre recolhido. A setinha de um Título comum vale só enquanto o documento está aberto.
   Ir para um trecho escondido (Localizar, Navegação, Sumário, comentário) abre os Títulos que o escondem. */
import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
import { nivelTopico } from './buscaDoc.js';
import { estilosDoArquivo } from './partesDoc.js';
import { ehDigitacao } from './adiarFolhas.js';

export const chaveRecolher = new PluginKey('recolherTitulos');
const nomesPor = { xml: null, m: null };
const nomesDe = (xml) => { if (nomesPor.xml !== xml || !nomesPor.m) { nomesPor.xml = xml; nomesPor.m = new Map(estilosDoArquivo(xml || '').map((s) => [s.id, s.nome])); } return nomesPor.m; };
const ehPadrao = (pPr) => /<w15:collapsed\b(?![^>]*w:val="(?:0|false|off)")/.test(pPr || '');
const temSecao = (n) => (n.type.name === 'ilhaBloco' ? /^<w:sectPr\b/.test(n.attrs.bruto || '') : /<w:sectPr\b/.test((n.attrs && n.attrs.pPr) || ''));

/** os blocos do documento com o nível, e o que cada Título recolhido esconde: { lista, tem: Set(pos com algo embaixo), esconde: Map(índice → [pos dos Títulos]) } */
export function contas(doc, rec, nomes) {
  const lista = [], tem = new Set(), esconde = new Map();
  doc.forEach((n, pos) => lista.push({ n, pos, nivel: n.type.name === 'paragrafo' ? nivelTopico(n.attrs.pPr, nomes) : 10, secao: temSecao(n) }));
  let abertos = []; /* os Títulos recolhidos que valem aqui */
  lista.forEach((x, i) => {
    if (x.nivel < 10) abertos = abertos.filter((a) => a.nivel < x.nivel);
    if (abertos.length && !x.secao) esconde.set(i, abertos.map((a) => a.pos)); /* a quebra de seção não se esconde: ela muda a página */
    const p = lista[i + 1]; if (x.nivel < 10 && p && p.nivel > x.nivel && !(p.n.type.name === 'ilhaBloco' && p.secao)) { tem.add(x.pos); if (rec.has(x.pos)) abertos.push(x); }
  });
  return { lista, tem, esconde };
}

/** ctx.parte(nome) → o XML da parte; chaveFolhas = a chave do plugin das folhas (a meta dela refaz as folhas) */
export function criarRecolher(ctx, chaveFolhas) {
  const nomes = () => nomesDe(ctx.parte('word/styles.xml'));
  const montar = (doc, rec, padrao) => {
    const k = contas(doc, rec, nomes()), decos = [];
    for (const x of k.lista) if (k.tem.has(x.pos)) {
      const on = rec.has(x.pos);
      decos.push(Decoration.node(x.pos, x.pos + x.n.nodeSize, { class: 'dc-tit' + (on ? ' dc-tit-rec' : '') }), Decoration.widget(x.pos + 1, () => seta(on), { side: -1, key: 'rt' + on, ignoreSelection: true }));
    }
    const ocultos = new Set(); for (const i of k.esconde.keys()) { const x = k.lista[i]; ocultos.add(i); decos.push(Decoration.node(x.pos, x.pos + x.n.nodeSize, { class: 'dc-recolhido' })); }
    return { rec, padrao, ocultos, k, nm: nomes(), decos: decos.length ? criarDecos(doc, decos) : DecorationSet.empty };
  };
  const seta = (on) => { const b = document.createElement('span'); b.className = 'dc-tit-seta'; b.setAttribute('contenteditable', 'false'); b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', String(!on)); b.setAttribute('aria-label', on ? 'Expandir o título' : 'Recolher o título'); b.title = on ? 'Expandir' : 'Recolher'; return b; };
  const padroes = (doc) => { const s = new Set(); doc.forEach((n, p) => { if (n.type.name === 'paragrafo' && ehPadrao(n.attrs.pPr)) s.add(p); }); return s; };
  const levar = (tr, s) => { const out = new Set(); for (const p of s) { const r = tr.mapping.mapResult(p + 1, -1); if (!r.deletedAcross) out.add(r.pos - 1); } return out; };
  const escondida = (st, pos) => { const s = chaveRecolher.getState(st), i = st.doc.resolve(Math.min(pos, st.doc.content.size)).index(0); return s.k.esconde.get(i) || null; };
  /** liga ou desliga: muda(rec: Set) → Set novo */
  const mudar = (v, muda) => {
    const st = v.state, s = chaveRecolher.getState(st), rec = muda(new Set(s.rec)); let tr = st.tr.setMeta(chaveRecolher, { rec }).setMeta(chaveFolhas, true).setMeta('addToHistory', false);
    /* o cursor não pode ficar no texto que vai sumir: vai para o fim do Título que ficou à vista */
    const k = contas(st.doc, rec, nomes()), i = st.selection.$head.index(0), q = k.esconde.get(i);
    if (q) { const p = q[0], n = st.doc.nodeAt(p); tr = tr.setSelection(TextSelection.create(tr.doc, p + n.nodeSize - 1)); }
    v.dispatch(tr); return true;
  };
  const doCursor = (st) => { const s = chaveRecolher.getState(st), $h = st.selection.$head; if (!$h.depth) return null; let a = null; const p = $h.before(1); for (const x of s.k.lista) { if (x.pos > p) break; if (s.k.tem.has(x.pos)) a = x.pos; } return a; };
  const plugin = new Plugin({
    key: chaveRecolher,
    state: {
      init: (_, st) => { const p = padroes(st.doc); return montar(st.doc, new Set(p), p); },
      apply(tr, s, _, novo) {
        const m = tr.getMeta(chaveRecolher); if (m) return montar(novo.doc, m.rec, s.padrao);
        if (!tr.docChanged) return s.nm !== nomes() ? montar(novo.doc, s.rec, s.padrao) : s; /* os estilos mudaram: outro parágrafo pode ter virado Título */
        if (ehDigitacao(tr)) { const d = tr.mapping; return { ...s, rec: levar(tr, s.rec), padrao: levar(tr, s.padrao), k: { ...s.k, tem: new Set([...s.k.tem].map((p) => d.map(p))), lista: s.k.lista.map((x) => ({ ...x, pos: d.map(x.pos) })), esconde: new Map([...s.k.esconde].map(([i, l]) => [i, l.map((p) => d.map(p))])) }, decos: s.decos.map(d, novo.doc) }; }
        const rec = levar(tr, s.rec), antes = levar(tr, s.padrao), agora = padroes(novo.doc); /* marcar "Recolhido por padrão" recolhe na hora; desmarcar abre */
        for (const p of agora) if (!antes.has(p)) rec.add(p); for (const p of antes) if (!agora.has(p)) rec.delete(p);
        return montar(novo.doc, rec, agora);
      },
    },
    appendTransaction(trs, _, st) {
      if (!trs.some((t) => t.selectionSet || t.docChanged)) return null;
      const s = chaveRecolher.getState(st); if (!s.ocultos.size) return null;
      const a = escondida(st, st.selection.from), b = escondida(st, st.selection.to); if (!a || !b) return null;
      const abrir = new Set([...a, ...b]); return st.tr.setMeta(chaveRecolher, { rec: new Set([...s.rec].filter((p) => !abrir.has(p))) }).setMeta(chaveFolhas, true).setMeta('addToHistory', false);
    },
    props: {
      decorations: (st) => chaveRecolher.getState(st).decos,
      handleDOMEvents: {
        mousedown(v, ev) {
          const b = ev.target && ev.target.closest && ev.target.closest('.dc-tit-seta'); if (!b || ev.button) return false;
          ev.preventDefault(); const p = v.posAtDOM(b.parentElement, 0) - 1; mudar(v, (r) => { if (r.has(p)) r.delete(p); else r.add(p); return r; }); return true;
        },
      },
    },
  });
  const comandos = {
    'titulos.recolher': (v) => { const p = doCursor(v.state); return p == null ? true : mudar(v, (r) => r.add(p)); },
    'titulos.expandir': (v) => { const p = doCursor(v.state); return p == null ? true : mudar(v, (r) => { r.delete(p); return r; }); },
    'titulos.recolherTodos': (v) => mudar(v, () => new Set(chaveRecolher.getState(v.state).k.tem)),
    'titulos.expandirTodos': (v) => mudar(v, () => new Set()),
  };
  return { plugin, comandos, ocultos: (st) => { const s = chaveRecolher.getState(st); return s && s.ocultos.size ? s.ocultos : null; } };
}
/** para o menu: { recolhido, algum, todos } ou null se o cursor não está num Título com texto embaixo (algum = há Títulos no documento) */
export function situacaoDoTitulo(st) {
  const s = chaveRecolher.getState(st); if (!s || !s.k.tem.size) return null;
  const p = st.selection.$head.depth ? st.selection.$head.before(1) : -1; return { noTitulo: s.k.tem.has(p), recolhido: s.rec.has(p), algum: [...s.k.tem].some((q) => s.rec.has(q)), todos: [...s.k.tem].every((q) => s.rec.has(q)) };
}
