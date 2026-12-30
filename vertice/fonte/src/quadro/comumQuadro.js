/* Vértice Docs v0.6.102 (item 9 do pacote de 01/12): regras pequenas do Quadro, usadas pelo Quadro.jsx e pelas partes tiradas dele
   (gestos, teclado, barra da seleção, painel). Nada mudou: só saíram do Quadro.jsx, que passava do limite de 800 linhas. */
import * as Q from './modelo.js';

export const Z_MIN = 0.2, Z_MAX = 3;
export const limitarZ = (z) => Math.max(Z_MIN, Math.min(Z_MAX, z));
export const COM_TEXTO = (it) => it && it.tipo !== 'imagem' && it.tipo !== 'legenda' && it.tipo !== 'assinatura' && it.tipo !== 'grafico'; /* v0.6.186: o gráfico se edita na janela */
export const COM_COR = (it) => it && ['postit', 'processo', 'decisao', 'inicio', 'dados', 'raia'].includes(it.tipo);
export const LIGAVEL = (it) => it && !Q.ehFundo(it) && it.tipo !== 'legenda';
export const NOME_TIPO = (it) => Q.TIPOS_ITEM[it.tipo].nome;

/* área de transferência do quadro (vale entre quadros do mesmo aparelho); era clipInterno e marcaClip no Quadro.jsx */
export const clipQ = { interno: null, marca: '' };
/** v0.6.288: o que vale colar agora: a cópia mais nova deste aparelho. Copiar numa janela (ou aba) e colar noutra leva os itens; antes, a outra colava a cópia velha
    dela ou o texto dos itens. */
export function clipDaVez() {
  let g = null; try { g = JSON.parse(localStorage.getItem('efcdocs:clip-quadro') || 'null'); } catch { /* sem guarda */ }
  const m = clipQ.interno; if (m && (!g || !g.id || g.id === m.id || !m.id)) return { ...m, marca: clipQ.marca };
  return g;
}
/** Põe na área de transferência o texto dos itens e o código da cópia, sem depender de permissão do navegador (sem ela, o Ctrl+V colava o que estava lá antes). */
export function levarMarca(texto, id, itens = null) { /* v0.6.293: cada item é um parágrafo (no Documento, no Word e no Excel vinham todos colados) */
  const por = (ev) => { ev.preventDefault(); ev.stopImmediatePropagation(); ev.clipboardData.setData('text/plain', texto); ev.clipboardData.setData('text/html', `<div data-efc-q="${id}">${(itens || texto.split('\n')).map((t) => `<p>${String(t).replace(/[&<>]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[x]).replace(/\n/g, '<br style="mso-data-placement:same-cell">')}</p>`).join('')}</div>`); };
  let foi = false; addEventListener('copy', por, true); try { foi = document.execCommand('copy'); } catch { /* o navegador não deixa */ } removeEventListener('copy', por, true);
  if (!foi) try { navigator.clipboard && navigator.clipboard.writeText(texto).catch(() => {}); } catch { /* sem permissão */ }
}
