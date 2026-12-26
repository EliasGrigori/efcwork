/* Vértice Docs v0.6.182 · a lista de pastas do aparelho, compartilhada por todas as telas (e pelas outras abas do navegador). */
import { useSyncExternalStore } from 'react';
import { CHAVE, lerRegistro, gravarRegistro } from './pastas.js';

let cache = null;
const ouvintes = new Set();
const avisar = () => { for (const f of ouvintes) f(); };

export const registroAtual = () => { if (!cache) cache = lerRegistro(); return cache; };
/** Troca a lista (já conferida por pastas.js). Devolve false se o aparelho não deixou gravar. */
export function mudarRegistro(novo) { cache = novo; const ok = gravarRegistro(novo); avisar(); return ok; }

const outraAba = (ev) => { if (ev.key === CHAVE) { cache = null; avisar(); } };
function assinar(f) {
  ouvintes.add(f);
  if (ouvintes.size === 1 && typeof addEventListener === 'function') addEventListener('storage', outraAba);
  return () => { ouvintes.delete(f); if (!ouvintes.size && typeof removeEventListener === 'function') removeEventListener('storage', outraAba); };
}

/** v0.6.268: fn() a cada mudança da lista (a nuvem). Devolve a função que para de ouvir. */
export const ouvirRegistro = (f) => assinar(f);

export const usarRegistro = () => useSyncExternalStore(assinar, registroAtual);
