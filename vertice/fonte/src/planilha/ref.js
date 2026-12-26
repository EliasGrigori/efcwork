/* EFCdocs — Planilha: endereços de célula (A1), do tamanho do Excel.
   Linhas e colunas internas começam em 0; o que aparece para a pessoa começa em 1 (A1). */

export const MAX_LIN = 1048576; // Excel: 1.048.576 linhas
export const MAX_COL = 16384; // Excel: 16.384 colunas (até XFD)

const cacheLetra = [];
/** 0 → A, 25 → Z, 26 → AA, 16383 → XFD */
export function letraCol(c) {
  if (c < 702 && cacheLetra[c]) return cacheLetra[c];
  let n = c + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  if (c < 702) cacheLetra[c] = s;
  return s;
}

/** A → 0, XFD → 16383; -1 se não for coluna válida */
export function numCol(letras) {
  const t = String(letras).toUpperCase();
  if (!/^[A-Z]{1,3}$/.test(t)) return -1;
  let n = 0;
  for (const ch of t) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1 < MAX_COL ? n - 1 : -1;
}

/** chave guardada no arquivo: "B12" */
export const chave = (l, c) => letraCol(c) + (l + 1);

const RX_CEL = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/;
/** "B12" → { l: 11, c: 1 }; null se inválida */
export function lerChave(k) {
  /* v0.6.235: o caso de sempre ("B12", maiúsculas, sem $) lido letra a letra: 4 vezes mais rápido que a expressão regular, e é chamado para cada célula ao abrir e ao inserir linhas */
  if (typeof k === 'string') {
    const n = k.length; let i = 0, c = 0, x = 0;
    while (i < n && (x = k.charCodeAt(i)) >= 65 && x <= 90) { c = c * 26 + x - 64; i++; }
    if (i > 0 && i < 4 && n - i > 0 && n - i < 8) {
      let l = 0; for (; i < n && (x = k.charCodeAt(i)) >= 48 && x <= 57; i++) l = l * 10 + x - 48;
      if (i === n) return c > MAX_COL || l < 1 || l > MAX_LIN ? null : { l: l - 1, c: c - 1 };
    }
  }
  const m = RX_CEL.exec(k);
  if (!m) return null;
  const c = numCol(m[1]);
  const l = Number(m[2]) - 1;
  if (c < 0 || l < 0 || l >= MAX_LIN) return null;
  return { l, c };
}

export const ehEnderecoCelula = (t) => !!lerChave(t);

/** Texto de uma faixa: A1, A1:B3 */
export function textoFaixa(f) {
  const a = chave(f.l1, f.c1);
  return f.l1 === f.l2 && f.c1 === f.c2 ? a : a + ':' + chave(f.l2, f.c2);
}

/** Coluna(s) ou linha(s) inteira(s) aparecem como C:C, B:D, 3:3 (como no Excel); o resto como A1 ou A1:B2. */
export function textoFaixaCaixa(f) {
  if (f.l1 === 0 && f.l2 === MAX_LIN - 1) return letraCol(f.c1) + ':' + letraCol(f.c2);
  if (f.c1 === 0 && f.c2 === MAX_COL - 1) return (f.l1 + 1) + ':' + (f.l2 + 1);
  return textoFaixa(f);
}

export const normalFaixa = (f) => ({
  l1: Math.min(f.l1, f.l2), c1: Math.min(f.c1, f.c2), l2: Math.max(f.l1, f.l2), c2: Math.max(f.c1, f.c2),
});

export const dentro = (f, l, c) => l >= f.l1 && l <= f.l2 && c >= f.c1 && c <= f.c2;

/** Nome de aba numa fórmula: entre aspas simples se tiver espaço ou sinal. */
export function nomeAbaNaFormula(nome) {
  if (/^(?:\[\d+\])?[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*$/.test(nome) && !lerChave(nome) && !/^R\d*C\d*$/i.test(nome)) return nome;
  return "'" + String(nome).replace(/'/g, "''") + "'";
}

/** Lê "Planilha2!B3:C4" (sem $ e com aba opcional) — usado pelo "Ir para". */
export function lerEndereco(texto) {
  const t = String(texto || '').trim();
  const m = /^(?:'((?:[^']|'')+)'|([^!:'"]+))!(.+)$/.exec(t);
  const aba = m ? (m[1] != null ? m[1].replace(/''/g, "'") : m[2]) : null;
  const resto = m ? m[3] : t;
  const p = resto.split(':');
  if (p.length > 2) return null;
  const a = lerChave(p[0].replace(/\$/g, ''));
  const b = p[1] ? lerChave(p[1].replace(/\$/g, '')) : a;
  if (!a || !b) return null;
  return { aba, ...normalFaixa({ l1: a.l, c1: a.c, l2: b.l, c2: b.c }) };
}

/** v0.6.257 (D-140): INDIRETO("L2C3";FALSO): linha e coluna em número (L ou R, C), soltas ou contadas a partir da célula da conta ([-1]). */
export function lerL1C1(texto, l, c) {
  const m = /^(?:'((?:[^']|'')+)'|([^!:'"]+))!(.+)$/.exec(String(texto || '').trim()), aba = m ? (m[1] != null ? m[1].replace(/''/g, "'") : m[2]) : null;
  const p = (m ? m[3] : String(texto || '').trim()).split(':'); if (p.length > 2) return null;
  const um = (t) => { const x = /^(?:[LR](\d+|\[-?\d+\])?)?(?:C(\d+|\[-?\d+\])?)?$/i.exec(t); if (!x || !t) return null; const n = (v, base) => (v == null ? base : v[0] === '[' ? base + +v.slice(1, -1) : +v - 1), temL = /^[LR]/i.test(t), temC = /C/i.test(t), a = n(x[1], l), b = n(x[2], c);
    if (a < 0 || b < 0 || a >= MAX_LIN || b >= MAX_COL) return null; return { l1: temL ? a : 0, l2: temL ? a : MAX_LIN - 1, c1: temC ? b : 0, c2: temC ? b : MAX_COL - 1 }; };
  const a = um(p[0]), b = p[1] == null ? a : um(p[1]); return a && b ? { aba, l1: Math.min(a.l1, b.l1), c1: Math.min(a.c1, b.c1), l2: Math.max(a.l2, b.l2), c2: Math.max(a.c2, b.c2) } : null;
}

/** O que a caixa de nome aceita: tudo o de lerEndereco, mais colunas inteiras (C:C, B:D) e linhas inteiras (3:3, 2:5). */
export function lerEnderecoCaixa(texto) {
  const t = String(texto || '').trim();
  const m = /^(?:'((?:[^']|'')+)'|([^!:'"]+))!(.+)$/.exec(t);
  const aba = m ? (m[1] != null ? m[1].replace(/''/g, "'") : m[2]) : null;
  const resto = (m ? m[3] : t).replace(/\$/g, '');
  let r = /^([A-Za-z]{1,3}):([A-Za-z]{1,3})$/.exec(resto);
  if (r) {
    const a = numCol(r[1]), b = numCol(r[2]);
    if (a >= 0 && b >= 0) return { aba, ...normalFaixa({ l1: 0, c1: a, l2: MAX_LIN - 1, c2: b }) };
  }
  r = /^(\d{1,7}):(\d{1,7})$/.exec(resto);
  if (r) {
    const a = +r[1] - 1, b = +r[2] - 1;
    if (a >= 0 && b >= 0 && a < MAX_LIN && b < MAX_LIN) return { aba, ...normalFaixa({ l1: a, c1: 0, l2: b, c2: MAX_COL - 1 }) };
  }
  return lerEndereco(texto);
}
