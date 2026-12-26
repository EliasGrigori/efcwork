/* Vértice Docs · Documento (v0.6.169, 0.8.1a): Opções › Numerais, como no Word: Árabe (0 a 9, o de sempre), Hindi (٠ a ٩, os
   algarismos indo-arábicos), Contexto (Hindi perto de texto árabe ou em parágrafo da direita para a esquerda) e Sistema (como o
   idioma do aparelho). Só muda o desenho (na tela e na impressão): o arquivo guarda os algarismos de sempre, como o Word. */
import { Plugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';

export const NUMERAIS = { arabe: 'Árabe', hindi: 'Hindi', contexto: 'Contexto', sistema: 'Sistema' };
const HINDI = '٠١٢٣٤٥٦٧٨٩', ARABE_ESCRITA = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
let MODO = 'arabe';
export const modoNumerais = () => MODO;
const efetivo = (m) => (m === 'sistema' ? (/^(ar|fa|ur)\b/i.test((typeof navigator !== 'undefined' && navigator.language) || '') ? 'hindi' : 'arabe') : m);
export const paraHindi = (t) => t.replace(/[0-9]/g, (d) => HINDI[d]);
/** os pedaços de algarismos que viram Hindi no texto de um parágrafo (rtl: o parágrafo é da direita para a esquerda) */
export function trechosHindi(texto, modo, rtl = false) {
  const m = efetivo(modo), out = [];
  if (m === 'arabe') return out;
  for (const x of texto.matchAll(/[0-9]+/g)) {
    if (m === 'contexto' && !rtl) { const antes = texto.slice(Math.max(0, x.index - 40), x.index); if (!ARABE_ESCRITA.test(antes)) continue; }
    out.push([x.index, x.index + x[0].length]);
  }
  return out;
}
const chave = new PluginKey('numerais');
function decos(doc) {
  const l = [];
  if (efetivo(MODO) === 'arabe') return DecorationSet.empty;
  doc.descendants((n, pos) => {
    if (n.type.name !== 'paragrafo') return true;
    const rtl = /<w:bidi\/>|<w:bidi w:val="(1|true|on)"/.test(n.attrs.pPr || '');
    let texto = '', mapa = [];
    n.forEach((f, off) => { if (f.isText) { for (let i = 0; i < f.text.length; i++) mapa.push(pos + 1 + off + i); texto += f.text; } else { texto += '\uFFFC'; mapa.push(-1); } });
    /* v0.6.178 (Grok 169.6): um enfeite só para cada pedaço de algarismos seguidos (um por algarismo deixava o navegador
       pôr "45" de trás para frente perto de texto árabe) */
    for (const [a, b] of trechosHindi(texto, MODO, rtl)) {
      let i = a;
      while (i < b) { let j = i + 1; while (j < b && mapa[j] === mapa[j - 1] + 1) j++; if (mapa[i] >= 0) l.push(Decoration.inline(mapa[i], mapa[j - 1] + 1, { class: 'dc-num-hindi', 'data-hindi': paraHindi(texto.slice(i, j)) })); i = j; }
    }
    return false;
  });
  return criarDecos(doc, l);
}
/* v0.6.178 (Grok 169.11): os campos (data, número da página), o Sumário e o resto das ilhas desenham o texto delas fora do
   ProseMirror: os algarismos trocam direto na tela (o editor não lê o que muda dentro de uma ilha) e voltam no Árabe */
const trocados = new Map(); /* nó de texto -> texto original */
const PULAR = 'svg, math, .dc-eq, [data-eq]';
export function numeraisNoElemento(el, modo = MODO) {
  if (!el || efetivo(modo) === 'arabe' || !/[0-9]/.test(el.textContent || '')) return;
  const ps = el.matches && el.matches('.dc-p, .dc-pv, p') ? [el] : [...el.querySelectorAll('.dc-p, .dc-pv, p')];
  const par = !ps.length && el.closest ? el.closest('.dc-p') : null; /* campo no meio da linha: o Contexto olha o parágrafo dele */
  for (const p of ps.length ? ps : [el]) {
    const rtl = getComputedStyle(p).direction === 'rtl' || !!(par && (getComputedStyle(par).direction === 'rtl' || ARABE_ESCRITA.test(par.textContent || ''))), w = p.ownerDocument.createTreeWalker(p, 4), nos = [];
    while (w.nextNode()) { const t = w.currentNode; if (!(t.parentElement && t.parentElement.closest(PULAR))) nos.push(t); }
    const texto = nos.map((x) => x.nodeValue).join(''), hindi = new Set();
    for (const [a, b] of trechosHindi(texto, modo, rtl)) for (let i = a; i < b; i++) hindi.add(i);
    let k = 0;
    for (const x of nos) { const v = x.nodeValue; let s2 = ''; for (let i = 0; i < v.length; i++, k++) s2 += hindi.has(k) ? HINDI[v[i]] : v[i]; if (s2 !== v) { if (!trocados.has(x)) trocados.set(x, v); x.nodeValue = s2; } }
  }
}
function ilhasNaTela(view) {
  if (efetivo(MODO) === 'arabe') { for (const [t, v] of trocados) if (t.isConnected) t.nodeValue = v; trocados.clear(); return; }
  for (const t of trocados.keys()) if (!t.isConnected) trocados.delete(t);
  for (const el of view.dom.querySelectorAll('.dc-ilha, .dc-ilha-i')) numeraisNoElemento(el);
}
const plugin = () => new Plugin({ key: chave, state: { init: (_, st) => decos(st.doc), apply: (tr, v, _, st) => (tr.docChanged || tr.getMeta(chave) ? decos(st.doc) : v) }, props: { decorations: (st) => chave.getState(st) }, view: (v) => { ilhasNaTela(v); return { update: (vv) => ilhasNaTela(vv) }; } });
/** liga o modo no editor (põe o plugin uma vez e redesenha) */
export function ligarNumerais(view, modo) {
  MODO = NUMERAIS[modo] ? modo : 'arabe';
  if (!view) return;
  if (!chave.get(view.state)) view.updateState(view.state.reconfigure({ plugins: [...view.state.plugins, plugin()] }));
  view.dispatch(view.state.tr.setMeta(chave, true));
}
/** na folha de imprimir (e no cabeçalho e rodapé da tela): troca os algarismos no texto (a folha é uma cópia, não o documento) */
export function numeraisNaFolha(raiz, modo = MODO) {
  if (efetivo(modo) === 'arabe' || !raiz) return;
  for (const p of raiz.querySelectorAll('.dc-p')) numeraisNoElemento(p, modo);
}
