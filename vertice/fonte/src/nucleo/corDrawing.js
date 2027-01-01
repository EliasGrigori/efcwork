/* Vértice Docs (v0.6.318): contas de cor do desenho do Office que a Planilha e o Documento dividem. */
/** "60000" (cem mil = 100%) ou "60%" (arquivo no formato estrito do Office) → 0,6 */
export const parteDe = (v) => { const s = String(v ?? '0'); const n = s.endsWith('%') ? parseFloat(s) / 100 : parseInt(s, 10) / 100000; return Number.isFinite(n) ? n : 0; };
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn), h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, s, l]; };
const rgb = (h, s, l) => { if (!s) return [l, l, l].map((x) => x * 255); const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((x) => x * 255); };
const em01 = (x) => Math.max(0, Math.min(1, x));
/** o giro do matiz (hueOff, em 60 mil avos de grau) e o ajuste da saturação (satOff) do SmartArt que muda de cor aos poucos: [r, g, b] → [r, g, b] */
export function comDesvio([r, g, b], hue, sat) { if (!hue && !sat) return [r, g, b]; const [h, s, l] = hsl(r, g, b); return rgb((((h + (hue || 0) / 21600000) % 1) + 1) % 1, em01(s + (sat || 0)), l); }
/** o a:xfrm (ou o dsp:txXfrm) → { x, y, w, h, rot } */
export const caixaDoXfrm = (x) => { const o = /<a:off x="(-?\d+)" y="(-?\d+)"/.exec(x || ''), e = /<a:ext cx="(\d+)" cy="(\d+)"/.exec(x || ''); return o && e ? { x: +o[1], y: +o[2], w: +e[1], h: +e[2], rot: (+(/<(?:a:xfrm|dsp:txXfrm)\b[^>]*?\srot="(-?\d+)"/.exec(x) || [])[1] || 0) / 60000 } : null; };
/** onde o texto fica, em partes da forma (0 a 1), e o giro dele em relação à forma: no SmartArt o lugar do texto é próprio (txXfrm), não o do desenho */
export function lugarDoTexto(forma, texto) {
  if (!forma || !texto || !forma.w || !forma.h || !texto.w || !texto.h) return null; const a = -forma.rot * Math.PI / 180, cx = texto.x + texto.w / 2 - forma.x - forma.w / 2, cy = texto.y + texto.h / 2 - forma.y - forma.h / 2, rx = cx * Math.cos(a) - cy * Math.sin(a) + forma.w / 2, ry = cx * Math.sin(a) + cy * Math.cos(a) + forma.h / 2;
  const r = (v) => Math.round(v * 1e4) / 1e4; let g = texto.rot % 360; /* o giro do txXfrm soma com o da forma */ if (g > 180) g -= 360; if (g <= -180) g += 360; return { cx: [r((rx - texto.w / 2) / forma.w), r((ry - texto.h / 2) / forma.h), r(texto.w / forma.w), r(texto.h / forma.h)], rot: Math.round(g * 100) / 100 };
}
