/* Vértice Docs · Documento (v0.6.146, 0.7.5c): a revisão de texto que não depende do navegador. Parte sem tela (testada no node).
   - verificarTexto: o painel Editor (W135): espaço duplo, palavra repetida, espaço antes da pontuação, falta de espaço depois da
     vírgula, frase começando com minúscula e frase muito longa; cada achado com o trecho e, quando dá, a troca;
   - AutoCorreção (W518): as regras do Word ao digitar (DUas INiciais, primeira letra da frase, cAPS LOCK) e a lista de trocas;
   - sinônimos (W282): procurar a palavra na lista do VERO (LibreOffice pt_BR), com o singular e o masculino de reserva.
   A ortografia em si é a do navegador (o sublinhado vermelho e as sugestões no botão direito). */

const L = '\\p{L}', LN = '[\\p{L}\\p{N}]';
const ABREV = /(?:^|[\s(])(?:sr|sra|srta|dr|dra|prof|profa|p|pp|pág|págs|ex|n|nº|art|fig|tab|av|vol|cap|obs|ref|aprox|tel|cf|ed|séc|un|kg|km|mg|ml|min|máx|mín|etc)\.\s+$/iu;
export const TIPOS_EDITOR = {
  espacoDuplo: 'Espaço a mais', repetida: 'Palavra repetida', antesPontuacao: 'Espaço antes da pontuação', depoisPontuacao: 'Falta espaço depois da pontuação',
  maiuscula: 'Frase começa com minúscula', longa: 'Frase muito longa',
};
/** achados num texto (de um parágrafo); o texto pode ter ￼ no lugar do que não é letra (desenhos, campos, texto excluído).
    [{ tipo, de, ate (no texto), trecho, troca? }] */
export function verificarTexto(t, { limiteFrase = 40 } = {}) {
  const out = [];
  const add = (tipo, de, ate, troca) => out.push({ tipo, nome: TIPOS_EDITOR[tipo], de, ate, trecho: t.slice(de, ate), ...(troca != null ? { troca } : {}) });
  for (const m of t.matchAll(/(?<=\S) {2,}(?=\S)/g)) add('espacoDuplo', m.index, m.index + m[0].length, ' ');
  for (const m of t.matchAll(new RegExp(`(?<!${LN})(${L}+)(\\s+)\\1(?!${LN})`, 'giu'))) add('repetida', m.index, m.index + m[0].length, m[1]);
  for (const m of t.matchAll(/(?<=\S) +([,;:!?]|\.(?!\.))/g)) add('antesPontuacao', m.index, m.index + m[0].length, m[1]);
  for (const m of t.matchAll(/([,;])(?=\p{L})/gu)) add('depoisPontuacao', m.index, m.index + 1, m[1] + ' ');
  for (const m of t.matchAll(/([.!?])(?=\p{Lu}\p{Ll})/gu)) if (!/(?:www|https?:\/\/|@)\S*$/i.test(t.slice(0, m.index))) add('depoisPontuacao', m.index, m.index + 1, m[1] + ' ');
  for (const m of t.matchAll(/(^|[.!?]\s+)(\p{Ll})/gu)) {
    const i = m.index + m[1].length;
    if (m[1] && ABREV.test(t.slice(0, m.index + m[1].length))) continue;
    if (/^\p{Ll}\S*[.:/@]\p{L}/u.test(t.slice(i))) continue; /* endereço, e-mail */
    if (t.slice(Math.max(0, m.index - 2), m.index + 1) === '...') continue;
    add('maiuscula', i, i + 1, m[2].toLocaleUpperCase('pt-BR'));
  }
  let ini = 0;
  for (const m of [...t.matchAll(/[.!?]+(?=\s|$)/g), { index: t.length, 0: '' }]) {
    const fim = m.index + m[0].length, frase = t.slice(ini, fim), n = (frase.match(/[\p{L}\p{N}]+/gu) || []).length;
    if (n > limiteFrase) { const de = ini + (frase.length - frase.trimStart().length); add('longa', de, fim); }
    ini = fim;
  }
  return out.sort((a, b) => a.de - b.de);
}

/** os achados do documento inteiro (o texto excluído pelo Controlar Alterações não conta), com as posições do editor */
export function achadosNoDoc(doc) {
  const out = [];
  doc.descendants((n, pos) => {
    if (!n.isTextblock) return true;
    let t = '';
    n.forEach((f) => { t += f.isText ? (f.marks.some((m) => m.type.name === 'revisao' && m.attrs.t === 'del') ? '\ufffc'.repeat(f.text.length) : f.text) : '\ufffc'; });
    for (const a of verificarTexto(t)) out.push({ ...a, de: pos + 1 + a.de, ate: pos + 1 + a.ate, id: a.tipo + ':' + (pos + 1 + a.de) + ':' + a.trecho });
    return false;
  });
  return out;
}

/* ---------- AutoCorreção ---------- */
export const TROCAS_PADRAO = [
  ['(c)', '©'], ['(r)', '®'], ['(tm)', '™'], ['...', '…'], ['->', '→'], ['<-', '←'], ['=>', '⇒'], ['<=>', '⇔'], ['1/2', '½'], ['1/4', '¼'], ['3/4', '¾'],
  ['nao', 'não'], ['naõ', 'não'], ['voce', 'você'], ['tambem', 'também'], ['entao', 'então'], ['porem', 'porém'], ['alem', 'além'], ['ate', 'até'],
  ['sao', 'são'], ['estao', 'estão'], ['ja', 'já'], ['tb', 'também'], ['agua', 'água'], ['analise', 'análise'], ['responsavel', 'responsável'],
];
export const AUTO_PADRAO = { ligada: true, duasIniciais: true, primeiraFrase: true, capsLock: true, trocar: true, trocas: TROCAS_PADRAO };
const CHAVE = 'efcdocs-autocorrecao';
export function lerAuto() { try { const o = JSON.parse(localStorage.getItem(CHAVE) || 'null'); return o ? { ...AUTO_PADRAO, ...o } : { ...AUTO_PADRAO }; } catch { return { ...AUTO_PADRAO }; } }
export function gravarAuto(o) { try { localStorage.setItem(CHAVE, JSON.stringify({ ...AUTO_PADRAO, ...o })); } catch { /* sem guardar */ } }
const comCaixa = (modelo, novo) => (modelo && /^\p{Lu}/u.test(modelo) && !/^\p{Lu}/u.test(novo) ? novo[0].toLocaleUpperCase('pt-BR') + novo.slice(1) : novo);
/** o que trocar na palavra que acabou de ser digitada (antes = o texto do parágrafo antes dela). null = nada */
export function autoCorrigir(palavra, antes, o = AUTO_PADRAO) {
  if (!o.ligada || !palavra || /￼/.test(palavra)) return null;
  let p = palavra;
  if (o.trocar) {
    const t = (o.trocas || []).find(([de]) => de === p) || (/^\p{L}+$/u.test(p) ? (o.trocas || []).find(([de]) => de.toLocaleLowerCase('pt-BR') === p.toLocaleLowerCase('pt-BR') && /^\p{L}+$/u.test(de)) : null);
    if (t) p = /^\p{L}/u.test(t[0]) ? comCaixa(palavra, t[1]) : t[1];
  }
  if (/^\p{L}+$/u.test(p)) {
    if (o.capsLock && p.length > 2 && /^\p{Ll}\p{Lu}+$/u.test(p)) p = p[0].toLocaleUpperCase('pt-BR') + p.slice(1).toLocaleLowerCase('pt-BR');
    if (o.duasIniciais && p.length > 2 && /^\p{Lu}\p{Lu}\p{Ll}+$/u.test(p)) p = p[0] + p.slice(1).toLocaleLowerCase('pt-BR');
    if (o.primeiraFrase && /^\p{Ll}/u.test(p) && (!antes.trim() || (/[.!?]\s+$/.test(antes) && !ABREV.test(antes) && !/\.\.\.\s+$/.test(antes)))) p = p[0].toLocaleUpperCase('pt-BR') + p.slice(1);
  }
  return p !== palavra ? p : null;
}

/* ---------- sinônimos ---------- */
/** dados = { s: [[sentido, [sinônimos]]], e: { palavra: [índices] } } */
export function sinonimosDe(dados, palavra) {
  const base = String(palavra || '').trim().toLocaleLowerCase('pt-BR');
  if (!base || !dados) return null;
  const tentar = [base, base.replace(/ões$/, 'ão'), base.replace(/ães$/, 'ão'), base.replace(/ais$/, 'al'), base.replace(/éis$/, 'el'), base.replace(/is$/, 'l'), base.replace(/ns$/, 'm'), base.replace(/es$/, ''), base.replace(/s$/, ''), base.replace(/a$/, 'o'), base.replace(/as$/, 'o')];
  for (const k of [...new Set(tentar)]) {
    const ids = dados.e[k];
    if (ids && ids.length) return { palavra: k, sentidos: ids.map((i) => ({ nome: dados.s[i][0], lista: dados.s[i][1].filter((x) => x !== k) })) };
  }
  return null;
}
/** a palavra no lugar de outra, com a mesma maiúscula no começo (ou toda em maiúsculas) */
export const naCaixaDe = (modelo, nova) => (modelo && modelo === modelo.toLocaleUpperCase('pt-BR') && modelo.length > 1 && /\p{L}/u.test(modelo) ? nova.toLocaleUpperCase('pt-BR') : comCaixa(modelo, nova));
