/* Vértice Docs v0.6.225 (0.8.22) · CSV vira planilha nova. Só regra, sem tela.
   Cuida do que o Excel costuma estragar ao abrir CSV: código com zero na frente (001), número comprido (código de barras),
   lote que parece data (10-2) ou potência (2E10) e fórmula escondida no texto ficam como texto. */
import { planilhaVazia } from './modelo.js';
import { lerEntrada } from './entrada.js';
import { chave, MAX_COL, MAX_LIN } from './ref.js';

export const CSV_MAX = 20 * 1024 * 1024, CELULAS_MAX = 1000000;
export const SEPARADORES_CSV = [[';', 'Ponto e vírgula'], [',', 'Vírgula'], ['\t', 'Tabulação'], ['|', 'Barra em pé']];

/** Os bytes do arquivo em texto: UTF-8, UTF-16 (com marca) ou o Windows antigo (o "CSV" comum do Excel em português). */
export function textoDoCsv(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b).replace(/^\uFEFF/, '');
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b).replace(/^\uFEFF/, '');
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b).replace(/^\uFEFF/, ''); } catch { return new TextDecoder('windows-1252').decode(b); }
}

/** Texto em linhas de campos. max = para depois de tantas linhas (a prévia). Aspas como no Excel. */
export function lerLinhasCsv(texto, sep, max = Infinity) {
  let t = String(texto ?? ''); const linhas = [];
  const m = /^sep=(.)\r?\n/i.exec(t); if (m) t = t.slice(m[0].length); /* a 1ª linha "sep=;" que alguns sistemas põem para o Excel */
  let lin = [], cel = '', aspas = false, i = 0; const n = t.length;
  while (i < n && linhas.length < max) {
    const ch = t[i];
    if (aspas) { if (ch === '"') { if (t[i + 1] === '"') { cel += '"'; i += 2; continue; } aspas = false; } else cel += ch === '\r' ? '' : ch; i++; continue; }
    if (ch === '"' && cel === '') aspas = true;
    else if (ch === sep) { lin.push(cel); cel = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; lin.push(cel); linhas.push(lin); lin = []; cel = ''; }
    else cel += ch;
    i++;
  }
  if (linhas.length < max && (cel !== '' || lin.length)) { lin.push(cel); linhas.push(lin); }
  while (linhas.length && linhas[linhas.length - 1].every((x) => x.trim() === '')) linhas.pop();
  return linhas;
}

/** O separador mais provável: o que dá mais colunas com o mesmo número em quase todas as linhas. */
export function acharSeparador(texto) {
  const m = /^sep=(.)\r?\n/i.exec(texto); if (m && SEPARADORES_CSV.some(([s]) => s === m[1])) return m[1];
  let melhor = ';', nota = 0;
  for (const [s] of SEPARADORES_CSV) {
    const l = lerLinhasCsv(texto, s, 30).filter((x) => x.some((y) => y.trim())); if (!l.length) continue;
    const conta = new Map(); for (const x of l) conta.set(x.length, (conta.get(x.length) || 0) + 1);
    const [cols, vezes] = [...conta].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0];
    const k = cols > 1 ? (vezes / l.length) * 100 + Math.min(cols, 30) : 0;
    if (k > nota) { nota = k; melhor = s; }
  }
  return melhor;
}

/** ',' (1.234,5) ou '.' (1,234.5): olha os números do começo do arquivo; na dúvida, o jeito brasileiro (com vírgula separando os campos, o ponto). */
export function acharDecimal(linhas, sep) {
  let v = 0, p = 0;
  for (const l of linhas) for (const x of l) {
    const t = x.trim();
    if (/^[+-]?(R\$\s*)?(\d{1,3}(\.\d{3})+|\d+),\d+%?$/.test(t) && !/^[+-]?\d{1,3},\d{3}$/.test(t)) v++;
    else if (/^[+-]?(\$\s*)?(\d{1,3}(,\d{3})+|\d+)?\.\d+%?$/.test(t) && !/^[+-]?\d{1,3}\.\d{3}$/.test(t)) p++;
  }
  return v === p ? (sep === ',' ? '.' : ',') : v > p ? ',' : '.';
}

const ehCodigo = (s) => /^0\d*[1-9]\d*$/.test(s) || /^0{2,}$/.test(s) || /^\d{16,}$/.test(s);

/** Um campo do CSV => { vazio } | { v, nf?, codigo? } */
export function valorDoCsv(campo, decimal = ',') {
  const t = String(campo ?? ''), s = t.trim();
  if (s === '') return { vazio: true };
  if (ehCodigo(s)) return { v: s, codigo: true };
  if (/^[='@]/.test(s) || /^\d+E\d+$/i.test(s) || /^\d{1,2}[/-]\d{1,2}$/.test(s)) return { v: t };
  if (decimal === '.') {
    const m = /^([+-]?)(\d{1,3}(?:,\d{3})+|\d+)?(\.\d+)?(e[+-]?\d+)?(%?)$/i.exec(s);
    if (m && (m[2] || m[3])) { const n = Number((m[1] === '-' ? '-' : '') + (m[2] || '0').replace(/,/g, '') + (m[3] || '') + (m[4] || '')); if (Number.isFinite(n)) return m[5] ? { v: n / 100, nf: m[3] ? '0.00%' : '0%' } : { v: n }; }
    if (/^[+-]?[\d.,]+%?$/.test(s)) return { v: t }; /* 1,5 num arquivo com ponto não é número */
  }
  const dh = /^(\d{4}-\d{1,2}-\d{1,2})T(\d{2}:\d{2}(?::\d{2})?)$/.exec(s);
  const r = lerEntrada(dh ? dh[1] + ' ' + dh[2] : s, 'General');
  if (r.vazio || r.erro || r.f != null || r.aviso) return { v: t };
  if (typeof r.v === 'string') return { v: t };
  if (r.v && typeof r.v === 'object') return { v: t }; /* #N/D escrito no arquivo fica como texto */
  if (/^\d{12,15}$/.test(s)) return { v: r.v, nf: '0' }; /* v0.6.285 (Grok 225.3): código de barras aparece inteiro, não 7,89E+12 */
  return r.nf ? { v: r.v, nf: r.nf } : { v: r.v };
}

const nomeDeAba = (n) => String(n || '').replace(/[\\/?*[\]:]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^'+|'+$/g, '').slice(0, 31) || 'Planilha1';
export const nomeSemCsv = (n) => String(n || '').replace(/\.(csv|tsv)$/i, '').trim().slice(0, 120) || 'Planilha';

/** O conteúdo de uma planilha nova. Devolve { conteudo, linhas, colunas, codigos } ou solta um erro em português. */
export function planilhaDoCsv(texto, { sep, decimal, nome = '' }) {
  const linhas = lerLinhasCsv(texto, sep);
  if (!linhas.length) throw new Error('O arquivo está vazio.');
  const colunas = linhas.reduce((m, l) => Math.max(m, l.length), 0);
  if (linhas.length > MAX_LIN || colunas > MAX_COL) throw new Error('O arquivo tem mais linhas ou colunas do que uma planilha aceita.');
  const c = planilhaVazia(), aba = c.abas[c.ordem[0]], estilos = new Map(), larg = [], zeros = {};
  aba.nome = nomeDeAba(nome);
  let codigos = 0, total = 0;
  linhas.forEach((l, i) => l.forEach((x, j) => {
    const r = valorDoCsv(x, decimal); if (r.vazio) return;
    if (++total > CELULAS_MAX) throw new Error('O arquivo tem mais de 1 milhão de células preenchidas. Divida em partes menores.');
    const cel = { v: r.v };
    if (r.nf) { if (!estilos.has(r.nf)) { estilos.set(r.nf, c.estilos.length); c.estilos.push({ nf: r.nf }); } cel.s = estilos.get(r.nf); }
    if (r.codigo) { codigos++; if (/^0/.test(String(r.v))) zeros[j] = 't'; }
    aba.cel[chave(i, j)] = cel;
    if (i < 500) larg[j] = Math.max(larg[j] || 0, x.trim().length);
  }));
  aba.larg = {}; larg.forEach((q, j) => { const px = Math.min(320, Math.round((q || 0) * 7.6 + 18)); if (px > 80) aba.larg[j] = px; });
  if (Object.keys(zeros).length) aba.zeros = zeros; /* a coluna de códigos continua guardando o zero no que for digitado depois */
  return { conteudo: c, linhas: linhas.length, colunas, codigos };
}
