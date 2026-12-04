/* Vértice Docs · Documento (v0.6.126, 0.7.2a): Cabeçalho, Rodapé e Número de Página, como no Word, só com texto (sem ProseMirror):
   a parte word/headerN.xml ou word/footerN.xml, a ligação dela (rels e [Content_Types].xml) e a referência no <w:sectPr>.
   Vale o cabeçalho "padrão" da seção (w:type="default"); primeira página e pares/ímpares chegam na 0.7.2b. */
import { escapar } from './docx/xmlBruto.js';

const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
export const RAIZ = { header: 'w:hdr', footer: 'w:ftr' };
const REL = { header: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/header', footer: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer' };
const CT = { header: 'application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml', footer: 'application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml' };
const RELS = 'word/_rels/document.xml.rels';
const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
import { refRe, referencia, parteDe } from './cabecalhoRefs.js'; /* v0.6.126 (S1): a parte que o editor usa ao abrir fica à parte */
import { porSect } from './docx/propsXml.js';
export { referencia, parteDe };

/** a seção com a referência nova (troca a que havia do mesmo tipo e kind); o cabeçalho vem antes do rodapé, como o Word exige */
export function comReferencia(sect, tipo, rId, kind = 'default') {
  let s = String(sect || '<w:sectPr/>').replace(/^<w:sectPr\b([^>]*?)\s*\/>$/, '<w:sectPr$1></w:sectPr>').replace(refRe(tipo, kind), '');
  const abre = /^<w:sectPr\b[^>]*>/.exec(s)[0], resto = s.slice(abre.length), ref = `<w:${tipo}Reference w:type="${kind}" r:id="${rId}"/>`;
  if (tipo === 'header') return abre + ref + resto;
  const cabs = /^(?:<w:headerReference\b[^>]*\/>)*/.exec(resto)[0];
  return abre + cabs + ref + resto.slice(cabs.length);
}

/** a seção sem a referência (Remover Cabeçalho / Remover Rodapé) */
export const semReferencia = (sect, tipo, kind = 'default') => String(sect || '').replace(refRe(tipo, kind), '');

/* ---------- v0.6.128 (0.7.2b) ---------- */
/** liga ou desliga a Primeira Página Diferente (<w:titlePg/>, no lugar certo da seção) */
export const comPrimeira = (sect, ligar) => porSect(sect || '<w:sectPr/>', 'w:titlePg', ligar ? '<w:titlePg/>' : '');
/** o formato e o começo dos números (<w:pgNumType w:fmt w:start>); decimal sem começo tira a marca */
export function comNumeracao(sect, { fmt = 'decimal', inicio = null } = {}) {
  const a = (fmt && fmt !== 'decimal' ? ` w:fmt="${fmt}"` : '') + (inicio != null && inicio >= 0 ? ` w:start="${Math.round(inicio)}"` : '');
  return porSect(sect || '<w:sectPr/>', 'w:pgNumType', a ? `<w:pgNumType${a}/>` : '');
}

/** troca (ou acrescenta) uma parte */
export const comParte = (partes, nome, xml) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: xml } : p)) : [...partes, { nome, texto: xml }]);

/** parte nova (headerN.xml ou footerN.xml, o primeiro número livre), com a ligação nos rels e no [Content_Types].xml: { partes, nome, rId } */
export function criarParte(partes, tipo) {
  const nomes = new Set(partes.map((p) => p.nome));
  let n = 1;
  while (nomes.has(`word/${tipo}${n}.xml`)) n++;
  const nome = `word/${tipo}${n}.xml`;
  const rels = texto(partes, RELS) || CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  const ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
  let k = 1;
  while (ids.has('rIdV' + k)) k++;
  const rId = 'rIdV' + k;
  let novas = comParte(partes, RELS, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rId}" Type="${REL[tipo]}" Target="${tipo}${n}.xml"/></Relationships>`));
  const ct = texto(partes, '[Content_Types].xml');
  if (ct && !ct.includes(`PartName="/${nome}"`)) novas = comParte(novas, '[Content_Types].xml', ct.replace(/<\/Types>\s*$/, `<Override PartName="/${nome}" ContentType="${CT[tipo]}"/></Types>`));
  novas = comParte(novas, nome, xmlDaParte(tipo, '<w:p/>'));
  return { partes: novas, nome, rId };
}

/** a tag de abertura da raiz de uma parte (guarda os xmlns que o Word pôs) */
export const abreDe = (xml) => (/<w:(?:hdr|ftr)\b[^>]*>/.exec(String(xml || '')) || [])[0] || '';
/** o que está dentro da raiz */
export function dentroDe(xml) {
  const s = String(xml || ''), a = abreDe(s);
  if (!a) return '';
  const i = s.indexOf(a) + a.length, f = s.lastIndexOf('</w:');
  return f > i ? s.slice(i, f) : '';
}
/** a parte inteira; parte sem parágrafo nenhum ganha um vazio (o Word exige) */
export function xmlDaParte(tipo, dentro, abre = '') {
  const raiz = RAIZ[tipo], a = abre && abre.startsWith('<' + raiz) ? abre : `<${raiz} ${NS}>`;
  const d = dentro || '', fimOk = /<w:p[\s>/]/.test(d) && !/<\/w:tbl>\s*$/.test(d); /* termina num parágrafo (depois de tabela o Word exige um) */
  return CAB + a + (fimOk ? d : d + '<w:p/>') + `</${raiz}>`;
}

const campo = (instr) => `<w:fldSimple w:instr=" ${instr} "><w:r><w:t>1</w:t></w:r></w:fldSimple>`;
const trecho = (t) => `<w:r><w:t xml:space="preserve">${escapar(t)}</w:t></w:r>`;
const JC = { esquerda: '', centro: '<w:jc w:val="center"/>', direita: '<w:jc w:val="right"/>' };
const parDe = (jc, dentro) => `<w:p>${JC[jc] ? `<w:pPr>${JC[jc]}</w:pPr>` : ''}${dentro}</w:p>`;

/** os modelos do botão Cabeçalho (e Rodapé): 'branco' (um parágrafo vazio) e 'tres' (esquerda, centro e direita, numa tabela sem bordas:
    o Word usa tabulação; a tabela sai igual no Word e em qualquer leitor) */
export function modelo(k, larguraTw) {
  if (k === 'tres') {
    const w = Math.round(larguraTw / 3), ult = larguraTw - 2 * w, cel = (larg, jc) => `<w:tc><w:tcPr><w:tcW w:w="${larg}" w:type="dxa"/></w:tcPr>${parDe(jc, trecho('[Digite aqui]'))}</w:tc>`;
    const sem = '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
    return `<w:tbl><w:tblPr><w:tblW w:w="${larguraTw}" w:type="dxa"/>${sem}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr>`
      + `<w:tblGrid><w:gridCol w:w="${w}"/><w:gridCol w:w="${w}"/><w:gridCol w:w="${ult}"/></w:tblGrid><w:tr>${cel(w, 'esquerda')}${cel(w, 'centro')}${cel(ult, 'direita')}</w:tr></w:tbl><w:p/>`;
  }
  return '<w:p/>';
}

/** o parágrafo do número da página: jc 'esquerda' | 'centro' | 'direita'; total: "Página X de Y" */
export const paragrafoNumero = (jc, total = false) => parDe(jc, total ? trecho('Página ') + campo('PAGE') + trecho(' de ') + campo('NUMPAGES') : campo('PAGE'));

/** tira os números de página (campos PAGE e NUMPAGES); o parágrafo que sobra só com "Página de" sai inteiro */
export function semNumeros(dentro) {
  const tirar = (s) => s.replace(/<w:fldSimple\b(?=[^>]*w:instr="\s*(?:PAGE|NUMPAGES)\b)[^>]*?(?:\/>|>[\s\S]*?<\/w:fldSimple>)/g, '');
  return String(dentro || '').replace(/<w:p\b[^>]*>[\s\S]*?<\/w:p>/g, (p) => {
    if (!/w:instr="\s*(?:PAGE|NUMPAGES)\b/.test(p)) return p;
    const resto = tirar(p), txt = (resto.match(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g) || []).map((t) => t.replace(/<[^>]+>/g, '')).join('');
    return /^\s*(Página|Pág\.?)?\s*(de)?\s*$/i.test(txt) ? '' : resto;
  });
}

/** tem número de página? */
export const temNumero = (xml) => /w:instr="\s*PAGE\b/.test(String(xml || ''));

/* ---------- v0.6.129 (0.7.2c) ---------- */
/* a ordem dos filhos de <w:settings> que vêm DEPOIS de <w:evenAndOddHeaders> (o Word confere a ordem) */
const DEPOIS_PARES = ['w:bookFoldRevPrinting', 'w:bookFoldPrinting', 'w:bookFoldPrintingSheets', 'w:drawingGridHorizontalSpacing', 'w:drawingGridVerticalSpacing', 'w:displayHorizontalDrawingGridEvery',
  'w:displayVerticalDrawingGridEvery', 'w:doNotUseMarginsForDrawingGridOrigin', 'w:drawingGridHorizontalOrigin', 'w:drawingGridVerticalOrigin', 'w:doNotShadeFormData', 'w:noPunctuationKerning',
  'w:characterSpacingControl', 'w:printTwoOnOne', 'w:strictFirstAndLastChars', 'w:noLineBreaksAfter', 'w:noLineBreaksBefore', 'w:savePreviewPicture', 'w:doNotValidateAgainstSchema', 'w:saveInvalidXml',
  'w:ignoreMixedContent', 'w:alwaysShowPlaceholderText', 'w:doNotDemarcateInvalidXml', 'w:saveXmlDataOnly', 'w:useXSLTWhenSaving', 'w:saveThroughXslt', 'w:showXMLTags', 'w:alwaysMergeEmptyNamespace',
  'w:updateFields', 'w:hdrShapeDefaults', 'w:footnotePr', 'w:endnotePr', 'w:compat', 'w:docVars', 'w:rsids', 'm:mathPr', 'w:attachedSchema', 'w:themeFontLang', 'w:clrSchemeMapping',
  'w:doNotIncludeSubdocsInStats', 'w:doNotAutoCompressPictures', 'w:forceUpgrade', 'w:captions', 'w:readModeInkLockDown', 'w:smartTagType', 'sl:schemaLibrary', 'w:shapeDefaults',
  'w:doNotEmbedSmartTags', 'w:decimalSymbol', 'w:listSeparator'];
/** liga ou desliga Páginas Pares e Ímpares Diferentes no word/settings.xml, no lugar certo */
export function comParesImpares(settings, ligar) {
  let s = String(settings || '').replace(/<w:evenAndOddHeaders\b[^>]*\/>/g, '');
  if (!ligar) return s;
  const fim = s.search(/<\/w:settings>\s*$/);
  if (fim < 0) return s;
  let pos = fim;
  for (const m of s.matchAll(/<([\w:]+)[\s/>]/g)) { if (m.index > 0 && DEPOIS_PARES.includes(m[1]) && m.index < pos) { pos = m.index; break; } }
  return s.slice(0, pos) + '<w:evenAndOddHeaders/>' + s.slice(pos);
}
