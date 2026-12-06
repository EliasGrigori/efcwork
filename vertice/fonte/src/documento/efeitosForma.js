/* Vértice Docs · Documento (v0.6.158, 0.7.7e): Formato da Forma › Preenchimento › Gradiente e Efeitos de Forma (Sombra, Brilho e
   Bisel), como no Word: o XML do DrawingML (a:gradFill, a:effectLst, a:scene3d e a:sp3d) e a leitura para o desenho na folha.
   Sem navegador e sem ProseMirror: as galerias, o desenho e os comandos usam o que está aqui. */

import { DIRECOES, SOMBRAS, BISEIS } from './efeitosListas.js';

export { DIRECOES, SOMBRAS, CORES_BRILHO, TAMANHOS_BRILHO, BISEIS } from './efeitosListas.js';
const EMU = 12700;
const hexOk = (h) => String(h || '').replace('#', '').toUpperCase();
const misturar = (hex, alvo, k) => [0, 2, 4].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (alvo - v) * k).toString(16).padStart(2, '0'); }).join('').toUpperCase();
export const clarear = (hex, k) => misturar(hexOk(hex), 255, k);
export const escurecer = (hex, k) => misturar(hexOk(hex), 0, k);

/* ---------- Gradiente: as 9 direções do Word, em Variações Claras e Escuras ---------- */
/** k: 'claro:baixo', 'escuro:centro'... ; base: a cor de agora (hex). Devolve { tipo, ang, cores: [c1, c2] } */
export function gradientePronto(k, base) {
  const [v, d] = String(k).split(':'), dir = DIRECOES.find((x) => x[0] === d);
  if (!dir || (v !== 'claro' && v !== 'escuro')) return null;
  const b = hexOk(base || '4472C4');
  return { tipo: dir[2] == null ? 'radial' : 'linear', ang: dir[2] ?? 0, cores: v === 'claro' ? [clarear(b, 0.6), b] : [b, escurecer(b, 0.45)] };
}
/** o a:gradFill: g = { tipo: 'linear' | 'radial', ang (graus), cores: [hex, hex] } */
export function gradFillXml(g) {
  const [c1, c2] = g.cores.map(hexOk);
  const gs = `<a:gsLst><a:gs pos="0"><a:srgbClr val="${c1}"/></a:gs><a:gs pos="100000"><a:srgbClr val="${c2}"/></a:gs></a:gsLst>`;
  const jeito = g.tipo === 'radial' ? '<a:path path="circle"><a:fillToRect l="50000" t="50000" r="50000" b="50000"/></a:path>' : `<a:lin ang="${Math.round((((Number(g.ang) || 0) % 360) + 360) % 360 * 60000)}" scaled="1"/>`;
  return `<a:gradFill flip="none" rotWithShape="1">${gs}${jeito}<a:tileRect/></a:gradFill>`;
}
/** lê o a:gradFill (as paradas com a cor já resolvida por corDe) */
export function lerGradiente(xml, corDe) {
  const g = /<a:gradFill\b[\s\S]*?<\/a:gradFill>/.exec(xml || '');
  if (!g) return null;
  const paradas = [...g[0].matchAll(/<a:gs pos="(\d+)">([\s\S]*?)<\/a:gs>/g)].map((m) => ({ pos: Number(m[1]) / 100000, ...(corDe(m[2]) || { cor: '#000000', alfa: 1 }) }));
  if (!paradas.length) return null;
  const lin = /<a:lin ang="(\d+)"/.exec(g[0]);
  return { tipo: /<a:path path="(circle|rect|shape)"/.test(g[0]) ? 'radial' : 'linear', ang: lin ? Number(lin[1]) / 60000 : 90, paradas };
}

/* ---------- Efeitos de Forma ---------- */
const SOMBRA_COR = (a) => `<a:srgbClr val="000000"><a:alpha val="${a}"/></a:srgbClr>`;
const ORDEM_EFX = ['blur', 'fillOverlay', 'glow', 'innerShdw', 'outerShdw', 'prstShdw', 'reflection', 'softEdge'];
const filhosEfx = (efx) => {
  const out = {}, dentro = (/<a:effectLst>([\s\S]*?)<\/a:effectLst>/.exec(efx || '') || ['', ''])[1];
  for (const k of ORDEM_EFX) { const m = new RegExp(`<a:${k}\\b[^>]*?(?:\\/>|>[\\s\\S]*?<\\/a:${k}>)`).exec(dentro); if (m) out[k] = m[0]; }
  return out;
};
const montarEfx = (f) => `<a:effectLst>${ORDEM_EFX.map((k) => f[k] || '').join('')}</a:effectLst>`.replace('<a:effectLst></a:effectLst>', '<a:effectLst/>');
export function sombraXml(k) {
  const s = SOMBRAS.find((x) => x[0] === k); if (!s) return null;
  const [, , tipo, dist, dir, blur] = s, at = `blurRad="${blur * EMU}" dist="${dist * EMU}" dir="${dir * 60000}"`;
  return tipo === 'ext' ? { el: 'outerShdw', xml: `<a:outerShdw ${at} algn="${dist ? 'tl' : 'ctr'}" rotWithShape="0">${SOMBRA_COR(40000)}</a:outerShdw>` } : { el: 'innerShdw', xml: `<a:innerShdw ${at}>${SOMBRA_COR(50000)}</a:innerShdw>` };
}
export const brilhoXml = (cor, pt) => `<a:glow rad="${Math.round(pt * EMU)}"><a:srgbClr val="${hexOk(cor)}"><a:alpha val="40000"/></a:srgbClr></a:glow>`;
export function biselXml(k) {
  const b = BISEIS.find((x) => x[0] === k); if (!b) return '';
  return `<a:scene3d><a:camera prst="orthographicFront"/><a:lightRig rig="threePt" dir="t"/></a:scene3d><a:sp3d><a:bevelT w="${b[2] * EMU}" h="${b[3] * EMU}"${k === 'circle' ? '' : ` prst="${k}"`}/></a:sp3d>`;
}

/* ---------- no spPr (o miolo: o que fica entre <wps:spPr> e </wps:spPr>) ---------- */
const RE_EFX = /<a:effectLst\b[^>]*?(?:\/>|>[\s\S]*?<\/a:effectLst>)/;
const RE_LN = /<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/;
const RE_3D = /<a:scene3d\b[\s\S]*?<\/a:scene3d>|<a:sp3d\b[^>]*?(?:\/>|>[\s\S]*?<\/a:sp3d>)/g;
/** põe o effectLst no lugar da ordem do spPr: depois do contorno (a:ln), antes do 3D e do extLst */
function porEfx(d, efx) {
  const sem = d.replace(RE_EFX, '');
  const m = RE_LN.exec(sem);
  if (m) return sem.slice(0, m.index + m[0].length) + efx + sem.slice(m.index + m[0].length);
  const n = /<a:scene3d\b|<a:sp3d\b|<a:extLst\b/.exec(sem);
  return n ? sem.slice(0, n.index) + efx + sem.slice(n.index) : sem + efx;
}
/** Sombra: k de SOMBRAS ou 'nenhuma' (tira a externa e a interna) */
export function comSombra(d, k) {
  const f = filhosEfx((RE_EFX.exec(d) || [''])[0]);
  delete f.outerShdw; delete f.innerShdw; delete f.prstShdw;
  const s = sombraXml(k); if (s) f[s.el] = s.xml;
  return porEfx(d, montarEfx(f));
}
/** Brilho: 'cor:pt' (ex. '4472C4:8') ou 'nenhum' */
export function comBrilho(d, v) {
  const f = filhosEfx((RE_EFX.exec(d) || [''])[0]);
  delete f.glow;
  const [cor, pt] = String(v).split(':');
  if (/^[0-9A-Fa-f]{6}$/.test(cor) && Number(pt) > 0) f.glow = brilhoXml(cor, Number(pt));
  return porEfx(d, montarEfx(f));
}
/** Bisel: k de BISEIS ou 'nenhum' (o 3D vai no fim do spPr, antes do extLst) */
export function comBisel(d, k) {
  const sem = d.replace(RE_3D, ''), x = biselXml(k);
  if (!x) return sem;
  const n = /<a:extLst\b/.exec(sem);
  return n ? sem.slice(0, n.index) + x + sem.slice(n.index) : sem + x;
}

/** o que o desenho precisa: { sombra: { tipo, dx, dy, blur, alfa }, brilho: { cor, rad, alfa }, bisel: { prst, w, h } } (pt) */
export function lerEfeitos(spPr, corDe) {
  const f = filhosEfx((RE_EFX.exec(spPr || '') || [''])[0]), out = {};
  const sh = f.outerShdw || f.innerShdw;
  if (sh) {
    const n = (k) => Number((new RegExp(`\\b${k}="(-?\\d+)"`).exec(sh) || [])[1] || 0);
    const dist = n('dist') / EMU, dir = (n('dir') / 60000) * Math.PI / 180, c = corDe(sh) || { cor: '#000000', alfa: 0.4 };
    out.sombra = { tipo: f.outerShdw ? 'ext' : 'int', dx: +(Math.cos(dir) * dist).toFixed(2), dy: +(Math.sin(dir) * dist).toFixed(2), blur: n('blurRad') / EMU, cor: c.cor, alfa: c.alfa };
  }
  if (f.glow) { const c = corDe(f.glow) || { cor: '#4472C4', alfa: 0.4 }; out.brilho = { cor: c.cor, alfa: c.alfa, rad: Number((/rad="(\d+)"/.exec(f.glow) || [])[1] || 0) / EMU }; }
  const b = /<a:bevelT\b([^>]*)\/?>/.exec(spPr || '');
  if (b) out.bisel = { prst: (/prst="(\w+)"/.exec(b[1]) || [])[1] || 'circle', w: Number((/\bw="(\d+)"/.exec(b[1]) || [])[1] || 76200) / EMU, h: Number((/\bh="(\d+)"/.exec(b[1]) || [])[1] || 76200) / EMU };
  return out;
}
/** o valor do menu de agora (para acender o item): { sombra: k, brilho: 'cor:pt', bisel: k } */
export function efeitosAtuais(spPr) {
  const f = filhosEfx((RE_EFX.exec(spPr || '') || [''])[0]), out = { sombra: 'nenhuma', brilho: 'nenhum', bisel: 'nenhum' };
  for (const [k] of SOMBRAS) { const s = sombraXml(k); if (f[s.el] && f[s.el] === s.xml) out.sombra = k; }
  if (f.glow) { const c = (/val="([0-9A-Fa-f]{6})"/.exec(f.glow) || [])[1], r = Number((/rad="(\d+)"/.exec(f.glow) || [])[1] || 0) / EMU; if (c) out.brilho = `${c.toUpperCase()}:${Math.round(r)}`; }
  const b = /<a:bevelT\b([^>]*)\/?>/.exec(spPr || ''); if (b) out.bisel = (/prst="(\w+)"/.exec(b[1]) || [])[1] || 'circle';
  return out;
}
