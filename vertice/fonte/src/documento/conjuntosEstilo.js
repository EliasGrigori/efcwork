/* Vértice Docs · Documento (v0.6.206, etapa 0.8.12): os Conjuntos de Estilos do Word (o jeito dos Títulos 1, 2 e 3) num arquivo
   leve, para a galeria da aba Design desenhar as miniaturas sem carregar o resto do Documento; e os conjuntos que a pessoa salva
   neste aparelho (Salvar como um Novo Conjunto de Estilos, como no Word). */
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

export const CHAVE_CONJUNTOS = 'vertice-conjuntos-docx';
/** os conjuntos salvos neste aparelho: [{ nome, h1: [pPr, rPr], h2, h3 }] */
export function conjuntosPessoais() {
  try { const l = JSON.parse(localStorage.getItem(CHAVE_CONJUNTOS) || '[]'); return Array.isArray(l) ? l.filter((c) => c && c.nome && c.h1) : []; } catch { return []; }
}
export function gravarConjuntoPessoal(c) {
  const l = conjuntosPessoais().filter((x) => x.nome !== c.nome); l.push(c);
  try { localStorage.setItem(CHAVE_CONJUNTOS, JSON.stringify(l)); return true; } catch { return false; }
}
export const conjuntoPorNome = (nome) => CONJUNTOS[nome] || conjuntosPessoais().find((c) => c.nome === nome) || null;

/** o jeito de um título (pPr e rPr do Word) em estilo de tela, para a miniatura (escala: 1 pt = k px) */
export function amostraTitulo([pPr = '', rPr = ''] = [], k = 0.5) {
  const v = (re, x) => { const m = re.exec(x); return m ? m[1] : null; };
  const sz = Number(v(/<w:sz w:val="(\d+)"/, rPr)) || 24;
  const cor = v(/<w:color w:val="([0-9A-Fa-f]{6})"/, rPr), fundo = v(/<w:shd\b[^>]*w:fill="([0-9A-Fa-f]{6})"/, pPr), linha = v(/<w:bottom\b[^>]*w:color="([0-9A-Fa-f]{6})"/, pPr), fonte = v(/<w:rFonts\b[^>]*w:ascii="([^"]+)"/, rPr);
  return {
    fontSize: Math.max(6, Math.round((sz / 2) * k * 10) / 10), color: cor ? '#' + cor : '#000', fontWeight: /<w:b\/>/.test(rPr) ? 700 : 400, fontStyle: /<w:i\/>/.test(rPr) ? 'italic' : 'normal',
    textTransform: /<w:caps\/>/.test(rPr) ? 'uppercase' : 'none', textAlign: /<w:jc w:val="center"\/>/.test(pPr) ? 'center' : 'left',
    ...(fundo ? { background: '#' + fundo } : {}), ...(linha ? { borderBottom: '1px solid #' + linha } : {}), ...(fonte ? { fontFamily: fonte + ', sans-serif' } : {}),
  };
}
