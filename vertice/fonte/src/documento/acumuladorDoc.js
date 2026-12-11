/* Vértice Docs · Documento (v0.6.171, 0.8.1c): o Acumulador do Word (Spike).
   Ctrl+F3 recorta o texto escolhido e junta no acumulador (pode juntar vários pedaços, de vários documentos);
   Ctrl+Shift+F3 cola tudo de uma vez onde está o cursor, um pedaço por parágrafo, com a formatação, e esvazia o acumulador.
   Fica neste aparelho (como no Word, que guarda no modelo Normal). */
import { Slice } from 'prosemirror-model';
import { closeHistory } from 'prosemirror-history';
import { comMidiaDoc } from './imagemDoc.js';

/* v0.6.178 (Grok 171.13): as figuras vão junto. O trecho guarda só o r:embed (a ligação com o arquivo da imagem dentro do
   documento de onde saiu); o acumulador leva o arquivo da imagem e, ao colar, ele entra no documento novo com uma ligação nova */
const embeds = (t) => [...new Set([...String(t).matchAll(/r:embed="([^"]+)"/g)].map((m) => m[1]))];
function brutosDe(json, f) { if (!json || typeof json !== 'object') return; if (Array.isArray(json)) { json.forEach((x) => brutosDe(x, f)); return; } if (json.attrs && typeof json.attrs.bruto === 'string') f(json.attrs); for (const k of ['content']) if (json[k]) brutosDe(json[k], f); }
function midiaDe(pacote, rId) {
  const rels = (pacote.partes.find((x) => x.nome === 'word/_rels/document.xml.rels') || {}).texto || '';
  const m = new RegExp(`<Relationship\\b[^>]*\\bId="${rId.replace(/[^\w-]/g, '')}"[^>]*>`).exec(rels), alvo = m && (/Target="([^"]+)"/.exec(m[0]) || [])[1];
  if (!alvo || !/relationships\/image"/.test(m[0])) return null;
  const nome = 'word/' + alvo.replace(/^\.\//, '').replace(/^\/word\//, ''), parte = pacote.partes.find((x) => x.nome === nome);
  return parte && parte.b64 ? { b64: parte.b64, ext: (/\.(\w+)$/.exec(nome) || [])[1] || 'png' } : null;
}
function comFiguras(json, pacote) {
  if (!pacote) return json;
  const figuras = {};
  brutosDe(json, (a) => { for (const id of embeds(a.bruto)) if (!figuras[id]) { const m = midiaDe(pacote, id); if (m) figuras[id] = m; } });
  return Object.keys(figuras).length ? { ...json, figuras } : json;
}
function figurasNoDocumento(json, pacote, comMidia) {
  const figs = json && json.figuras;
  if (!figs || !pacote || !comMidia) return json;
  let partes = pacote.partes; const novo = {};
  for (const [id, f] of Object.entries(figs)) { const r = comMidia(partes, f.b64, f.ext); partes = r.partes; novo[id] = r.rId; }
  pacote.porPartes(partes); pacote.partes = partes;
  const copia = JSON.parse(JSON.stringify(json)); delete copia.figuras;
  brutosDe(copia, (a) => { a.bruto = a.bruto.replace(/r:embed="([^"]+)"/g, (m, id) => (novo[id] ? `r:embed="${novo[id]}"` : m)); });
  return copia;
}

const CHAVE = 'vertice-acumulador';
const padrao = (a) => { if (a) return a; try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; } };
export function lerAcumulador(armazem) { try { const v = JSON.parse(padrao(armazem).getItem(CHAVE) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
function gravar(lista, armazem) { const a = padrao(armazem); if (!a) return false; try { if (lista.length) a.setItem(CHAVE, JSON.stringify(lista)); else a.removeItem(CHAVE); return true; } catch { return false; } }
export const esvaziarAcumulador = (armazem) => gravar([], armazem);

/** Ctrl+F3: o trecho escolhido vai para o acumulador e sai do documento. Devolve { tr, aviso }. */
export function acumular(state, armazem, pacote = null) {
  if (state.selection.empty) return { aviso: 'Escolha o texto que vai para o acumulador (Ctrl+F3 recorta e junta).' };
  const fatia = state.selection.content();
  const lista = lerAcumulador(armazem).concat([comFiguras(fatia.toJSON() || { content: [] }, pacote)]);
  if (!gravar(lista, armazem)) return { aviso: 'Não deu para guardar no acumulador (sem espaço neste aparelho).' };
  return { tr: state.tr.deleteSelection().scrollIntoView(), aviso: lista.length > 1 ? `Juntado ao acumulador (${lista.length} pedaços). Ctrl+Shift+F3 cola tudo.` : 'Recortado para o acumulador. Ctrl+Shift+F3 cola tudo.' };
}

/** Ctrl+Shift+F3: cola os pedaços no cursor, cada um no seu parágrafo, e esvazia o acumulador. Devolve { tr, aviso }. */
export function inserirAcumulador(state, armazem, pacote = null, comMidia = comMidiaDoc) {
  const lista = lerAcumulador(armazem);
  if (!lista.length) return { aviso: 'O acumulador está vazio. Escolha um texto e use Ctrl+F3 para juntar nele.' };
  let tr = state.tr, aberta = false;
  const quebrar = () => { try { tr = tr.split(tr.selection.from); } catch { /* aqui não dá para dividir o parágrafo */ } };
  lista.forEach((json) => {
    let fatia;
    try { fatia = Slice.fromJSON(state.schema, figurasNoDocumento(json, pacote, comMidia)); } catch { fatia = Slice.empty; }
    if (aberta) quebrar(); /* cada pedaço no seu parágrafo, como no Word */
    if (fatia.size) { tr = tr.replaceSelection(fatia); aberta = fatia.openEnd > 0; }
  });
  if (aberta) quebrar(); /* depois do último pedaço vem um parágrafo novo */
  esvaziarAcumulador(armazem);
  return { tr: closeHistory(tr.scrollIntoView()), aviso: lista.length > 1 ? `${lista.length} pedaços colados do acumulador.` : 'Colado do acumulador.' };
}
