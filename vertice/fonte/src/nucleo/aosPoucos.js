/* Vértice Docs (v0.6.241): trabalho comprido em pedaços, para a tela continuar respondendo.
   const ceder = aosPoucos(); ... await ceder(); a cada pedaço: só para mesmo quando já passaram ms milissegundos desde a última parada. */
export function aosPoucos(ms = 32) {
  let t = performance.now();
  const some = () => typeof document !== 'undefined' && document.visibilityState === 'hidden'; /* saindo da página: termina já */
  return () => (performance.now() - t < ms || some() ? null : new Promise((ok) => { setTimeout(() => { t = performance.now(); ok(); }); }));
}
