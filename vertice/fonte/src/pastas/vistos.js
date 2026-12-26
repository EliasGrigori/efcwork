/* Vértice Docs v0.6.269 (0.8.65) · os avisos de validade já vistos ("Entendi"), por conta. Dentro do Cwork, quem salva leva os vistos
   para a nuvem: o que a pessoa viu num aparelho não volta no outro. Quem só lê continua com os vistos no aparelho.
   Antes a lista era uma só para todas as contas do aparelho: a conta nova começa dela. */
import { useSyncExternalStore } from 'react';
import { CHAVE_VISTOS, lerVistos, marcarVistos } from './validade.js';
let chave = CHAVE_VISTOS, cache = null; const ouvintes = new Set();
const avisar = () => { cache = null; for (const f of ouvintes) f(); };
const loja = () => (typeof localStorage !== 'undefined' ? localStorage : null);
export const chaveDaConta = (uid) => (uid ? CHAVE_VISTOS + ':' + uid : CHAVE_VISTOS);
export function usarConta(uid) {
  const k = chaveDaConta(uid); if (k === chave) return; const g = loja();
  try { if (g && k !== CHAVE_VISTOS && g.getItem(k) === null && g.getItem(CHAVE_VISTOS)) g.setItem(k, g.getItem(CHAVE_VISTOS)); } catch { /* sem espaço: começa vazia */ }
  chave = k; avisar();
}
export const vistosAtuais = () => { if (!cache) cache = lerVistos(loja(), chave); return cache; };
export function gravarVistos(v) { try { const g = loja(); if (g) g.setItem(chave, JSON.stringify(v)); } catch { /* o aviso volta na próxima vez */ } avisar(); }
export function marcar(itens) { marcarVistos(itens, loja(), chave); avisar(); }
export function ouvirVistos(f) { ouvintes.add(f); return () => ouvintes.delete(f); }
export const usarVistos = () => useSyncExternalStore(ouvirVistos, vistosAtuais);
