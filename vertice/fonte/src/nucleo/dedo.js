/* Vértice Docs v0.6.275 (0.8.71) — dedo ou mouse: no computador com tela de toque os dois se revezam, e a tela só sabia do "ponteiro principal" (o mouse).
   A classe "dedo" no <html> diz com o que foi o último toque; as alças crescem só para o dedo (toque.css). */
import { useSyncExternalStore } from 'react';

const ouvem = new Set(), avisar = () => { for (const f of ouvem) f(); };
export function ligarDedo(doc = document) {
  const raiz = doc.documentElement, ver = (ev) => { const d = ev.pointerType === 'touch'; if (ev.pointerType && d !== raiz.classList.contains('dedo')) { raiz.classList.toggle('dedo', d); depois(); } };
  /* a tela só redesenha quando o gesto acaba: redesenhar no começo trocava a peça que o dedo estava arrastando */
  const depois = () => { const f = () => { doc.removeEventListener('pointerup', f, true); doc.removeEventListener('pointercancel', f, true); setTimeout(avisar, 0); }; doc.addEventListener('pointerup', f, true); doc.addEventListener('pointercancel', f, true); };
  doc.addEventListener('pointerdown', ver, true); doc.addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse' && !ev.buttons && (ev.movementX || ev.movementY) && raiz.classList.contains('dedo')) { raiz.classList.remove('dedo'); avisar(); } }, { capture: true, passive: true });
}
export const noDedo = () => typeof document !== 'undefined' && document.documentElement.classList.contains('dedo');
/** true enquanto o último toque foi com o dedo (a tela redesenha quando muda) */
export const useDedo = () => useSyncExternalStore((f) => { ouvem.add(f); return () => ouvem.delete(f); }, noDedo, () => false);
