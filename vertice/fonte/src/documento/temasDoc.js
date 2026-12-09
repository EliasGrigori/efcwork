/* Vértice Docs · Documento (v0.6.156, 0.7.7c): Design › Formatação do Documento, como no Word: Temas (cores e fontes do tema do
   Office, gravadas no word/theme/theme1.xml), Cores, Fontes, Conjunto de Estilos, Espaçamento entre Parágrafos e Definir como Padrão. */
import { porPPr } from './docx/propsXml.js';
import { listaDeEstilos } from './estilosDoc.js';

/* as cores do tema: dk1 lt1 dk2 lt2 accent1..6 hlink folHlink */
const C = (dk2, lt2, a, h, f) => ({ dk1: '000000', lt1: 'FFFFFF', dk2, lt2, accent1: a[0], accent2: a[1], accent3: a[2], accent4: a[3], accent5: a[4], accent6: a[5], hlink: h, folHlink: f });
export const CORES = {
  'Office': C('0E2841', 'E8E8E8', ['156082', 'E97132', '196B24', '0F9ED5', 'A02B93', '4EA72E'], '467886', '96607D'),
  'Office 2013 - 2022': C('44546A', 'E7E6E6', ['4472C4', 'ED7D31', 'A5A5A5', 'FFC000', '5B9BD5', '70AD47'], '0563C1', '954F72'),
  'Office 2007 - 2010': C('1F497D', 'EEECE1', ['4F81BD', 'C0504D', '9BBB59', '8064A2', '4BACC6', 'F79646'], '0000FF', '800080'),
  'Escala de Cinza': C('000000', 'F8F8F8', ['DDDDDD', 'B2B2B2', '969696', '808080', '5F5F5F', '4D4D4D'], '5F5F5F', '919191'),
  'Azul': C('17406D', 'DBEFF9', ['0F6FC6', '009DD9', '0BD0D9', '10CF9B', '7CCA62', 'A5C249'], 'F49100', '85DFD0'),
  'Verde': C('455F51', 'E3DED1', ['549E39', '8AB833', 'C0CF3A', '029676', '4AB5C4', '0989B1'], '6B9F25', 'BA6906'),
  'Laranja': C('637052', 'CCDDEA', ['E48312', 'BD582C', '865640', '9B8357', 'C2BC80', '94A088'], '2998E3', '8C8C8C'),
  'Vermelho': C('323232', 'E5C243', ['A5300F', 'D55816', 'E19825', 'B19C7D', '7F5F52', 'B27D49'], '6B9F25', 'B26B02'),
  'Faceta': C('2C3C43', 'EBEBEB', ['90C226', '54A021', 'E6B91E', 'E76618', 'C42F1A', '918655'], '99CA3C', 'B9D181'),
  'Íon': C('1E5155', 'EBEBEB', ['B01513', 'EA6312', 'E6B729', '6AAC90', '5F9C9D', '9E5E9B'], '58C1BA', '9DFFCB'),
  'Retrospectiva': C('637052', 'CCDDEA', ['E48312', 'BD582C', '865640', '9B8357', 'C2BC80', '94A088'], '2998E3', '8C8C8C'),
  'Integral': C('335B74', 'DFE3E5', ['1CADE4', '2683C6', '27CED7', '42BA97', '3E8853', '62A39F'], '6B9F25', 'B26B02'),
};
/** os pares de fontes (Títulos, Corpo) */
export const FONTES = {
  'Office': ['Aptos Display', 'Aptos'], 'Office 2013 - 2022': ['Calibri Light', 'Calibri'], 'Office 2007 - 2010': ['Cambria', 'Calibri'],
  'Calibri': ['Calibri', 'Calibri'], 'Arial': ['Arial', 'Arial'], 'Times New Roman': ['Times New Roman', 'Times New Roman'], 'Corbel': ['Corbel', 'Corbel'], 'Candara': ['Candara', 'Candara'],
  'Franklin Gothic': ['Franklin Gothic Medium', 'Franklin Gothic Book'], 'Century Gothic': ['Century Gothic', 'Century Gothic'], 'Tw Cen MT': ['Tw Cen MT Condensed', 'Tw Cen MT'], 'Garamond': ['Garamond', 'Garamond'],
  'Georgia': ['Georgia', 'Georgia'], 'Trebuchet MS': ['Trebuchet MS', 'Trebuchet MS'], 'Verdana': ['Verdana', 'Verdana'], 'Cambria': ['Cambria', 'Cambria'],
};
/** os temas: as cores e as fontes juntas */
export const TEMAS = { 'Office': ['Office', 'Office'], 'Office 2013 - 2022': ['Office 2013 - 2022', 'Office 2013 - 2022'], 'Office 2007 - 2010': ['Office 2007 - 2010', 'Office 2007 - 2010'], 'Faceta': ['Faceta', 'Trebuchet MS'], 'Íon': ['Íon', 'Century Gothic'], 'Retrospectiva': ['Retrospectiva', 'Office 2013 - 2022'], 'Integral': ['Integral', 'Tw Cen MT'] };

const ORDEM = ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'];
/** o tema de agora: { nome, cores: { dk2.. }, maior, menor } */
export function temaAtual(xml) {
  const t = String(xml || ''), cores = {};
  for (const k of ORDEM) { const m = new RegExp(`<a:${k}>\\s*<a:(?:srgbClr val|sysClr[^>]*lastClr)="([0-9A-Fa-f]{6})"`).exec(t); if (m) cores[k] = m[1].toUpperCase(); }
  return { nome: (/<a:theme\b[^>]*name="([^"]*)"/.exec(t) || [])[1] || '', cores, nomeCores: (/<a:clrScheme name="([^"]*)"/.exec(t) || [])[1] || '', nomeFontes: (/<a:fontScheme name="([^"]*)"/.exec(t) || [])[1] || '',
    maior: (/<a:majorFont>\s*<a:latin typeface="([^"]*)"/.exec(t) || [])[1] || 'Calibri Light', menor: (/<a:minorFont>\s*<a:latin typeface="([^"]*)"/.exec(t) || [])[1] || 'Calibri' };
}
/** troca as cores do tema (mantém o resto do arquivo) */
export function comCores(xml, nome) {
  const c = CORES[nome]; if (!c || !xml) return xml;
  const corpo = ORDEM.map((k) => (k === 'dk1' ? '<a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1>' : k === 'lt1' ? '<a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1>' : `<a:${k}><a:srgbClr val="${c[k]}"/></a:${k}>`)).join('');
  return xml.replace(/<a:clrScheme\b[^>]*>[\s\S]*?<\/a:clrScheme>/, `<a:clrScheme name="${nome}">${corpo}</a:clrScheme>`);
}
/** troca as fontes do tema (Títulos e Corpo) */
export function comFontes(xml, nome) {
  const f = FONTES[nome]; if (!f || !xml) return xml;
  return xml.replace(/(<a:fontScheme\b)[^>]*>/, `$1 name="${nome}">`).replace(/(<a:majorFont>\s*<a:latin typeface=")[^"]*"/, `$1${f[0]}"`).replace(/(<a:minorFont>\s*<a:latin typeface=")[^"]*"/, `$1${f[1]}"`);
}
export function comTema(xml, nome) { const t = TEMAS[nome]; if (!t || !xml) return xml; return comFontes(comCores(xml, t[0]), t[1]).replace(/(<a:theme\b[^>]*name=")[^"]*"/, `$1${nome}"`); }
/** as cores do tema já resolvidas (para os estilos que usam w:themeColor) */
export const corDoTema = (tema, nome) => ({ text1: tema.cores.dk1, background1: tema.cores.lt1, text2: tema.cores.dk2, background2: tema.cores.lt2, dark1: tema.cores.dk1, light1: tema.cores.lt1, dark2: tema.cores.dk2, light2: tema.cores.lt2 }[nome] || tema.cores[nome] || '');

/* ---------- Conjunto de Estilos: o jeito dos títulos e do Normal ---------- */
const P = (x) => `<w:pPr>${x}</w:pPr>`, R = (x) => `<w:rPr>${x}</w:rPr>`;
const corAc = (t) => `<w:color w:val="${t}"/>`;
export const CONJUNTOS = {
  'Padrão (Word 2013+)': { h1: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="0"/><w:outlineLvl w:val="0"/>'), R(corAc('2F5496') + '<w:sz w:val="32"/><w:szCs w:val="32"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="40" w:after="0"/><w:outlineLvl w:val="1"/>'), R(corAc('2F5496') + '<w:sz w:val="26"/><w:szCs w:val="26"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="40" w:after="0"/><w:outlineLvl w:val="2"/>'), R(corAc('1F3763') + '<w:sz w:val="24"/><w:szCs w:val="24"/>')] },
  'Básico (Simples)': { h1: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/>'), R('<w:caps/>' + corAc('000000') + '<w:spacing w:val="20"/><w:sz w:val="28"/><w:szCs w:val="28"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="60"/><w:outlineLvl w:val="1"/>'), R('<w:caps/>' + corAc('404040') + '<w:spacing w:val="15"/><w:sz w:val="24"/><w:szCs w:val="24"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="40"/><w:outlineLvl w:val="2"/>'), R('<w:b/>' + corAc('404040') + '<w:sz w:val="22"/><w:szCs w:val="22"/>')] },
  'Linhas (Simples)': { h1: [P('<w:keepNext/><w:keepLines/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="2F5496"/></w:pBdr><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/>'), R(corAc('1F3763') + '<w:sz w:val="32"/><w:szCs w:val="32"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="2" w:color="8EAADB"/></w:pBdr><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/>'), R(corAc('2F5496') + '<w:sz w:val="26"/><w:szCs w:val="26"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="40"/><w:outlineLvl w:val="2"/>'), R('<w:b/>' + corAc('2F5496') + '<w:sz w:val="24"/><w:szCs w:val="24"/>')] },
  'Centralizado': { h1: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="360" w:after="120"/><w:jc w:val="center"/><w:outlineLvl w:val="0"/>'), R('<w:caps/>' + corAc('2F5496') + '<w:sz w:val="30"/><w:szCs w:val="30"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="80"/><w:jc w:val="center"/><w:outlineLvl w:val="1"/>'), R(corAc('2F5496') + '<w:sz w:val="26"/><w:szCs w:val="26"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="40"/><w:jc w:val="center"/><w:outlineLvl w:val="2"/>'), R('<w:i/>' + corAc('1F3763') + '<w:sz w:val="24"/><w:szCs w:val="24"/>')] },
  'Sombreado': { h1: [P('<w:keepNext/><w:keepLines/><w:shd w:val="clear" w:color="auto" w:fill="2F5496"/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/>'), R('<w:b/>' + corAc('FFFFFF') + '<w:sz w:val="28"/><w:szCs w:val="28"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:shd w:val="clear" w:color="auto" w:fill="D9E2F3"/><w:spacing w:before="200" w:after="80"/><w:outlineLvl w:val="1"/>'), R('<w:b/>' + corAc('1F3763') + '<w:sz w:val="24"/><w:szCs w:val="24"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="160" w:after="40"/><w:outlineLvl w:val="2"/>'), R('<w:b/>' + corAc('2F5496') + '<w:sz w:val="22"/><w:szCs w:val="22"/>')] },
  'Minimalista': { h1: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="480" w:after="160"/><w:outlineLvl w:val="0"/>'), R(corAc('262626') + '<w:spacing w:val="-10"/><w:sz w:val="36"/><w:szCs w:val="36"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="320" w:after="80"/><w:outlineLvl w:val="1"/>'), R(corAc('404040') + '<w:sz w:val="28"/><w:szCs w:val="28"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="40"/><w:outlineLvl w:val="2"/>'), R(corAc('595959') + '<w:sz w:val="24"/><w:szCs w:val="24"/>')] },
  'Word 2010': { h1: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="480" w:after="0"/><w:outlineLvl w:val="0"/>'), R('<w:b/><w:bCs/>' + corAc('365F91') + '<w:sz w:val="28"/><w:szCs w:val="28"/>')], h2: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="0"/><w:outlineLvl w:val="1"/>'), R('<w:b/><w:bCs/>' + corAc('4F81BD') + '<w:sz w:val="26"/><w:szCs w:val="26"/>')], h3: [P('<w:keepNext/><w:keepLines/><w:spacing w:before="200" w:after="0"/><w:outlineLvl w:val="2"/>'), R('<w:b/><w:bCs/>' + corAc('4F81BD'))] },
  'Word 2003': { h1: [P('<w:keepNext/><w:spacing w:before="240" w:after="60"/><w:outlineLvl w:val="0"/>'), R('<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:bCs/><w:kern w:val="32"/><w:sz w:val="32"/><w:szCs w:val="32"/>')], h2: [P('<w:keepNext/><w:spacing w:before="240" w:after="60"/><w:outlineLvl w:val="1"/>'), R('<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:bCs/><w:i/><w:iCs/><w:sz w:val="28"/><w:szCs w:val="28"/>')], h3: [P('<w:keepNext/><w:spacing w:before="240" w:after="60"/><w:outlineLvl w:val="2"/>'), R('<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:bCs/><w:sz w:val="26"/><w:szCs w:val="26"/>')] },
};
/** aplica o conjunto: troca o pPr e o rPr dos Títulos 1 a 3 (criando os que faltam fica com o comando) */
export function comConjunto(xml, nome) {
  const c = CONJUNTOS[nome]; if (!c) return xml;
  let x = xml;
  for (const [k, n] of [['h1', 1], ['h2', 2], ['h3', 3]]) {
    const st = listaDeEstilos(x).find((s) => s.nome.toLowerCase() === 'heading ' + n); if (!st) continue;
    const [pPr, rPr] = c[k];
    const fontes = (/<w:rFonts\b[^>]*\/>/.exec(st.xml) || [''])[0].replace(/^<w:rFonts\b(?![^>]*Theme)[^>]*\/>$/, '') || '<w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi" w:eastAsiaTheme="majorEastAsia" w:cstheme="majorBidi"/>';
    const rNovo = /<w:rFonts\b/.test(rPr) ? rPr : rPr.replace('<w:rPr>', '<w:rPr>' + fontes);
    let el = st.xml.replace(/<w:pPr>[\s\S]*?<\/w:pPr>/, '').replace(/<w:rPr>[\s\S]*?<\/w:rPr>/, '');
    el = el.replace('</w:style>', pPr + rNovo + '</w:style>');
    x = x.replace(st.xml, el);
  }
  return x;
}

/* ---------- Espaçamento entre Parágrafos (o docDefaults e o Normal) ---------- */
export const ESPACAMENTOS = { nenhum: ['Nenhum espaçamento entre parágrafos', 0, 0, 240], compacto: ['Compacto', 0, 80, 240], apertado: ['Apertado', 0, 120, 240], aberto: ['Aberto', 0, 200, 276], relaxado: ['Relaxado', 0, 120, 276], duplo: ['Duplo', 0, 160, 480], padrao: ['Padrão (Word)', 0, 160, 259] };
export function comEspacamento(xml, chave, idNormal = 'Normal') {
  const e = ESPACAMENTOS[chave]; if (!e) return xml;
  const sp = `<w:spacing w:before="${e[1]}" w:after="${e[2]}" w:line="${e[3]}" w:lineRule="auto"/>`;
  let x = String(xml);
  if (/<w:pPrDefault>/.test(x)) x = x.replace(/<w:pPrDefault>([\s\S]*?)<\/w:pPrDefault>/, (m, d) => { const pPr = (/<w:pPr>[\s\S]*?<\/w:pPr>|<w:pPr\/>/.exec(d) || [''])[0]; return `<w:pPrDefault>${porPPr(pPr || '', 'w:spacing', sp)}</w:pPrDefault>`; });
  else if (/<w:docDefaults>/.test(x)) x = x.replace('</w:docDefaults>', `<w:pPrDefault><w:pPr>${sp}</w:pPr></w:pPrDefault></w:docDefaults>`);
  /* o Normal deixa de ter espaço próprio (o do documento vale) */
  const st = listaDeEstilos(x).find((s) => s.id === idNormal);
  if (st && /<w:spacing\b/.test(st.xml)) x = x.replace(st.xml, st.xml.replace(/<w:pPr>[\s\S]*?<\/w:pPr>/, (p) => porPPr(p, 'w:spacing', null) || ''));
  return x;
}
export const espacamentoAtual = (xml) => { const m = /<w:pPrDefault>[\s\S]*?<w:spacing\b([^>]*)\/>/.exec(String(xml || '')); if (!m) return ''; const at = (k) => Number((new RegExp(`w:${k}="(\\d+)"`).exec(m[1]) || [])[1] || 0); return (Object.entries(ESPACAMENTOS).find(([, e]) => e[1] === at('before') && e[2] === at('after') && e[3] === (at('line') || 240)) || [''])[0]; };

/* ---------- v0.6.169 (0.8.1a): Design › Efeitos, como no Word: o jeito das formas que usam o efeito do tema (a:effectStyleLst) ---------- */
const sombra = (blur, dist, dir, alfa, extra = '') => `<a:outerShdw blurRad="${blur}" dist="${dist}" dir="${dir}" algn="ctr" rotWithShape="0"${extra}><a:srgbClr val="000000"><a:alpha val="${alfa}"/></a:srgbClr></a:outerShdw>`;
const brilho = (rad) => `<a:glow rad="${rad}"><a:schemeClr val="phClr"><a:satMod val="175000"/><a:alpha val="40000"/></a:schemeClr></a:glow>`;
const interna = (blur, dist) => `<a:innerShdw blurRad="${blur}" dist="${dist}" dir="13500000"><a:srgbClr val="000000"><a:alpha val="50000"/></a:srgbClr></a:innerShdw>`;
const reflexo = '<a:reflection blurRad="6350" stA="52000" endA="300" endPos="35000" dir="5400000" sy="-100000" algn="bl" rotWithShape="0"/>';
const lst = (...x) => `<a:effectStyle><a:effectLst>${x.join('')}</a:effectLst></a:effectStyle>`;
/** os efeitos: [efeito 1, efeito 2, efeito 3] (o 3, o mais forte, é o das formas "Intensas") */
export const EFEITOS = {
  'Office': [lst(), lst(), lst(sombra(57150, 19050, 5400000, 63000))],
  'Office 2007 - 2010': [lst(sombra(40000, 20000, 5400000, 38000)), lst(sombra(40000, 23000, 5400000, 35000)), lst(sombra(40000, 23000, 5400000, 35000))],
  'Sutil Sólido': [lst(), lst(), lst(sombra(63500, 25400, 5400000, 40000))],
  'Sombra Superior': [lst(), lst(sombra(50800, 25400, 16200000, 43000)), lst(sombra(76200, 38100, 16200000, 50000))],
  'Brilho na Borda': [lst(), lst(brilho(63500)), lst(brilho(101600))],
  'Reflexo': [lst(), lst(reflexo), lst(sombra(38100, 12700, 5400000, 40000), reflexo)],
  'Sombra Extrema': [lst(sombra(50800, 38100, 2700000, 45000)), lst(sombra(76200, 63500, 2700000, 50000)), lst(sombra(127000, 101600, 2700000, 55000))],
  'Interno': [lst(), lst(interna(63500, 25400)), lst(interna(101600, 50800))],
};
/** troca os efeitos do tema (o nome do conjunto de formatos vai junto, como o Word grava) */
export function comEfeitos(xml, nome) {
  const e = EFEITOS[nome]; if (!e || !xml) return xml;
  return xml.replace(/(<a:fmtScheme\b)[^>]*>/, `$1 name="${nome}">`).replace(/<a:effectStyleLst>[\s\S]*?<\/a:effectStyleLst>/, `<a:effectStyleLst>${e.join('')}</a:effectStyleLst>`);
}
export const efeitosAtuais = (xml) => (/<a:fmtScheme\b[^>]*name="([^"]*)"/.exec(xml || '') || [])[1] || 'Office';
