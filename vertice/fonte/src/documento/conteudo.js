/* Vértice Docs · Documento (v0.6.104, 1ª parte da v0.7.0): como o documento fica guardado no aparelho.
   { v: 1, partes: [{ nome, texto } | { nome, b64 }], corpo: { antes, depois, blocos } }
   - partes: as partes do .docx que o editor não mexe (estilos, numeração, cabeçalho, imagens...), guardadas como vieram;
     o word/document.xml não fica aqui: ele é montado de novo a partir do corpo na hora de salvar;
   - corpo: o texto do documento (parágrafos e ilhas), em JSON comum (vai para o banco e para a nuvem sem perder nada). */
import { lerDocx } from './docx/lerDocx.js';
import { gravarDocx } from './docx/gravarDocx.js';
import { textoDoBloco } from '../docx/modelo.js';
import { escapar } from './docx/xmlBruto.js';
import { limparNotas } from './notasXml.js'; /* v0.6.148: nota sem marca no texto não vai para o Word */
import { limparComentarios } from './comentariosXml.js'; /* v0.6.144: comentário sem marca (texto apagado) não vai para o Word */

/** o aviso ao abrir: diz o que o .doc tinha e não veio */
export const avisoDoWord = (op) => (op.origem ? `"{nome}" aberto. Veio de ${op.origem}.${op.fora && op.fora.length ? ` Não veio: ${op.fora.map((x) => x[0].toLowerCase() + x.slice(1)).join(', ')}.` : ''}` : op.fora && op.fora.length ? `"{nome}" aberto do Word antigo. Não veio: ${op.fora.map((x) => x[0].toLowerCase() + x.slice(1)).join(', ')}.` : '"{nome}" aberto do Word.');
const TEXTO = /\.(xml|rels|vml)$/i;
const paraB64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const deB64 = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));

/** v0.6.252: o Word antigo (.doc) também: vira .docx na leitura (docx/docAntigo.js). op.fora recebe o que não veio; op.nome serve só ao aviso */
export async function conteudoDoDocx(bytes, op = {}) {
  if (bytes[0] === 0xd0 && bytes[1] === 0xcf) {
    if (await (await import('../nucleo/senhaAntiga.js')).senhaDe(bytes)) throw new Error('este arquivo tem senha para abrir. Abra por Arquivo › Abrir do Word, que pergunta a senha.');
    let r; try { r = await (await import('./docx/docAntigo.js')).docParaDocx(bytes); } catch (e) { throw e instanceof RangeError || e instanceof TypeError ? new Error('o arquivo do Word está quebrado.') : e; } bytes = r.bytes; op.fora = r.fora; op.antigo = true;
  } else { /* v0.6.274: .rtf, .odt, página da web, XML do Word e texto (muito ".doc" de sistema é um destes por dentro) */
    const zip = bytes[0] === 0x50 && bytes[1] === 0x4b, r = zip && !/\.(?:odt|ott)$/i.test(op.nome || '') && bytes[30] !== 0x6d ? null : await (await import('./docx/outrosDoc.js')).outroParaDocx(bytes, op.nome || ''); if (r) { bytes = r.bytes; op.fora = r.fora; op.origem = r.origem; }
    else if (/\.doc$/i.test(op.nome || '') && !zip) throw new Error('este .doc não é, por dentro, um documento do Word antigo. Se ele abre no Word, use Salvar como › Documento do Word (.docx) e abra o arquivo novo.');
  }
  const m = await lerDocx(bytes);
  const dec = new TextDecoder();
  const partes = m.partes.filter((p) => p.nome !== 'word/document.xml').map((p) => (TEXTO.test(p.nome) ? { nome: p.nome, texto: dec.decode(p.dados) } : { nome: p.nome, b64: paraB64(p.dados) }));
  /* v0.6.257 (D-137): sem nenhum parágrafo (só uma tabela, ou nada) não havia onde escrever, e a folha ficava sem altura. O Word também põe um */
  const bs = m.corpo.blocos, fim = bs.length && bs[bs.length - 1].nome === 'w:sectPr' ? bs.length - 1 : bs.length; if (!bs.some((b) => b.tipo === 'p')) bs.splice(fim, 0, { tipo: 'p', abre: '<w:p>', pPr: '', itens: [], bruto: '', assin: '' });
  return { v: 1, partes, corpo: m.corpo };
}

export const partesBinarias = (c) => c.partes.map((p) => ({ nome: p.nome, dados: p.texto != null ? p.texto : deB64(p.b64) }));
export const parteTexto = (c, nome) => (c.partes.find((p) => p.nome === nome) || {}).texto || '';
export const ehDocumentoNovo = (c) => !!(c && c.v === 1 && Array.isArray(c.partes) && c.corpo);
export const docxDoConteudo = (c) => { const l0 = limparComentarios(c.partes, c.corpo), l = limparNotas(l0.partes, l0.corpo); return gravarDocx({ partes: partesBinarias({ partes: l.partes }), corpo: l.corpo }); };

/* ---------- documento em branco: A4, margens 2,5 cm (cima e baixo) e 3 cm (lados), Calibri 11 como o Word ---------- */
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const estiloTitulo = (n, pt, antes) => `<w:style w:type="paragraph" w:styleId="Ttulo${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${antes}" w:after="0"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi"/><w:color w:val="2F5496"/><w:sz w:val="${pt * 2}"/></w:rPr></w:style>`;
const PARTES_EM_BRANCO = [
  { nome: '[Content_Types].xml', texto: CAB + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/></Types>' },
  { nome: '_rels/.rels', texto: CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
  { nome: 'word/_rels/document.xml.rels', texto: CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/></Relationships>' },
  { nome: 'word/settings.xml', texto: CAB + `<w:settings ${W}><w:defaultTabStop w:val="708"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>` },
  { nome: 'word/theme/theme1.xml', texto: CAB + '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Office"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="12700"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln><a:ln w="19050"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>' },
  { nome: 'word/styles.xml', texto: CAB + `<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:asciiTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi" w:eastAsiaTheme="minorHAnsi" w:cstheme="minorBidi"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="pt-BR" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${estiloTitulo(1, 16, 240)}${estiloTitulo(2, 13, 40)}${estiloTitulo(3, 12, 40)}<w:style w:type="character" w:default="1" w:styleId="Fontepargpadro"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/><w:unhideWhenUsed/></w:style></w:styles>` },
];
const DOC_ANTES = CAB + `<w:document ${W}><w:body>`;
const SECAO = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr>';

/** v0.6.156: Design › Definir como Padrão guarda os estilos e o tema neste aparelho; o documento novo nasce com eles */
function partesComPadrao() {
  let pd = null; try { pd = JSON.parse(localStorage.getItem('vertice-padrao-docx') || 'null'); } catch { pd = null; }
  return PARTES_EM_BRANCO.map((p) => ({ ...p, texto: pd && p.nome === 'word/styles.xml' && /<w:styles\b/.test(pd.estilos || '') ? pd.estilos : pd && p.nome === 'word/theme/theme1.xml' && /<a:theme\b/.test(pd.tema || '') ? pd.tema : p.texto }));
}
export function documentoEmBranco() {
  return {
    v: 1,
    partes: partesComPadrao(),
    corpo: {
      antes: DOC_ANTES,
      depois: '</w:body></w:document>',
      blocos: [
        { tipo: 'p', abre: '<w:p>', pPr: '', itens: [], bruto: '', assin: '' },
        { tipo: 'ilha', nome: 'w:sectPr', bruto: SECAO, texto: '' },
      ],
    },
  };
}

/** documento guardado no formato antigo ({ blocos } do src/docx/modelo.js, antes da v0.6.104): o texto de cada bloco vira um parágrafo */
export function documentoDeAntigo(antigo) {
  const c = documentoEmBranco();
  const textos = ((antigo && antigo.blocos) || []).map((b) => textoDoBloco(b)).filter((t) => t && t.trim());
  if (!textos.length) return c;
  const ps = textos.map((t) => ({ tipo: 'p', abre: '<w:p>', pPr: '', itens: [{ tipo: 'texto', texto: t, rPr: '' }], bruto: '', assin: '' }));
  c.corpo.blocos = [...ps, c.corpo.blocos[c.corpo.blocos.length - 1]];
  return c;
}
export { escapar };
