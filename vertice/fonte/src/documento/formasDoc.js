/* Vértice Docs · Documento (v0.6.134, 0.7.3d): as formas do Word (wps:wsp) lidas e desenhadas: a geometria pronta (a:prstGeom,
   pelas definições do ECMA em formasPresets.js, que carrega só quando o documento tem forma), o preenchimento e o contorno
   (do spPr ou do estilo wps:style, com as cores do tema do Office), as setas das linhas e o texto de dentro (wps:txbx). */
import { elementoXml, textoDaCaixaXml, semTextoDasCaixas } from './figura.js';
import { parteDe } from '../nucleo/corDrawing.js'; import { caminhosLivres } from './formaLivre.js'; /* v0.6.256 */
import { caminhosDaForma, corDoCaminho } from './formasGeo.js';
import { lerGradiente, lerEfeitos, efeitosAtuais } from './efeitosForma.js';
import { svgWarp } from './wordArtWarp.js'; /* v0.6.167 (0.8.0c): WordArt transformado */

let PRESETS = null, carregando = null;
/** as definições das 187 formas (só ao precisar) */
export function carregarFormas() {
  if (PRESETS) return Promise.resolve(PRESETS);
  return carregando || (carregando = import('./formasPresets.js').then((m) => (PRESETS = m.default)));
}
export const formasProntas = () => PRESETS;

/* as cores do tema Office (2013 em diante), como o Word usa quando o documento não traz outro tema */
const TEMA = { dk1: '000000', lt1: 'FFFFFF', dk2: '44546A', lt2: 'E7E6E6', accent1: '4472C4', accent2: 'ED7D31', accent3: 'A5A5A5', accent4: 'FFC000', accent5: '5B9BD5', accent6: '70AD47', hlink: '0563C1', folHlink: '954F72' };
const TEMA_OFFICE = { ...TEMA };
const APELIDO = { tx1: 'dk1', bg1: 'lt1', tx2: 'dk2', bg2: 'lt2' };
const hsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; if (mx === mn) return [0, 0, l]; const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h / 6, s, l]; };
const rgb = (h, s, l) => { if (!s) return [l, l, l].map((x) => Math.round(x * 255)); const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((x) => Math.round(x * 255)); };
/** uma cor do DrawingML (srgbClr, schemeClr ou prstClr com lumMod, lumOff, shade, tint): '#RRGGBB' (e a opacidade) ou null */
export function corDML(xml) {
  if (!xml) return null;
  const m = /<a:(srgbClr|schemeClr|prstClr|sysClr)\b([^>]*?)(\/>|>([\s\S]*?)<\/a:\1>)/.exec(xml);
  if (!m) return null;
  const at = m[2], mods = m[4] || '';
  const val = (/\bval="([^"]+)"/.exec(at) || [])[1] || '';
  let hex = m[1] === 'srgbClr' ? val : m[1] === 'schemeClr' ? TEMA[APELIDO[val] || val] || '000000' : m[1] === 'sysClr' ? (/lastClr="([0-9A-Fa-f]{6})"/.exec(at) || [])[1] || '000000' : { white: 'FFFFFF', black: '000000', red: 'FF0000', blue: '0000FF', green: '008000', yellow: 'FFFF00', gray: '808080' }[val] || '000000';
  let [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const n = (k) => { const x = new RegExp(`<a:${k} val="(-?[\\d.]+%?)"`).exec(mods); return x ? parteDe(x[1]) : null; }; /* v0.6.318 (D-245) */
  const sh = n('shade'), ti = n('tint'), lm = n('lumMod'), lo = n('lumOff'), al = n('alpha');
  if (sh != null) [r, g, b] = [r, g, b].map((x) => Math.round(x * sh));
  if (ti != null) [r, g, b] = [r, g, b].map((x) => Math.round(255 - (255 - x) * ti));
  if (lm != null || lo != null) { const [h, s, l] = hsl(r, g, b); [r, g, b] = rgb(h, s, Math.min(1, Math.max(0, l * (lm == null ? 1 : lm) + (lo || 0)))); }
  return { cor: '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(), alfa: al == null ? 1 : al };
}
const ESPESSURA_TEMA = [0, 6350, 12700, 19050];

/** o que muda o desenho da forma */
/* v0.6.169 (0.8.1a): os efeitos do tema (Design › Efeitos): a forma sem efeito próprio e com effectRef 1 a 3 usa o efeito do tema */
let EFEITOS_TEMA = [], TEMA_VISTO = null;
export function definirTemaFormas(xml) {
  if (xml === TEMA_VISTO) return;
  TEMA_VISTO = xml;
  const esq = (/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/.exec(xml || '') || [''])[0]; /* v0.6.263: as cores do tema DO DOCUMENTO (a forma saía sempre com as do Office 2013) */
  for (const k of Object.keys(TEMA)) { const m = new RegExp(`<a:${k}>\\s*<a:(?:srgbClr val|sysClr\\b[^>]*lastClr)="([0-9A-Fa-f]{6})"`).exec(esq); TEMA[k] = m ? m[1].toUpperCase() : TEMA_OFFICE[k]; }
  EFEITOS_TEMA = [...((/<a:effectStyleLst>([\s\S]*?)<\/a:effectStyleLst>/.exec(xml || '') || [])[1] || '').matchAll(/<a:effectStyle>([\s\S]*?)<\/a:effectStyle>/g)].map((m) => m[1]);
}
function efeitoDoTema(spPr, estilo) {
  if (/<a:effectLst\b|<a:effectDag\b/.test(spPr)) return {};
  const r = /<a:effectRef idx="(\d+)"(?:\/>|>([\s\S]*?)<\/a:effectRef>)/.exec(estilo || '');
  const k = r ? Number(r[1]) : 0, x = k > 0 && EFEITOS_TEMA[Math.min(k, EFEITOS_TEMA.length) - 1];
  if (!x) return {};
  const cor = (r[2] || '').trim() || '<a:schemeClr val="accent1"/>', comCor = x.replace(/<a:schemeClr val="phClr"\s*\/>/g, cor).replace(/<a:schemeClr val="phClr">/g, cor.replace(/\/>$/, '>'));
  const e = lerEfeitos(comCor, corDML), reflexo = /<a:reflection\b/.test(x);
  return Object.keys(e).length || reflexo ? { efeitos: { ...e, ...(reflexo ? { reflexo: true } : {}) }, efeitoTema: k } : {};
}
export function lerForma(bruto) {
  const pedaco = (b, n) => { const e = elementoXml(b, n); return e && b.slice(e.ini, e.fim); }, ch = pedaco(bruto, 'mc:Choice') || bruto; /* v0.6.263: caixa com outra forma dentro */
  const inteiro = pedaco(ch, 'wps:wsp'); if (!inteiro) return null;
  const texto = textoDaCaixaXml(inteiro), wsp = texto ? semTextoDasCaixas(inteiro) : inteiro;
  const spPr = (/<wps:spPr\b[^>]*\/>|<wps:spPr\b[^>]*>[\s\S]*?<\/wps:spPr>/.exec(wsp) || [''])[0];
  const estilo = (/<wps:style>[\s\S]*?<\/wps:style>/.exec(wsp) || [''])[0];
  const geo = /<a:prstGeom prst="(\w+)"/.exec(spPr);
  const adj = {};
  for (const g of (/<a:avLst>([\s\S]*?)<\/a:avLst>/.exec(spPr) || ['', ''])[1].matchAll(/<a:gd name="(\w+)" fmla="val (-?\d+)"/g)) adj[g[1]] = Number(g[2]);
  const ln = (/<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/.exec(spPr) || [''])[0];
  const antesDoLn = spPr.replace(/<a:ln\b[\s\S]*$/, '');
  /* preenchimento: o do spPr; sem ele, o do estilo (fillRef) */
  let fundo = null;
  if (/<a:noFill\/>/.test(antesDoLn)) fundo = null;
  else if (/<a:solidFill>/.test(antesDoLn)) fundo = corDML((/<a:solidFill>[\s\S]*?<\/a:solidFill>/.exec(antesDoLn) || [''])[0]);
  else if (/<a:gradFill\b/.test(antesDoLn)) fundo = corDML((/<a:gs\b[\s\S]*?<\/a:gs>/.exec(antesDoLn) || [''])[0]);
  else { const fr = /<a:fillRef idx="(\d+)">([\s\S]*?)<\/a:fillRef>/.exec(estilo); if (fr && fr[1] !== '0') fundo = corDML(fr[2]); }
  /* contorno: o do spPr; sem cor nele, o do estilo (lnRef) */
  let linha = null;
  const lr = /<a:lnRef idx="(\d+)">([\s\S]*?)<\/a:lnRef>/.exec(estilo);
  if (!/<a:noFill\/>/.test(ln)) {
    const c = /<a:solidFill>/.test(ln) ? corDML((/<a:solidFill>[\s\S]*?<\/a:solidFill>/.exec(ln) || [''])[0]) : lr && lr[1] !== '0' ? corDML(lr[2]) : null;
    if (c) linha = { ...c, w: (Number((/<a:ln\b[^>]*\bw="(\d+)"/.exec(ln) || [])[1]) || ESPESSURA_TEMA[lr ? Number(lr[1]) : 1] || 9525) / 12700,
      traco: (/<a:prstDash val="(\w+)"/.exec(ln) || [])[1] || 'solid', dupla: /cmpd="dbl"/.test(ln),
      inicio: (/<a:headEnd\b[^>]*type="(\w+)"/.exec(ln) || [])[1] || 'none', fim: (/<a:tailEnd\b[^>]*type="(\w+)"/.exec(ln) || [])[1] || 'none' };
  }
  const xfrm = (/<a:xfrm\b[^>]*>/.exec(spPr) || [''])[0];
  const body = (/<wps:bodyPr\b[^>]*>/.exec(wsp) || [''])[0];
  const ins = (k, pad) => { const x = new RegExp(`\\b${k}="(\\d+)"`).exec(body); return (x ? Number(x[1]) : pad) / 12700; };
  const fonte = corDML((/<a:fontRef\b[^>]*>([\s\S]*?)<\/a:fontRef>/.exec(estilo) || ['', ''])[1]);
  return {
    prst: geo ? geo[1] : (/<a:custGeom\b/.test(spPr) ? 'custom' : 'rect'), livre: geo ? null : spPr, adj, fundo, linha,
    rot: Number((/\brot="(-?\d+)"/.exec(xfrm) || [])[1] || 0) / 60000, flipH: /flipH="1"/.test(xfrm), flipV: /flipV="1"/.test(xfrm),
    warp: (/<a:prstTxWarp prst="(\w+)"/.exec(wsp) || [])[1] || null, /* v0.6.167 */
    caixa: /<wps:cNvSpPr\b[^>]*txBox="1"/.test(wsp), texto,
    cadeia: (/<wps:txbx\b[^>]*\bid="(\d+)"/.exec(wsp) || [])[1] || null, ligada: (() => { const m = /<wps:linkedTxbx\b[^>]*\bid="(\d+)"[^>]*\bseq="(\d+)"/.exec(wsp); return m ? { id: m[1], seq: Number(m[2]) } : null; })(), /* v0.6.157: caixas de texto ligadas */
    ins: { l: ins('lIns', 91440), t: ins('tIns', 45720), r: ins('rIns', 91440), b: ins('bIns', 45720) },
    ancoraTexto: (/\banchor="(\w+)"/.exec(body) || [])[1] || 't', vert: (/\bvert="(\w+)"/.exec(body) || [])[1] || 'horz',
    corTexto: fonte ? fonte.cor : null, cresce: /<a:spAutoFit\b/.test(wsp),
    grad: /<a:gradFill\b/.test(antesDoLn) ? lerGradiente(antesDoLn, corDML) : null, efeitos: lerEfeitos(spPr, corDML), efeitosK: efeitosAtuais(spPr), ...efeitoDoTema(spPr, estilo), /* v0.6.158: Gradiente e Efeitos de Forma */
  };
}

/* v0.6.157 (0.7.7d): caixas de texto ligadas (Criar Vínculo): o texto da 1ª caixa que não cabe continua nas seguintes, linha inteira por linha inteira */
const TEXTOS_CADEIA = new Map();
let pedidoCadeia = 0;
function agendarCadeias(doc) { const w = doc.defaultView; if (!w || pedidoCadeia) return; pedidoCadeia = w.requestAnimationFrame(() => { pedidoCadeia = 0; if (ajustarCadeias(doc)) { if (semMedida++ < 40) agendarCadeias(doc); } else semMedida = 0; }); } /* v0.6.280: caixa ainda sem tamanho (o app acabando de montar): tenta de novo no próximo quadro */
let semMedida = 0;
export function ajustarCadeias(doc) {
  const grupos = new Map(); let falta = false;
  for (const t of doc.querySelectorAll('[data-cadeia]')) { const raiz = t.closest('.dc-texto, .dc-imprimir, .dc-folhas') || doc.body, k = t.getAttribute('data-cadeia'); if (!grupos.has(raiz)) grupos.set(raiz, new Map()); const g = grupos.get(raiz); if (!g.has(k)) g.set(k, []); g.get(k).push(t); }
  for (const g of grupos.values()) for (const caixas of g.values()) {
    caixas.sort((a, b) => Number(a.getAttribute('data-seq')) - Number(b.getAttribute('data-seq')));
    const t0 = caixas[0]; if (!t0 || t0.getAttribute('data-seq') !== '0' || !t0.firstElementChild) continue;
    if (!t0.clientHeight) { falta = true; continue; }
    const r0 = t0.getBoundingClientRect(), esc = (r0.width / (t0.offsetWidth || r0.width || 1)) || 1, c0 = t0.firstElementChild, topo = c0.getBoundingClientRect().top;
    const g2 = doc.createRange(); g2.selectNodeContents(c0);
    const fundos = [...new Set([...g2.getClientRects()].filter((r) => r.height > 0).map((r) => Math.round((r.bottom - topo) / esc * 10) / 10))].sort((a, b) => a - b);
    let antes = 0;
    caixas.forEach((t, i) => {
      if (i > 0 && t.querySelector(':scope > [data-espera]')) { const novo = c0.cloneNode(true), velho = t.firstElementChild; novo.style.width = velho.style.width; velho.replaceWith(novo); }
      const h = t.clientHeight, cabe = fundos.filter((y) => y <= antes + h + 0.5).pop() ?? antes + h, corte = Math.max(antes, cabe);
      const c = t.firstElementChild; if (!c) return;
      if (i > 0) c.style.transform = `translateY(${-antes}px)`;
      t.style.clipPath = `inset(0 0 ${Math.max(0, h - (corte - antes))}px 0)`;
      t.style.visibility = ''; t.removeAttribute('data-escrevendo');
      antes = corte;
    });
  }
  return falta;
}

/* v0.6.158 (0.7.7e): o gradiente (defs) e os efeitos: sombra externa e brilho no filtro CSS do SVG; sombra interna e bisel num filtro do SVG */
const rgba = (hex, a) => { const h = hex.replace('#', ''); return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`; };
const LUZ_BISEL = { circle: [0.5, 1, 20], relaxedInset: [0.6, 0.8, 14], cross: [0.35, -1, 22], coolSlant: [0.3, 1.2, 30], angle: [0.2, 1.4, 34], softRound: [0.8, 0.9, 12], convex: [0.7, 1.2, 16], slope: [0.4, 1.1, 26], divot: [0.45, -1.1, 18], riblet: [0.25, 0.9, 40], hardEdge: [0.15, 1.5, 40], artDeco: [0.3, -0.9, 28] };
function defsEfeitos(f, id) {
  const out = { defs: '', css: '', filtro: false }, e = f.efeitos || {};
  if (f.grad) {
    const g = f.grad, st = g.paradas.map((p) => `<stop offset="${p.pos}" stop-color="${p.cor}"${p.alfa < 1 ? ` stop-opacity="${p.alfa}"` : ''}/>`).join('');
    if (g.tipo === 'radial') out.defs += `<radialGradient id="${id}g" cx=".5" cy=".5" r=".71">${st}</radialGradient>`;
    else { const a = (g.ang * Math.PI) / 180, c = Math.cos(a) / 2, s = Math.sin(a) / 2; out.defs += `<linearGradient id="${id}g" x1="${0.5 - c}" y1="${0.5 - s}" x2="${0.5 + c}" y2="${0.5 + s}">${st}</linearGradient>`; }
  }
  const css = [];
  if (e.brilho && e.brilho.rad > 0) css.push(`drop-shadow(0 0 ${(e.brilho.rad / 2).toFixed(2)}pt ${rgba(e.brilho.cor, Math.min(1, e.brilho.alfa * 1.6))})`, `drop-shadow(0 0 ${(e.brilho.rad / 2).toFixed(2)}pt ${rgba(e.brilho.cor, e.brilho.alfa)})`);
  if (e.sombra && e.sombra.tipo === 'ext') css.push(`drop-shadow(${e.sombra.dx}pt ${e.sombra.dy}pt ${(e.sombra.blur / 2).toFixed(2)}pt ${rgba(e.sombra.cor, e.sombra.alfa)})`);
  out.css = css.join(' ');
  const int = e.sombra && e.sombra.tipo === 'int' ? e.sombra : null, b = e.bisel;
  if (int || b) {
    let fx = '<feMerge result="base"><feMergeNode in="SourceGraphic"/></feMerge>';
    if (int) fx = `<feComponentTransfer in="SourceAlpha"><feFuncA type="table" tableValues="1 0"/></feComponentTransfer><feGaussianBlur stdDeviation="${(int.blur / 2).toFixed(2)}"/><feOffset dx="${int.dx}" dy="${int.dy}" result="io"/><feFlood flood-color="${int.cor}" flood-opacity="${int.alfa}"/><feComposite in2="io" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="is"/><feMerge result="base"><feMergeNode in="SourceGraphic"/><feMergeNode in="is"/></feMerge>`;
    if (b) { const [k, z, ex] = LUZ_BISEL[b.prst] || LUZ_BISEL.circle; fx += `<feGaussianBlur in="SourceAlpha" stdDeviation="${Math.max(0.5, b.w * k).toFixed(2)}" result="bb"/><feSpecularLighting in="bb" surfaceScale="${(Math.max(1, b.h) * z).toFixed(2)}" specularConstant=".9" specularExponent="${ex}" lighting-color="#fff" result="sp"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting><feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/><feComposite in="base" in2="sp2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>`; }
    out.defs += int ? `<filter id="${id}x" x="-60%" y="-60%" width="220%" height="220%">${fx}</filter>` /* v0.6.178 (Grok 169.1): a sombra interna precisa de espaço em volta para não sair fraca (o Interno quase não aparecia) */ : `<filter id="${id}x" x="-10%" y="-10%" width="120%" height="120%">${fx}</filter>`;
    out.filtro = true;
  }
  if (out.defs) out.defs = `<defs>${out.defs}</defs>`;
  return out;
}

const TRACOS = { dash: '4 3', sysDash: '3 1', lgDash: '8 3', dot: '1 2', sysDot: '1 1', dashDot: '4 2 1 2', lgDashDot: '8 3 1 3', sysDashDot: '3 1 1 1' };
const LINHAS = new Set(['line', 'lineInv', 'straightConnector1', 'bentConnector2', 'bentConnector3', 'bentConnector4', 'bentConnector5', 'curvedConnector2', 'curvedConnector3', 'curvedConnector4', 'curvedConnector5', 'arc', 'leftBracket', 'rightBracket', 'leftBrace', 'rightBrace', 'bracketPair', 'bracePair']);
export const ehLinha = (prst) => /^(line|lineInv|straightConnector1|bentConnector\d|curvedConnector\d)$/.test(prst);
let seq = 0;

/** o elemento da forma (w × h em pt): o SVG da geometria e, por cima, o texto de dentro.
    caixaDeTexto(xml, largura): desenha os parágrafos do w:txbxContent (paginar.js) */
export function elementoForma(doc, bruto, w, h, caixaDeTexto = null) {
  const f = lerForma(bruto);
  if (!f) return null;
  const d = doc.createElement('div');
  d.className = 'dc-forma';
  d.setAttribute('data-forma', f.prst);
  d.style.cssText = `position:relative;box-sizing:border-box;width:${w}pt;height:${h}pt;line-height:normal;font-size:12pt;overflow:visible`;
  const ln = f.linha, esp = ln ? Math.max(0.25, ln.w) : 0;
  const defs = PRESETS && PRESETS[f.prst];
  let caixaTexto = { l: 0, t: 0, r: w, b: h };
  const efx = f.efeitos || {}, comEfeito = !!(f.grad || efx.sombra || efx.brilho || efx.bisel || efx.reflexo); /* v0.6.158: gradiente e efeitos vão no SVG */
  if (f.prst === 'rect' && !comEfeito && !(ln && (ln.traco !== 'solid' || ln.dupla))) {
    /* retângulo simples (a caixa de texto do Word): fundo e borda do próprio elemento, como antes (medida igual à do LibreOffice) */
    if (f.fundo) d.style.background = f.fundo.cor;
    if (f.fundo && f.fundo.alfa < 1) d.style.background = f.fundo.cor + Math.round(f.fundo.alfa * 255).toString(16).padStart(2, '0');
    if (ln) d.style.border = `${esp}pt solid ${ln.cor}`;
  } else {
    const ns = 'http://www.w3.org/2000/svg', svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'dc-forma-svg');
    const sw = Math.max(1, w), sh = Math.max(1, h); /* linha deitada ou em pé: altura (ou largura) 0 apagava o desenho */
    svg.setAttribute('viewBox', `0 0 ${sw} ${sh}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = `position:absolute;left:0;top:${h < 1 ? -0.5 : 0}pt;width:${sw}pt;height:${sh}pt;overflow:visible;pointer-events:none${f.flipH || f.flipV ? `;transform:scale(${f.flipH ? -1 : 1},${f.flipV ? -1 : 1})` : ''}`;
    let caminhos = f.prst === 'custom' ? caminhosLivres(f.livre, w, h) : null;
    if (caminhos) { /* v0.6.256: à mão livre */ } else if (defs) { const r = caminhosDaForma(defs, w, h, f.adj); caminhos = r.caminhos; caixaTexto = r.texto; }
    else if (f.prst === 'ellipse' || f.prst === 'flowChartConnector') caminhos = [{ d: `M0 ${h / 2}A${w / 2} ${h / 2} 0 1 1 ${w} ${h / 2}A${w / 2} ${h / 2} 0 1 1 0 ${h / 2}Z`, fill: 'norm', stroke: true }];
    else if (ehLinha(f.prst)) caminhos = [{ d: `M0 0L${w} ${h}`, fill: 'none', stroke: true }];
    else caminhos = [{ d: `M0 0H${w}V${h}H0Z`, fill: 'norm', stroke: true }];
    const id = 'dcf' + (++seq);
    let marcas = '';
    if (ln && (ln.inicio !== 'none' || ln.fim !== 'none')) {
      const ponta = (k, nome) => `<marker id="${id}${k}" viewBox="0 0 10 10" refX="${k === 'i' ? 1 : 9}" refY="5" markerWidth="${Math.max(3, 6 - esp)}" markerHeight="${Math.max(3, 6 - esp)}" orient="auto-start-reverse">${nome === 'oval' ? '<circle cx="5" cy="5" r="4"/>' : nome === 'diamond' ? '<path d="M5 0L10 5L5 10L0 5Z"/>' : nome === 'arrow' ? '<path d="M0 0L10 5L0 10" fill="none" stroke-width="1.6"/>' : '<path d="M0 0L10 5L0 10Z"/>'}</marker>`;
      marcas = `<defs style="color:${ln.cor}">${ln.inicio !== 'none' ? ponta('i', ln.inicio) : ''}${ln.fim !== 'none' ? ponta('f', ln.fim) : ''}</defs>`;
    }
    const extra = defsEfeitos(f, id); /* v0.6.158 (0.7.7e): Gradiente, Sombra, Brilho e Bisel */
    if (extra.css) svg.style.filter = extra.css;
    if (efx.reflexo) { svg.style.webkitBoxReflect = 'below 1pt linear-gradient(transparent 55%, rgba(255,255,255,.38))'; d.style.marginBottom = (h * 0.45 + 1).toFixed(1) + 'pt'; } /* v0.6.169: Reflexo do tema; v0.6.178 (Grok 169.1): o reflexo ganha o espaço dele embaixo (o efeito a mais do Word, wp:effectExtent), sem passar por cima da linha de baixo */
    svg.innerHTML = marcas + extra.defs + (extra.filtro ? `<g filter="url(#${id}x)">` : '') + caminhos.map((c, i) => {
      const fill = c.fill === 'none' || !f.fundo ? 'none' : f.grad && c.fill === 'norm' ? `url(#${id}g)` : corDoCaminho(f.fundo.cor, c.fill);
      const stroke = c.stroke && ln ? ln.cor : 'none';
      const ultimo = i === caminhos.length - 1 || caminhos.slice(i + 1).every((x) => !x.stroke);
      return `<path d="${c.d}" fill="${fill}"${f.fundo && f.fundo.alfa < 1 && fill !== 'none' ? ` fill-opacity="${f.fundo.alfa}"` : ''} stroke="${stroke}" stroke-width="${esp}" stroke-linejoin="round"${ln && TRACOS[ln.traco] ? ` stroke-dasharray="${TRACOS[ln.traco].split(' ').map((x) => x * esp).join(' ')}"` : ''}${ln && c.stroke && ultimo && ln.inicio !== 'none' ? ` marker-start="url(#${id}i)"` : ''}${ln && c.stroke && ultimo && ln.fim !== 'none' ? ` marker-end="url(#${id}f)"` : ''} vector-effect="non-scaling-stroke"/>`;
    }).join('') + (extra.filtro ? '</g>' : '');
    svg.querySelectorAll('marker path, marker circle').forEach((x) => { x.setAttribute('fill', x.getAttribute('fill') === 'none' ? 'none' : ln.cor); x.setAttribute('stroke', ln.cor); });
    d.appendChild(svg); /* o giro fica com quem posiciona (a caixa da flutuante gira com as alças) */
  }
  if (f.cadeia && f.texto != null) TEXTOS_CADEIA.set(f.cadeia, f.texto); /* v0.6.157: a 1ª caixa da cadeia guarda o texto para as ligadas */
  if (f.ligada && f.texto == null && TEXTOS_CADEIA.has(f.ligada.id)) f.texto = TEXTOS_CADEIA.get(f.ligada.id);
  const torto = f.warp && f.warp !== 'textNoShape' && f.texto; /* v0.6.167 (0.8.0c): o WordArt transformado: as letras no caminho; o texto normal fica invisível por baixo (é nele que se escreve) */
  if (torto) { d.setAttribute('data-warp', f.warp); d.appendChild(svgWarp(doc, f.texto, f.warp, w, h)); }
  if ((f.texto != null || f.ligada) && caixaDeTexto && !LINHAS.has(f.prst)) {
    const simples = d.style.border !== '' || d.style.background !== '';
    const bw = simples && ln ? esp : 0;
    const L = caixaTexto.l + f.ins.l + bw, T = caixaTexto.t + f.ins.t + bw, R = w - caixaTexto.r + f.ins.r + bw, B = h - caixaTexto.b + f.ins.b + bw;
    const t = doc.createElement('div');
    t.className = 'dc-forma-texto';
    const vert = f.vert === 'vert' || f.vert === 'eaVert' ? 90 : f.vert === 'vert270' ? 270 : 0;
    const larg = Math.max(10, (vert ? h : w) - L - R);
    t.style.cssText = `position:absolute;left:${L - bw}pt;top:${T - bw}pt;right:${R - bw}pt;bottom:${B - bw}pt;display:flex;flex-direction:column;justify-content:${{ ctr: 'center', b: 'flex-end' }[f.ancoraTexto] || 'flex-start'};overflow:visible;${f.corTexto ? `color:${f.corTexto};` : ''}`;
    if (vert) { t.style.writingMode = vert === 90 ? 'vertical-rl' : 'vertical-rl'; if (vert === 270) t.style.transform = 'rotate(180deg)'; }
    let c = f.texto != null ? caixaDeTexto(f.texto, larg) : null;
    if (!c && f.ligada) { c = doc.createElement('div'); c.style.width = larg + 'pt'; c.setAttribute('data-espera', ''); } /* v0.6.280: a ligada desenhada antes da primeira recebe o texto dela no ajuste (na impressão a segunda coluna sumia) */
    if (c && (f.cadeia || f.ligada)) { t.setAttribute('data-cadeia', f.cadeia || f.ligada.id); t.setAttribute('data-seq', String(f.ligada ? f.ligada.seq : 0)); t.style.overflow = 'hidden'; t.style.justifyContent = 'flex-start'; if (f.ligada) t.style.visibility = 'hidden'; agendarCadeias(doc); }
    if (c) t.appendChild(c);
    /* v0.6.325 (D-290): o texto que não cabe na caixa de altura fixa não passa por cima do que vem embaixo (como no Word e no papel); 3 pt de folga para a letra trocada */
    if (c && f.texto != null && !f.cadeia && !f.ligada && !f.cresce && !vert && !/^(ctr|b)$/.test(f.ancoraTexto) && !c.querySelector('.dc-ancora')) { const g = 6, s = t.style; s.left = L - bw - g + 'pt'; s.right = R - bw - g + 'pt'; s.top = T - bw - g + 'pt'; s.bottom = B - bw - 3 + 'pt'; s.padding = `${g}pt ${g}pt 3pt`; s.overflow = 'hidden'; }
    d.appendChild(t);
  }
  return d;
}

/* ---- v0.6.135 (0.7.3e): o grupo do Word (wpg:wgp): as formas e imagens de dentro, cada uma no lugar dela, na escala do grupo ---- */
const filhosDoGrupo = (xml) => {
  const out = [], re = /<(wps:wsp|pic:pic|wpg:grpSp)\b/g;
  let m, fim = 0;
  const dentro = (/<wpg:wgp\b[^>]*>([\s\S]*)<\/wpg:wgp>/.exec(xml) || ['', ''])[1];
  while ((m = re.exec(dentro))) {
    if (m.index < fim) continue;
    const tag = m[1], abre = new RegExp(`<${tag}\\b`, 'g'), fecha = new RegExp(`</${tag}>`, 'g');
    let nivel = 0, i = m.index, j = -1;
    abre.lastIndex = i; fecha.lastIndex = i;
    for (;;) { /* o fim do elemento (o grupo de dentro pode ter outro) */
      const a = abre.exec(dentro), f = fecha.exec(dentro);
      if (!f) break;
      if (a && a.index < f.index) { nivel++; abre.lastIndex = a.index + 1; fecha.lastIndex = a.index + 1; continue; }
      nivel--; abre.lastIndex = f.index + 1; fecha.lastIndex = f.index + 1;
      if (nivel === 0) { j = f.index + f[0].length; break; }
    }
    if (j < 0) break;
    out.push({ tag, xml: dentro.slice(i, j) }); fim = j; re.lastIndex = j;
  }
  return out;
};
const xfrmDe = (xml) => {
  const x = (/<a:xfrm\b[^>]*>[\s\S]*?<\/a:xfrm>/.exec(xml) || [''])[0], n = (re) => Number((re.exec(x) || [])[1] || 0);
  return { x: n(/<a:off x="(-?\d+)"/), y: n(/<a:off [^>]*y="(-?\d+)"/), w: n(/<a:ext cx="(\d+)"/), h: n(/<a:ext [^>]*cy="(\d+)"/), chX: n(/<a:chOff x="(-?\d+)"/), chY: n(/<a:chOff [^>]*y="(-?\d+)"/), chW: n(/<a:chExt cx="(\d+)"/), chH: n(/<a:chExt [^>]*cy="(\d+)"/), rot: n(/\brot="(-?\d+)"/) / 60000 };
};
export const ehGrupo = (bruto) => /<wpg:wgp\b/.test(bruto || '');
/** o desenho do grupo (w × h em pt). imagem(xml): o endereço da figura de uma pic:pic de dentro */
export function elementoGrupo(doc, bruto, w, h, caixaDeTexto = null, imagem = null) {
  const g = doc.createElement('div');
  g.className = 'dc-forma dc-grupo';
  g.setAttribute('data-forma', 'grupo');
  g.style.cssText = `position:relative;width:${w}pt;height:${h}pt;line-height:normal;font-size:12pt;overflow:visible`;
  const gx = xfrmDe((/<wpg:grpSpPr\b[\s\S]*?<\/wpg:grpSpPr>/.exec(bruto) || [''])[0]);
  const kx = gx.chW ? w / (gx.chW / 12700) : 1, ky = gx.chH ? h / (gx.chH / 12700) : 1;
  for (const f of filhosDoGrupo(bruto)) {
    const t = xfrmDe(f.xml), x = ((t.x - gx.chX) / 12700) * kx, y = ((t.y - gx.chY) / 12700) * ky, fw = (t.w / 12700) * kx, fh = (t.h / 12700) * ky;
    let el = null;
    if (f.tag === 'wps:wsp') el = elementoForma(doc, f.xml, fw, fh, caixaDeTexto);
    else if (f.tag === 'pic:pic') { const src = imagem && imagem(f.xml); if (src) { el = doc.createElement('img'); el.src = src; el.alt = ''; el.draggable = false; el.style.cssText = `display:block;width:${fw}pt;height:${fh}pt`; } }
    else if (f.tag === 'wpg:grpSp') el = elementoGrupo(doc, `<wpg:wgp>${f.xml.replace(/^<wpg:grpSp\b[^>]*>|<\/wpg:grpSp>$/g, '').replace(/<wpg:grpSpPr>/, '<wpg:grpSpPr>')}</wpg:wgp>`, fw, fh, caixaDeTexto, imagem);
    if (!el) continue;
    el.style.position = 'absolute'; el.style.left = x + 'pt'; el.style.top = y + 'pt';
    if (t.rot) el.style.transform = `rotate(${t.rot}deg)`;
    g.appendChild(el);
  }
  return g;
}
