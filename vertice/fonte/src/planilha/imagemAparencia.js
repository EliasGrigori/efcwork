/* Vértice Docs v0.6.191 (etapa 0.8.7, F136): a aparência da imagem da Planilha (como o Formato da Imagem do Documento):
   cortar, girar, espelhar e moldura. Regras puras: a mesma conta serve para a tela, a impressão, o PDF e o arquivo do Excel.

   Na imagem (objeto 'imagem'): w, h = o tamanho que aparece (já cortada), como no Excel.
     corte?: { t, r, b, l } = quanto sai de cada lado da foto original (0 a 0,9), como o srcRect do Excel
     rot?: graus (sentido do relógio) · fh?, fv?: espelhada na horizontal ou na vertical
     moldura?: { cor: '#rrggbb', larg: espessura em pt } */

const COR_OK = /^#[0-9a-f]{6}$/i;
const ehNum = (v) => typeof v === 'number' && Number.isFinite(v);
const r4 = (v) => Math.round(v * 10000) / 10000;
export const MOLDURAS = [[0, 'Nenhuma'], [0.75, 'Fina'], [2.25, 'Média'], [4.5, 'Grossa']];
export const CORES_MOLDURA = ['#000000', '#595959', '#ffffff', '#1f4e79', '#2e7d32', '#c00000', '#b8860b'];
export const PT_PX = 96 / 72;

/** Normaliza (o que vem do arquivo, do aparelho ou da janela). Devolve só os campos que valem. */
export function limparAparencia(o) {
  const out = {};
  const c = o && o.corte;
  if (c && typeof c === 'object') {
    const v = (k) => (ehNum(c[k]) ? Math.max(0, Math.min(0.9, c[k])) : 0);
    let { t, r, b, l } = { t: v('t'), r: v('r'), b: v('b'), l: v('l') };
    if (l + r > 0.9) { const k = 0.9 / (l + r); l *= k; r *= k; }
    if (t + b > 0.9) { const k = 0.9 / (t + b); t *= k; b *= k; }
    if (t || r || b || l) out.corte = { t: r4(t), r: r4(r), b: r4(b), l: r4(l) };
  }
  if (o && ehNum(o.rot)) { let g = o.rot % 360; if (g < 0) g += 360; g = Math.round(g * 10) / 10; if (g && g !== 360) out.rot = g; }
  if (o && o.fh) out.fh = true;
  if (o && o.fv) out.fv = true;
  const m = o && o.moldura;
  if (m && typeof m === 'object' && COR_OK.test(m.cor || '') && ehNum(m.larg) && m.larg > 0) out.moldura = { cor: m.cor.toLowerCase(), larg: Math.round(Math.min(12, Math.max(0.25, m.larg)) * 100) / 100 };
  return out;
}

/** Onde a foto inteira fica dentro do quadro w×h (px), para que só a parte não cortada apareça. */
export function geoDaImagem(o, w, h) {
  const c = (o && o.corte) || { t: 0, r: 0, b: 0, l: 0 };
  const fw = Math.max(0.1, 1 - (c.l || 0) - (c.r || 0)), fh = Math.max(0.1, 1 - (c.t || 0) - (c.b || 0));
  const iw = w / fw, ih = h / fh;
  return { iw, ih, ix: -(c.l || 0) * iw, iy: -(c.t || 0) * ih };
}

/** O tamanho da foto original (antes do corte), no tamanho em que aparece. */
export const tamanhoOriginal = (o) => { const g = geoDaImagem(o, o.w, o.h); return { w: g.iw, h: g.ih }; };

/** Novo corte, mantendo o tamanho da foto: o quadro cresce ou diminui junto (como no Excel). */
export function comCorte(o, corte) {
  const orig = tamanhoOriginal(o);
  const a = limparAparencia({ corte });
  const c = a.corte || { t: 0, r: 0, b: 0, l: 0 };
  return { corte: a.corte, w: Math.max(8, Math.round(orig.w * (1 - c.l - c.r))), h: Math.max(8, Math.round(orig.h * (1 - c.t - c.b))) };
}

/** Girar 90° (para a direita: +90; para a esquerda: -90), espelhar ('h' ou 'v'). */
export function girada(o, passo) { const a = limparAparencia({ ...o, rot: (o.rot || 0) + passo }); return { rot: a.rot }; }
export function espelhada(o, eixo) { return eixo === 'h' ? { fh: !o.fh || undefined } : { fv: !o.fv || undefined }; }

/** Transformação CSS do quadro (giro em volta do meio) e da foto (espelhar). */
export const transformQuadro = (o) => (o && o.rot ? `rotate(${o.rot}deg)` : undefined);
export const transformFoto = (o) => (o && (o.fh || o.fv) ? `scale(${o.fh ? -1 : 1}, ${o.fv ? -1 : 1})` : undefined);

/** Estilos para a tela (quadro com a foto dentro e a moldura por cima). z = zoom da planilha. */
export function estilosDaImagem(o, w, h, z = 1) {
  const g = geoDaImagem(o, w, h);
  const m = o && o.moldura;
  return {
    quadro: { position: 'absolute', inset: 0, overflow: 'hidden', transform: transformQuadro(o), transformOrigin: '50% 50%' },
    foto: { position: 'absolute', left: g.ix, top: g.iy, width: g.iw, height: g.ih, maxWidth: 'none', transform: transformFoto(o), transformOrigin: `${-g.ix + w / 2}px ${-g.iy + h / 2}px` },
    moldura: m ? { position: 'absolute', inset: 0, border: `${Math.max(1, m.larg * PT_PX * z)}px solid ${m.cor}`, pointerEvents: 'none' } : null,
  };
}

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
/** A imagem em SVG (impressão e PDF): corte, giro, espelho e moldura. */
export function svgDaImagem(o, src, uid = 'i') {
  const w = o.w, h = o.h, g = geoDaImagem(o, w, h), m = o.moldura;
  const fl = o.fh || o.fv ? ` transform="translate(${o.fh ? w : 0} ${o.fv ? h : 0}) scale(${o.fh ? -1 : 1} ${o.fv ? -1 : 1})"` : '';
  const gir = o.rot ? ` transform="rotate(${o.rot} ${w / 2} ${h / 2})"` : '';
  const id = 'c' + esc(uid).replace(/[^\w-]/g, '');
  const foto = src ? `<image href="${src}" xlink:href="${src}" x="${r4(g.ix)}" y="${r4(g.iy)}" width="${r4(g.iw)}" height="${r4(g.ih)}" preserveAspectRatio="none"/>` : '';
  const borda = m ? `<rect x="${(m.larg * PT_PX) / 2}" y="${(m.larg * PT_PX) / 2}" width="${Math.max(0, w - m.larg * PT_PX)}" height="${Math.max(0, h - m.larg * PT_PX)}" fill="none" stroke="${m.cor}" stroke-width="${m.larg * PT_PX}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" overflow="visible">`
    + `<defs><clipPath id="${id}"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath></defs>`
    + `<g${gir}><g clip-path="url(#${id})"><g${fl}>${foto}</g></g>${borda}</g></svg>`;
}

/* ---------------- Excel (DrawingML) ---------------- */
const pct = (v) => Math.round(v * 100000);
/* as cores do tema padrão do Office (quando a moldura vem com cor do tema) */
const TEMA_PADRAO = { tx1: '#000000', dk1: '#000000', bg1: '#ffffff', lt1: '#ffffff', tx2: '#44546a', dk2: '#44546a', bg2: '#e7e6e6', lt2: '#e7e6e6', accent1: '#4472c4', accent2: '#ed7d31', accent3: '#a5a5a5', accent4: '#ffc000', accent5: '#5b9bd5', accent6: '#70ad47' };
/** O que vai no arquivo: srcRect (corte), atributos do xfrm (giro, espelho) e a linha (moldura). */
export function xmlDaAparencia(o) {
  const c = o.corte;
  const srcRect = c ? `<a:srcRect${c.l ? ` l="${pct(c.l)}"` : ''}${c.t ? ` t="${pct(c.t)}"` : ''}${c.r ? ` r="${pct(c.r)}"` : ''}${c.b ? ` b="${pct(c.b)}"` : ''}/>` : '';
  const xfrm = `${o.rot ? ` rot="${Math.round(o.rot * 60000)}"` : ''}${o.fh ? ' flipH="1"' : ''}${o.fv ? ' flipV="1"' : ''}`;
  const ln = o.moldura ? `<a:ln w="${Math.round(o.moldura.larg * 12700)}"><a:solidFill><a:srgbClr val="${o.moldura.cor.slice(1).toUpperCase()}"/></a:solidFill></a:ln>` : '';
  return { srcRect, xfrm, ln };
}

/** Lê do XML da figura (xdr:pic). tema(nome) devolve a cor do tema, se houver. */
export function aparenciaDoXml(x, tema) {
  const o = {};
  const sr = /<(?:\w+:)?srcRect\b([^>]*)\/?>/.exec(x || '');
  if (sr) { const v = (k) => { const m = new RegExp(`\\b${k}="(-?\\d+)"`).exec(sr[1]); return m ? Math.max(0, +m[1] / 100000) : 0; }; o.corte = { t: v('t'), r: v('r'), b: v('b'), l: v('l') }; }
  const sp = /<(?:\w+:)?spPr\b[\s\S]*?<\/(?:\w+:)?spPr>/.exec(x || '');
  const xf = sp && /<(?:\w+:)?xfrm\b([^>]*)>/.exec(sp[0]);
  if (xf) {
    const rot = /\brot="(-?\d+)"/.exec(xf[1]); if (rot) o.rot = +rot[1] / 60000;
    if (/\bflipH="(1|true)"/.test(xf[1])) o.fh = true;
    if (/\bflipV="(1|true)"/.test(xf[1])) o.fv = true;
  }
  const ln = sp && /<(?:\w+:)?ln\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?ln>/.exec(sp[0]);
  if (ln && !/<(?:\w+:)?noFill\b/.test(ln[2])) {
    const wv = /\bw="(\d+)"/.exec(ln[1]);
    const rgb = /<(?:\w+:)?srgbClr\b[^>]*\bval="([0-9A-Fa-f]{6})"/.exec(ln[2]);
    const sch = /<(?:\w+:)?schemeClr\b[^>]*\bval="(\w+)"/.exec(ln[2]);
    const cor = rgb ? '#' + rgb[1] : sch ? (tema && tema(sch[1])) || TEMA_PADRAO[sch[1]] || null : null;
    if (cor && /<(?:\w+:)?solidFill\b/.test(ln[2])) o.moldura = { cor, larg: wv ? +wv[1] / 12700 : 0.75 };
  }
  return limparAparencia(o);
}
