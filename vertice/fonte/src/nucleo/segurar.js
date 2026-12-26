/* Vértice Docs v0.6.275 (0.8.71) — segurar o dedo para arrastar: até o tempo passar, o dedo rola a tela como sempre; depois, o gesto é do item.
   aoPegar() roda quando o tempo passa sem o dedo andar. A partir daí a tela não rola e o menu de segurar do navegador não abre. */
export const TEMPO_SEGURAR = 320, ANDOU = 8;
let preso = false; /* há um gesto pego agora: a tela não rola */
/** Liga no elemento que rola. Precisa estar ligado antes do toque: o navegador decide no começo do gesto se pergunta à página antes de rolar. */
export function ligarTrava(el) { if (!el) return () => {}; const f = (e) => { if (preso && e.cancelable) e.preventDefault(); }; el.addEventListener('touchmove', f, { passive: false }); return () => el.removeEventListener('touchmove', f); }
export function segurarPara(ev, aoPegar, { tempo = TEMPO_SEGURAR } = {}) {
  const x = ev.clientX, y = ev.clientY, id = ev.pointerId; let pegou = false, relogio = 0;
  const parar = () => { clearTimeout(relogio); preso = false; removeEventListener('pointermove', andou, true); removeEventListener('pointerup', fim, true); removeEventListener('pointercancel', fim, true); setTimeout(() => removeEventListener('contextmenu', trava, true), 60); };
  const andou = (e) => { if (e.pointerId === id && !pegou && Math.hypot(e.clientX - x, e.clientY - y) > ANDOU) parar(); };
  const fim = (e) => { if (e.pointerId === id) parar(); };
  const trava = (e) => { if (pegou) { e.preventDefault(); e.stopPropagation(); } };
  addEventListener('pointermove', andou, true); addEventListener('pointerup', fim, true); addEventListener('pointercancel', fim, true); addEventListener('contextmenu', trava, true);
  relogio = setTimeout(() => { pegou = preso = true; try { if (navigator.vibrate) navigator.vibrate(12); } catch { /* sem vibrar */ } aoPegar(); }, tempo);
  return parar;
}
