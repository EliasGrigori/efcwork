/* Vértice Docs · Documento (v0.6.105, 2ª parte da v0.7.0): mexe num pedaço do formato do Word sem tocar no resto.
   O Word confere a ORDEM dos filhos de <w:rPr>, <w:pPr> e <w:sectPr> (a ordem do padrão OOXML); filho fora da ordem
   faz o Word dizer que o arquivo está estragado. Aqui cada troca põe o filho no lugar certo e deixa os outros como vieram. */
import { filhos } from './xmlBruto.js';

export const ORDEM_RPR = ['w:rStyle', 'w:rFonts', 'w:b', 'w:bCs', 'w:i', 'w:iCs', 'w:caps', 'w:smallCaps', 'w:strike', 'w:dstrike', 'w:outline', 'w:shadow',
  'w:emboss', 'w:imprint', 'w:noProof', 'w:snapToGrid', 'w:vanish', 'w:webHidden', 'w:color', 'w:spacing', 'w:w', 'w:kern', 'w:position', 'w:sz', 'w:szCs',
  'w:highlight', 'w:u', 'w:effect', 'w:bdr', 'w:shd', 'w:fitText', 'w:vertAlign', 'w:rtl', 'w:cs', 'w:em', 'w:lang', 'w:eastAsianLayout', 'w:specVanish', 'w:oMath', 'w:rPrChange'];
export const ORDEM_PPR = ['w:pStyle', 'w:keepNext', 'w:keepLines', 'w:pageBreakBefore', 'w:framePr', 'w:widowControl', 'w:numPr', 'w:suppressLineNumbers', 'w:pBdr',
  'w:shd', 'w:tabs', 'w:suppressAutoHyphens', 'w:kinsoku', 'w:wordWrap', 'w:overflowPunct', 'w:topLinePunct', 'w:autoSpaceDE', 'w:autoSpaceDN', 'w:bidi',
  'w:adjustRightInd', 'w:snapToGrid', 'w:spacing', 'w:ind', 'w:contextualSpacing', 'w:mirrorIndents', 'w:suppressOverlap', 'w:jc', 'w:textDirection',
  'w:textAlignment', 'w:textboxTightWrap', 'w:outlineLvl', 'w15:collapsed', 'w:divId', 'w:cnfStyle', 'w:rPr', 'w:sectPr', 'w:pPrChange'];
export const ORDEM_SECT = ['w:headerReference', 'w:footerReference', 'w:footnotePr', 'w:endnotePr', 'w:type', 'w:pgSz', 'w:pgMar', 'w:paperSrc', 'w:pgBorders',
  'w:lnNumType', 'w:pgNumType', 'w:cols', 'w:formProt', 'w:vAlign', 'w:noEndnote', 'w:titlePg', 'w:textDirection', 'w:bidi', 'w:rtlGutter', 'w:docGrid', 'w:printerSettings', 'w:sectPrChange'];

/** os filhos diretos de um <w:xxx>...</w:xxx> (ou de um <w:xxx/>): { abre, fecha, itens: [{ nome, xml }] } */
export function partes(xml, raiz) {
  if (!xml) return { abre: `<${raiz}>`, fecha: `</${raiz}>`, itens: [] };
  const r = filhos(xml)[0];
  if (!r || r.vazio) return { abre: r ? r.abre.replace(/\s*\/>$/, '>') : `<${raiz}>`, fecha: `</${raiz}>`, itens: [] };
  return { abre: r.abre, fecha: `</${r.nome}>`, itens: filhos(xml, r.dentroIni, r.dentroFim).map((f) => ({ nome: f.nome, xml: xml.slice(f.ini, f.fim) })) };
}

/** o XML de um filho (ou '' se não tem) */
export function filhoXml(xml, raiz, nome) {
  const f = partes(xml, raiz).itens.find((x) => x.nome === nome);
  return f ? f.xml : '';
}

/** valor de um atributo de um filho: atributo(rPr, 'w:rPr', 'w:sz', 'w:val') */
export function atributo(xml, raiz, nome, attr) {
  const f = filhoXml(xml, raiz, nome);
  const m = f && new RegExp(`\\s${attr.replace(':', '\\:')}="([^"]*)"`).exec(f.slice(0, f.indexOf('>') + 1));
  return m ? m[1] : null;
}

/** troca (novo = XML) ou tira (novo = null) o filho "nome", no lugar que o Word pede. vazio: o que devolver se não sobrar filho */
export function porFilho(xml, raiz, nome, novo, ordem, vazio = '') {
  const p = partes(xml, raiz);
  const itens = p.itens.filter((x) => x.nome !== nome);
  if (novo) {
    const idx = ordem.indexOf(nome);
    let k = itens.findIndex((x) => { const j = ordem.indexOf(x.nome); return j > idx; });
    if (k < 0) k = itens.length;
    itens.splice(k, 0, { nome, xml: novo });
  }
  if (!itens.length) return vazio;
  return p.abre + itens.map((x) => x.xml).join('') + p.fecha;
}

/** muda atributos de uma tag de abrir (<w:pgSz w:w="1" .../>): valor null tira o atributo */
export function comAtributos(tag, mudar) {
  let t = tag;
  for (const [a, v] of Object.entries(mudar)) {
    const re = new RegExp(`\\s${a.replace(':', '\\:')}="[^"]*"`);
    if (v == null) t = t.replace(re, '');
    else if (re.test(t)) t = t.replace(re, ` ${a}="${v}"`);
    else t = t.replace(/\s*(\/?>)$/, ` ${a}="${v}"$1`);
  }
  return t;
}

export const porRPr = (rPr, nome, novo) => porFilho(rPr, 'w:rPr', nome, novo, ORDEM_RPR);
export const porPPr = (pPr, nome, novo) => porFilho(pPr, 'w:pPr', nome, novo, ORDEM_PPR);
export const porSect = (s, nome, novo) => porFilho(s, 'w:sectPr', nome, novo, ORDEM_SECT, '<w:sectPr/>');
