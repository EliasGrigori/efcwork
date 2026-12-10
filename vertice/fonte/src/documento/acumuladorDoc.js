/* Vértice Docs · Documento (v0.6.171, 0.8.1c): o Acumulador do Word (Spike).
   Ctrl+F3 recorta o texto escolhido e junta no acumulador (pode juntar vários pedaços, de vários documentos);
   Ctrl+Shift+F3 cola tudo de uma vez onde está o cursor, um pedaço por parágrafo, com a formatação, e esvazia o acumulador.
   Fica neste aparelho (como no Word, que guarda no modelo Normal). */
import { Slice } from 'prosemirror-model';

const CHAVE = 'vertice-acumulador';
const padrao = (a) => { if (a) return a; try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; } };
export function lerAcumulador(armazem) { try { const v = JSON.parse(padrao(armazem).getItem(CHAVE) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function gravar(lista, armazem) { const a = padrao(armazem); if (!a) return false; try { if (lista.length) a.setItem(CHAVE, JSON.stringify(lista)); else a.removeItem(CHAVE); return true; } catch { return false; } }
export const esvaziarAcumulador = (armazem) => gravar([], armazem);

/** Ctrl+F3: o trecho escolhido vai para o acumulador e sai do documento. Devolve { tr, aviso }. */
export function acumular(state, armazem) {
  if (state.selection.empty) return { aviso: 'Escolha o texto que vai para o acumulador (Ctrl+F3 recorta e junta).' };
  const fatia = state.selection.content();
  const lista = lerAcumulador(armazem).concat([fatia.toJSON() || { content: [] }]);
  if (!gravar(lista, armazem)) return { aviso: 'Não deu para guardar no acumulador (sem espaço neste aparelho).' };
  return { tr: state.tr.deleteSelection().scrollIntoView(), aviso: lista.length > 1 ? `Juntado ao acumulador (${lista.length} pedaços). Ctrl+Shift+F3 cola tudo.` : 'Recortado para o acumulador. Ctrl+Shift+F3 cola tudo.' };
}

/** Ctrl+Shift+F3: cola os pedaços no cursor, cada um no seu parágrafo, e esvazia o acumulador. Devolve { tr, aviso }. */
export function inserirAcumulador(state, armazem) {
  const lista = lerAcumulador(armazem);
  if (!lista.length) return { aviso: 'O acumulador está vazio. Escolha um texto e use Ctrl+F3 para juntar nele.' };
  let tr = state.tr, aberta = false;
  const quebrar = () => { try { tr = tr.split(tr.selection.from); } catch { /* aqui não dá para dividir o parágrafo */ } };
  lista.forEach((json) => {
    let fatia;
    try { fatia = Slice.fromJSON(state.schema, json); } catch { fatia = Slice.empty; }
    if (aberta) quebrar(); /* cada pedaço no seu parágrafo, como no Word */
    if (fatia.size) { tr = tr.replaceSelection(fatia); aberta = fatia.openEnd > 0; }
  });
  if (aberta) quebrar(); /* depois do último pedaço vem um parágrafo novo */
  esvaziarAcumulador(armazem);
  return { tr: tr.scrollIntoView(), aviso: lista.length > 1 ? `${lista.length} pedaços colados do acumulador.` : 'Colado do acumulador.' };
}
