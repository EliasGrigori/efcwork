/* Vértice Docs · Documento (v0.6.168, 0.8.0d): o desenho da tinta (a nossa e a do Word) e da Tela de Desenho.
   Cada tinta vira um SVG do tamanho da caixa dela: os traços do InkML vão da caixa deles (com meia ponta de folga) para a caixa da
   figura, como o Word estica a tinta quando a figura muda de tamanho. Caneta com ponta redonda, lápis com grão e marca-texto
   transparente por cima do texto (multiplica a cor). */
import { registrarTinta } from './desenhoDoc.js';
import { lerInk, caixaDosTracos } from './tintaInk.js';
import { pedacos, inkDe, ehTela } from './tintaDoc.js';

export const PT = 72 / 2.54; /* pt por cm */
const CACHE = new Map();
export function inkLido(xml) {
  if (CACHE.has(xml)) return CACHE.get(xml);
  const v = lerInk(xml);
  if (CACHE.size > 60) CACHE.delete(CACHE.keys().next().value);
  CACHE.set(xml, v);
  return v;
}
/** os traços na caixa da figura (pt, a partir do canto): [{ pincel, larg, pts }] */
export function tracosLocais(tracos, w, h) {
  const c = caixaDosTracos(tracos), sx = w / (c.w * PT), sy = h / (c.h * PT), k = Math.sqrt(sx * sy);
  return tracos.map((t) => ({ pincel: t.pincel, larg: Math.max(0.3, Math.max(t.pincel.w, t.pincel.tipo === 'marca' ? t.pincel.h : 0) * PT * k), pts: t.pts.map(([x, y, tm]) => [(x - c.x) * PT * sx, (y - c.y) * PT * sy, tm]) }));
}
/** o caminho suave por pontos (curvas pelos meios, como o "ajustar à curva" do Word) */
export function caminho(pts) {
  if (!pts.length) return '';
  const f = (v) => v.toFixed(2);
  if (pts.length === 1) return `M${f(pts[0][0])} ${f(pts[0][1])}l0.01 0`;
  if (pts.length === 2) return `M${f(pts[0][0])} ${f(pts[0][1])}L${f(pts[1][0])} ${f(pts[1][1])}`;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) d += `Q${f(pts[i][0])} ${f(pts[i][1])} ${f((pts[i][0] + pts[i + 1][0]) / 2)} ${f((pts[i][1] + pts[i + 1][1]) / 2)}`;
  const u = pts[pts.length - 1];
  return d + `L${f(u[0])} ${f(u[1])}`;
}
let seq = 0;
/** o SVG (texto) dos traços locais numa caixa w × h pt */
export function svgTexto(locais, w, h, extra = '', un = 'pt') {
  const id = 'dcLp' + ++seq;
  const temLapis = locais.some((t) => t.pincel.tipo === 'lapis');
  const defs = temLapis ? `<defs><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="3" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.25" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter></defs>` : '';
  const paths = locais.map((t, i) => {
    const p = t.pincel, marca = p.tipo === 'marca';
    return `<path data-i="${i}" d="${caminho(t.pts)}" fill="none" stroke="${p.cor}" stroke-width="${t.larg.toFixed(2)}" stroke-linecap="${marca ? 'square' : 'round'}" stroke-linejoin="round"${marca ? ' opacity="0.5" style="mix-blend-mode:multiply"' : p.alfa < 1 ? ` opacity="${p.alfa.toFixed(2)}"` : ''}${p.tipo === 'lapis' ? ` filter="url(#${id})" opacity="0.9"` : ''}/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.max(0.01, w).toFixed(2)} ${Math.max(0.01, h).toFixed(2)}" width="${w.toFixed(2)}${un}" height="${h.toFixed(2)}${un}"${extra}>${defs}${paths}</svg>`;
}
function svgDe(doc, locais, w, h, k) {
  const caixa = doc.createElement('div');
  caixa.innerHTML = svgTexto(locais, w, h, ` class="dc-tinta" data-k="${k}" style="position:absolute;left:0;top:0;overflow:visible"`);
  const svg = caixa.firstElementChild;
  svg._tinta = { locais, w, h, k };
  return svg;
}

let PARTES = () => [];
/** o elemento da tinta solta (div do tamanho da figura com o SVG) ou da Tela de Desenho (com as tintas de dentro no lugar delas) */
export function elemento(doc, bruto, w, h) {
  const partes = PARTES() || [];
  const d = doc.createElement('div');
  if (ehTela(bruto)) {
    d.className = 'dc-tela';
    d.style.cssText = `position:relative;width:${w}pt;height:${h}pt;line-height:normal;overflow:visible`;
    for (const p of pedacos(bruto)) {
      const xml = inkDe(partes, p.rId);
      if (!xml || !p.ext) continue;
      const lido = inkLido(xml), s = svgDe(doc, tracosLocais(lido.tracos, p.ext.w, p.ext.h), p.ext.w, p.ext.h, p.k);
      s.style.left = p.off.x + 'pt'; s.style.top = p.off.y + 'pt';
      d.appendChild(s);
    }
    return d;
  }
  d.className = 'dc-tinta-caixa';
  d.setAttribute('data-forma', 'tinta');
  d.style.cssText = `position:relative;width:${w}pt;height:${h}pt;line-height:normal;overflow:visible`;
  const p = pedacos(bruto)[0], xml = p && inkDe(partes, p.rId);
  if (xml) d.appendChild(svgDe(doc, tracosLocais(inkLido(xml).tracos, w, h), w, h, 0));
  return d;
}
/** liga o desenho às partes do documento (partes(): as de agora) */
export function registrar(partes) { PARTES = partes; registrarTinta({ elemento }); return true; }
