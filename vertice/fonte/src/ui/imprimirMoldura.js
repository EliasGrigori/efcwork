/* Vértice Docs v0.6.289: imprimir pela moldura escondida e devolver o teclado para onde estava. Antes, depois de imprimir (ou de cancelar), o teclado
   ficava preso na moldura: Esc, Ctrl+Z e o que se digitava não chegavam à tela até um clique. */
export function imprimirMoldura(fr) {
  const antes = document.activeElement, volta = () => { if (document.activeElement !== fr) return; fr.blur(); window.focus(); if (antes && antes !== document.body && antes.isConnected) antes.focus({ preventScroll: true }); };
  fr.contentWindow.addEventListener('afterprint', () => setTimeout(volta, 0));
  try { fr.contentWindow.focus(); fr.contentWindow.print(); } finally { volta(); setTimeout(() => { volta(); fr.remove(); }, 60000); }
}
