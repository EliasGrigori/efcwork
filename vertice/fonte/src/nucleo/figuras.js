/* Vértice Docs (v0.6.259): os tipos de figura que o app guarda (texto data:) e o endereço que a tela mostra. O EMF e o WMF ficam guardados como vieram
   (voltam iguais para o Excel e o Word) e aparecem desenhados por metafigura.js. */
import { metafiguraParaSvg, svgParaUrl } from './metafigura.js';
export const RX_FIGURA = /^data:image\/(png|jpeg|webp|gif|bmp|x-emf|x-wmf);base64,([A-Za-z0-9+/=]+)$/;
export const MIME_FIGURA = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', emf: 'image/x-emf', wmf: 'image/x-wmf' };
/** 'x-emf' → 'emf' (o fim do nome do arquivo) e 'emf' → 'image/x-emf' */
export const extDaFigura = (tipo) => String(tipo).replace(/^x-/, '');
export const ehMeta = (src) => typeof src === 'string' && /^data:image\/x-[ew]mf;/.test(src);
const doTexto = (b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const jaFeitas = new Map();
const VAZIA = svgParaUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" width="120" height="60"><rect x="1" y="1" width="118" height="58" fill="none" stroke="#999" stroke-dasharray="4 3"/><text x="60" y="34" font-family="sans-serif" font-size="10" fill="#777" text-anchor="middle">desenho do Office</text></svg>');
/** o endereço para mostrar: o mesmo, ou o SVG do EMF/WMF (guardado para não desenhar de novo) */
export function vistaDaImagem(src) {
  if (!ehMeta(src)) return src; const ch = src.length + ':' + src.slice(-80) + src.slice(200, 280); let u = jaFeitas.get(ch); if (u) return u;
  const r = metafiguraParaSvg(doTexto(src.slice(src.indexOf(',') + 1))); u = r ? svgParaUrl(r.svg) : VAZIA; if (jaFeitas.size > 60) jaFeitas.delete(jaFeitas.keys().next().value); jaFeitas.set(ch, u); return u;
}
