/* Vértice Docs · Documento (v0.6.275, 0.8.71): arrastar a borda da tabela, como no Word. Coluna: a borda de dentro anda e as duas colunas dividem o
   espaço (com Shift, só a da esquerda muda e a tabela cresce); a última borda muda a última coluna. Linha: a borda de baixo muda a altura.
   Com o mouse, é só chegar na borda; com o dedo, pelas alças que aparecem na tabela onde está o cursor (arrastar pela borda atrapalharia rolar). */
import { TextSelection } from 'prosemirror-state';
import * as G from './tabelaGrade.js';
import { AVISO_TORTA } from './comandosTabela.js';
import { noTrPr } from './estilosTabela.js';

const MIN = 170; /* 3 mm: a largura mínima de uma coluna, em twips */
const comSel = (tr, sel) => { const n = tr.doc.content.size; try { return tr.setSelection(TextSelection.between(tr.doc.resolve(Math.min(sel.anchor, n)), tr.doc.resolve(Math.min(sel.head, n)))); } catch { return tr; } };
/** a borda à direita da coluna k anda dx (twips): { tr } ou { aviso } */
export function moverColuna(state, pos, k, dx, soUma = false) {
  const t = state.doc.nodeAt(pos); if (!t || t.type.name !== 'tabela') return {}; const g = G.lerGrade(t); if (!g.ok) return { aviso: AVISO_TORTA }; const n = g.W.length; if (!(k >= 0 && k < n)) return {};
  const dois = k + 1 < n && !soUma; dx = Math.round(Math.max(MIN - g.W[k], dois ? Math.min(dx, g.W[k + 1] - MIN) : Math.min(dx, 31000 - g.W[k]))); if (!dx) return {};
  g.W[k] += dx; if (dois) g.W[k + 1] -= dx; g.gradeMudou = true; for (const c of g.cels) c.mudou = true;
  let cab = t.attrs.cabeca; const total = g.W.reduce((a, b) => a + b, 0); if (/<w:tblW\b[^>]*w:type="dxa"/.test(cab)) cab = cab.replace(/<w:tblW\b[^>]*\/>/, `<w:tblW w:w="${total}" w:type="dxa"/>`); /* o Word grava a largura nova da tabela */
  return { tr: comSel(state.tr.replaceWith(pos, pos + t.nodeSize, G.montarTabela(state.schema, g, { ...t.attrs, cabeca: cab })), state.selection) };
}
/** a linha r fica com pelo menos h twips de altura */
export function mudarLinha(state, pos, r, h) {
  const t = state.doc.nodeAt(pos); if (!t || t.type.name !== 'tabela' || r < 0 || r >= t.childCount) return {}; let p = pos + 1; for (let i = 0; i < r; i++) p += t.child(i).nodeSize; const l = t.child(r), exata = /<w:trHeight\b[^>]*w:hRule="exact"/.test(l.attrs.cabeca || '');
  return { tr: state.tr.setNodeMarkup(p, null, { ...l.attrs, cabeca: noTrPr(l.attrs.cabeca, 'trHeight', `<w:trHeight w:val="${Math.max(20, Math.min(31000, Math.round(h)))}"${exata ? ' w:hRule="exact"' : ''}/>`) }) };
}

/** liga no editor; devolve a função que desliga */
export function ligarArrastarTabela(view, { podeEditar = () => true, aviso = () => {}, comDedo = () => false } = {}) {
  const dom = view.dom, papel = dom.parentNode, doc = dom.ownerDocument, janela = doc.defaultView; let dedo = comDedo(), arr = null, pertoDe = null, pedido = 0;
  const caixa = doc.createElement('div'); caixa.className = 'dc-tab-alcas'; caixa.setAttribute('contenteditable', 'false'); caixa.setAttribute('aria-hidden', 'true'); papel.appendChild(caixa);
  const guia = doc.createElement('div'); guia.className = 'dc-tab-guia'; guia.hidden = true; papel.appendChild(guia);
  const posDa = (tab) => { try { const p = view.posAtDOM(tab, 0), $p = view.state.doc.resolve(p); for (let d = $p.depth; d >= 0; d--) if ($p.node(d).type.name === 'tabela') return $p.before(d); if ($p.nodeAfter && $p.nodeAfter.type.name === 'tabela') return p; } catch { /* a tabela acabou de mudar */ } return null; };
  /** as bordas da tabela na tela: xs[k] = a direita da coluna k; ys[r] = o pé da linha r */
  const medir = (tab) => { const pos = posDa(tab), t = pos != null && view.state.doc.nodeAt(pos); if (!t || t.type.name !== 'tabela') return null; const g = G.lerGrade(t), q = tab.getBoundingClientRect(), total = g.W.reduce((a, b) => a + b, 0) || 1, k = q.width / total, rtl = getComputedStyle(tab).direction === 'rtl'; let x = 0; const linhas = [...tab.rows].filter((r) => r.closest('table') === tab && !r.classList.contains('dc-vao') && !r.classList.contains('dc-cab-rep')); return { tab, pos, g, k, rtl, topo: q.top, base: q.bottom, esq: q.left, dir: q.right, xs: g.W.map((w) => { x += w * k; return rtl ? q.right - x : q.left + x; }), ys: linhas.map((r) => r.getBoundingClientRect().bottom) }; };
  const PERTO = 4;
  function achar(ev) {
    const alvo = ev.target.closest ? ev.target : null; let td = alvo && alvo.closest('.dc-tab-ed td'); if (!td) { const e = doc.elementFromPoint(ev.clientX - PERTO, ev.clientY); td = e && e.closest && dom.contains(e) ? e.closest('.dc-tab-ed td') : null; } if (!td || td.closest('.dc-cab-rep, .dc-forma')) return null;
    const r = td.getBoundingClientRect(), nx = Math.min(Math.abs(ev.clientX - r.right), Math.abs(ev.clientX - r.left)), ny = Math.min(Math.abs(ev.clientY - r.bottom), Math.abs(ev.clientY - r.top)); if (nx > PERTO && ny > 3) return null; const m = medir(td.closest('table')); if (!m) return null;
    if (nx <= PERTO) { const k = m.xs.findIndex((x) => Math.abs(x - ev.clientX) <= PERTO + 1); if (k >= 0) return { tipo: 'coluna', k, m }; } if (ny <= 3) { const l = m.ys.findIndex((y) => Math.abs(y - ev.clientY) <= 4); if (l >= 0) return { tipo: 'linha', k: l, m }; } return null;
  }
  const cursor = (a) => { const c = a ? (a.tipo === 'coluna' ? 'dc-cur-col' : 'dc-cur-lin') : ''; if (pertoDe === c) return; dom.classList.remove('dc-cur-col', 'dc-cur-lin'); if (c) dom.classList.add(c); pertoDe = c; };
  const ocupado = () => /dc-lapis|dc-borracha|dc-tinta-modo|dc-pincel/.test(dom.className + ' ' + papel.className);
  const mostrarGuia = (ev) => { const r = papel.getBoundingClientRect(), k = r.width / (papel.offsetWidth || r.width) || 1; const { tipo, m } = arr; guia.hidden = false; guia.className = 'dc-tab-guia ' + tipo; if (tipo === 'coluna') guia.style.cssText = `left:${(ev.clientX - r.left) / k}px;top:${(m.topo - r.top) / k}px;height:${(m.base - m.topo) / k}px`; else guia.style.cssText = `top:${(ev.clientY - r.top) / k}px;left:${(m.esq - r.left) / k}px;width:${(m.dir - m.esq) / k}px`; };
  function comecar(a, ev, folga = 0) { if (!a.m.g.ok) { aviso(AVISO_TORTA); return; } ev.preventDefault(); ev.stopPropagation(); arr = { ...a, x: ev.clientX, y: ev.clientY, folga, id: ev.pointerId }; doc.addEventListener('pointermove', mover, true); doc.addEventListener('pointerup', soltar, true); doc.addEventListener('pointercancel', largar, true); doc.addEventListener('keydown', esc, true); papel.classList.add('dc-tab-arrasta'); }
  const mover = (ev) => { if (!arr || ev.pointerId !== arr.id) return; ev.preventDefault(); ev.stopPropagation(); arr.andou = arr.andou || Math.abs(ev.clientX - arr.x) + Math.abs(ev.clientY - arr.y) > 2; if (arr.andou) mostrarGuia(ev); };
  const largar = () => { arr = null; guia.hidden = true; papel.classList.remove('dc-tab-arrasta'); doc.removeEventListener('pointermove', mover, true); doc.removeEventListener('pointerup', soltar, true); doc.removeEventListener('pointercancel', largar, true); doc.removeEventListener('keydown', esc, true); redesenhar(); };
  const esc = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); largar(); } };
  function soltar(ev) {
    if (!arr || ev.pointerId !== arr.id) return; const a = arr; ev.preventDefault(); ev.stopPropagation(); largar(); if (!a.andou || !podeEditar()) return;
    const { m } = a, dx = (ev.clientX - a.x) * (m.rtl ? -1 : 1), r = a.tipo === 'coluna' ? moverColuna(view.state, m.pos, a.k, dx / m.k, ev.shiftKey) : mudarLinha(view.state, m.pos, a.k, (m.ys[a.k] - (a.k ? m.ys[a.k - 1] : m.topo) + ev.clientY - a.y) / m.k);
    if (r.aviso) aviso(r.aviso); if (r.tr) view.dispatch(r.tr); redesenhar();
  }
  const descer = (ev) => { const era = dedo; if (ev.pointerType === 'touch') dedo = true; else if (ev.pointerType === 'mouse') dedo = comDedo(); if (era !== dedo) redesenhar(); if (ev.pointerType === 'touch' || ev.button !== 0 || ev.altKey || !podeEditar() || ocupado()) return; const a = achar(ev); if (a) comecar(a, ev); };
  const passar = (ev) => { if (arr || ev.pointerType === 'touch') return; cursor(ev.buttons || !podeEditar() || ocupado() ? null : achar(ev)); };
  const semMouse = (ev) => { if (arr) { ev.preventDefault(); ev.stopPropagation(); } }; /* o mousedown que vem depois não põe o cursor na célula */

  /* as alças do dedo: uma em cada borda de coluna, no alto da tabela do cursor, e uma na borda da linha do cursor */
  function redesenhar() { if (!pedido) pedido = janela.requestAnimationFrame(() => { pedido = 0; desenhar(); }); }
  function desenhar() {
    caixa.textContent = ''; if (!dedo || arr || !podeEditar() || ocupado()) return; let no = null; try { no = view.domAtPos(view.state.selection.from).node; } catch { return; } const el = no && (no.nodeType === 1 ? no : no.parentElement), td = el && el.closest('.dc-tab-ed td'); if (!td || !dom.contains(td)) return; const tab = td.closest('table'), m = medir(tab); if (!m || !m.g.ok) return;
    const r = papel.getBoundingClientRect(), k = r.width / (papel.offsetWidth || r.width) || 1, por = (tipo, i, x, y) => { const b = doc.createElement('span'); b.className = 'dc-tab-alca ' + tipo; b.dataset.k = i; b.dataset.tipo = tipo; b.style.cssText = `left:${(x - r.left) / k}px;top:${(y - r.top) / k}px;transform:translate(-50%,-50%) scale(${1 / k})`; caixa.appendChild(b); };
    m.xs.forEach((x, i) => por('coluna', i, x, m.topo)); const l = m.ys.findIndex((y) => y >= td.getBoundingClientRect().bottom - 2); if (l >= 0) por('linha', l, m.rtl ? m.dir : m.esq, m.ys[l]);
  }
  const naAlca = (ev) => { const b = ev.target.closest && ev.target.closest('.dc-tab-alca'); if (!b) return; let no = null; try { no = view.domAtPos(view.state.selection.from).node; } catch { return; } const el = no.nodeType === 1 ? no : no.parentElement, tab = el && el.closest('table'), m = tab && medir(tab); if (m) comecar({ tipo: b.dataset.tipo, k: +b.dataset.k, m }, ev); };
  caixa.addEventListener('pointerdown', naAlca); dom.addEventListener('pointerdown', descer, true); dom.addEventListener('pointermove', passar); dom.addEventListener('mousedown', semMouse, true); doc.addEventListener('selectionchange', redesenhar); janela.addEventListener('resize', redesenhar); dom.addEventListener('keyup', redesenhar); dom.addEventListener('input', redesenhar);
  const olho = janela.ResizeObserver ? new janela.ResizeObserver(redesenhar) : null; if (olho) olho.observe(dom); redesenhar();
  return () => { largar(); caixa.removeEventListener('pointerdown', naAlca); dom.removeEventListener('pointerdown', descer, true); dom.removeEventListener('pointermove', passar); dom.removeEventListener('mousedown', semMouse, true); doc.removeEventListener('selectionchange', redesenhar); janela.removeEventListener('resize', redesenhar); dom.removeEventListener('keyup', redesenhar); dom.removeEventListener('input', redesenhar); if (olho) olho.disconnect(); if (pedido) janela.cancelAnimationFrame(pedido); caixa.remove(); guia.remove(); };
}
