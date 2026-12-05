/* Vértice Docs · Documento (v0.6.142, S1): o motor de seções e colunas, carregado só quando o documento tem seção, coluna ou quebra de coluna. */
export { infoSecoes, paginarSecoes, planoDoFluxo } from './colunas.js';
export { geoSecoes, folhasDasSecoes } from './secoesFolhas.js';
export const MARCA_MOTOR = 'motor-de-secoes-e-colunas'; /* o teste da carga reconhece a parte por esta marca */
