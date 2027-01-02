/* Vértice Docs · Planilha (v0.6.318): o SmartArt do Excel aparece na tela e na impressão. O Excel guarda o desenho pronto numa parte (drawingN.xml, dsp:);
   as formas dele viram um grupo de formas daqui. Ao salvar, se ninguém mexeu nas formas, volta o SmartArt de verdade, no lugar e no tamanho de agora
   (devolver.js); se mexeu, vai como grupo de formas, como o "Converter em Formas" do Excel. Sem o desenho pronto, monta pelos dados e pelo layout. */
import { caixaDoXfrm, lugarDoTexto } from '../../nucleo/corDrawing.js';
const desc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const EMU = 9525, at = (x, n) => (new RegExp(`\\s${n}="([^"]*)"`).exec(x || '') || [])[1];
const esc = (s) => String(s).replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** a marca do SmartArt dentro do arquivo: a parte do desenho e qual SmartArt dela (1, 2…, na ordem do desenho) */
export const chaveDoSa = (parte, n) => `${parte}#${n}`;

/** a cor do texto que o conjunto de cores do SmartArt manda (vale quando o desenho pronto deixa o texto da cor do fundo) */
async function coresDe(rel, relsD, zip) { const r = relsD.get(at(rel, 'r:cs') || ''), x = r && r.alvo ? await zip.texto(r.alvo) : '', n = (/<dgm:styleLbl name="node1">([\s\S]*?)<\/dgm:styleLbl>/.exec(x || '') || [])[1] || ''; return (/<dgm:txFillClrLst\b[^>]*>\s*(<a:(\w+)\b[^>]*?(?:\/>|>[\s\S]*?<\/a:\2>))/.exec(n) || [])[1] || ''; }
/** o desenho (dsp:drawing) do quadro, com a parte dele, ou o montado pelos dados; null se não há */
async function desenhoDoQuadro(el, relsD, zip, w, h) {
  const rel = /<(?:\w+:)?relIds\b[^>]*>/.exec(el); if (!rel) return null; const dm = relsD.get(at(rel[0], 'r:dm') || ''), dados = dm && dm.alvo ? await zip.texto(dm.alvo) : ''; if (!dados) return null;
  const id = (/<(?:\w+:)?dataModelExt\b[^>]*?\brelId="([^"]*)"/.exec(dados) || [])[1], dr = id && relsD.get(id), x = dr && dr.alvo ? await zip.texto(dr.alvo) : '', D = await import('../../documento/smartArtDoc.js'), e = D.lerDados(dados), Ly = await import('../../documento/smartArtLayouts.js'), estado = e && e.nos && e.nos.length && Ly.layoutPorUnique(e.loTypeId) ? { layout: e.layout, cores: e.cores, nos: e.nos } : null; /* v0.6.339: com um layout que o Vértice tem, dá para mudar os textos aqui */
  if (x && /<dsp:sp\b/.test(x)) return { d: x, parte: dr.alvo, estado, cores: await coresDe(rel[0], relsD, zip) };
  if (!e || !e.nos || !e.nos.length) return null;
  const W = w * 0.75, H = h * 0.75; return { estado, d: D.desenhoXml(D.formasPara(e, W, H), W, H) };
}
/** o quadro do SmartArt → { xml: o grupo de formas (xdr:grpSp), lugares } ou null */
export async function grupoDoSmartArt(el, { relsD, zip, geo, lerRelsDe, pronto = null }) {
  const q0 = pronto || await desenhoDoQuadro(el, relsD, zip, geo.w, geo.h); if (!q0) return null; const d = q0.d, rels = q0.parte ? await lerRelsDe(q0.parte) : new Map(); const formas = [...d.matchAll(/<dsp:sp\b[\s\S]*?<\/dsp:sp>/g)].map((m) => m[0]); if (!formas.length || formas.length > 200) return null;
  const lugares = [], W = Math.round(geo.w * EMU), H = Math.round(geo.h * EMU), cnv = (/<(?:\w+:)?cNvPr\b[^>]*>/.exec(el) || [''])[0], nome = at(cnv, 'name') || 'SmartArt', alt = at(cnv, 'descr');
  const base = /<dsp:grpSpPr>[\s\S]*?<a:chExt cx="(\d+)" cy="(\d+)"/.exec(d), cw = base && +base[1] ? +base[1] : W, ch = base && +base[2] ? +base[2] : H;
  const corpo = formas.map((f, k) => {
    const sp = (/<dsp:spPr>[\s\S]*?<\/dsp:spPr>/.exec(f) || [''])[0], tx = (/<dsp:txXfrm\b[\s\S]*?<\/dsp:txXfrm>/.exec(f) || [''])[0]; lugares.push(lugarDoTexto(caixaDoXfrm(sp), caixaDoXfrm(tx)));
    const fundo = (/<a:solidFill>\s*<a:schemeClr val="(\w+)"/.exec(sp) || [])[1], letra = (/<a:fontRef\b[^>]*>\s*<a:schemeClr val="(\w+)"\s*\/?>/.exec(f) || [])[1]; if (q0.cores && fundo && fundo === letra) f = f.replace(/(<a:fontRef\b[^>]*>)[\s\S]*?(<\/a:fontRef>)/, (q, a, b) => a + q0.cores + b);
    return f.replace(tx, '').replace(/^<dsp:sp\b[^>]*>/, '<dsp:sp macro="" textlink="">').replace(/<dsp:cNvPr\b[^>]*?(\/?)>/, (q, fim) => `<dsp:cNvPr id="${k + 2}" name="Forma ${k + 1}"${fim}>`).replace(/<a:hlinkClick\b[^>]*?(?:\/>|>[\s\S]*?<\/a:hlinkClick>)/g, '').replace(/(<\/?)dsp:/g, '$1xdr:');
  }).join('');
  return { lugares, rels, estado: q0.estado || null, nome: desc(nome).slice(0, 120), xml: `<xdr:grpSp><xdr:nvGrpSpPr><xdr:cNvPr id="1" name="${esc(nome)}"${alt ? ` descr="${esc(alt)}"` : ''}/><xdr:cNvGrpSpPr/></xdr:nvGrpSpPr><xdr:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${W}" cy="${H}"/><a:chOff x="0" y="0"/><a:chExt cx="${cw}" cy="${ch}"/></a:xfrm></xdr:grpSpPr>${corpo}</xdr:grpSp>` };
}
/** põe o lugar do texto em cada forma do grupo lido */
export function comLugares(obj, lugares) { if (!obj || obj.partes.length !== lugares.length) return obj; return { ...obj, partes: obj.partes.map((p, k) => { const q = lugares[k]; return !q || !p.texto ? p : { ...p, texto: { ...p.texto, cx: q.cx, ...(q.rot ? { rotT: (p.texto.rotT || 0) + q.rot } : {}) } }; }) }; }

/** os SmartArts que continuam no desenho gravado (ninguém mexeu nas formas): a chave de cada um */
export const sasNoDesenho = (d) => new Set([...String(d || '').split(/(?=<xdr:(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)\b)/)].map((b) => (/\befcsa="([^"]*)"/.exec(b) || [])[1]).filter(Boolean));
/** troca o grupo de formas pelo quadro do SmartArt (bloco = a âncora do arquivo de antes, já com as ligações novas), no lugar de agora e na mesma ordem */
export function comSmartArt(d, chave, bloco) {
  let feito = false;
  return String(d).split(/(?=<xdr:(?:twoCellAnchor|oneCellAnchor|absoluteAnchor)\b)/).map((b) => {
    if (feito || (/\befcsa="([^"]*)"/.exec(b) || [])[1] !== chave) return b; const agora = /^<xdr:(\w+Anchor)\b[^>]*>\s*<xdr:from>[\s\S]*?<\/xdr:from>\s*<xdr:to>[\s\S]*?<\/xdr:to>/.exec(b), fim = b.indexOf(`</xdr:${agora && agora[1]}>`); if (!agora || fim < 0) return b; feito = true;
    const miolo = bloco.replace(/^<xdr:\w+Anchor\b[^>]*>/, '').replace(/<\/xdr:\w+Anchor>\s*$/, '').replace(/^\s*<xdr:from>[\s\S]*?<\/xdr:from>\s*(?:<xdr:to>[\s\S]*?<\/xdr:to>\s*)?|^\s*<xdr:pos\b[^>]*\/>\s*/, '').replace(/^\s*<xdr:ext\b[^>]*\/>\s*/, '');
    return agora[0] + miolo + b.slice(fim);
  }).join('');
}
