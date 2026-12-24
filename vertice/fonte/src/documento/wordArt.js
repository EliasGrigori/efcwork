/* Vértice Docs · Documento (v0.6.167, 0.8.0c): WordArt como no Word: Inserir › WordArt (15 estilos), e na aba Formato da Forma os Estilos
   de WordArt: Estilos Rápidos, Preenchimento do Texto, Contorno do Texto e Efeitos de Texto › Transformar. O WordArt é uma caixa de
   texto sem fundo e sem contorno com o texto grande; os efeitos vão em cada trecho como o Word 2010 grava (w14:textFill,
   w14:textOutline, w14:shadow, w14:glow) e a transformação no a:prstTxWarp da caixa. Sem DOM. */
const W14 = 'http://schemas.microsoft.com/office/word/2010/wordml';
const EMU = 12700;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* f = preenchimento, l = contorno, s = sombra, g = brilho; cor = 'accentN', 'tx1', 'bg1' ou hex */
export const ESTILOS_WA = [
  { k: 'preto', nome: 'Preenchimento: Preto, Cor do Texto 1; Sombra', f: 'tx1', s: 1 },
  { k: 'azul', nome: 'Preenchimento: Azul, Cor de Ênfase 1; Sombra', f: 'accent1', s: 1 },
  { k: 'laranja', nome: 'Preenchimento: Laranja, Cor de Ênfase 2; Contorno: Laranja, Cor de Ênfase 2', f: 'accent2', l: ['accent2', 0.75] },
  { k: 'brancoLaranja', nome: 'Preenchimento: Branco; Contorno: Laranja, Cor de Ênfase 2; Brilho: Laranja', f: 'bg1', l: ['accent2', 1], g: 'accent2' },
  { k: 'dourado', nome: 'Preenchimento: Dourado, Cor de Ênfase 4; Sombra Suave', f: 'accent4', s: 1 },
  { k: 'cinza', nome: 'Preenchimento: Cinza, Cor de Ênfase 3; Contorno Escuro', f: 'accent3', l: ['595959', 0.5] },
  { k: 'azulClaro', nome: 'Preenchimento: Azul, Cor de Ênfase 5; Contorno: Branco; Brilho: Azul', f: 'accent5', l: ['bg1', 0.75], g: 'accent5' },
  { k: 'brancoAzul', nome: 'Preenchimento: Branco; Contorno: Azul, Cor de Ênfase 1; Brilho: Azul', f: 'bg1', l: ['accent1', 1], g: 'accent1' },
  { k: 'pretoBranco', nome: 'Preenchimento: Preto, Cor do Texto 1; Contorno: Branco; Sombra Externa', f: 'tx1', l: ['bg1', 0.75], s: 1 },
  { k: 'verde', nome: 'Preenchimento: Verde, Cor de Ênfase 6; Sombra', f: 'accent6', s: 1 },
  { k: 'brancoVerde', nome: 'Preenchimento: Branco; Contorno: Verde, Cor de Ênfase 6', f: 'bg1', l: ['accent6', 1] },
  { k: 'cinzaEscuro', nome: 'Preenchimento: Cinza-50%, Cor do Plano de Fundo 2; Sombra', f: '767171', s: 1 },
  { k: 'laranjaSombra', nome: 'Preenchimento: Laranja, Cor de Ênfase 2; Sombra', f: 'accent2', s: 1 },
  { k: 'contornoAzul', nome: 'Sem Preenchimento; Contorno: Azul, Cor de Ênfase 1', f: null, l: ['accent1', 1] },
  { k: 'vermelho', nome: 'Preenchimento: Vermelho Escuro; Contorno: Branco; Sombra', f: 'C00000', l: ['bg1', 0.5], s: 1 },
];
export const TRANSFORMACOES = [
  { k: 'textNoShape', nome: 'Sem Transformação' }, { k: 'textArchUp', nome: 'Arco' }, { k: 'textArchDown', nome: 'Arco para Baixo' }, { k: 'textCircle', nome: 'Círculo' },
  { k: 'textWave1', nome: 'Onda: Para Baixo' }, { k: 'textWave2', nome: 'Onda: Para Cima' }, { k: 'textChevron', nome: 'Divisa: Para Cima' }, { k: 'textChevronInverted', nome: 'Divisa: Para Baixo' },
  { k: 'textSlantUp', nome: 'Inclinação: Para Cima' }, { k: 'textSlantDown', nome: 'Inclinação: Para Baixo' }, { k: 'textInflate', nome: 'Inflar' }, { k: 'textDeflate', nome: 'Desinflar' },
];
const TEMA = { accent1: '4472C4', accent2: 'ED7D31', accent3: 'A5A5A5', accent4: 'FFC000', accent5: '5B9BD5', accent6: '70AD47', tx1: '000000', bg1: 'FFFFFF' };
const hexDe = (c) => TEMA[c] || c;
const clr = (c, alfa) => { const t = /^[0-9A-Fa-f]{6}$/.test(c) ? 'srgbClr' : 'schemeClr', v = t === 'srgbClr' ? c.toUpperCase() : c; return alfa ? `<w14:${t} w14:val="${v}"><w14:alpha w14:val="${alfa}"/></w14:${t}>` : `<w14:${t} w14:val="${v}"/>`; };

/* cada efeito do Word 2010, no lugar certo dentro do w:rPr (glow, shadow, reflection, textOutline, textFill, ... nessa ordem) */
export const fillXml = (c) => (c ? `<w14:textFill xmlns:w14="${W14}"><w14:solidFill>${clr(c)}</w14:solidFill></w14:textFill>` : `<w14:textFill xmlns:w14="${W14}"><w14:noFill/></w14:textFill>`);
export const linhaXml = (c, pt = 0.75) => (c ? `<w14:textOutline xmlns:w14="${W14}" w14:w="${Math.round(pt * EMU)}" w14:cap="flat" w14:cmpd="sng" w14:algn="ctr"><w14:solidFill>${clr(c)}</w14:solidFill><w14:prstDash w14:val="solid"/><w14:round/></w14:textOutline>` : `<w14:textOutline xmlns:w14="${W14}" w14:w="0" w14:cap="flat" w14:cmpd="sng" w14:algn="ctr"><w14:noFill/><w14:prstDash w14:val="solid"/><w14:round/></w14:textOutline>`);
const sombraXml = () => `<w14:shadow xmlns:w14="${W14}" w14:blurRad="38100" w14:dist="19050" w14:dir="2700000" w14:sx="100000" w14:sy="100000" w14:kx="0" w14:ky="0" w14:algn="tl">${clr('000000', 60000)}</w14:shadow>`;
const brilhoXml = (c) => `<w14:glow xmlns:w14="${W14}" w14:rad="63500">${clr(c, 60000)}</w14:glow>`;
const ORDEM = ['glow', 'shadow', 'reflection', 'textOutline', 'textFill', 'scene3d', 'props3d', 'ligatures', 'numForm', 'numSpacing', 'stylisticSets', 'cntxtAlts']; /* v0.6.248: antes dos Recursos OpenType */
/** põe (ou tira, com xml = '') um efeito w14 no w:rPr, na ordem do Word */
export function comEfeito(rPr, nome, xml) {
  let r = rPr || '<w:rPr></w:rPr>';
  r = r.replace(new RegExp(`<w14:${nome}\\b[^>]*?(?:\\/>|>[\\s\\S]*?<\\/w14:${nome}>)`, 'g'), '');
  if (!xml) return r;
  const depois = ORDEM.slice(ORDEM.indexOf(nome) + 1).map((n) => r.search(new RegExp(`<w14:${n}\\b`))).filter((i) => i >= 0);
  const i = depois.length ? Math.min(...depois) : r.lastIndexOf('</w:rPr>');
  return r.slice(0, i) + xml + r.slice(i);
}
/* a cor de antes (w:color), para quem não lê o w14 (o Word 2007 e outros) */
const comCor = (rPr, hex) => {
  const tag = hex ? `<w:color w:val="${hex}"/>` : '';
  if (/<w:color\b/.test(rPr)) return rPr.replace(/<w:color\b[^>]*\/>/, tag);
  if (!tag) return rPr;
  const antes = /<w:(spacing|w|kern|position|sz|szCs|highlight|u|effect|bdr|shd|fitText|vertAlign|rtl|cs|em|lang|eastAsianLayout|specVanish|oMath)\b/.exec(rPr);
  return antes ? rPr.slice(0, antes.index) + tag + rPr.slice(antes.index) : rPr.replace('</w:rPr>', tag + '</w:rPr>');
};
/** o w:rPr de um estilo (pt: o tamanho) */
export function rPrDoEstilo(k, pt = 36, base = '') {
  const e = ESTILOS_WA.find((x) => x.k === k) || ESTILOS_WA[0];
  let r = base || `<w:rPr><w:sz w:val="${pt * 2}"/><w:szCs w:val="${pt * 2}"/></w:rPr>`;
  for (const n of ORDEM) r = comEfeito(r, n, '');
  r = comCor(r, e.f ? hexDe(e.f).toUpperCase() : 'FFFFFF');
  if (e.g) r = comEfeito(r, 'glow', brilhoXml(e.g));
  if (e.s) r = comEfeito(r, 'shadow', sombraXml());
  r = comEfeito(r, 'textOutline', e.l ? linhaXml(e.l[0], e.l[1]) : linhaXml(null));
  r = comEfeito(r, 'textFill', fillXml(e.f));
  return r;
}
/* aplica f a cada w:rPr dos trechos do texto da caixa (o trecho sem w:rPr ganha um) */
function nosTrechos(bruto, f) {
  return bruto.replace(/<w:txbxContent>([\s\S]*?)<\/w:txbxContent>/g, (m, dentro) => '<w:txbxContent>' + dentro.replace(/<w:r>(?!<w:rPr>)/g, '<w:r><w:rPr></w:rPr>').replace(/<w:r\b([^>]*)>(<w:rPr>[\s\S]*?<\/w:rPr>|<w:rPr\/>)/g, (x, at, rPr) => `<w:r${at}>${f(rPr === '<w:rPr/>' ? '<w:rPr></w:rPr>' : rPr)}`) + '</w:txbxContent>');
}
/** Estilos Rápidos de WordArt: o estilo em todo o texto da caixa (o tamanho e a letra ficam) */
export const comEstiloWA = (bruto, k) => nosTrechos(bruto, (r) => rPrDoEstilo(k, 36, r));
/** Preenchimento do Texto: hex ou 'nenhum' */
export const comPreenchimentoTexto = (bruto, cor) => nosTrechos(bruto, (r) => comEfeito(comCor(r, cor === 'nenhum' ? '' : cor.replace('#', '').toUpperCase()), 'textFill', fillXml(cor === 'nenhum' ? null : cor.replace('#', '').toUpperCase())));
/** Contorno do Texto: { cor: hex ou 'nenhum', w: pt } */
export function comContornoTexto(bruto, { cor, w }) {
  return nosTrechos(bruto, (r) => {
    const atual = /<w14:textOutline\b[^>]*w14:w="(\d+)"[\s\S]*?<w14:(?:srgbClr|schemeClr) w14:val="(\w+)"/.exec(r);
    const c = cor === undefined ? (atual ? atual[2] : '000000') : cor === 'nenhum' ? null : cor.replace('#', '').toUpperCase();
    const pt = w != null ? w : atual ? Number(atual[1]) / EMU : 0.75;
    return comEfeito(r, 'textOutline', linhaXml(c, pt));
  });
}
/** Efeitos de Texto › Transformar: o a:prstTxWarp do corpo da caixa */
export function comTransformar(bruto, prst) {
  const tag = `<a:prstTxWarp prst="${prst}"><a:avLst/></a:prstTxWarp>`;
  return bruto.replace(/<wps:bodyPr\b([^>]*?)(\/>|>([\s\S]*?)<\/wps:bodyPr>)/, (m, at, fim, dentro = '') => {
    let d = (dentro || '').replace(/<a:prstTxWarp\b[^>]*?(?:\/>|>[\s\S]*?<\/a:prstTxWarp>)/, ''); /* o a:avLst de dentro também é "/>": a etiqueta inteira sai */
    d = tag + d;
    return `<wps:bodyPr${at}>${d}</wps:bodyPr>`;
  });
}
export const transformacaoDe = (bruto) => (/<a:prstTxWarp prst="(\w+)"/.exec(bruto || '') || [])[1] || 'textNoShape';

/** o XML do WordArt novo (caixa flutuante na frente do texto, sem fundo e sem contorno, "Seu texto aqui" no estilo k) */
export function xmlWordArt({ k = 'preto', id = 1, z = 251659264, x = 0, y = 0, texto = 'Seu texto aqui' }) {
  const NS = { wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape', mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006' };
  const w = Math.max(160, texto.length * 19), h = 54, cx = Math.round(w * EMU), cy = Math.round(h * EMU);
  const rPr = rPrDoEstilo(k, 36);
  return `<w:r><mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:wps="${NS.wps}" Requires="wps"><w:drawing><wp:anchor xmlns:wp="${NS.wp}" distT="45720" distB="45720" distL="114300" distR="114300" simplePos="0" relativeHeight="${z}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1">`
    + '<wp:simplePos x="0" y="0"/>'
    + `<wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(x * EMU)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${Math.round(y * EMU)}</wp:posOffset></wp:positionV>`
    + `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${id}" name="WordArt ${id}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="${NS.a}"><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></wps:spPr>`
    + `<wps:txbx><w:txbxContent><w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r>${rPr}<w:t xml:space="preserve">${esc(texto)}</w:t></w:r></w:p></w:txbxContent></wps:txbx>`
    + `<wps:bodyPr rot="0" spcFirstLastPara="0" vertOverflow="overflow" horzOverflow="overflow" vert="horz" wrap="none" lIns="91440" tIns="45720" rIns="91440" bIns="45720" numCol="1" spcCol="0" rtlCol="0" anchor="t" anchorCtr="0"><a:prstTxWarp prst="textNoShape"><a:avLst/></a:prstTxWarp><a:spAutoFit/></wps:bodyPr>`
    + '</wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice></mc:AlternateContent></w:r>';
}
/** as cores do estilo para a prévia da galeria (hex) */
export const corDoEstilo = (e) => ({ fundo: e.f ? hexDe(e.f) : null, linha: e.l ? hexDe(e.l[0]) : null, sombra: !!e.s, brilho: e.g ? hexDe(e.g) : null });
