/* Vértice Docs · Planilha (v0.6.339): a equação na planilha. Na tela, no papel e no PDF ela é uma imagem nítida; junto vai o texto do Office (OMML, campo eq),
   por isso dois cliques abrem para mudar e o Excel recebe a equação de verdade (numa caixa de texto, com a imagem de reserva para quem não a desenha). */
import { lerEquacao, gravarEquacao, NS_M, textoDaEquacao } from '../documento/equacaoModelo.js';
import { montar, linear } from '../documento/equacaoLinear.js';
export const ehEq = (s) => typeof s === 'string' && s.length < 60000 && /^\s*<m:oMath(?:Para)?[\s>]/.test(s);

/* ---------- texto ---------- */
const rDe = (tam, cor) => `<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>${cor ? `<w:color w:val="${cor.replace('#', '').toUpperCase()}"/>` : ''}<w:sz w:val="${Math.round(tam * 2)}"/></w:rPr>`;
/** o texto digitado (no jeito do Word, ou em LaTeX) → o OMML */
export function eqDoTexto(texto, { formato = 'unicode', tam = 18, cor = '#1f2d36' } = {}) {
  const row = montar(texto, formato, rDe(tam, cor)); return gravarEquacao({ para: true, paraAbre: `<m:oMathPara xmlns:m="${NS_M}" xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">`, paraPr: '', maths: [{ abre: '<m:oMath>', row }] });
}
export const textoDaEq = (eq, formato = 'unicode') => { try { return lerEquacao(eq).maths.map((m) => linear(m.row, formato)).join(' '); } catch { return ''; } };
export const falada = (eq) => { try { return textoDaEquacao(lerEquacao(eq)); } catch { return 'Equação'; } };
export const tamDaEq = (eq) => +(/<w:sz w:val="(\d+)"/.exec(eq || '') || [])[1] / 2 || 18;
export const corDaEq = (eq) => { const m = /<w:color w:val="([0-9A-Fa-f]{6})"/.exec(eq || ''); return m ? '#' + m[1].toLowerCase() : '#1f2d36'; };

/* ---------- Excel ---------- */
/* no Excel a letra do trecho é a:rPr (DrawingML); aqui dentro é w:rPr, como no Documento */
export const paraExcel = (eq) => String(eq).replace(/<w:rPr\b[^>]*>([\s\S]*?)<\/w:rPr>|<w:rPr\s*\/>/g, (q, d = '') => { const sz = (/<w:sz w:val="(\d+)"/.exec(d) || [])[1], cor = (/<w:color w:val="([0-9A-Fa-f]{6})"/.exec(d) || [])[1]; return `<a:rPr lang="pt-BR"${sz ? ` sz="${sz * 50}"` : ''} i="1">${cor ? `<a:solidFill><a:srgbClr val="${cor.toUpperCase()}"/></a:solidFill>` : ''}<a:latin typeface="Cambria Math" panose="02040503050406030204" pitchFamily="18" charset="0"/></a:rPr>`; }).replace(/\sxmlns:w="[^"]*"/g, '');
export function doExcel(omml, corTema = () => null) {
  const t = String(omml).replace(/<a:rPr\b([^>]*?)(?:\/>|>([\s\S]*?)<\/a:rPr>)/g, (q, a, d = '') => { const sz = +(/\ssz="(\d+)"/.exec(a) || [])[1] || 1100, m = /<a:(srgbClr|schemeClr)\b[^>]*\bval="(\w+)"/.exec((/<a:solidFill>[\s\S]*?<\/a:solidFill>/.exec(d) || [''])[0]), cor = m ? (m[1] === 'srgbClr' ? m[2] : (corTema(m[2]) || '').replace('#', '')) : ''; return `<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>${/^[0-9a-f]{6}$/i.test(cor) ? `<w:color w:val="${cor.toUpperCase()}"/>` : ''}<w:sz w:val="${Math.round(sz / 50)}"/></w:rPr>`; });
  const m = /<m:oMathPara\b[\s\S]*<\/m:oMathPara>|<m:oMath\b[\s\S]*<\/m:oMath>/.exec(t); if (!m) return null; const r = m[0].replace(/^<(m:oMath(?:Para)?)\b(?![^>]*xmlns:m=)/, `<$1 xmlns:m="${NS_M}"`).replace(/^<(m:oMath(?:Para)?)\b(?![^>]*xmlns:w=)/, '<$1 xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'); return ehEq(r) ? r : null;
}
/** a caixa de texto do Excel com a equação dentro; pic = a imagem de reserva */
export const blocoDoExcel = (o, id, pic) => `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main" Requires="a14"><xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="${id}" name="Equação ${id}"/><xdr:cNvSpPr txBox="1"/></xdr:nvSpPr><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(o.w * 9525)}" cy="${Math.round(o.h * 9525)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></xdr:spPr><xdr:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="ctr"><a:spAutoFit/></a:bodyPr><a:lstStyle/><a:p><a14:m>${paraExcel(o.eq)}</a14:m><a:endParaRPr lang="pt-BR" sz="1100"/></a:p></xdr:txBody></xdr:sp></mc:Choice><mc:Fallback>${pic}</mc:Fallback></mc:AlternateContent>`;

/* ---------- a imagem (só na tela: precisa do navegador) ---------- */
let letra = null;
async function letraEmTexto() { if (letra !== null) return letra; try { const r = await fetch('assets/fontes/stix-two-math-400-normal.woff2'), b = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); letra = `@font-face{font-family:'EFC Math';src:url(data:font/woff2;base64,${btoa(s)}) format('woff2')}`; } catch { letra = ''; } return letra; }
/** O OMML desenhado: { src (PNG), w, h } em px da planilha, ou null se o navegador não deixa. */
export async function desenharEq(eq) {
  if (typeof document === 'undefined') return null;
  const [{ mmlDaEquacao }, F, fonte] = await Promise.all([import('../documento/equacaoMml.js'), import('../documento/fontesDoc.js'), letraEmTexto()]); await F.garantirFonteMat();
  const html = mmlDaEquacao(eq).replace(/<math /g, '<math xmlns="http://www.w3.org/1998/Math/MathML" '), caixa = document.createElement('div'); caixa.style.cssText = 'position:absolute;left:-9999px;top:0;width:max-content;padding:3px 4px;line-height:normal;white-space:nowrap'; caixa.innerHTML = html; caixa.querySelectorAll('.dc-eq-linha').forEach((x) => { x.style.textAlign = 'left'; }); document.body.appendChild(caixa);
  const r = caixa.getBoundingClientRect(), w = Math.max(8, Math.ceil(r.width)), h = Math.max(8, Math.ceil(r.height)), z = Math.max(1, Math.min(4, 2400 / w, 1600 / h)), dentro = new XMLSerializer().serializeToString(caixa).replace(/position:\s*absolute;\s*left:\s*-9999px;\s*top:\s*0(?:px)?;/, ''); caixa.remove();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * z}" height="${h * z}" viewBox="0 0 ${w} ${h}"><defs><style>${fonte}</style></defs><foreignObject x="0" y="0" width="${w}" height="${h}">${dentro}</foreignObject></svg>`;
  try { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const pintar = () => { const cv = document.createElement('canvas'); cv.width = Math.round(w * z); cv.height = Math.round(h * z); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL('image/png'); }; let src = pintar(); if (fonte) { await new Promise((ok) => setTimeout(ok, 60)); src = pintar(); } /* a letra de dentro do desenho pode chegar um instante depois */ return { src, w, h }; } catch { return null; }
}
/** As equações que vieram do Excel como caixa de texto viram a imagem da equação, no mesmo lugar (chamada depois de abrir o arquivo, já na tela). */
export async function pintarEquacoes(c) {
  for (const id of c.ordem) { const objs = c.abas[id].objs; if (!objs || !objs.some((o) => o.eq && o.tipo === 'forma')) continue;
    c.abas[id].objs = await Promise.all(objs.map(async (o) => { if (!o.eq || o.tipo !== 'forma') return o; const d = await desenharEq(o.eq).catch(() => null); if (!d) { const { eq, ...r } = o; void eq; return r; } return { id: o.id, tipo: 'imagem', l: o.l, c: o.c, dx: o.dx, dy: o.dy, w: d.w, h: d.h, src: d.src, nome: falada(o.eq).slice(0, 200), eq: o.eq, ...(o.nm ? { nm: o.nm } : {}), ...(o.oc ? { oc: o.oc } : {}) }; })); }
  return c;
}
