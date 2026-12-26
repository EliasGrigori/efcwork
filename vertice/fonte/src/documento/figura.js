/* Vértice Docs · Documento (v0.6.133, 0.7.3c): a imagem como o Word guarda (wp:inline ou wp:anchor) lida para desenhar:
   quebra de texto, posição, ordem (relativeHeight), girar e espelhar (a:xfrm), corte (a:srcRect), cores (a:lum, a:grayscl,
   a:biLevel, a:alphaModFix), borda (a:ln), forma (a:prstGeom) e sombra (a:outerShdw). Só lê e monta o CSS: mudar o XML fica
   em imagemAjustes.js, que carrega só ao usar. */
const EMU = 12700;
const num = (re, s, pad = 0) => { const m = re.exec(s || ''); return m ? Number(m[1]) : pad; };

/** a geometria da folha, para posições presas à página ou à margem (o editor atualiza ao medir a folha) */
const G = { largura: 425.2, esq: 85.05, dir: 85.05, cima: 70.85, baixo: 70.85, larguraPag: 595.3, alturaPag: 841.9 };
export const definirGeometriaFig = (g) => Object.assign(G, g);
export const geometriaFig = () => G;

const QUEBRAS = { wrapSquare: 'quadrado', wrapTight: 'comprimido', wrapThrough: 'atraves', wrapTopAndBottom: 'superior' };
export const QUEBRA_FLUTUA = new Set(['quadrado', 'comprimido', 'atraves', 'superior']);

function eixo(bruto, nome) {
  const m = new RegExp(`<wp:position${nome} relativeFrom="(\\w+)">\\s*(?:<wp:posOffset>(-?\\d+)</wp:posOffset>|<wp:align>(\\w+)</wp:align>)`).exec(bruto);
  return m ? { de: m[1], off: m[2] != null ? Number(m[2]) / EMU : null, alin: m[3] || null } : { de: nome === 'H' ? 'column' : 'paragraph', off: 0, alin: null };
}

/** tudo que muda o desenho da imagem; null se não for uma imagem do Word */
/* v0.6.263: o desenho em VML (vmlDesenho.js, só quando o documento tem) vira o XML do Word de hoje na hora de desenhar */
let VML = null;
export const registrarVml = (m) => { VML = m; };
/** v0.6.273: o desenho antigo no formato em que dá para editar (null: não é VML, ou só dá para ver) */
export const vmlEditavel = (b) => (VML && b && b.includes('<w:pict') ? VML.vmlParaEditar(b) : null);
export const desenhosDe = (b) => (VML && b && /<w:(?:pict|object)\b/.test(b) && !/<w:drawing\b/.test(semTextoDasCaixas(b)) ? VML.desenhosDoVml(b) : null);
export const desenhoDe = (b) => { const d = desenhosDe(b); return d && d.length ? d[0] : b; };
/** v0.6.263: sem o que está escrito dentro das caixas de texto: uma foto dentro da caixa fazia a caixa toda virar a foto (a legenda sumia) */
export function semTextoDasCaixas(b) {
  if (!b || !b.includes('<w:txbxContent')) return b || '';
  let out = '', i = 0, prof = 0;
  for (const m of b.matchAll(/<(\/?)w:txbxContent\b[^>]*?(\/?)>/g)) { if (m[2]) continue; if (!m[1]) { if (prof++ === 0) out += b.slice(i, m.index); } else if (--prof === 0) i = m.index + m[0].length; }
  return prof > 0 ? b : out + b.slice(i);
}
/** o 1.º elemento com esse nome, inteiro, mesmo com outros iguais dentro dele: { ini, fim, dentroIni, dentroFim } ou null */
export function elementoXml(b, nome) {
  let prof = 0, r = null;
  for (const m of (b || '').matchAll(new RegExp(`<(/?)${nome}\\b[^>]*?(/?)>`, 'g'))) {
    if (m[2]) { if (!prof) return { ini: m.index, fim: m.index + m[0].length, dentroIni: m.index + m[0].length, dentroFim: m.index + m[0].length }; continue; }
    if (!m[1]) { if (prof++ === 0) r = { ini: m.index, dentroIni: m.index + m[0].length }; } else if (prof && --prof === 0) return { ...r, dentroFim: m.index, fim: m.index + m[0].length };
  }
  return null;
}
/** o que está escrito dentro da caixa de texto (XML dos parágrafos), ou null */
export const textoDaCaixaXml = (b) => { const e = elementoXml(b, 'w:txbxContent'); return e ? b.slice(e.dentroIni, e.dentroFim) : null; };
export function lerFigura(bruto) {
  bruto = semTextoDasCaixas(desenhoDe(bruto));
  const grupo = !!bruto && /<wpg:wgp\b/.test(bruto); /* v0.6.135: o grupo também */
  const grafico = !!bruto && !grupo && /<cx?:chart\b|<dgm:relIds\b|<w14:contentPart\b|<wpc:wpc\b/.test(bruto); /* v0.6.168: e a tinta e a Tela de Desenho */ /* v0.6.136: e o gráfico; v0.6.167: e o SmartArt (o mesmo jeito de quadro) */
  const forma = !!bruto && !grupo && /<wps:wsp\b/.test(bruto) && !/<pic:pic\b/.test(bruto); /* v0.6.134: a forma também */
  if (!bruto || !(/<pic:pic\b/.test(bruto) || forma || grupo || grafico)) return null;
  const anc = /<wp:anchor\b([^>]*)>/.exec(bruto);
  const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto);
  const spPr = grupo ? (/<wpg:grpSpPr\b[\s\S]*?<\/wpg:grpSpPr>/.exec(bruto) || [''])[0] : forma ? (/<wps:spPr\b[^>]*\/>|<wps:spPr\b[\s\S]*?<\/wps:spPr>/.exec(bruto) || [''])[0] : (/<pic:spPr\b[\s\S]*?<\/pic:spPr>/.exec(bruto) || [''])[0];
  const xfrm = (/<a:xfrm\b[^>]*>/.exec(spPr) || [''])[0];
  const blip = (/<a:blip\b[^>]*\/>|<a:blip\b[^>]*>[\s\S]*?<\/a:blip>/.exec(bruto) || [''])[0];
  const src = (/<a:srcRect\b[^>]*>/.exec(bruto) || [''])[0];
  const ln = (/<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/.exec(spPr) || [''])[0];
  const f = {
    tipo: grafico ? 'grafico' : grupo ? 'grupo' : forma ? 'forma' : 'imagem', flut: !!anc,
    w: ext ? ext[1] / EMU : 0, h: ext ? ext[2] / EMU : 0,
    rot: num(/\brot="(-?\d+)"/, xfrm) / 60000, flipH: /flipH="1"/.test(xfrm), flipV: /flipV="1"/.test(xfrm),
    corte: { l: num(/\bl="(-?\d+)"/, src) / 100000, t: num(/\bt="(-?\d+)"/, src) / 100000, r: num(/\br="(-?\d+)"/, src) / 100000, b: num(/\bb="(-?\d+)"/, src) / 100000 },
    brilho: num(/<a:lum\b[^>]*bright="(-?\d+)"/, blip) / 100000, contraste: num(/<a:lum\b[^>]*contrast="(-?\d+)"/, blip) / 100000,
    cinza: /<a:grayscl\b/.test(blip), pb: /<a:biLevel\b/.test(blip),
    alfa: /<a:alphaModFix\b/.test(blip) ? num(/<a:alphaModFix\b[^>]*amt="(\d+)"/, blip, 100000) / 100000 : 1,
    forma: (/<a:prstGeom prst="(\w+)"/.exec(spPr) || [])[1] || 'rect',
    sombra: /<a:outerShdw\b/.test(spPr),
    borda: null,
  };
  f.desbotado = Math.abs(f.brilho - 0.7) < 0.01 && Math.abs(f.contraste + 0.7) < 0.01;
  if (!forma && !grupo && !grafico && ln && !/<a:noFill\/>/.test(ln) && /<a:solidFill>/.test(ln)) {
    f.borda = { w: num(/<a:ln\b[^>]*\bw="(\d+)"/, ln, 9525) / EMU, cor: '#' + ((/<a:srgbClr val="([0-9A-Fa-f]{6})"/.exec(ln) || [])[1] || '000000'),
      traco: (/<a:prstDash val="(\w+)"/.exec(ln) || [])[1] || 'solid', dupla: /cmpd="dbl"/.test(ln) };
  }
  if (anc) {
    const a = anc[1];
    const q = (/<wp:(wrapSquare|wrapTight|wrapThrough|wrapTopAndBottom|wrapNone)\b/.exec(bruto) || [])[1] || 'wrapNone';
    f.atras = /behindDoc="1"/.test(a);
    f.quebra = q === 'wrapNone' ? (f.atras ? 'atras' : 'frente') : QUEBRAS[q];
    f.z = num(/relativeHeight="(\d+)"/, a, 251658240);
    f.dist = { t: num(/distT="(\d+)"/, a) / EMU, b: num(/distB="(\d+)"/, a) / EMU, l: num(/distL="(\d+)"/, a) / EMU, r: num(/distR="(\d+)"/, a) / EMU };
    f.lado = (/wrapText="(\w+)"/.exec(bruto) || [])[1] || 'bothSides';
    f.H = eixo(bruto, 'H'); f.V = eixo(bruto, 'V');
  } else f.quebra = 'inline';
  return f;
}

/** a posição horizontal na coluna (pt, da margem esquerda) */
export function xNaColuna(f) {
  const { H, w } = f, col = G.largura;
  const base = { page: -G.esq, leftMargin: -G.esq, rightMargin: col, margin: 0, column: 0, character: 0, insideMargin: -G.esq, outsideMargin: col }[H.de] ?? 0;
  const largura = { page: G.larguraPag, leftMargin: G.esq, rightMargin: G.dir, insideMargin: G.esq, outsideMargin: G.dir }[H.de] ?? col;
  if (H.alin) return base + (H.alin === 'center' ? (largura - w) / 2 : H.alin === 'right' || H.alin === 'outside' ? largura - w : 0);
  return base + (H.off || 0);
}

/** a posição vertical: { de: 'paragrafo', y } (pt do alto do parágrafo) ou { de: 'folha', y } (pt do alto da folha) */
export function yDaFigura(f) {
  const { V, h } = f;
  if (V.de === 'paragraph' || V.de === 'line') return { de: 'paragrafo', y: V.alin ? 0 : V.off || 0 };
  const corpo = G.alturaPag - G.cima - G.baixo;
  const [base, alt] = { page: [0, G.alturaPag], margin: [G.cima, corpo], topMargin: [0, G.cima], bottomMargin: [G.alturaPag - G.baixo, G.baixo], insideMargin: [G.cima, corpo], outsideMargin: [G.cima, corpo] }[V.de] || [G.cima, corpo];
  if (V.alin) return { de: 'folha', y: base + (V.alin === 'center' ? (alt - h) / 2 : V.alin === 'bottom' || V.alin === 'outside' ? alt - h : 0) };
  return { de: 'folha', y: base + (V.off || 0) };
}

/** o CSS da figura: tamanho, corte, cores, borda, forma, sombra, girar e espelhar */
/** v0.6.143 (Grok 10): a borda fica fora dos filtros (Tons de Cinza, Transparência): o Word não muda a cor da borda */
export const bordaAparte = (f) => !!(f && f.borda && (f.cinza || f.pb || f.desbotado || f.brilho || f.contraste || f.alfa < 1));
export function cssBorda(f, w = f.w, h = f.h) {
  if (!f.borda) return '';
  const e = Math.max(0.25, f.borda.w), estilo = f.borda.dupla ? 'double' : { dash: 'dashed', lgDash: 'dashed', sysDash: 'dashed', dot: 'dotted', sysDot: 'dotted', dashDot: 'dashed', lgDashDot: 'dashed' }[f.borda.traco] || 'solid';
  const raio = f.forma === 'ellipse' ? ';border-radius:50%' : f.forma === 'roundRect' ? `;border-radius:${(Math.min(w, h) * 0.1667).toFixed(2)}pt` : '';
  return `outline:${f.borda.dupla ? Math.max(e, 3) : e}pt ${estilo} ${f.borda.cor};outline-offset:${-(f.borda.dupla ? Math.max(e, 3) : e) / 2}pt${raio}`;
}
export function cssDaFigura(f, w = f.w, h = f.h, semGiro = false, semBorda = false) {
  const c = f.corte, partes = [`width:${w}pt`, `height:${h}pt`];
  if (c.l || c.t || c.r || c.b) partes.push(`object-fit:fill;object-view-box:inset(${c.t * 100}% ${c.r * 100}% ${c.b * 100}% ${c.l * 100}%)`);
  const filtro = [];
  if (f.cinza) filtro.push('grayscale(1)');
  if (f.pb) filtro.push('grayscale(1)', 'contrast(100)');
  if (f.desbotado) filtro.push('brightness(1.45)', 'contrast(.3)');
  else {
    if (f.brilho) filtro.push(`brightness(${(1 + f.brilho).toFixed(3)})`);
    if (f.contraste) filtro.push(`contrast(${(1 + f.contraste).toFixed(3)})`);
  }
  if (filtro.length) partes.push('filter:' + filtro.join(' '));
  if (f.alfa < 1) partes.push(`opacity:${f.alfa.toFixed(3)}`);
  if (f.forma === 'ellipse') partes.push('border-radius:50%');
  else if (f.forma === 'roundRect') partes.push(`border-radius:${(Math.min(w, h) * 0.1667).toFixed(2)}pt`);
  if (f.borda && !semBorda) partes.push(cssBorda(f, w, h).replace(/;border-radius:[^;]*$/, ''));
  if (f.sombra) partes.push('box-shadow:2pt 3pt 6pt rgba(0,0,0,.35)');
  const tr = [];
  if (f.rot && !semGiro) tr.push(`rotate(${f.rot}deg)`);
  if (f.flipH || f.flipV) tr.push(`scale(${f.flipH ? -1 : 1},${f.flipV ? -1 : 1})`);
  if (tr.length) partes.push('transform:' + tr.join(' '));
  return partes.join(';');
}

/** z-index na folha: na frente do texto pela ordem do Word; atrás do texto, abaixo dele (a .dc-texto isola as camadas) */
export const zDaFigura = (f) => (f.atras ? -Math.max(1, 2000000000 - Math.min(f.z, 1999999999)) : Math.max(1, Math.min(f.z, 2000000000)));

/* ---- mudanças pequenas que as alças fazem na hora (arrastar, girar, cortar); o resto fica em imagemAjustes.js ---- */
/** troca (ou põe) atributos no a:xfrm da figura (pic:spPr); valor null tira o atributo */
export function comXfrm(bruto, attrs) {
  const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto) || [0, 0, 0];
  if (/<wpg:wgp\b/.test(bruto)) return bruto.replace(/<a:xfrm\b([^>]*?)(\/?)>/, (x, at, fecha) => { let s = at; for (const [k, v] of Object.entries(attrs)) { s = s.replace(new RegExp(`\\s${k}="[^"]*"`), ''); if (v != null && v !== '' && v !== 0 && v !== false) s += ` ${k}="${v === true ? 1 : v}"`; } return `<a:xfrm${s}${fecha}>`; }); /* v0.6.135: o grupo gira pelo xfrm do grpSpPr */
  return bruto.replace(/<(pic|wps):spPr\b([^>]*?)\/>|<(pic|wps):spPr\b([^>]*)>([\s\S]*?)<\/(?:pic|wps):spPr>/, (m, p1, aVazio, p2, aCheio, dentro) => {
    let d = dentro || '';
    if (!/<a:xfrm\b/.test(d)) d = `<a:xfrm><a:off x="0" y="0"/><a:ext cx="${ext[1]}" cy="${ext[2]}"/></a:xfrm>` + d;
    d = d.replace(/<a:xfrm\b([^>]*?)(\/?)>/, (x, at, fecha) => {
      let s = at;
      for (const [k, v] of Object.entries(attrs)) { s = s.replace(new RegExp(`\\s${k}="[^"]*"`), ''); if (v != null && v !== '' && v !== 0 && v !== false) s += ` ${k}="${v === true ? 1 : v}"`; }
      return `<a:xfrm${s}${fecha}>`;
    });
    const pre = p1 || p2;
    return `<${pre}:spPr${aVazio != null ? aVazio : aCheio}>${d}</${pre}:spPr>`;
  });
}
/** girar (graus, 0 a 360) */
export const comRotacao = (bruto, graus) => { const g = ((Math.round(graus * 100) / 100) % 360 + 360) % 360; return comXfrm(bruto, { rot: g ? Math.round(g * 60000) : null }); };
/** o corte (frações de 0 a 1 de cada lado) no a:srcRect do pic:blipFill */
export function comCorte(bruto, c) {
  const v = (k) => Math.round((c[k] || 0) * 100000);
  const rect = ['l', 't', 'r', 'b'].some((k) => v(k)) ? `<a:srcRect${['l', 't', 'r', 'b'].map((k) => (v(k) ? ` ${k}="${v(k)}"` : '')).join('')}/>` : '';
  const sem = bruto.replace(/<a:srcRect\b[^>]*\/>|<a:srcRect\b[^>]*>[\s\S]*?<\/a:srcRect>/, '');
  return rect ? sem.replace(/(<\/a:blip>|<a:blip\b[^>]*\/>)(\s*)(<a:stretch|<a:tile|<\/pic:blipFill>)/, `$1$2${rect}$3`) : sem;
}
/** v0.6.255: o gráfico novo tem dois desenhos (o gráfico e, para quem não o conhece, a foto): o que muda no primeiro vale para o segundo */
export function comReserva(bruto) {
  if (!/<cx?:chart\b/.test(bruto) || !/<mc:Fallback>/.test(bruto)) return bruto; const D = /<w:drawing\b[\s\S]*?<\/w:drawing>/, i = bruto.indexOf('<mc:Fallback>'), a = D.exec(bruto.slice(0, i)), b = D.exec(bruto.slice(i)); if (!a || !b) return bruto;
  const G = /<a:graphic\b[\s\S]*<\/a:graphic>/, foto = G.exec(b[0]), e = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(a[0]); if (!foto || !e) return bruto;
  return bruto.slice(0, i) + bruto.slice(i).replace(b[0], () => a[0].replace(G, () => foto[0].replace(/(<a:ext )cx="\d+" cy="\d+"/, `$1cx="${e[1]}" cy="${e[2]}"`)));
}
/** o tamanho (pt) no wp:extent e no a:ext */
export const comTamanhoPt = (bruto, w, h) => bruto.replace(/(<wp:extent )cx="\d+" cy="\d+"/, `$1cx="${Math.round(w * EMU)}" cy="${Math.round(h * EMU)}"`).replace(/(<a:ext )cx="\d+" cy="\d+"/, `$1cx="${Math.round(w * EMU)}" cy="${Math.round(h * EMU)}"`);
/** a posição da flutuante: x (pt, da margem esquerda; vai presa à coluna) e y (pt, do alto do parágrafo ou da folha) */
export function comPosicaoXY(bruto, x, y, deFolha) {
  return bruto
    .replace(/<wp:positionH\b[\s\S]*?<\/wp:positionH>/, `<wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(x * EMU)}</wp:posOffset></wp:positionH>`)
    .replace(/<wp:positionV\b[\s\S]*?<\/wp:positionV>/, `<wp:positionV relativeFrom="${deFolha ? 'page' : 'paragraph'}"><wp:posOffset>${Math.round(y * EMU)}</wp:posOffset></wp:positionV>`);
}

/** qual dos 6 estilos simples (ou 'nenhum') a figura tem, para a galeria marcar; '' se for outro */
export function estiloDaFigura(f) {
  if (!f) return '';
  const b = f.borda, cor = b ? b.cor.replace('#', '').toUpperCase() : '';
  if (f.forma === 'ellipse' && !b && !f.sombra) return 'oval';
  if (f.forma === 'roundRect' && !b && !f.sombra) return 'arredondado';
  if (f.forma !== 'rect') return '';
  if (!b) return f.sombra ? 'sombra' : 'nenhum';
  if (!f.sombra && b.dupla && cor === '000000' && Math.abs(b.w - 4.5) < 0.1) return 'dupla';
  if (!f.sombra && !b.dupla && cor === '000000' && Math.abs(b.w - 1) < 0.1) return 'fina';
  if (f.sombra && cor === 'FFFFFF' && Math.abs(b.w - 6) < 0.1) return 'molduraBranca';
  return '';
}

/** o retângulo que a imagem girada ocupa (o texto contorna ele, como no Word) */
export function caixaGirada(f) {
  const t = (f.rot || 0) * Math.PI / 180, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
  return { w: f.w * c + f.h * s, h: f.w * s + f.h * c };
}
