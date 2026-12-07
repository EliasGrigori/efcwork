/* Vértice Docs · Documento (v0.6.160, 0.7.8b): a Localização Avançada do Word (Localizar, Substituir e Ir Para) sem tela:
   as opções (maiúsculas, palavras inteiras, curingas, prefixo, sufixo, ignorar pontuação e espaços), os códigos especiais (^p, ^t,
   ^?, ^#, ^$, ^w, ^s, ^l, ^m, ^~, ^-, ^&), o texto do documento inteiro com as marcas de parágrafo e os alvos do Ir Para. */

export const ESPECIAIS = [
  ['^p', 'Marca de Parágrafo'], ['^t', 'Caractere de Tabulação'], ['^?', 'Qualquer Caractere'], ['^#', 'Qualquer Dígito'], ['^$', 'Qualquer Letra'],
  ['^w', 'Espaço em Branco'], ['^s', 'Espaço Não Separável'], ['^l', 'Quebra de Linha Manual'], ['^m', 'Quebra de Página Manual'], ['^~', 'Hífen Não Separável'], ['^-', 'Hífen Opcional'], ['^^', 'Acento Circunflexo'],
];
export const ESPECIAIS_TROCA = [['^p', 'Marca de Parágrafo'], ['^t', 'Caractere de Tabulação'], ['^&', 'Conteúdo do Campo Localizar'], ['^s', 'Espaço Não Separável'], ['^~', 'Hífen Não Separável'], ['^-', 'Hífen Opcional'], ['^^', 'Acento Circunflexo']];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const LETRA = '[\\p{L}\\p{N}_]';
const PONT = '[\\p{P}\\p{S}]';
const CODIGOS = { p: '\\n', t: '\\t', '?': '[^\\n]', '#': '\\p{Nd}', $: '\\p{L}', w: '[ \\t\\u00a0]+', s: '\\u00a0', l: '\\u000b', m: '\\u000c', '~': '\\u2011', '-': '\\u00ad', '^': '\\^' };

/** os curingas do Word para expressão regular (? * [ ] [!] < > @ {n,m} ( ) \) */
function curingas(q) {
  let out = '', i = 0;
  while (i < q.length) {
    const c = q[i];
    if (c === '\\' && i + 1 < q.length) { out += esc(q[i + 1]); i += 2; continue; }
    if (c === '^' && i + 1 < q.length && CODIGOS[q[i + 1]]) { out += CODIGOS[q[i + 1]]; i += 2; continue; }
    if (c === '?') out += '[^\\n]';
    else if (c === '*') out += '[^\\n]*?';
    else if (c === '@') out += '+';
    else if (c === '<') out += `(?<!${LETRA})`;
    else if (c === '>') out += `(?!${LETRA})`;
    else if (c === '(' || c === ')') out += c;
    else if (c === '{') { const m = /^\{(\d*)(,?)(\d*)\}/.exec(q.slice(i)); if (m) { out += `{${m[1] || 0}${m[2]}${m[3]}}`; i += m[0].length; continue; } out += '\\{'; }
    else if (c === '[') { const fim = q.indexOf(']', i + 1); if (fim > i) { const dentro = q.slice(i + 1, fim); out += '[' + (dentro[0] === '!' ? '^' + dentro.slice(1) : dentro).replace(/\\/g, '\\\\') + ']'; i = fim + 1; continue; } out += '\\['; }
    else out += esc(c);
    i++;
  }
  return out;
}
/** a expressão do que procurar. o: { caso, palavra, curinga, prefixo, sufixo, semPontuacao, semEspacos } */
export function montarRegex(q, o = {}) {
  if (!q) return null;
  let corpo;
  if (o.curinga) corpo = curingas(q);
  else {
    const partes = [];
    for (let i = 0; i < q.length; i++) {
      const c = q[i];
      if (c === '^' && i + 1 < q.length && CODIGOS[q[i + 1]]) { partes.push(CODIGOS[q[i + 1]]); i++; continue; }
      if (o.semPontuacao && /[\p{P}\p{S}]/u.test(c)) continue;
      if (o.semEspacos && /\s/.test(c)) continue;
      partes.push(o.semPontuacao && c === ' ' ? `(?:\\s|${PONT})+` : esc(c));
    }
    corpo = partes.join(o.semEspacos ? '\\s*' : o.semPontuacao ? `${PONT}*` : '');
  }
  const antes = o.palavra || o.prefixo ? `(?<!${LETRA})` : '', depois = o.palavra || o.sufixo ? `(?!${LETRA})` : '';
  try { return new RegExp(antes + corpo + depois, 'gu' + (o.caso ? '' : 'i')); } catch { return null; }
}

/** o texto do documento: os parágrafos (também os das células) um depois do outro, com \n no fim de cada um.
    mapa[i] = a posição do caractere i no editor; ilhas viram \u0000 (quebra de linha \u000b, quebra de página \u000c) */
export function textoDoDoc(doc, de = 0, ate = doc.content.size) {
  let txt = ''; const mapa = [];
  doc.nodesBetween(de, ate, (n, pos) => {
    if (n.type.name !== 'paragrafo') return true;
    n.forEach((f, off) => {
      const p0 = pos + 1 + off;
      if (f.isText) { for (let i = 0; i < f.text.length; i++) { if (p0 + i < de || p0 + i >= ate) continue; mapa.push(p0 + i); txt += f.text[i]; } }
      else if (p0 >= de && p0 < ate) { const b = f.attrs.bruto || ''; mapa.push(p0); txt += /<w:br\b[^>]*w:type="page"/.test(b) ? '\u000c' : /<w:br\b(?![^>]*w:type="(?:page|column)")/.test(b) && !/<w:t\b/.test(b) ? '\u000b' : '\u0000'; }
    });
    const fim = pos + n.nodeSize - 1;
    if (fim >= de && fim <= ate) { mapa.push(fim); txt += '\n'; }
    return false;
  });
  return { txt, mapa };
}
/** todos os achados [{ de, ate }]. filtro(de, ate): a formatação pedida (Formatar) */
export function acharAvancado(doc, q, o = {}, filtro = null, faixa = null) {
  const rx = montarRegex(q, o);
  if (!rx) return [];
  const { txt, mapa } = faixa ? textoDoDoc(doc, faixa.de, faixa.ate) : textoDoDoc(doc), out = [];
  let m;
  while ((m = rx.exec(txt))) {
    if (!m[0].length) { rx.lastIndex++; continue; }
    const i0 = m.index, i1 = m.index + m[0].length - 1;
    if (txt.slice(i0, i1 + 1).includes('\u0000')) continue; /* não atravessa link, campo nem imagem */
    const de = mapa[i0], ate = txt[i1] === '\n' ? mapa[i1] + 2 : mapa[i1] + 1;
    if (filtro && !filtro(de, ate)) continue;
    out.push({ de, ate, texto: m[0], grupos: m.slice(1) });
  }
  return out;
}
/** o texto que entra no lugar: ^p (parágrafo novo, como \n), ^t, ^& (o que achou), ^s, ^~, ^-, ^^ e \1 a \9 com curingas */
export function textoDaTroca(t, achado, curinga) {
  let out = '';
  for (let i = 0; i < t.length; i++) {
    const c = t[i], d = t[i + 1];
    if (c === '^' && d) { const v = { p: '\n', t: '\t', '&': achado.texto, s: ' ', '~': '‑', '-': '­', '^': '^', l: '\u000b' }[d]; if (v != null) { out += v; i++; continue; } }
    if (curinga && c === '\\' && /[1-9]/.test(d || '')) { out += achado.grupos[Number(d) - 1] || ''; i++; continue; }
    out += c;
  }
  return out;
}

/* ---------- Ir Para ---------- */
export const ALVOS = [['pagina', 'Página'], ['secao', 'Seção'], ['linha', 'Linha'], ['indicador', 'Indicador'], ['comentario', 'Comentário'], ['notaRodape', 'Nota de Rodapé'], ['notaFim', 'Nota de Fim'], ['campo', 'Campo'], ['tabela', 'Tabela'], ['grafico', 'Elemento Gráfico'], ['equacao', 'Equação'], ['objeto', 'Objeto'], ['titulo', 'Título']];
const TESTE = {
  indicador: (b) => /<w:bookmarkStart\b(?![^>]*w:name="_)/.test(b), comentario: (b) => /<w:commentRangeStart\b|<w:commentReference\b/.test(b),
  notaRodape: (b) => /<w:footnoteReference\b/.test(b), notaFim: (b) => /<w:endnoteReference\b/.test(b), campo: (b) => /<w:fldSimple\b|<w:fldChar w:fldCharType="begin"|<w:instrText\b/.test(b),
  grafico: (b) => /<w:drawing>|<w:pict>/.test(b), equacao: (b) => /<m:oMath\b/.test(b), objeto: (b) => /<w:object\b|<o:OLEObject\b|<w:sdt>/.test(b),
};
/** os lugares de um tipo, na ordem: [{ pos, nome? }]. tituloDe(pPr) => nível (0 = não é Título) */
export function lugaresDe(doc, tipo, tituloDe) {
  const out = [];
  if (tipo === 'tabela') { doc.descendants((n, pos) => { if (/^tabela/.test(n.type.name) || n.type.name === 'table') { out.push({ pos: pos + 1 }); return false; } return true; }); return out; }
  if (tipo === 'titulo') { doc.forEach((n, pos) => { if (n.type.name === 'paragrafo' && tituloDe(n.attrs.pPr) > 0) out.push({ pos: pos + 1, nome: n.textContent }); }); return out; }
  if (tipo === 'secao') { out.push({ pos: 1 }); doc.forEach((n, pos) => { if (n.type.name === 'paragrafo' && /<w:sectPr\b/.test(n.attrs.pPr || '')) out.push({ pos: pos + n.nodeSize + 1 }); }); return out.filter((x) => x.pos < doc.content.size); }
  const t = TESTE[tipo]; if (!t) return out;
  doc.descendants((n, pos) => {
    const b = (n.type.name === 'ilhaInline' || n.type.name === 'ilhaBloco') && (n.attrs.bruto || '');
    if (b && t(b)) { const nome = tipo === 'indicador' ? (/<w:bookmarkStart\b[^>]*w:name="([^"]+)"/.exec(b) || [])[1] : null; out.push({ pos, nome }); return false; }
    return true;
  });
  return out;
}
/** o alvo a partir do que se digitou: '' = o próximo (ou anterior), '+2' / '-1' = relativo, '5' = o quinto. atual = índice de agora */
export function escolherAlvo(qtd, digitado, atual, voltar = false) {
  const v = String(digitado || '').trim();
  if (!qtd) return -1;
  if (!v) return voltar ? Math.max(0, atual - 1) : Math.min(qtd - 1, atual + 1);
  if (/^[+-]\d+$/.test(v)) return Math.max(0, Math.min(qtd - 1, atual + Number(v)));
  if (/^\d+$/.test(v)) return Math.max(0, Math.min(qtd - 1, Number(v) - 1));
  return -1;
}
