/* Vértice Docs · Planilha (v0.6.343, pedido do Elias em 01/01/2027): apontar células com a janela aberta, como no Excel.
   Um campo de endereço (CampoCel) com o teclado liga este modo: a tela de trás deixa de ficar borrada, e clicar ou arrastar na planilha
   escreve o endereço no campo. Letra da coluna = coluna toda; número = linha toda; outra aba também vale quando o campo aceita.
   Aqui fica o estado (um campo por vez) e as contas; a tela é a CampoCel.jsx e a grade é a Planilha.jsx. */
import { MAX_COL, MAX_LIN, chave, letraCol, lerEnderecoCaixa, nomeAbaNaFormula, normalFaixa } from './ref.js';

let S = null; const ouvintes = new Set(); let voltar = null; /* voltar: a grade diz como voltar para a aba de onde a janela saiu */
export const estado = () => S;
export const ouvir = (f) => { ouvintes.add(f); return () => ouvintes.delete(f); };
const por = (n) => { S = n; document.body.classList.toggle('apontando', !!n); document.body.classList.toggle('ap-janela-some', !!n && (n.rec || n.arrasta)); for (const f of ouvintes) f(); };
export const aoVoltar = (f) => { voltar = f; };

const SO_REF = /^=?\s*(?:(?:'(?:[^']|'')+'|[^'!"()=;]+)!)?\$?(?:[a-z]{1,3}\$?\d+(?::\$?[a-z]{1,3}\$?\d+)?|[a-z]{1,3}:\$?[a-z]{1,3}|\d+:\$?\d+)$/i;
export const ehSoRef = (t) => SO_REF.test(String(t || '').trim());
/** a faixa escrita no campo, para pontilhar na grade: { aba (nome) | null, f } */
export function faixaEscrita(t) { const s = String(t || '').trim().replace(/^=/, ''), e = ehSoRef(s) && lerEnderecoCaixa(s); return e ? { aba: e.aba || null, f: normalFaixa(e) } : null; }

/** O endereço que entra no campo. op = { abs: com $, igual: com = na frente, inteira: aceita B:B e 2:2, uma: só uma célula }; aba = nome, quando é outra; usado = { lMax, cMax } */
export function textoDoPonto(f0, op = {}, aba = null, usado = null) {
  let f = normalFaixa(f0); const $ = op.abs ? '$' : '', pre = aba ? nomeAbaNaFormula(aba) + '!' : '', cel = (l, c) => `${$}${letraCol(c)}${$}${l + 1}`; if (op.uma) return pre + cel(f.l1, f.c1); if (op.eixo === 'lin') return `${f.l1 + 1}:${f.l2 + 1}`; if (op.eixo === 'col') return `${letraCol(f.c1)}:${letraCol(f.c2)}`;
  const col = f.l1 === 0 && f.l2 >= MAX_LIN - 1, lin = f.c1 === 0 && f.c2 >= MAX_COL - 1;
  if (op.inteira && col && !lin) return `${pre}${$}${letraCol(f.c1)}:${$}${letraCol(f.c2)}`; if (op.inteira && lin && !col) return `${pre}${$}${f.l1 + 1}:${$}${f.l2 + 1}`;
  if (usado && (col || lin)) f = { ...f, ...(col ? { l2: Math.max(0, usado.lMax) } : {}), ...(lin ? { c2: Math.max(0, usado.cMax) } : {}) }; const a = cel(f.l1, f.c1), b = cel(f.l2, f.c2); return pre + (chave(f.l1, f.c1) === chave(f.l2, f.c2) ? a : a + ':' + b);
}

/** Onde o endereço entra: troca o que já foi apontado, troca o campo todo quando só há um endereço nele, ou entra no cursor quando é uma conta. → { texto, i, f } */
export function encaixar(v, ref, { trecho = null, cursor = null, op = {}, mais = false } = {}) {
  const ig = op.igual ? '=' : ''; if (mais && op.varias && ehSoRef(v.split(/[;\s]+/).pop())) { const t = v.replace(/[;\s]+$/, '') + ';' + ref; return { texto: t, i: t.length - ref.length, f: t.length }; }
  if (trecho && v.slice(trecho.i, trecho.f) === trecho.t) return { texto: v.slice(0, trecho.i) + ref + v.slice(trecho.f), i: trecho.i, f: trecho.i + ref.length };
  if (op.conta && v.trim().startsWith('=') && v.trim() !== '=' && !ehSoRef(v)) { const [a, b] = cursor || [v.length, v.length]; return { texto: v.slice(0, a) + ref + v.slice(b), i: a, f: a + ref.length }; }
  return { texto: ig + ref, i: ig.length, f: ig.length + ref.length };
}

export function entrar(el, op, titulo) { if (S && S.el === el) return; if (S) sair(); por({ el, op, titulo, rec: false, arrasta: false, trecho: null, ponta: null, f: null, aba: null }); }
export function sair() { if (!S) return; por(null); if (voltar) voltar(); }
export const recolher = (sim) => { if (S) { por({ ...S, rec: sim }); S.el.focus({ preventScroll: true }); } };
export const arrastar = (sim) => { if (S && S.arrasta !== sim) { por({ ...S, arrasta: sim }); if (!sim) S.el.focus({ preventScroll: true }); } };
export const aVer = (f, aba) => { if (S) por({ ...S, f, aba }); };
function escrever(el, t) { const P = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(el, t); el.dispatchEvent(new Event('input', { bubbles: true })); }
/** A grade apontou a faixa f na aba (id, nome). fora = outra aba que não a da janela; mais = com Ctrl (outra área) */
export function apontou(f, { id, nome, fora, usado, mais = false }) {
  if (!S) return; const { el, op } = S, ref = textoDoPonto(f, op, fora ? nome : null, usado), r = encaixar(el.value, ref, { trecho: mais ? null : S.trecho, cursor: [el.selectionStart, el.selectionEnd], op, mais }); escrever(el, r.texto); try { el.setSelectionRange(r.f, r.f); } catch { /* campo sem cursor */ }
  por({ ...S, trecho: { i: r.i, f: r.f, t: ref }, f: normalFaixa(f), aba: id });
}
