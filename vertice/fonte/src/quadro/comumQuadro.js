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
