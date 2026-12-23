/* Vértice Docs · Documento (v0.6.165, 0.8.0a): escrever dentro da equação, como no Word. Carrega só ao escolher a primeira equação.
   Um cursor próprio anda pelas linhas da árvore (equacaoModelo.js): setas (para cima e para baixo trocam de lugar na fração, no
   índice, no limite e na matriz), Home, End, Shift para escolher, Backspace (o 1.º escolhe a estrutura, o 2.º apaga), Delete,
   Enter e Esc saem. As letras chegam por um campo escondido (serve ao teclado do celular). Cada mudança grava o XML da equação
   no nó (desfaz com Ctrl+Z, como o resto do texto). Também: Inserir Nova Equação, modelos, símbolos, Em Linha e Exibição,
   Justificação e os comandos de estrutura (menu com o botão direito ou o botão da caixa). */
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { undo, redo } from 'prosemirror-history';
import * as M from './equacaoModelo.js';
import { marcarAtiva, estadoEq, formatoEq } from './equacaoVista.js';
import { linear, montar, temMontagem } from './equacaoLinear.js'; /* v0.6.166 */

let S = null; /* { view, getPos, dom, doc, ctx, eq, c, sel, marca, cur, ta, btn, camada } */
let cursorPedido = null; /* onde o cursor fica ao abrir a equação que acabou de entrar */
const SETA = '<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const sessao = () => S;
const noDaVista = () => (S ? S.view.state.doc.nodeAt(S.getPos()) : null);

/* ---------- abrir e fechar ---------- */
export function abrir({ view, getPos, dom, doc, clique, ctx }) {
  if (S && S.dom === dom) { if (clique) clicar(dom, { clientX: clique.x, clientY: clique.y, shiftKey: clique.shift, preventDefault() {} }); return; }
  fechar();
  const node = view.state.doc.nodeAt(getPos());
  if (!node || !M.ehEquacaoXml(node.attrs.bruto)) return;
  const eq = M.lerEquacao(node.attrs.bruto);
  S = { view, getPos, dom, doc, ctx, eq, c: M.fim(eq), sel: null, marca: null };
  marcarAtiva(dom);
  const cur = doc.createElement('span'); cur.className = 'dc-eq-cursor'; cur.setAttribute('aria-hidden', 'true');
  const camada = doc.createElement('span'); camada.className = 'dc-eq-camada'; camada.setAttribute('aria-hidden', 'true');
  const ta = doc.createElement('textarea'); ta.className = 'dc-eq-entrada'; ta.setAttribute('aria-label', 'Escrever na equação'); ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocomplete', 'off'); ta.spellcheck = false; ta.rows = 1;
  const btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'dc-eq-menu'; btn.title = 'Opções da equação'; btn.setAttribute('aria-label', 'Opções da equação'); btn.innerHTML = SETA;
  btn.addEventListener('mousedown', (ev) => { ev.preventDefault(); ev.stopPropagation(); const r = btn.getBoundingClientRect(); menu(dom, { x: r.left, y: r.bottom + 2 }); });
  ta.addEventListener('keydown', tecla);
  ta.addEventListener('input', () => { if (!ta.composing) entrada(); });
  ta.addEventListener('compositionstart', () => { ta.composing = true; });
  ta.addEventListener('compositionend', () => { ta.composing = false; entrada(); });
  dom.append(camada, cur, btn);
  doc.body.appendChild(ta); /* fora do editor: assim o ProseMirror não lê a seleção do campo escondido */
  /* se o foco voltou para o texto (ou ficou num botão da faixa) com a equação ainda escolhida, a tecla é da equação
     (senão o ProseMirror trocaria a equação pela letra) */
  const desvio = (ev) => {
    if (!S || ev.target === S.ta || !(view.state.selection instanceof NodeSelection) || view.nodeDOM(view.state.selection.from) !== dom) return;
    const t = ev.target;
    if (t !== doc.body && !view.dom.contains(t) && !(t.closest && t.closest('.ribbon'))) return;
    if (ev.key === 'Tab' && !view.dom.contains(t)) return;
    if (ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { ev.preventDefault(); ev.stopPropagation(); focar(); S.ta.value = ev.key; entrada(); return; }
    if (/^(Arrow|Home|End|Backspace|Delete|Enter|Escape|Tab)/.test(ev.key) || ((ev.ctrlKey || ev.metaKey) && /^[zZyYaA]$/.test(ev.key))) { focar(); tecla(ev); }
  };
  doc.addEventListener('keydown', desvio, true);
  Object.assign(S, { cur, ta, btn, camada, desvio });
  if (cursorPedido && M.cursorValido(eq, cursorPedido)) S.c = cursorPedido;
  else if (clique) S.c = acharPorPonto(clique.x, clique.y) || S.c;
  cursorPedido = null;
  desenhar(); focar();
}
export function fechar() {
  if (!S) return;
  estadoEq.normal = false; estadoEq.numerada = false;
  for (const e of [S.cur, S.ta, S.btn, S.camada]) if (e) e.remove();
  if (S.desvio) S.doc.removeEventListener('keydown', S.desvio, true);
  S = null; marcarAtiva(null);
}
/** a equação deixou de estar escolhida? (o ProseMirror troca a seleção pela mesma depois de cada mudança: espera o fim) */
export function talvezFechar(dom) {
  setTimeout(() => {
    if (!S || S.dom !== dom) return;
    const sel = S.view.state.selection;
    if (sel instanceof NodeSelection && S.view.nodeDOM(sel.from) === dom && dom.isConnected) return;
    fechar();
  }, 0);
}
/** desfazer, refazer ou outra mudança de fora trocou o XML: lê de novo */
export function mudouDeFora(dom, bruto) {
  if (!S || S.dom !== dom) return;
  if (bruto !== M.gravarEquacao(S.eq)) { S.eq = M.lerEquacao(bruto); if (!M.cursorValido(S.eq, S.c)) S.c = M.fim(S.eq); S.sel = null; S.marca = null; }
  desenhar();
}
const focar = () => { if (S) S.ta.focus({ preventScroll: true }); };
export const focarSessao = () => { if (S) { focar(); desenhar(); } };
/** sai da equação: o cursor do texto fica antes ou depois dela */
function sair(lado) {
  const { view, getPos } = S, pos = getPos(), node = view.state.doc.nodeAt(pos);
  fechar();
  if (!node) return;
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, lado === 'antes' ? pos : pos + node.nodeSize)));
  view.focus();
}

/** v0.6.230 (Grok 166.5): depois da equação em exibição, o que vem vai no parágrafo de baixo (ela fica sozinha no dela, como no Word) */
function linhaNova(view) {
  const { $from, empty } = view.state.selection;
  if (!empty || $from.parent.type.name !== 'paragrafo') return false;
  view.dispatch(view.state.tr.split($from.pos, 1, [{ type: $from.parent.type, attrs: { ...$from.parent.attrs, bruto: '', assin: '', abre: '<w:p>' } }]).scrollIntoView());
  return true;
}

/* ---------- gravar ---------- */
function aplicar(eq2, c2, sel2 = null) {
  const pos = S.getPos(), node = noDaVista();
  if (!node) return;
  S.eq = eq2; S.c = c2; S.sel = sel2; S.marca = null;
  const bruto = M.gravarEquacao(eq2);
  if (bruto !== node.attrs.bruto) {
    let tr = S.view.state.tr.setNodeMarkup(pos, null, { ...node.attrs, bruto, nome: eq2.para ? 'm:oMathPara' : 'm:oMath', texto: M.textoDaEquacao(eq2) });
    tr = tr.setSelection(NodeSelection.create(tr.doc, pos));
    S.view.dispatch(tr);
  }
  if (S) desenhar();
}

/* ---------- onde está o cursor na tela ---------- */
function itensDaLinha(k) {
  const l = [...S.dom.querySelectorAll(`[data-p="${k}"]`)];
  l.sort((a, b) => +a.dataset.i - +b.dataset.i);
  return l;
}
function rectCursor(c = S.c) {
  const k = M.chave(c.p), linha = S.dom.querySelector(`[data-r="${k}"]`);
  if (!linha) return null;
  const rr = linha.getBoundingClientRect(), itens = itensDaLinha(k);
  let x;
  if (!itens.length) { const ph = linha.querySelector('[data-ph]'); x = ph ? ph.getBoundingClientRect().left + 1 : rr.left + 1; } else if (c.i < itens.length) x = itens[c.i].getBoundingClientRect().left; else x = itens[itens.length - 1].getBoundingClientRect().right;
  return { x, top: rr.top, h: Math.max(rr.height, 8) };
}
function escala() { const b = S.dom.getBoundingClientRect(); return { b, k: S.dom.offsetWidth ? b.width / S.dom.offsetWidth : 1 }; }
function desenhar() {
  if (!S) return;
  estadoEq.numerada = !!numeroDe(S.eq);
  const { b, k } = escala(), r = rectCursor();
  if (r) { const x = (r.x - b.left) / k, y = (r.top - b.top) / k; S.cur.style.cssText = `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;height:${(r.h / k).toFixed(1)}px`; S.ta.style.left = r.x + 'px'; S.ta.style.top = r.top + 'px'; }
  S.cur.hidden = !r || !!(S.sel && S.sel.a !== S.sel.b);
  S.camada.textContent = '';
  const marcar = (el) => { const q = el.getBoundingClientRect(), s = S.doc.createElement('span'); s.className = 'dc-eq-real'; s.style.cssText = `left:${(q.left - b.left) / k}px;top:${(q.top - b.top) / k}px;width:${q.width / k}px;height:${q.height / k}px`; S.camada.appendChild(s); };
  if (S.sel && S.sel.a !== S.sel.b) { const its = itensDaLinha(M.chave(S.sel.p)); for (let i = Math.min(S.sel.a, S.sel.b); i < Math.max(S.sel.a, S.sel.b); i++) if (its[i]) marcar(its[i]); }
  if (S.marca) { const e = itensDaLinha(M.chave(S.marca.p))[S.marca.j]; if (e) marcar(e); }
  const m = S.dom.querySelector('.dc-eq math:last-of-type') || S.dom;
  const q = m.getBoundingClientRect();
  S.btn.style.left = ((q.right - b.left) / k + 2).toFixed(1) + 'px'; S.btn.style.top = ((q.top - b.top) / k).toFixed(1) + 'px';
}
/** o cursor mais perto do ponto (x, y) da tela */
function acharPorPonto(x, y) {
  let melhor = null;
  for (const el of S.dom.querySelectorAll('[data-i],[data-ph]')) {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) continue;
    const dy = y < r.top ? r.top - y : y > r.bottom ? y - r.bottom : 0, dx = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
    let fundo = 0;
    for (let p = el.parentElement; p && p !== S.dom; p = p.parentElement) if (p.hasAttribute('data-i')) fundo++;
    const nota = dy * 3 + dx - fundo * 0.01;
    if (!melhor || nota < melhor.nota) melhor = { nota, el, r };
  }
  if (!melhor) return null;
  const { el, r } = melhor;
  if (el.hasAttribute('data-ph')) return { p: M.deChave(el.dataset.ph), i: 0 };
  const c = { p: M.deChave(el.dataset.p), i: +el.dataset.i + (x > r.left + r.width / 2 ? 1 : 0) };
  return M.cursorValido(S.eq, c) ? c : null;
}
export function clicar(dom, ev) {
  if (!S || S.dom !== dom) return;
  if (ev.target && ev.target.closest && ev.target.closest('.dc-eq-menu')) return;
  ev.preventDefault();
  const c = acharPorPonto(ev.clientX, ev.clientY);
  if (c) {
    if (ev.shiftKey && M.chave(c.p) === M.chave(S.c.p)) S.sel = { p: c.p, a: S.sel ? S.sel.a : S.c.i, b: c.i };
    else S.sel = null;
    S.c = c; S.marca = null;
  }
  desenhar(); focar();
}

/* ---------- teclado ---------- */
function andar(f) { S.sel = null; S.marca = null; f(); desenhar(); }
function estender(d) {
  const row = M.linhaEm(S.eq, S.c.p), a = S.sel && M.chave(S.sel.p) === M.chave(S.c.p) ? S.sel.a : S.c.i;
  const i = d === 'ini' ? 0 : d === 'fim' ? row.length : Math.max(0, Math.min(row.length, S.c.i + d));
  S.c = { p: S.c.p, i }; S.sel = { p: S.c.p, a, b: i }; S.marca = null; desenhar();
}
function vertical(d) {
  const alvo = M.vizinhoVertical(S.eq, S.c.p, d);
  if (!alvo) return;
  const r = rectCursor(), x = r ? r.x : 0, row = M.linhaEm(S.eq, alvo);
  let melhor = 0, dist = Infinity;
  for (let i = 0; i <= row.length; i++) { const q = rectCursor({ p: alvo, i }); if (q && Math.abs(q.x - x) < dist) { dist = Math.abs(q.x - x); melhor = i; } }
  andar(() => { S.c = { p: alvo, i: melhor }; });
}
const temEscolha = () => S.sel && S.sel.a !== S.sel.b;
function apagarEscolha() { const { p, a, b } = S.sel; const r = M.apagarTrecho(S.eq, p, Math.min(a, b), Math.max(a, b)); aplicar(r.eq, r.c); }
function apagar(paraTras) {
  if (temEscolha()) return apagarEscolha();
  const row = M.linhaEm(S.eq, S.c.p), j = paraTras ? S.c.i - 1 : S.c.i, it = row[j];
  if (it) {
    if (it.k === 's' && !(S.marca && M.chave(S.marca.p) === M.chave(S.c.p) && S.marca.j === j) && !M.vazia(it)) { S.marca = { p: S.c.p, j }; desenhar(); return; }
    const r = M.apagarTrecho(S.eq, S.c.p, j, j + 1); return aplicar(r.eq, r.c);
  }
  /* no começo (ou no fim) de um lugar: estrutura vazia some; senão, vai para o lugar vizinho ou para fora */
  const v = M.estruturaEmVolta(S.c);
  if (!v) return;
  const s = M.linhaEm(S.eq, v.p)[v.j];
  if (M.vazia(s)) { const r = M.apagarTrecho(S.eq, v.p, v.j, v.j + 1); return aplicar(r.eq, r.c); }
  andar(() => { S.c = (paraTras ? M.esquerda : M.direita)(S.eq, S.c) || S.c; });
}
function tecla(ev) {
  const k = ev.key, mod = ev.ctrlKey || ev.metaKey;
  if (mod && /^[zZ]$/.test(k)) { ev.preventDefault(); ev.stopPropagation(); (ev.shiftKey ? redo : undo)(S.view.state, S.view.dispatch); return; }
  if (mod && /^[yY]$/.test(k)) { ev.preventDefault(); ev.stopPropagation(); redo(S.view.state, S.view.dispatch); return; }
  if (mod && /^[aA]$/.test(k)) { ev.preventDefault(); const n = S.eq.maths[0].row.length; S.c = { p: [0], i: n }; S.sel = { p: [0], a: 0, b: n }; desenhar(); return; }
  if (mod || ev.altKey) return;
  const fora = (f) => { ev.preventDefault(); ev.stopPropagation(); f(); };
  switch (k) {
    case 'ArrowRight': return fora(() => (ev.shiftKey ? estender(1) : temEscolha() ? andar(() => { S.c = { p: S.sel.p, i: Math.max(S.sel.a, S.sel.b) }; }) : (() => { const c = M.direita(S.eq, S.c); if (c) andar(() => { S.c = c; }); else sair('depois'); })()));
    case 'ArrowLeft': return fora(() => (ev.shiftKey ? estender(-1) : temEscolha() ? andar(() => { S.c = { p: S.sel.p, i: Math.min(S.sel.a, S.sel.b) }; }) : (() => { const c = M.esquerda(S.eq, S.c); if (c) andar(() => { S.c = c; }); else sair('antes'); })()));
    case 'ArrowUp': return fora(() => vertical(-1));
    case 'ArrowDown': return fora(() => vertical(1));
    case 'Home': return fora(() => (ev.shiftKey ? estender('ini') : andar(() => { S.c = { p: S.c.p, i: 0 }; })));
    case 'End': return fora(() => (ev.shiftKey ? estender('fim') : andar(() => { S.c = { p: S.c.p, i: M.linhaEm(S.eq, S.c.p).length }; })));
    case 'Backspace': return fora(() => apagar(true));
    case 'Delete': return fora(() => apagar(false));
    case 'Enter': return fora(() => { montarAqui(); numerarPeloJogoDaVelha(); const v = S.view, exib = S.eq.para; sair('depois'); if (exib) linhaNova(v); });
    case 'Escape': return fora(() => sair('depois'));
    case 'Tab': return fora(() => {});
    default:
  }
}
/* o Word troca o hífen pelo sinal de menos dentro da equação; o espaço monta o que foi escrito em formato linear (a/b, x^2, \\alpha;
   no LaTeX \\frac{a}{b}) e não fica guardado. Com Texto Normal ligado, tudo entra como texto comum, espaço inclusive */
const TROCA = { '-': '−', '*': '∗' };
const comNormal = (r, sim) => { const sem = r.replace(/<m:nor\/>/g, '').replace('<m:rPr></m:rPr>', ''); return sim ? (/<m:rPr>/.test(sem) ? sem.replace('<m:rPr>', '<m:rPr><m:nor/>') : '<m:rPr><m:nor/></m:rPr>' + sem) : sem; };
function entrada() {
  const t = S.ta.value; S.ta.value = '';
  let r = M.formatoPara(S.eq, S.c);
  const normal = estadoEq.normal;
  r = comNormal(r, normal);
  for (const c0 of [...t]) {
    if (c0 === '\n' || c0 === '\r') continue;
    if (c0 === ' ' && !normal) { montarAqui(); continue; }
    const c = normal ? c0 : TROCA[c0] || c0;
    const x = M.inserirItens(S.eq, S.c, [{ k: 'c', c, r }], temEscolha() ? S.sel : null);
    aplicar(x.eq, x.c);
  }
}
/** monta (como o Word ao digitar o espaço) o trecho linear que está antes do cursor; devolve true se mudou algo */
function montarAqui() {
  const row = M.linhaEm(S.eq, S.c.p), fmt = formatoEq();
  let de = S.c.i;
  while (de > 0 && row[de - 1].k === 'c' && !/<m:nor\b/.test(row[de - 1].r)) de--;
  if (fmt === 'unicode' && de > 0 && row[de - 1].k === 's' && de < S.c.i && '/⁄∕¦^_┬┴'.includes(row[de].c)) de--;
  if (de === S.c.i) return false;
  const trecho = row.slice(de, S.c.i), texto = trecho.every((x) => x.k === 'c') ? trecho.map((x) => x.c).join('') : linear(trecho, fmt); /* o que foi digitado vai como está (no LaTeX as chaves contam) */
  if (!temMontagem(texto, fmt)) return false;
  const itens = montar(texto, fmt, M.formatoPara(S.eq, S.c));
  if (M.gravarLinha(itens) === M.gravarLinha(trecho)) return false;
  const eq2 = M.comLinha(S.eq, S.c.p, [...row.slice(0, de), ...itens, ...row.slice(S.c.i)]);
  aplicar(eq2, { p: S.c.p, i: de + itens.length });
  return true;
}

/* ---------- inserir ---------- */
/** o formato dos caracteres novos tirado do trecho onde está o cursor (tamanho e cor), com a letra de matemática */
function formatoDoTrecho(rPr) {
  const cor = /<w:color\b[^>]*\/>/.exec(rPr || ''), sz = /<w:sz\b[^>]*\/>/.exec(rPr || '');
  return `<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>${cor ? cor[0] : ''}${sz ? sz[0] : ''}</w:rPr>`;
}
const comFormato = (row, r) => row.map((it) => (it.k === 'c' ? { ...it, r: it.r.replace(M.R_PADRAO, r) } : it.k === 's' ? { ...it, a: it.a.map((l) => ({ ...l, row: comFormato(l.row, r) })) } : it));
const ehEq = (n) => n && n.attrs && M.ehEquacaoXml(n.attrs.bruto);
/** a equação escolhida no texto (sessão aberta ou NodeSelection numa equação) */
export function escolhida(view) {
  const s = view.state.selection;
  return s instanceof NodeSelection && ehEq(s.node) ? { pos: s.from, node: s.node } : null;
}
/** Inserir Nova Equação (com itens: um modelo). Parágrafo vazio = equação em exibição; no meio do texto = em linha, como no Word */
export function inserirNova(view, ctx, itens = [], opc = {}) {
  if (!view.editable) return false;
  if (S && S.view === view) sair('depois');
  const st = view.state;
  let tr = st.tr;
  if (tr.selection instanceof NodeSelection) tr = tr.setSelection(TextSelection.near(tr.doc.resolve(tr.selection.to)));
  { const $p = tr.selection.$from, a = $p.nodeBefore; if (tr.selection.empty && ehEq(a) && /^<m:oMathPara/.test(a.attrs.bruto) && $p.parentOffset === $p.parent.content.size) tr = tr.split($p.pos, 1, [{ type: $p.parent.type, attrs: { ...$p.parent.attrs, bruto: '', assin: '', abre: '<w:p>' } }]); } /* v0.6.230 (Grok 166.5) */
  const $f = tr.selection.$from, par = $f.parent;
  if (!par.inlineContent) return false;
  const f = $f.marks().find((m) => m.type.name === 'formato'), r = formatoDoTrecho(f ? f.attrs.rPr : '');
  const para = opc.exibir != null ? opc.exibir : par.content.size === 0;
  const vazia = para ? { para: true, paraAbre: `<m:oMathPara xmlns:m="${M.NS_M}">`, paraPr: '', maths: [{ abre: '<m:oMath>', row: [] }] } : { para: false, paraAbre: '', paraPr: '', maths: [{ abre: `<m:oMath xmlns:m="${M.NS_M}">`, row: [] }] };
  const x = M.inserirItens(vazia, M.inicio(), comFormato(itens, r));
  const node = st.schema.nodes.ilhaInline.create({ bruto: M.gravarEquacao(x.eq), nome: para ? 'm:oMathPara' : 'm:oMath', texto: M.textoDaEquacao(x.eq) });
  const pos = tr.selection.from;
  tr = tr.replaceSelectionWith(node, false);
  tr = tr.setSelection(NodeSelection.create(tr.doc, pos));
  cursorPedido = x.eq.maths[0].row.length && x.c.p.length > 1 ? x.c : itens.length ? M.fim(x.eq) : M.inicio();
  view.dispatch(tr.scrollIntoView());
  import('./fontesDoc.js').then((F) => F.garantirFonteMat && F.garantirFonteMat()).then((nova) => { if (nova && ctx && ctx.refazer) ctx.refazer(); }).catch(() => null);
  return true;
}
/** um modelo (estrutura, símbolo): dentro da equação aberta, no cursor; fora, numa equação nova */
export function inserirItens(view, ctx, itens) {
  if (S && S.view === view) { const x = M.inserirItens(S.eq, S.c, comFormato(itens, M.formatoPara(S.eq, S.c)), temEscolha() ? S.sel : null); aplicar(x.eq, x.c); focar(); return true; }
  return inserirNova(view, ctx, itens);
}

/* ---------- Em Linha, Exibição e Justificação ---------- */
function trocarNo(view, pos, node, eq2, extraTr) {
  let tr = view.state.tr.setNodeMarkup(pos, null, { ...node.attrs, bruto: M.gravarEquacao(eq2), nome: eq2.para ? 'm:oMathPara' : 'm:oMath', texto: M.textoDaEquacao(eq2) });
  let p = pos;
  if (extraTr) p = extraTr(tr, pos);
  tr = tr.setSelection(NodeSelection.create(tr.doc, p));
  if (S) S.eq = eq2;
  view.dispatch(tr);
  if (S) { S.c = M.cursorValido(eq2, S.c) ? S.c : M.fim(eq2); desenhar(); focar(); }
}
/** Alterar para Exibição (a equação vai para um parágrafo só dela) ou para Em Linha */
export function alternarExibicao(view) {
  const e = escolhida(view);
  if (!e || !view.editable) return false;
  const eq = S ? S.eq : M.lerEquacao(e.node.attrs.bruto), exibir = !eq.para, eq2 = M.comExibicao(eq, exibir);
  trocarNo(view, e.pos, e.node, eq2, exibir ? (tr, pos) => {
    /* com texto em volta, o parágrafo divide: o texto de depois e o de antes ficam em parágrafos próprios, novos para o Word */
    const $p = tr.doc.resolve(pos), par = $p.parent, ini = $p.start(), fim = $p.end(), novo = [{ type: par.type, attrs: { ...par.attrs, bruto: '', assin: '', abre: '<w:p>' } }];
    if (pos + 1 < fim) tr.split(pos + 1, 1, novo);
    if (pos > ini) { tr.split(pos, 1, novo); return pos + 2; }
    return pos;
  } : null);
  return true;
}
export function justificar(view, jc) {
  const e = escolhida(view);
  if (!e || !view.editable) return false;
  const eq = S ? S.eq : M.lerEquacao(e.node.attrs.bruto);
  if (!eq.para) return false;
  trocarNo(view, e.pos, e.node, M.comJustificacao(eq, jc));
  return true;
}
export function estado(view) {
  const e = escolhida(view);
  if (!e) return null;
  const eq = S && S.view === view ? S.eq : M.lerEquacao(e.node.attrs.bruto);
  return { para: eq.para, jc: M.justificacao(eq) };
}

/* ---------- comandos de estrutura ---------- */
const NOME_REMOVER = { 'm:sSup': 'Remover Sobrescrito', 'm:sSub': 'Remover Subscrito', 'm:sPre': 'Remover Índices', 'm:rad': 'Remover Radical', 'm:nary': 'Remover Operador', 'm:d': 'Remover Delimitadores', 'm:acc': 'Remover Destaque', 'm:bar': 'Remover Barra', 'm:groupChr': 'Remover Caractere de Agrupamento', 'm:borderBox': 'Remover Caixa', 'm:box': 'Remover Caixa', 'm:func': 'Remover Função', 'm:limLow': 'Remover Limite', 'm:limUpp': 'Remover Limite', 'm:phant': 'Remover Fantasma', 'm:f': 'Remover Fração' };
const TIPOS_FRACAO = [['bar', 'Fração Empilhada'], ['skw', 'Fração Inclinada'], ['lin', 'Fração Linear'], ['noBar', 'Fração Sem Barra']];
function alvoDaEstrutura() {
  if (S.marca) return { p: S.marca.p, j: S.marca.j, a: null };
  return M.estruturaEmVolta(S.c);
}
function comandosDe(s, a) {
  const A = (id, nome, extra = {}) => ({ id: 'equacao.acao|' + id, nome, ...extra });
  const l = [];
  if (s.tag === 'm:f') { const t = M.propDe(s, 'm:type', 'bar'); TIPOS_FRACAO.forEach(([v, n]) => l.push(A('fr:' + v, 'Alterar para ' + n, { marcado: t === v }))); }
  if (s.tag === 'm:sSubSup') l.push(A('semSub', 'Remover Subscrito'), A('semSup', 'Remover Sobrescrito'));
  if (s.tag === 'm:rad') l.push(A('grau', M.propDe(s, 'm:degHide', '0') === '1' ? 'Mostrar Grau' : 'Ocultar Grau'));
  if (s.tag === 'm:nary') l.push(A('limInf', M.propDe(s, 'm:subHide', '0') === '1' ? 'Mostrar Limite Inferior' : 'Ocultar Limite Inferior'), A('limSup', M.propDe(s, 'm:supHide', '0') === '1' ? 'Mostrar Limite Superior' : 'Ocultar Limite Superior'), A('limLoc', 'Alterar a Posição dos Limites'));
  if (s.tag === 'm:d') {
    l.push(A('argAntes', 'Inserir Argumento Antes'), A('argDepois', 'Inserir Argumento Depois'));
    if (s.a.length > 1) l.push(A('argExcluir', 'Excluir Argumento'));
    l.push(A('abre', M.propDe(s, 'm:begChr', '(') === '' ? 'Mostrar Delimitador de Abertura' : 'Ocultar Delimitador de Abertura'), A('fecha', M.propDe(s, 'm:endChr', ')') === '' ? 'Mostrar Delimitador de Fechamento' : 'Ocultar Delimitador de Fechamento'));
  }
  if (s.tag === 'm:m') {
    l.push(A('linAcima', 'Inserir Linha Acima'), A('linAbaixo', 'Inserir Linha Abaixo'), A('colAntes', 'Inserir Coluna Antes'), A('colDepois', 'Inserir Coluna Depois'));
    if ((s.filas || [1]).length > 1) l.push(A('linExcluir', 'Excluir Linha'));
    if (((s.filas && s.filas[0]) || s.a.length) > 1) l.push(A('colExcluir', 'Excluir Coluna'));
  }
  if (s.tag === 'm:eqArr') { l.push(A('eqAntes', 'Inserir Equação Antes'), A('eqDepois', 'Inserir Equação Depois')); if (s.a.length > 1) l.push(A('eqExcluir', 'Excluir Equação')); }
  if (NOME_REMOVER[s.tag]) l.push(A('remover', NOME_REMOVER[s.tag]));
  return l;
}
/** as linhas do menu da equação (Em Linha/Exibição, Justificação e os comandos da estrutura do cursor) */
export function itensDoMenu() {
  if (!S) return [];
  const eq = S.eq, l = [{ id: 'equacao.converter|atualProf', nome: 'Profissional' }, { id: 'equacao.converter|atualLin', nome: 'Linear' }, { id: 'equacao.exibicao', nome: eq.para ? 'Alterar para Em Linha' : 'Alterar para Exibição' }];
  if (eq.para) l.push({ id: 'equacao.numero', nome: numeroDe(eq) ? 'Remover Número da Equação' : 'Número da Equação' }); /* v0.6.166 */
  if (eq.para) { l.push({ sep: true, nome: 'Justificação' }); [['left', 'Esquerda'], ['right', 'Direita'], ['center', 'Centralizado'], ['centerGroup', 'Centralizado como Grupo']].forEach(([v, n]) => l.push({ id: 'equacao.justificar|' + v, nome: n, marcado: M.justificacao(eq) === v })); }
  const v = alvoDaEstrutura();
  if (v) { const s = M.linhaEm(eq, v.p)[v.j], cs = comandosDe(s, v.a); if (cs.length) l.push({ sep: true, nome: 'Estrutura' }, ...cs); }
  return l;
}
export function menu(dom, pt) {
  if (!S || S.dom !== dom || !S.ctx || !S.ctx.aoJanela) return;
  if (!pt) { const r = S.cur.getBoundingClientRect(); pt = { x: r.left, y: r.bottom + 4 }; }
  S.ctx.aoJanela('menuEquacao', { x: pt.x, y: pt.y, itens: itensDoMenu() });
}
const lugarVazio = () => ({ tag: 'm:e', abre: '<m:e>', pr: '', row: [] });
function matriz(s, a, op) {
  const filas = s.filas || [s.a.length], rows = [];
  let q = 0;
  for (const n of filas) { rows.push(s.a.slice(q, q + n)); q += n; }
  let r = 0, k = a == null ? 0 : a;
  while (r < rows.length - 1 && k >= rows[r].length) { k -= rows[r].length; r++; }
  const cols = Math.max(...rows.map((x) => x.length));
  if (op === 'linAcima' || op === 'linAbaixo') rows.splice(op === 'linAcima' ? r : r + 1, 0, Array.from({ length: cols }, lugarVazio));
  if (op === 'colAntes' || op === 'colDepois') rows.forEach((x) => x.splice(op === 'colAntes' ? k : k + 1, 0, lugarVazio()));
  if (op === 'linExcluir' && rows.length > 1) rows.splice(r, 1);
  if (op === 'colExcluir' && cols > 1) rows.forEach((x) => x.splice(Math.min(k, x.length - 1), 1));
  const nc = Math.max(...rows.map((x) => x.length));
  return { ...s, a: rows.flat(), filas: rows.map((x) => x.length), pr: (s.pr || '').replace(/<m:count m:val="\d+"\/>/, `<m:count m:val="${nc}"/>`) };
}
export function acao(view, id) {
  if (!S || S.view !== view) return false;
  const v = alvoDaEstrutura();
  if (!v) return false;
  const eq = S.eq, s = M.linhaEm(eq, v.p)[v.j], a = v.a;
  const troca = (f, c) => { const eq2 = M.comEstrutura(eq, v.p, v.j, f); aplicar(eq2, c && M.cursorValido(eq2, c) ? c : M.cursorValido(eq2, S.c) ? S.c : { p: v.p, i: v.j + 1 }); focar(); return true; };
  if (id.startsWith('fr:')) return troca((x) => M.comProp(x, 'm:type', id.slice(3) === 'bar' ? null : id.slice(3)));
  switch (id) {
    case 'semSub': case 'semSup': { const fica = s.a.filter((l) => l.tag !== (id === 'semSub' ? 'm:sub' : 'm:sup')); return troca(() => ({ k: 's', tag: id === 'semSub' ? 'm:sSup' : 'm:sSub', abre: id === 'semSub' ? '<m:sSup>' : '<m:sSub>', pr: '', a: fica }), { p: [...v.p, v.j, 0], i: fica[0].row.length }); }
    case 'grau': return troca((x) => M.comProp(x, 'm:degHide', M.propDe(x, 'm:degHide', '0') === '1' ? null : '1'));
    case 'limInf': return troca((x) => M.comProp(x, 'm:subHide', M.propDe(x, 'm:subHide', '0') === '1' ? null : '1'));
    case 'limSup': return troca((x) => M.comProp(x, 'm:supHide', M.propDe(x, 'm:supHide', '0') === '1' ? null : '1'));
    case 'limLoc': return troca((x) => { const chr = M.propDe(x, 'm:chr', '∫'), atual = M.propDe(x, 'm:limLoc', /[∫∬∭∮∯∰]/.test(chr) ? 'subSup' : 'undOvr'); return M.comProp(x, 'm:limLoc', atual === 'undOvr' ? 'subSup' : 'undOvr'); });
    case 'abre': return troca((x) => M.comProp(x, 'm:begChr', M.propDe(x, 'm:begChr', '(') === '' ? null : ''));
    case 'fecha': return troca((x) => M.comProp(x, 'm:endChr', M.propDe(x, 'm:endChr', ')') === '' ? null : ''));
    case 'argAntes': case 'argDepois': { const k = (a == null ? 0 : a) + (id === 'argDepois' ? 1 : 0); return troca((x) => ({ ...x, a: [...x.a.slice(0, k), lugarVazio(), ...x.a.slice(k)] }), { p: [...v.p, v.j, k], i: 0 }); }
    case 'argExcluir': { const k = a == null ? 0 : a; return troca((x) => ({ ...x, a: x.a.filter((_, j) => j !== k) }), { p: [...v.p, v.j, Math.max(0, k - 1)], i: 0 }); }
    case 'eqAntes': case 'eqDepois': { const k = (a == null ? 0 : a) + (id === 'eqDepois' ? 1 : 0); return troca((x) => ({ ...x, a: [...x.a.slice(0, k), lugarVazio(), ...x.a.slice(k)] }), { p: [...v.p, v.j, k], i: 0 }); }
    case 'eqExcluir': { const k = a == null ? 0 : a; return troca((x) => ({ ...x, a: x.a.filter((_, j) => j !== k) }), { p: [...v.p, v.j, Math.max(0, k - 1)], i: 0 }); }
    case 'linAcima': case 'linAbaixo': case 'colAntes': case 'colDepois': case 'linExcluir': case 'colExcluir': return troca((x) => matriz(x, a, id), { p: [...v.p, v.j, 0], i: 0 });
    case 'remover': { const r = M.desmontar(eq, v.p, v.j); aplicar(r.eq, r.c); focar(); return true; }
    default: return false;
  }
}

/* ---------- v0.6.166 (0.8.0b): Converter, Texto Normal e o número da equação (#) ---------- */
const CHAR = (c, r) => ({ k: 'c', c, r });
/** a equação em Profissional (montada) ou em Linear (o texto linear dela, no formato escolhido) */
export function convertida(eq, para) {
  const fmt = formatoEq();
  return { ...eq, maths: eq.maths.map((m) => {
    const r = M.formatoPara({ maths: [m] }, { p: [0], i: 0 }), texto = linear(m.row, fmt);
    return { ...m, row: para === 'linear' ? [...texto].map((c) => CHAR(c, r)) : montar(texto, fmt, r) };
  }) };
}
/** Converter › Atual ou Tudo, Profissional ou Linear */
export function converter(view, qual) {
  if (!view.editable) return false;
  const para = /Lin$/.test(qual) ? 'linear' : 'profissional';
  if (/^atual/.test(qual)) {
    const e = escolhida(view);
    if (!e) return false;
    const eq2 = convertida(S && S.view === view ? S.eq : M.lerEquacao(e.node.attrs.bruto), para);
    if (S && S.view === view) { aplicar(eq2, M.fim(eq2)); focar(); } else trocarNo(view, e.pos, e.node, eq2);
    return true;
  }
  let tr = view.state.tr, n = 0;
  view.state.doc.descendants((node, pos) => {
    if (node.type.name !== 'ilhaInline' || !M.ehEquacaoXml(node.attrs.bruto)) return true;
    const eq2 = convertida(M.lerEquacao(node.attrs.bruto), para), bruto = M.gravarEquacao(eq2);
    if (bruto !== node.attrs.bruto) { tr = tr.setNodeMarkup(tr.mapping.map(pos), null, { ...node.attrs, bruto, texto: M.textoDaEquacao(eq2) }); n++; }
    return false;
  });
  if (n) { const s0 = view.state.selection; if (s0 instanceof NodeSelection) tr = tr.setSelection(NodeSelection.create(tr.doc, s0.from)); view.dispatch(tr); }
  if (S) { const no = noDaVista(); if (no) { S.eq = M.lerEquacao(no.attrs.bruto); S.c = M.fim(S.eq); S.sel = null; desenhar(); focar(); } }
  return true;
}
/** Texto Normal: no que estiver escolhido, troca entre texto comum e matemática; sem escolha, liga ou desliga para o que vier */
export function textoNormal(view) {
  if (!S || S.view !== view) return false;
  if (temEscolha()) {
    const { p, a, b } = S.sel, de = Math.min(a, b), ate = Math.max(a, b), row = M.linhaEm(S.eq, p);
    const todos = row.slice(de, ate).filter((x) => x.k === 'c').every((x) => /<m:nor\b/.test(x.r));
    const nova = row.map((x, k) => (k >= de && k < ate && x.k === 'c' ? { ...x, r: comNormal(x.r, !todos) } : x));
    aplicar(M.comLinha(S.eq, p, nova), S.c, S.sel); focar(); return true;
  }
  estadoEq.normal = !estadoEq.normal;
  S.view.dispatch(S.view.state.tr.setMeta('equacaoNormal', estadoEq.normal));
  focar();
  return true;
}
/** a equação é numerada? (m:eqArr com uma linha só e o # no meio, como o Word grava): { k (onde está o #) } */
function numeroDe(eq) {
  if (!eq.para) return null;
  const row = eq.maths[0].row;
  if (row.length !== 1 || row[0].tag !== 'm:eqArr' || row[0].a.length !== 1) return null;
  const k = row[0].a[0].row.findIndex((x) => x.k === 'c' && x.c === '#');
  return k >= 0 ? { k } : null;
}
/** quantas equações numeradas há antes desta no documento (para o próximo número) */
function proximoNumero(view, pos) {
  let n = 0;
  view.state.doc.descendants((node, p) => { if (p >= pos) return false; if (node.type.name === 'ilhaInline' && M.ehEquacaoXml(node.attrs.bruto) && numeroDe(M.lerEquacao(node.attrs.bruto))) n++; return true; });
  return n + 1;
}
/** Número da Equação: põe o (n) à direita da equação em exibição; numerada, tira */
export function numerar(view) {
  const e = escolhida(view);
  if (!e || !view.editable) return false;
  const eq = S && S.view === view ? S.eq : M.lerEquacao(e.node.attrs.bruto);
  if (!eq.para) { alternarExibicao(view); return numerar(view); } /* o número só vale na equação em exibição */
  const num = numeroDe(eq), row = eq.maths[0].row;
  let nova;
  if (num) nova = row[0].a[0].row.slice(0, num.k);
  else {
    const r = M.formatoPara(eq, { p: [0], i: 0 }), n = String(proximoNumero(view, e.pos));
    const d = { k: 's', tag: 'm:d', abre: '<m:d>', pr: '', a: [{ tag: 'm:e', abre: '<m:e>', pr: '', row: [...n].map((c) => CHAR(c, r)) }] };
    nova = [{ k: 's', tag: 'm:eqArr', abre: '<m:eqArr>', pr: '', a: [{ tag: 'm:e', abre: '<m:e>', pr: '', row: [...row, CHAR('#', r), d] }] }];
  }
  const eq2 = { ...eq, maths: [{ ...eq.maths[0], row: nova }, ...eq.maths.slice(1)] };
  trocarNo(view, e.pos, e.node, eq2);
  if (S) { S.c = M.fim(eq2); desenhar(); }
  return true;
}
/* escrito à mão: "E=mc^2#(1)" e Enter numeram, como no Word */
function numerarPeloJogoDaVelha() {
  if (!S || !S.eq.para || numeroDe(S.eq)) return;
  const row = S.eq.maths[0].row, k = row.findIndex((x) => x.k === 'c' && x.c === '#');
  if (k <= 0 || k === row.length - 1) return;
  const eq2 = { ...S.eq, maths: [{ ...S.eq.maths[0], row: [{ k: 's', tag: 'm:eqArr', abre: '<m:eqArr>', pr: '', a: [{ tag: 'm:e', abre: '<m:e>', pr: '', row }] }] }, ...S.eq.maths.slice(1)] };
  aplicar(eq2, M.fim(eq2));
}
