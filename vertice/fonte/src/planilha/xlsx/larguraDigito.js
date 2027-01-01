/* Vértice Docs v0.6.328 (D-317): a largura de um algarismo na letra padrão da pasta. O Excel mede as colunas por ela: 8,43 é 64 px com Calibri 11, mas 72 px
   com Arial 11 e 88 px com Calibri 12. Antes valiam sempre 7 px, e a coluna desses arquivos saía mais estreita que no Excel, com o texto cortado. */
const POR_EM = { calibri: 0.507, carlito: 0.507, arial: 0.556, helvetica: 0.556, 'liberation sans': 0.556, 'times new roman': 0.5, verdana: 0.636, tahoma: 0.546, 'segoe ui': 0.539, 'comic sans ms': 0.61, 'courier new': 0.6, cambria: 0.554, 'aptos narrow': 0.491, aptos: 0.561, georgia: 0.613, 'trebuchet ms': 0.524, 'century gothic': 0.554, garamond: 0.47 };
/** px (96 dpi) do algarismo mais largo; 7 = Calibri 11 e Arial 10 */
export function larguraDoDigito(nome, tam) {
  const r = POR_EM[String(nome || 'Calibri').toLowerCase()] || 0.507, px = Math.round((+tam > 0 ? +tam : 11) * (96 / 72));
  return Math.max(3, Math.min(60, Math.round(r * px - (r * px > 7 ? 0.2 : 0))));
}
export const pxDaLargura = (w, d = 7) => Math.max(0, Math.trunc(((256 * w + Math.trunc(128 / d)) / 256) * d));
export const larguraDoPx = (px, d = 7) => Math.max(0, Math.trunc((px / d) * 256) / 256);
