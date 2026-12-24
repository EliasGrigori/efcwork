/* Vértice Docs (v0.6.249): um trabalho comprido escrito como gerador (function*), que para a cada pedaço. O mesmo código serve para os
   dois jeitos: tudo(g) roda de uma vez; tarefa(g) roda um pouco por vez, com a tela livre, e pode ser terminada na hora (a pessoa
   digitou, clicou...): o que falta roda de uma vez e nada do que ela fez se perde. */
export function tudo(g) { let r = g.next(); while (!r.done) r = g.next(); return r.value; }

/** aoFim(resultado, erro) é chamada uma vez só. Devolve { terminar(), cancelar(), viva() } */
export function tarefa(g, aoFim, ms = 12) {
  let viva = true, id = 0;
  const canal = typeof MessageChannel === 'function' ? new MessageChannel() : null; /* mais rápido que o setTimeout, que o navegador segura em 4 ms */
  const marcar = () => { if (canal) canal.port2.postMessage(0); else id = setTimeout(passo, 0); };
  const fim = (v, e) => { viva = false; if (canal) canal.port1.close(); clearTimeout(id); aoFim(v, e); };
  function passo() {
    if (!viva) return; const t = performance.now(); let r;
    try { do r = g.next(); while (!r.done && performance.now() - t < ms); } catch (e) { fim(null, e); return; }
    if (r.done) fim(r.value); else marcar();
  }
  if (canal) canal.port1.onmessage = passo;
  marcar();
  return { viva: () => viva, cancelar: () => { viva = false; if (canal) canal.port1.close(); clearTimeout(id); }, terminar: () => { if (!viva) return; let v; try { v = tudo(g); } catch (e) { fim(null, e); return; } fim(v); } };
}
