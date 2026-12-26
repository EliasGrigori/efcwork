/* Vértice Docs · Documento (v0.6.262): andar só pelos blocos que têm o que se procura.
   Várias contas (alterações, campos, controles que não podem ser apagados) varriam o texto inteiro a cada tecla. Um bloco do ProseMirror
   nunca muda depois de feito, então a resposta "tem ou não tem" fica guardada nele e só o bloco novo é olhado. */

/** comSinal((nó) => tem?) devolve percorrer(doc, visita, antes): o mesmo que doc.descendants(visita), pulando os blocos do alto sem nada.
    antes(): chamado ao pular um bloco (para quem junta pedaços seguidos). */
export function comSinal(teste) {
  const guardado = new WeakMap();
  const tem = (n) => {
    let r = guardado.get(n); if (r !== undefined) return r;
    r = !!teste(n); for (let i = 0; !r && i < n.childCount; i++) r = tem(n.child(i));
    guardado.set(n, r); return r;
  };
  return (doc, visita, pulou) => doc.forEach((n, pos, i) => {
    if (!tem(n)) { if (pulou) pulou(); return; }
    if (visita(n, pos, doc, i) !== false && n.content.size) n.nodesBetween(0, n.content.size, visita, pos + 1);
  });
}
