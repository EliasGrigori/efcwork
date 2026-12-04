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
import { semMarca, trechosDaMarca } from './marcaDagua.js'; /* v0.6.130 */
export { referencia, parteDe, semMarca, trechosDaMarca };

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
  const raiz = RAIZ[tipo], d = dentro || '';
  let a = abre && abre.startsWith('<' + raiz) ? abre : `<${raiz} ${NS}>`;
  if (/<[vo]:/.test(d)) a = comNsVml(a); /* v0.6.130: a marca d'água é VML */
  const fimOk = /<w:p[\s>/]/.test(d) && !/<\/w:tbl>\s*$/.test(d); /* termina num parágrafo (depois de tabela o Word exige um) */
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

/* ---------- v0.6.130 (0.7.2d): Marca d'água (a forma VML que o Word põe no cabeçalho) ---------- */
const FORMA_TEXTO = '<v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e"><v:formulas><v:f eqn="sum #0 0 10800"/><v:f eqn="prod #0 2 1"/><v:f eqn="sum 21600 0 @1"/><v:f eqn="sum 0 0 @2"/><v:f eqn="sum 21600 0 @3"/><v:f eqn="if @0 @3 0"/><v:f eqn="if @0 21600 @1"/><v:f eqn="if @0 0 @2"/><v:f eqn="if @0 @4 21600"/><v:f eqn="mid @5 @6"/><v:f eqn="mid @8 @5"/><v:f eqn="mid @7 @8"/><v:f eqn="mid @6 @7"/><v:f eqn="sum @6 0 @5"/></v:formulas><v:path textpathok="t" o:connecttype="custom" o:connectlocs="@9,0;@10,10800;@11,21600;@12,10800" o:connectangles="270,180,90,0"/><v:textpath on="t" fitshape="t"/><v:handles><v:h position="#0,bottomRight" xrange="6629,14971"/></v:handles><o:lock v:ext="edit" text="t" shapetype="t"/></v:shapetype>';
const FORMA_IMAGEM = '<v:shapetype id="_x0000_t75" coordsize="21600,21600" o:spt="75" o:preferrelative="t" path="m@4@5l@4@11@9@11@9@5xe" filled="f" stroked="f"><v:stroke joinstyle="miter"/><v:formulas><v:f eqn="if lineDrawn pixelLineWidth 0"/><v:f eqn="sum @0 1 0"/><v:f eqn="sum 0 0 @1"/><v:f eqn="prod @2 1 2"/><v:f eqn="prod @3 21600 pixelWidth"/><v:f eqn="prod @3 21600 pixelHeight"/><v:f eqn="sum @0 0 1"/><v:f eqn="prod @6 1 2"/><v:f eqn="prod @7 21600 pixelWidth"/><v:f eqn="sum @8 21600 0"/><v:f eqn="prod @7 21600 pixelHeight"/><v:f eqn="sum @10 21600 0"/></v:formulas><v:path o:extrusionok="f" gradientshapeok="t" o:connecttype="rect"/><o:lock v:ext="edit" aspectratio="t"/></v:shapetype>';
const NS_VML = { v: 'urn:schemas-microsoft-com:vml', o: 'urn:schemas-microsoft-com:office:office' };
const r2 = (n) => Math.round(n * 100) / 100;
const lugar = (w, h, rot) => `position:absolute;margin-left:0;margin-top:0;width:${r2(w)}pt;height:${r2(h)}pt;${rot ? `rotation:${rot};` : ''}z-index:-251654144;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin`;
const attr = (s) => escapar(String(s)).replace(/"/g, '&quot;'); /* v0.6.131 (D-96): dentro de atributo a aspa também (antes "USO \"INTERNO\"" quebrava o XML) */
const dentroDoTrecho = (x) => `<w:r><w:rPr><w:noProof/></w:rPr><w:pict>${x}</w:pict></w:r>`;

/** o trecho da marca d'água de texto (como o Word: diagonal é rotation:315; semitransparente é opacidade .5) */
export function trechoMarcaTexto({ texto, fonte = 'Calibri', cor = 'silver', semi = true, diagonal = true, w, h }, n = 1) {
  return dentroDoTrecho(FORMA_TEXTO + `<v:shape id="PowerPlusWaterMarkObject${n}" o:spid="_x0000_s${2048 + n}" type="#_x0000_t136" style="${lugar(w, h, diagonal ? 315 : 0)}" o:allowincell="f" fillcolor="${attr(cor)}" stroked="f">${semi ? '<v:fill opacity=".5"/>' : ''}<v:textpath style="font-family:&quot;${attr(fonte)}&quot;;font-size:1pt" string="${attr(texto)}"/></v:shape>`);
}
/** o trecho da marca d'água de imagem (Desbotar é o "gain" e o "blacklevel" do Word) */
export function trechoMarcaImagem({ rId, desbotar = true, w, h }, n = 1) {
  return dentroDoTrecho(FORMA_IMAGEM + `<v:shape id="WordPictureWatermark${n}" o:spid="_x0000_s${2060 + n}" type="#_x0000_t75" style="${lugar(w, h, 0)}" o:allowincell="f"><v:imagedata r:id="${rId}" o:title=""${desbotar ? ' gain="19661f" blacklevel="22938f"' : ''}/></v:shape>`);
}
/** troca (ou tira, com trecho vazio) a marca d'água do que vai dentro do cabeçalho: ela entra no primeiro parágrafo, logo depois do pPr */
export function comMarca(dentro, trecho) {
  let d = semMarca(dentro || '');
  if (!trecho) return d;
  if (!/<w:p[\s>/]/.test(d)) d += '<w:p/>';
  return d.replace(/<w:p\b[^>]*>(?:\s*<w:pPr\s*\/>|\s*<w:pPr\b[\s\S]*?<\/w:pPr>)?/, (m) => (/\/>$/.test(m) && !/<w:pPr/.test(m) ? m.slice(0, -2) + '>' + trecho + '</w:p>' : m + trecho));
}
/** a abertura da raiz com os prefixos v: e o: (a forma VML precisa deles) */
export const comNsVml = (abre) => Object.entries(NS_VML).reduce((a, [p, u]) => (new RegExp(`\\sxmlns:${p}=`).test(a) ? a : a.replace(/\s*(\/?)>$/, ` xmlns:${p}="${u}"$1>`)), abre);

/** a imagem vai uma vez para word/media; { partes, alvo: 'media/marcaDagua1.png' } */
export function comMidia(partes, b64, ext = 'png') {
  const e = ext === 'jpg' ? 'jpeg' : ext, nomes = new Set(partes.map((p) => p.nome));
  let n = 1;
  while (nomes.has(`word/media/marcaDagua${n}.${e}`)) n++;
  let novas = [...partes, { nome: `word/media/marcaDagua${n}.${e}`, b64 }];
  const ct = texto(novas, '[Content_Types].xml');
  if (ct && !new RegExp(`Extension="${e}"`, 'i').test(ct)) novas = comParte(novas, '[Content_Types].xml', ct.replace(/<\/Types>\s*$/, `<Default Extension="${e}" ContentType="image/${e}"/></Types>`));
  return { partes: novas, alvo: `media/marcaDagua${n}.${e}` };
}
/** a ligação da imagem nos rels do cabeçalho (word/_rels/header1.xml.rels; cria se faltar): { partes, rId } */
export function comRelImagem(partes, nomeParte, alvo) {
  const nomeRels = nomeParte.replace(/^word\//, 'word/_rels/') + '.rels';
  const rels = texto(partes, nomeRels) || CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  const ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
  let k = 1;
  while (ids.has('rIdM' + k)) k++;
  const rId = 'rIdM' + k;
  return { partes: comParte(partes, nomeRels, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${alvo}"/></Relationships>`)), rId };
}

/** o tamanho (pt) da forma de texto, como o Word faz: Automático enche a margem (na diagonal, a forma girada cabe nela);
    com tamanho, a letra tem esse tamanho. larguraDe(texto, fonte, px) mede o texto (canvas) */
export function tamanhoDaMarca({ texto, fonte = 'Calibri', tamanho = 'auto', diagonal = true }, pag, larguraDe) {
  const natural = Math.max(1, larguraDe(texto, fonte, 100)) / 100; /* largura por ponto de letra */
  const r = 1.25 / natural; /* altura / largura da forma */
  if (tamanho !== 'auto' && +tamanho > 0) return { w: natural * +tamanho, h: 1.25 * +tamanho };
  const larg = pag.largura - pag.esq - pag.dir, alt = pag.altura - pag.cima - pag.baixo;
  const w = diagonal ? (0.95 * Math.min(larg, alt)) / Math.SQRT1_2 / (1 + r) : 0.95 * larg;
  return { w, h: w * r };
}
/** o tamanho (pt) da forma de imagem: Automático enche a largura da margem (sem passar da altura); senão, a escala do tamanho natural (96 ppp) */
export function tamanhoDaImagem({ largura, altura, escala = 'auto' }, pag) {
  const larg = pag.largura - pag.esq - pag.dir, alt = pag.altura - pag.cima - pag.baixo;
  if (escala !== 'auto' && +escala > 0) return { w: largura * 0.75 * +escala / 100, h: altura * 0.75 * +escala / 100 };
  const f = Math.min(larg / largura, alt / altura);
  return { w: largura * f, h: altura * f };
}
/** a largura do texto (px) na letra pedida (canvas), para o tamanho Automático */
let lapis = null;
const larguraDoTexto = (texto, fonte, px) => { if (!lapis) lapis = document.createElement('canvas').getContext('2d'); lapis.font = `${px}px "${fonte}", Calibri, Carlito, sans-serif`; return lapis.measureText(texto).width; };
/** põe a marca d'água (d: texto ou imagem) em cada cabeçalho da seção (kinds): a imagem vai antes para word/media (porPartes)
    e porCab(prep, kind) grava cada cabeçalho */
export function marcaNosCabecalhos(d, kinds, pag, partes, porPartes, porCab) {
  let medida, alvo = null;
  if (d.tipo === 'texto') medida = tamanhoDaMarca(d, pag, larguraDoTexto);
  else { medida = tamanhoDaImagem(d, pag); const r = comMidia(partes, d.b64, d.ext); porPartes(r.partes); alvo = r.alvo; }
  kinds.forEach((kind, i) => porCab((ps, nome) => {
    const dentro = dentroDe(texto(ps, nome));
    if (d.tipo === 'texto') return { partes: ps, dentro: comMarca(dentro, trechoMarcaTexto({ ...d, ...medida }, i + 1)) };
    const r = comRelImagem(ps, nome, alvo);
    return { partes: r.partes, dentro: comMarca(dentro, trechoMarcaImagem({ rId: r.rId, desbotar: d.desbotar !== false, ...medida }, i + 1)) };
  }, kind));
}
