/* Vértice Docs · Documento (v0.6.248): Brilho e Reflexo no texto, como em Página Inicial › Efeitos de Texto do Word (w14:glow e
   w14:reflection no trecho). Os tamanhos do Brilho e os nove reflexos são os do Word. Sem DOM. */
import { comEfeito } from './wordArt.js';
const W14 = 'http://schemas.microsoft.com/office/word/2010/wordml', PT = 12700;
export const TAMANHOS_BRILHO = [5, 8, 11, 18];
export const CORES_BRILHO = [['accent1', '4472C4', 'Azul'], ['accent2', 'ED7D31', 'Laranja'], ['accent3', 'A5A5A5', 'Cinza'], ['accent4', 'FFC000', 'Dourado'], ['accent5', '5B9BD5', 'Azul-claro'], ['accent6', '70AD47', 'Verde']];
/* [chave, nome, opacidade no pé da letra, até onde vai (%), distância (pt)] */
export const REFLEXOS = [['justo0', 'Justo, encostado', 52, 35, 0], ['metade0', 'Metade, encostado', 55, 45.5, 0], ['cheio0', 'Completo, encostado', 55, 90, 0], ['justo4', 'Justo, a 4 pt', 50, 38.5, 4], ['metade4', 'Metade, a 4 pt', 50, 55, 4], ['cheio4', 'Completo, a 4 pt', 50, 90, 4], ['justo8', 'Justo, a 8 pt', 50, 40, 8], ['metade8', 'Metade, a 8 pt', 50, 55.5, 8], ['cheio8', 'Completo, a 8 pt', 50, 92, 8]];
const limpo = (r) => (/^<w:rPr>\s*<\/w:rPr>$/.test(r) ? '' : r);
/** b: { cor ('accent1' ou 'RRGGBB'), rad (pt) } ou null (tira) */
export function comBrilho(rPr, b) {
  if (!b) return limpo(comEfeito(rPr, 'glow', ''));
  const cor = String(b.cor || 'accent1').replace('#', ''), tema = /^accent[1-6]$/.test(cor), t = tema ? 'schemeClr' : 'srgbClr';
  return comEfeito(rPr, 'glow', `<w14:glow xmlns:w14="${W14}" w14:rad="${Math.round(Math.min(100, Math.max(1, Number(b.rad) || 5)) * PT)}"><w14:${t} w14:val="${tema ? cor : cor.toUpperCase()}"><w14:alpha w14:val="60000"/>${tema ? '<w14:satMod w14:val="175000"/>' : ''}</w14:${t}></w14:glow>`);
}
/** k: a chave de REFLEXOS, ou vazio (tira) */
export function comReflexo(rPr, k) {
  const r = REFLEXOS.find((x) => x[0] === k); if (!r) return limpo(comEfeito(rPr, 'reflection', ''));
  return comEfeito(rPr, 'reflection', `<w14:reflection xmlns:w14="${W14}" w14:blurRad="6350" w14:stA="${r[2] * 1000}" w14:stPos="0" w14:endA="300" w14:endPos="${r[3] * 1000}" w14:dist="${r[4] * PT}" w14:dir="5400000" w14:sx="100000" w14:sy="-100000" w14:kx="0" w14:ky="0" w14:algn="bl"/>`);
}
/** o reflexo da lista mais parecido com o que está no trecho ({ ini, fim, dist }) */
export const chaveDoReflexo = (r) => (!r ? '' : REFLEXOS.reduce((m, x) => { const d = Math.abs(x[3] - r.fim) + Math.abs(x[4] - r.dist) * 12; return d < m[1] ? [x[0], d] : m; }, ['', Infinity])[0]);
export const EFEITO_BR = (o) => (rPr) => { let r = rPr || ''; if ('brilho' in o) r = comBrilho(r, o.brilho); if ('reflexo' in o) r = comReflexo(r, o.reflexo); return r; };
