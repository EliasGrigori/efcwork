/* Vértice Docs · Documento (v0.6.155, 0.7.7b): as tabulações do Word (Esquerda, Centralizada, Direita e Decimal, com preenchimento).
   O navegador só conhece a tabulação de passo fixo; aqui cada Tab do parágrafo com paradas próprias ganha a largura até a parada certa,
   medida depois que o texto está na tela (na folha do editor e na medida das páginas). Posições contadas da margem, como no Word. */
import { Plugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';

let tabPadrao = 35.4; /* 708 twips = 1,25 cm, o padrão do Word */
export const definirTabPadrao = (pt) => { if (pt > 0) tabPadrao = pt; };
export const padraoDoSettings = (xml) => { const m = /<w:defaultTabStop w:val="(\d+)"/.exec(xml || ''); return m ? Number(m[1]) / 20 : 35.4; };

/** a parada depois de x (pt): { pos, tipo, lider } — as paradas próprias apagam as padrão que ficam à esquerda delas */
export function proximaParada(x, f, padrao = tabPadrao) {
  const proprias = (f.tabs || []).filter((t) => t.tipo !== 'bar' && t.tipo !== 'clear');
  if ((f.primeira || 0) < 0 && f.esq > 0) proprias.push({ pos: f.esq, tipo: 'left', lider: 'none', implicita: true });
  proprias.sort((a, b) => a.pos - b.pos);
  const p = proprias.find((t) => t.pos > x + 0.5);
  if (p) return p;
  const ultima = proprias.length ? proprias[proprias.length - 1].pos : 0;
  const base = Math.max(x, ultima);
  return { pos: (Math.floor(base / padrao + 1e-6) + 1) * padrao, tipo: 'left', lider: 'none', padrao: true };
}
/** a largura do Tab: x = onde ele começa; depois = o texto até o próximo Tab (para Direita e Centralizada); ateDecimal = o texto até a vírgula */
export function larguraDoTab(x, f, depois = 0, ateDecimal = 0, padrao = tabPadrao) {
  const t = proximaParada(x, f, padrao);
  const w = t.tipo === 'right' || t.tipo === 'end' ? t.pos - x - depois : t.tipo === 'center' ? t.pos - x - depois / 2 : t.tipo === 'decimal' ? t.pos - x - ateDecimal : t.pos - x;
  return { w: Math.max(0, Math.round(w * 100) / 100), lider: t.lider || 'none', tipo: t.tipo };
}
const LIDER = {
  dot: 'background-image:radial-gradient(circle,currentColor .55px,transparent .75px);background-size:3.6px 3.6px;background-repeat:repeat-x;background-position:0 calc(100% - .28em);',
  hyphen: 'background-image:linear-gradient(90deg,currentColor 55%,transparent 55%);background-size:5px 1px;background-repeat:repeat-x;background-position:0 calc(100% - .45em);',
  underscore: 'background-image:linear-gradient(currentColor,currentColor);background-size:100% .8px;background-repeat:no-repeat;background-position:0 calc(100% - .12em);',
  heavy: 'background-image:linear-gradient(currentColor,currentColor);background-size:100% 1.6px;background-repeat:no-repeat;background-position:0 calc(100% - .12em);',
  middleDot: 'background-image:radial-gradient(circle,currentColor .55px,transparent .75px);background-size:3.6px 3.6px;background-repeat:repeat-x;background-position:0 55%;',
};
export const cssDoTab = (w, lider) => `display:inline-block;width:${w}pt;tab-size:0;white-space:pre;overflow:hidden;vertical-align:baseline;text-decoration:none;${LIDER[lider] || ''}`;
const decimal = (s) => { const m = /\d[,.]/.exec(s); return m ? m.index + 1 : -1; };

/** na medida das páginas (DOM comum): cada Tab vira um pedaço com a largura certa, um depois do outro */
export function ajustarTabsDom(el, f) {
  const doc = el.ownerDocument, tabs = [];
  const tw = doc.createTreeWalker(el, 4); const nos = []; let n; while ((n = tw.nextNode())) if (n.data.includes('\t')) nos.push(n);
  for (const t of nos) {
    const partes = t.data.split('\t'), frag = doc.createDocumentFragment();
    partes.forEach((p, i) => { if (p) frag.appendChild(doc.createTextNode(p)); if (i < partes.length - 1) { const s = doc.createElement('span'); s.className = 'dc-tab'; s.textContent = '\t'; s.style.cssText = cssDoTab(0, 'none'); frag.appendChild(s); tabs.push(s); } });
    t.parentNode.replaceChild(frag, t);
  }
  if (!tabs.length) return;
  const er = el.getBoundingClientRect(), ml = parseFloat(getComputedStyle(el).marginLeft) || 0, origem = er.left - ml;
  tabs.forEach((s, k) => {
    const x = (s.getBoundingClientRect().left - origem) * 0.75;
    const g = doc.createRange(); g.setStartAfter(s); if (tabs[k + 1]) g.setEndBefore(tabs[k + 1]); else g.setEnd(el, el.childNodes.length);
    const texto = g.toString(), depois = g.getBoundingClientRect().width * 0.75;
    let ateDec = depois; const d = decimal(texto);
    if (d > 0) { const g2 = doc.createRange(); g2.setStartAfter(s); let resta = d, achou = false; const tw2 = doc.createTreeWalker(el, 4); let m; while ((m = tw2.nextNode())) { if (!achou) { if (s.contains(m) || !(s.compareDocumentPosition(m) & 4)) continue; } achou = true; if (resta <= m.data.length) { g2.setEnd(m, resta - 1); break; } resta -= m.data.length; } ateDec = g2.getBoundingClientRect().width * 0.75; }
    const r = larguraDoTab(x, f, depois, ateDec);
    s.style.cssText = cssDoTab(r.w, r.lider);
  });
}

/* ---------- no editor: decorações com a largura de cada Tab ---------- */
const CHAVE = new PluginKey('tabsDoc');
export function tabsPlugin(ctx) {
  let voltas = 0, pedido = 0;
  function calcular(view) {
    const E = ctx.E && ctx.E(); if (!E || !view.dom.isConnected) return null;
    definirTabPadrao(padraoDoSettings(ctx.parte && ctx.parte('word/settings.xml')));
    const atual = CHAVE.getState(view.state), ds = [];
    let mudou = false;
    view.state.doc.descendants((par, pos) => {
      if (par.type.name !== 'paragrafo') return true;
      if (!par.textContent.includes('\t')) return false;
      const f = E.paragrafo(par.attrs.pPr, { semNumero: true }).p;
      if (!f.tabs || !f.tabs.length) return false;
      const dom = view.nodeDOM(pos); if (!dom || !dom.getBoundingClientRect) return false;
      const er = dom.getBoundingClientRect(), esc = er.width / (dom.offsetWidth || er.width || 1) || 1, ml = parseFloat(getComputedStyle(dom).marginLeft) || 0, origem = er.left - ml * esc;
      const pt = (px) => px / esc * 0.75;
      const lista = []; par.descendants((t, off) => { if (t.isText) for (let i = 0; i < t.text.length; i++) if (t.text[i] === '\t') lista.push(pos + 1 + off + i); return true; });
      let linha = null, delta = 0;
      lista.forEach((p, k) => {
        const a = view.coordsAtPos(p, 1), b = view.coordsAtPos(p + 1, -1);
        if (linha == null || Math.abs(a.top - linha) > 2) { linha = a.top; delta = 0; }
        const x = pt(a.left - origem) + delta, larg = pt(b.left - a.left);
        const fim = k + 1 < lista.length ? lista[k + 1] : pos + par.nodeSize - 1;
        const c1 = view.coordsAtPos(p + 1, 1), c2 = view.coordsAtPos(fim, -1);
        const depois = Math.abs(c2.top - c1.top) < 2 ? pt(c2.left - c1.left) : 0;
        const txt = view.state.doc.textBetween(p + 1, fim, '', ''), d = decimal(txt);
        const ateDec = d > 0 ? pt(view.coordsAtPos(p + d, -1).left - c1.left) : depois;
        const r = larguraDoTab(x, f, depois, ateDec);
        delta += r.w - larg;
        const velho = atual.find(p, p + 1)[0];
        if (!velho || Math.abs((velho.spec.w || 0) - r.w) > 0.4 || velho.spec.lider !== r.lider) mudou = true;
        ds.push(Decoration.inline(p, p + 1, { class: 'dc-tab', style: cssDoTab(r.w, r.lider) }, { w: r.w, lider: r.lider }));
      });
      return false;
    });
    if (!mudou && ds.length === atual.find().length) return null;
    return DecorationSet.create(view.state.doc, ds);
  }
  return new Plugin({
    key: CHAVE,
    state: { init: () => DecorationSet.empty, apply: (tr, velho) => { const m = tr.getMeta(CHAVE); if (m) return m; return tr.docChanged ? velho.map(tr.mapping, tr.doc) : velho; } },
    props: { decorations: (s) => CHAVE.getState(s) },
    view: (v0) => {
      const agendar = (view) => { cancelAnimationFrame(pedido); pedido = requestAnimationFrame(() => { try { const d = calcular(view); if (d) view.dispatch(view.state.tr.setMeta(CHAVE, d).setMeta('addToHistory', false)); } catch { /* a folha mudou no meio */ } }); };
      agendar(v0);
      return {
        update(view, antes) {
          const meu = CHAVE.getState(view.state) !== CHAVE.getState(antes) && view.state.doc === antes.doc;
          if (!meu) voltas = 0; else if (++voltas > 4) return;
          agendar(view);
        },
        destroy() { cancelAnimationFrame(pedido); },
      };
    },
  });
}
