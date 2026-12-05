/* Vértice Docs · Documento (v0.6.126, S1): o pedaço do cabeçalho e rodapé que o editor usa já ao abrir (achar a parte da seção).
   O resto (criar, gravar, modelos, número de página) fica em cabecalhoRodape.js e só carrega quando a pessoa abre o cabeçalho.
   v0.6.128 (0.7.2b): o tipo da referência (kind: 'default' | 'first'), a Primeira Página Diferente (w:titlePg) e o formato dos números (w:pgNumType). */
export const refRe = (tipo, kind = 'default') => new RegExp(`<w:${tipo}Reference\\b(?=[^>]*w:type="${kind}")[^>]*\\/>`, 'g');

/** o r:id da referência do cabeçalho (tipo 'header') ou do rodapé ('footer') na seção; kind 'default' ou 'first'; '' se não tem */
export function referencia(sect, tipo, kind = 'default') {
  const m = (String(sect || '').match(refRe(tipo, kind)) || [])[0];
  return m ? (/r:id="([^"]+)"/.exec(m) || [])[1] || '' : '';
}

/** o nome da parte ('word/header1.xml') que a seção usa; '' se não tem */
export function parteDe(sect, rels, tipo, kind = 'default') {
  const id = referencia(sect, tipo, kind);
  if (!id) return '';
  const tag = (String(rels || '').match(/<Relationship\b[^>]*\/?>/g) || []).find((t) => new RegExp(`\\bId="${id}"`).test(t));
  const alvo = tag && (/\bTarget="([^"]+)"/.exec(tag) || [])[1];
  return alvo ? 'word/' + alvo.replace(/^\.\//, '').replace(/^\/?word\//, '') : '';
}

/* ---------- v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página ---------- */
const DESL = /^(0|false|off)$/;
/** a seção pede cabeçalho e rodapé diferentes na primeira página? (<w:titlePg/>) */
export function temPrimeira(sect) {
  const m = /<w:titlePg\b([^>]*)\/>/.exec(String(sect || ''));
  return !!m && !DESL.test((/w:val="([^"]*)"/.exec(m[1]) || [])[1] || '');
}

export const FORMATOS_NUMERO = { decimal: '1, 2, 3', lowerLetter: 'a, b, c', upperLetter: 'A, B, C', lowerRoman: 'i, ii, iii', upperRoman: 'I, II, III' };
/** o formato e o começo dos números das páginas da seção: { fmt, inicio } (inicio null: continua, ou seja, 1 na primeira seção) */
export function lerNumeracao(sect) {
  const m = /<w:pgNumType\b([^>]*)\/?>/.exec(String(sect || '')), a = m ? m[1] : '';
  const fmt = (/w:fmt="([^"]+)"/.exec(a) || [])[1] || 'decimal', ini = (/w:start="(\d+)"/.exec(a) || [])[1];
  return { fmt: FORMATOS_NUMERO[fmt] ? fmt : 'decimal', inicio: ini != null ? Number(ini) : null };
}

const ROMANOS = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
const romano = (n) => { let s = ''; for (const [v, r] of ROMANOS) while (n >= v) { s += r; n -= v; } return s; };
/** a, b, ..., z, aa, bb, ... (como o Word) */
const letra = (n) => String.fromCharCode(97 + ((n - 1) % 26)).repeat(Math.floor((n - 1) / 26) + 1);
/** o número n no formato do Word */
export function formatarNumero(n, fmt = 'decimal') {
  if (!(n >= 1)) return String(n);
  if (fmt === 'lowerRoman') return romano(n);
  if (fmt === 'upperRoman') return romano(n).toUpperCase();
  if (fmt === 'lowerLetter') return letra(n);
  if (fmt === 'upperLetter') return letra(n).toUpperCase();
  return String(n);
}

/* ---------- v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes (w:evenAndOddHeaders, no word/settings.xml) ---------- */
/** o documento pede cabeçalho e rodapé diferentes nas páginas pares? */
export function temParesImpares(settings) {
  const m = /<w:evenAndOddHeaders\b([^>]*)\/>/.exec(String(settings || ''));
  return !!m && !DESL.test((/w:val="([^"]*)"/.exec(m[1]) || [])[1] || '');
}
/** qual cabeçalho vale na folha k (0 = a primeira): 'first' na capa (com a primeira diferente), 'even' nas de número par (com pares e ímpares), senão 'default'.
    Como no Word, par e ímpar contam pelo número da página (que pode começar em outro número) */
export function kindDaFolha(k, { primeira = false, pares = false, inicio = null } = {}) {
  if (primeira && k === 0) return 'first';
  if (pares && ((inicio != null ? inicio : 1) + k) % 2 === 0) return 'even';
  return 'default';
}

/* ---------- v0.6.139 (0.7.2f), em cabecalhoRefs.js desde a v0.6.142: o Vincular ao Anterior ---------- */
/** a parte que vale na seção s (tipo 'header' ou 'footer', kind 'default' | 'first' | 'even'), seguindo o Vincular ao Anterior:
    { nome ('' se nenhuma), de (a seção dona da referência, -1 se nenhuma) } */
export function parteEfetiva(sects, s, rels, tipo, kind) {
  for (let i = s; i >= 0; i--) { const n = parteDe(sects[i], rels, tipo, kind); if (n) return { nome: n, de: i }; }
  return { nome: '', de: -1 };
}
/** a seção s está ligada à anterior para esse cabeçalho (não tem referência própria)? */
export const vinculada = (sects, s, rels, tipo, kind) => s > 0 && !parteDe(sects[s], rels, tipo, kind);

