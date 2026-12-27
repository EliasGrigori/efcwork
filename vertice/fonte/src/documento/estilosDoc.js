/* Vértice Docs · Documento (v0.6.156, 0.7.7c): os estilos do Word no styles.xml: a lista com os nomes em português, os estilos
   rápidos da galeria (criados quando faltam, com o nome interno do Word), criar, modificar, atualizar pela seleção e excluir. */
import { escapar } from './docx/xmlBruto.js';
import { porPPr, porRPr } from './docx/propsXml.js';

/** os nomes internos do Word e como aparecem em português */
const PT = { normal: 'Normal', title: 'Título', subtitle: 'Subtítulo', 'no spacing': 'Sem Espaçamento', quote: 'Citação', 'intense quote': 'Citação Intensa', 'subtle emphasis': 'Ênfase Sutil', emphasis: 'Ênfase', 'intense emphasis': 'Ênfase Intensa', strong: 'Forte', 'subtle reference': 'Referência Sutil', 'intense reference': 'Referência Intensa', 'book title': 'Título do Livro', 'list paragraph': 'Parágrafo da Lista', caption: 'Legenda', 'toc heading': 'Título do Sumário', 'table of figures': 'Índice de Ilustrações', 'footnote text': 'Texto de nota de rodapé', 'endnote text': 'Texto de nota de fim', header: 'Cabeçalho', footer: 'Rodapé', hyperlink: 'Hiperlink', 'default paragraph font': 'Fonte Parág. Padrão', 'table of authorities': 'Índice de Autoridades', 'toa heading': 'Título de Autoridades', bibliography: 'Bibliografia' };
export const nomePt = (nome) => { const n = String(nome || ''); const k = n.toLowerCase(); if (PT[k]) return PT[k]; const h = /^heading (\d)$/.exec(k); if (h) return 'Título ' + h[1]; const t = /^toc (\d)$/.exec(k); if (t) return 'Sumário ' + t[1]; return n; };

/** todos os estilos de parágrafo e de caractere: [{ id, nome, pt, tipo, base, prox, rapido, proprio, oculto, xml }] */
export function listaDeEstilos(xml) {
  return [...String(xml || '').matchAll(/<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g)].map((m) => {
    const a = m[1], c = m[2], tipo = (/w:type="(\w+)"/.exec(a) || [])[1];
    const nome = (/<w:name w:val="([^"]*)"/.exec(c) || [])[1] || '';
    return { id: (/w:styleId="([^"]*)"/.exec(a) || [])[1], nome, pt: nomePt(nome), tipo, base: (/<w:basedOn w:val="([^"]*)"/.exec(c) || [])[1] || '', prox: (/<w:next w:val="([^"]*)"/.exec(c) || [])[1] || '',
      rapido: /<w:qFormat\/>/.test(c), vinculo: (/<w:link w:val="([^"]*)"/.exec(c) || [])[1] || '', proprio: /w:customStyle="(1|true)"/.test(a), oculto: /<w:(semiHidden|hidden)\/>/.test(c) && !/<w:unhideWhenUsed\/>/.test(c), padrao: /w:default="(1|true)"/.test(a), xml: m[0] };
  }).filter((s) => s.tipo === 'paragraph' || s.tipo === 'character');
}

/* os estilos rápidos do Word 365 que a galeria oferece (criados quando o arquivo não tem) */
const R = (x) => `<w:rPr>${x}</w:rPr>`;
export const RAPIDOS = [
  { nome: 'Normal', tipo: 'paragraph' },
  { nome: 'No Spacing', tipo: 'paragraph', corpo: '<w:uiPriority w:val="1"/><w:qFormat/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>' },
  { nome: 'heading 1', tipo: 'paragraph' }, { nome: 'heading 2', tipo: 'paragraph' }, { nome: 'heading 3', tipo: 'paragraph' },
  { nome: 'Title', tipo: 'paragraph', corpo: `<w:next w:val="Normal"/><w:uiPriority w:val="10"/><w:qFormat/><w:pPr><w:spacing w:after="80" w:line="240" w:lineRule="auto"/><w:contextualSpacing/></w:pPr>${R('<w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi" w:eastAsiaTheme="majorEastAsia" w:cstheme="majorBidi"/><w:spacing w:val="-10"/><w:kern w:val="28"/><w:sz w:val="56"/><w:szCs w:val="56"/>')}` },
  { nome: 'Subtitle', tipo: 'paragraph', corpo: `<w:next w:val="Normal"/><w:uiPriority w:val="11"/><w:qFormat/><w:pPr><w:numPr><w:ilvl w:val="1"/></w:numPr><w:spacing w:after="160"/></w:pPr>${R('<w:color w:val="595959"/><w:spacing w:val="15"/><w:sz w:val="28"/><w:szCs w:val="28"/>')}` },
  { nome: 'Subtle Emphasis', tipo: 'character', corpo: `<w:uiPriority w:val="19"/><w:qFormat/>${R('<w:i/><w:iCs/><w:color w:val="404040"/>')}` },
  { nome: 'Emphasis', tipo: 'character', corpo: `<w:uiPriority w:val="20"/><w:qFormat/>${R('<w:i/><w:iCs/>')}` },
  { nome: 'Intense Emphasis', tipo: 'character', corpo: `<w:uiPriority w:val="21"/><w:qFormat/>${R('<w:i/><w:iCs/><w:color w:val="0F4761"/>')}` },
  { nome: 'Strong', tipo: 'character', corpo: `<w:uiPriority w:val="22"/><w:qFormat/>${R('<w:b/><w:bCs/>')}` },
  { nome: 'Quote', tipo: 'paragraph', corpo: `<w:next w:val="Normal"/><w:uiPriority w:val="29"/><w:qFormat/><w:pPr><w:spacing w:before="160"/><w:jc w:val="center"/></w:pPr>${R('<w:i/><w:iCs/><w:color w:val="404040"/>')}` },
  { nome: 'Intense Quote', tipo: 'paragraph', corpo: `<w:next w:val="Normal"/><w:uiPriority w:val="30"/><w:qFormat/><w:pPr><w:pBdr><w:top w:val="single" w:sz="4" w:space="10" w:color="0F4761"/><w:bottom w:val="single" w:sz="4" w:space="10" w:color="0F4761"/></w:pBdr><w:spacing w:before="360" w:after="360"/><w:ind w:left="864" w:right="864"/><w:jc w:val="center"/></w:pPr>${R('<w:i/><w:iCs/><w:color w:val="0F4761"/>')}` },
  { nome: 'Subtle Reference', tipo: 'character', corpo: `<w:uiPriority w:val="31"/><w:qFormat/>${R('<w:smallCaps/><w:color w:val="5A5A5A"/>')}` },
  { nome: 'Intense Reference', tipo: 'character', corpo: `<w:uiPriority w:val="32"/><w:qFormat/>${R('<w:b/><w:bCs/><w:smallCaps/><w:color w:val="0F4761"/><w:spacing w:val="5"/>')}` },
  { nome: 'Book Title', tipo: 'character', corpo: `<w:uiPriority w:val="33"/><w:qFormat/>${R('<w:b/><w:bCs/><w:i/><w:iCs/><w:spacing w:val="5"/>')}` },
  { nome: 'List Paragraph', tipo: 'paragraph', corpo: '<w:uiPriority w:val="34"/><w:qFormat/><w:pPr><w:ind w:left="720"/><w:contextualSpacing/></w:pPr>' },
];
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '');
/** o estilo rápido existe? senão, acrescenta com o nome interno do Word. Devolve { xml, id, tipo } */
export function garantirRapido(xml, nome, idNormal = 'Normal') {
  const l = listaDeEstilos(xml), achado = l.find((s) => s.nome.toLowerCase() === nome.toLowerCase());
  const def = RAPIDOS.find((r) => r.nome.toLowerCase() === nome.toLowerCase());
  if (achado) return { xml, id: achado.id, tipo: achado.tipo };
  if (!def || !def.corpo) return { xml, id: null, tipo: def ? def.tipo : 'paragraph' };
  const ids = new Set(l.map((s) => s.id)); let id = semAcento(nomePt(nome)) || 'Estilo'; while (ids.has(id)) id += '1';
  const base = def.tipo === 'paragraph' ? `<w:basedOn w:val="${idNormal}"/>` : `<w:basedOn w:val="${(l.find((s) => s.nome.toLowerCase() === 'default paragraph font') || {}).id || 'Fontepargpadro'}"/>`;
  const st = `<w:style w:type="${def.tipo}" w:styleId="${id}"><w:name w:val="${def.nome}"/>${base}${def.corpo}</w:style>`;
  return { xml: String(xml).replace(/<\/w:styles>\s*$/, st + '</w:styles>'), id, tipo: def.tipo };
}

/** v0.6.285 (Grok V212-02): os estilos do Word (Título 1, Citação...) são vinculados: cada um tem o par de caractere ("Título 1 Char"), usado
    quando só um pedaço do parágrafo está escolhido. O documento criado aqui não tinha o par. Devolve { xml, vinculo } (vinculo '' = não é o caso). */
export function garantirVinculo(xml, id) {
  const l = listaDeEstilos(xml), st = l.find((s) => s.id === id); if (!st || st.tipo !== 'paragraph') return { xml, vinculo: '' };
  if (st.vinculo && l.some((s) => s.id === st.vinculo && s.tipo === 'character')) return { xml, vinculo: st.vinculo };
  if (!/^(heading [1-9]|title|subtitle|quote|intense quote)$/i.test(st.nome)) return { xml, vinculo: '' };
  const ids = new Set(l.map((s) => s.id)), rPr = propsDoEstilo(st).rPr; let c = id + 'Char'; for (let i = 1; ids.has(c); i++) c = id + 'Char' + i;
  const base = l.find((s) => s.nome.toLowerCase() === 'default paragraph font'), semLink = st.xml.replace(/<w:link\b[^>]*\/>/, ''), depois = /<w:next\b[^>]*\/>/.exec(semLink) || /<w:basedOn\b[^>]*\/>/.exec(semLink) || /<w:name\b[^>]*\/>/.exec(semLink); if (!depois) return { xml, vinculo: '' };
  const novo = semLink.replace(depois[0], () => `${depois[0]}<w:link w:val="${c}"/>`), par = `<w:style w:type="character" w:customStyle="1" w:styleId="${c}"><w:name w:val="${escapar(st.pt)} Char"/>${base ? `<w:basedOn w:val="${base.id}"/>` : ''}<w:link w:val="${id}"/>${rPr}</w:style>`;
  return { xml: xml.replace(st.xml, () => novo).replace(/<\/w:styles>\s*$/, () => par + '</w:styles>'), vinculo: c };
}

/** o XML de um estilo novo ou modificado: o = { id?, nome, tipo, base, prox, rapido, rPr, pPr } */
export function estiloXml(o) {
  const tipo = o.tipo === 'character' ? 'character' : 'paragraph';
  return `<w:style w:type="${tipo}"${o.proprio !== false ? ' w:customStyle="1"' : ''} w:styleId="${o.id}"><w:name w:val="${escapar(o.nome)}"/>${o.base ? `<w:basedOn w:val="${o.base}"/>` : ''}${tipo === 'paragraph' && o.prox ? `<w:next w:val="${o.prox}"/>` : ''}${o.rapido ? '<w:qFormat/>' : ''}${tipo === 'paragraph' && o.pPr && o.pPr !== '<w:pPr></w:pPr>' ? o.pPr : ''}${o.rPr && o.rPr !== '<w:rPr></w:rPr>' ? o.rPr : ''}</w:style>`;
}
export function idLivre(xml, nome) { const ids = new Set(listaDeEstilos(xml).map((s) => s.id)); let id = semAcento(nome) || 'Estilo'; if (/^\d/.test(id)) id = 'E' + id; let k = id; for (let i = 1; ids.has(k); i++) k = id + i; return k; }
/** troca (ou acrescenta) o estilo no styles.xml */
export function comEstilo(xml, o) {
  const novo = estiloXml(o), re = new RegExp(`<w:style\\b[^>]*w:styleId="${o.id}"[^>]*>[\\s\\S]*?</w:style>`);
  return re.test(xml) ? xml.replace(re, () => novo) : String(xml).replace(/<\/w:styles>\s*$/, novo + '</w:styles>');
}
/** o pPr e o rPr guardados num estilo */
export function propsDoEstilo(st) { return { pPr: (/<w:pPr>[\s\S]*?<\/w:pPr>/.exec(st.xml) || [''])[0], rPr: (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(st.xml) || [''])[0] }; }
/** junta as propriedades de b por cima das de a (cada filho do pPr ou do rPr de b troca o de mesmo nome em a) */
export function juntar(a, b, raiz) {
  const filhos = (x) => [...String(x || '').replace(new RegExp(`^<${raiz}>|</${raiz}>$`, 'g'), '').matchAll(/<(w:\w+)\b[^>]*?(?:\/>|>[\s\S]*?<\/\1>)/g)].map((m) => [m[1], m[0]]);
  let x = a || '';
  for (const [nome, el] of filhos(b)) x = raiz === 'w:pPr' ? porPPr(x, nome, el) : porRPr(x, nome, el);
  return x;
}
/** tira o estilo; os parágrafos dele voltam ao Normal (quem faz é o comando) e os estilos baseados nele passam a se basear no pai */
export function semEstilo(xml, id) {
  const l = listaDeEstilos(xml), st = l.find((s) => s.id === id); if (!st) return xml;
  let x = xml.replace(st.xml, '');
  for (const f of l.filter((s) => s.base === id)) x = x.replace(f.xml, f.xml.replace(`<w:basedOn w:val="${id}"/>`, st.base ? `<w:basedOn w:val="${st.base}"/>` : ''));
  return x.replace(new RegExp(`<w:next w:val="${id}"/>`, 'g'), '');
}
/** o que dá para excluir: os estilos próprios e os que não são da lista do Word */
export const podeExcluir = (st) => !!st && !st.padrao && (st.proprio || !(st.nome.toLowerCase() in PT || /^(heading|toc) \d$/i.test(st.nome)));
