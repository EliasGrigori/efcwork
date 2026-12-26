/* Vértice Docs · Documento (v0.6.262): abrir um documento grande sem prender a tela.
   Medir os parágrafos era quase tudo o que prendia a tela ao abrir (num Word de 200 páginas, mais de 1 segundo; no computador lento, 6).
   Agora os blocos são medidos aos poucos, com a tela livre e o "Abrindo o documento..." andando; depois o editor monta com tudo já medido. */
import { tarefa } from '../nucleo/tarefa.js';

export const GRANDE = 200; /* blocos: abaixo disto abre de uma vez */

/** Devolve as medidas prontas (Map), ou null quando não vale a pena (documento pequeno) ou a pessoa saiu. */
export async function aquecer(criarEditor, alvo, conteudo, vivo = () => true) {
  if (!conteudo || !conteudo.corpo || !(conteudo.corpo.blocos.length > GRANDE)) return null;
  try {
    await new Promise((ok) => setTimeout(ok)); /* deixa o "Abrindo o documento..." aparecer */
    if (!vivo()) return null;
    const { cache, passos } = criarEditor(alvo, conteudo, { soMedir: true });
    const comSaida = (function* () { try { for (const i of passos) { if (!vivo()) return; yield i; } } finally { passos.return(); } }());
    await new Promise((ok, falha) => tarefa(comSaida, (v, e) => (e ? falha(e) : ok()), 16));
    return vivo() ? cache : null;
  } catch { return null; } /* não deu para adiantar: o editor mede sozinho, como antes, e mostra o erro se houver */
}
