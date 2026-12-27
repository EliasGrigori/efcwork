/* Vértice Docs v0.6.231 — Planilha: Preenchimento Relâmpago (Ctrl+E), como o do Excel.
   A pessoa escreve um ou dois exemplos ao lado da lista; daqui sai a "receita" mais simples que serve a TODOS os exemplos e ela é
   aplicada nas linhas que faltam. A receita é uma sequência de pedaços: a coluna inteira, a palavra nº n (do começo ou do fim), as
   primeiras letras, só os números, um texto fixo; e a caixa (MAIÚSCULAS, minúsculas, Primeira Maiúscula). Sem tela. */

const SEP = /[\s,;:/\\|_@()[\]{}"'.–-]+/;
const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const mai = (s) => s.toLocaleUpperCase('pt-BR'), min = (s) => s.toLocaleLowerCase('pt-BR');
const PEQUENAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
const tit = (s) => min(s).replace(/\p{L}[\p{L}\p{M}'’]*/gu, (w, i) => (i > 0 && PEQUENAS.has(w) ? w : mai(w[0]) + w.slice(1)));
const TROCAS = [['', (s) => s, 0], ['M', mai, 0.3], ['m', min, 0.3], ['T', tit, 0.35], ['a', semAcento, 0.6], ['Ma', (s) => mai(semAcento(s)), 0.7], ['ma', (s) => min(semAcento(s)), 0.7]];

/** O pedaço p (receita) numa linha (textos das colunas) → texto, ou null se não dá. */
function tirar(p, linha) {
  if (p.fixo != null) return p.fixo;
  const s = String(linha[p.c] ?? '').trim(); if (!s) return null;
  let r;
  if (p.q === 'tudo') r = s;
  else if (p.q === 'pal') { const w = s.split(SEP).filter(Boolean), i = p.n < 0 ? w.length + p.n : p.n; r = w[i]; }
  else if (p.q === 'num') { const w = s.match(/\d+/g) || [], i = p.n < 0 ? w.length + p.n : p.n; r = w[i]; }
  else if (p.q === 'digitos') r = s.replace(/\D/g, '');
  else if (p.q === 'antes') { const i = s.indexOf(p.s); r = i > 0 ? s.slice(0, i).trim() : null; }
  else if (p.q === 'depois') { const i = s.indexOf(p.s); r = i >= 0 ? s.slice(i + p.s.length).trim() : null; }
  else if (p.q === 'fimde') { const w = s.split(SEP).filter(Boolean); r = w.length > p.n ? s.slice(s.indexOf(w[p.n], w.slice(0, p.n).reduce((a, x) => s.indexOf(x, a) + x.length, 0))).trim() : null; }
  if (r == null || r === '') return null;
  if (p.k) { if (p.k > 0) r = r.slice(0, p.k); else r = r.length >= -p.k ? r.slice(p.k) : null; }
  if (!r) return null;
  return (TROCAS.find((t) => t[0] === (p.t || '')) || TROCAS[0])[1](r);
}
export const aplicarReceita = (rec, linha) => { let s = ''; for (const p of rec) { const x = tirar(p, linha); if (x == null) return null; s += x; } return s; };

/** Todos os pedaços que o 1º exemplo permite: [{ p, tx, custo }] */
function candidatos(linha) {
  const out = [];
  const por = (p, custo) => { const base = tirar(p, linha); if (base == null) return; const vistos = new Set(); for (const [t, f, mais] of TROCAS) { const tx = f(base); if (!tx || vistos.has(tx)) continue; vistos.add(tx); out.push({ p: t ? { ...p, t } : p, tx, custo: custo + mais }); } };
  linha.forEach((v, c) => {
    const s = String(v ?? '').trim(); if (!s) return;
    por({ c, q: 'tudo' }, 1);
    const w = s.split(SEP).filter(Boolean), nums = s.match(/\d+/g) || [];
    if (w.length > 1 || w[0] !== s) w.slice(0, 12).forEach((_, i) => { por({ c, q: 'pal', n: i }, 1.2 + i * 0.05); por({ c, q: 'pal', n: i - w.length }, (i > 0 && i === w.length - 1 ? 1.15 : 1.25) + (w.length - 1 - i) * 0.05); /* a última palavra (o sobrenome) antes da 2ª */ if (i > 0) por({ c, q: 'fimde', n: i }, 1.6 + i * 0.05); });
    nums.slice(0, 8).forEach((_, i) => { por({ c, q: 'num', n: i }, 1.4 + i * 0.05); por({ c, q: 'num', n: i - nums.length }, 1.45); });
    if (nums.length) por({ c, q: 'digitos' }, 1.5);
    for (const x of new Set(s.match(/ - |[@,;:/\\|(-]/g) || [])) { por({ c, q: 'antes', s: x }, 1.5); por({ c, q: 'depois', s: x }, 1.5); }
    /* iniciais e pontas: da coluna e de cada palavra */
    for (let k = 1; k <= Math.min(8, s.length - 1); k++) { por({ c, q: 'tudo', k }, 1.9 + k * 0.1); por({ c, q: 'tudo', k: -k }, 2.4 + k * 0.1); }
    if (w.length > 1) w.slice(0, 8).forEach((x, i) => { for (let k = 1; k <= Math.min(4, x.length - 1); k++) { por({ c, q: 'pal', n: i, k }, 1.7 + k * 0.12 + i * 0.05); por({ c, q: 'pal', n: i - w.length, k }, 1.75 + k * 0.12); } });
  });
  return out;
}
/* um pedaço saiu sem acento (joao): os outros também saem, se os exemplos deixam (e-mail, código) */
const semAcentos = (rec) => (rec.some((p) => /a$/.test(p.t || '')) ? rec.map((p) => (p.fixo != null || /a$/.test(p.t || '') ? p : { ...p, t: { M: 'Ma', m: 'ma' }[p.t] || (p.t ? p.t : 'a') })) : null);
const custoFixo = (s) => [...s].reduce((t, ch) => t + (/[\p{L}\p{N}]/u.test(ch) ? 2.4 : 0.25), 0.4);

/** Aprende com os exemplos: [{ linha: [textos], sai: 'texto' }] → receita ou null. */
export function aprender(exs) {
  const ex = exs[0]; if (!ex || !ex.sai) return null;
  const alvo = ex.sai, cs = candidatos(ex.linha).filter((c) => alvo.includes(c.tx)), n = alvo.length;
  if (!cs.length || n > 200) return null;
  const serve = (rec) => rec.some((p) => p.fixo == null) && exs.every((e) => aplicarReceita(rec, e.linha) === e.sai);
  /* começo que ainda combina com todos os exemplos (corta cedo o que não serve) */
  const combina = (rec) => exs.every((e) => { const s = aplicarReceita(rec, e.linha); return s != null && e.sai.startsWith(s); });
  /* busca do caminho mais barato (Dijkstra com vários por posição) */
  const fila = [{ i: 0, custo: 0, rec: [] }]; let voltas = 0; const vezes = new Map();
  while (fila.length && voltas++ < 6000) {
    let m = 0; for (let k = 1; k < fila.length; k++) if (fila[k].custo < fila[m].custo) m = k;
    const a = fila[m]; fila[m] = fila[fila.length - 1]; fila.pop();
    if (a.i === n) { if (serve(a.rec)) { const s = semAcentos(a.rec); return s && serve(s) ? s : a.rec; } continue; }
    const q = vezes.get(a.i) || 0; if (q > 60) continue; vezes.set(a.i, q + 1);
    for (const c of cs) if (alvo.startsWith(c.tx, a.i)) { const rec = [...a.rec, c.p], outra = c.p.c != null && a.rec.some((x) => x.c != null && x.c !== c.p.c) ? 0.9 : 0; /* v0.6.285 (Grok 231.3): misturar colunas só quando uma não basta */ if (exs.length === 1 || combina(rec)) fila.push({ i: a.i + c.tx.length, custo: a.custo + c.custo + outra, rec }); }
    if (!(a.rec.length && a.rec[a.rec.length - 1].fixo != null)) for (let k = 1; k <= Math.min(24, n - a.i); k++) { const fixo = alvo.slice(a.i, a.i + k), rec = [...a.rec, { fixo }]; if (exs.length === 1 || combina(rec)) fila.push({ i: a.i + k, custo: a.custo + custoFixo(fixo), rec }); }
  }
  return null;
}

/** A coluna alvo de uma tabela. ls = [{ l, linha: [textos], sai: texto ou '' }] → { receita, novos: [{ l, t }], falhas } | { erro } */
export function relampago(ls) {
  const comEx = ls.filter((x) => x.sai !== ''), vazias = ls.filter((x) => x.sai === '');
  if (!comEx.length) return { erro: 'Escreva antes um exemplo do resultado nesta coluna, ao lado da lista.' };
  if (!vazias.length) return { erro: 'Esta coluna já está toda preenchida.' };
  let exs = comEx, rec = aprender(exs);
  if (!rec && comEx.length > 1 && comEx[0].l === ls[0].l) { exs = comEx.slice(1); rec = aprender(exs); } /* a 1ª linha é o título */
  if (!rec) return { erro: 'Não achei um padrão com esses exemplos. Escreva mais um ou dois e tente de novo.' };
  const novos = []; let falhas = 0;
  for (const x of vazias) { if (x === ls[0] || x.linha.every((t) => !String(t ?? '').trim())) continue; const t = aplicarReceita(rec, x.linha); if (t == null) falhas++; else novos.push({ l: x.l, t }); }
  if (!novos.length) return { erro: 'Não achei um padrão com esses exemplos. Escreva mais um ou dois e tente de novo.' };
  /* v0.6.285 (Grok 231.8): o exemplo também serve olhando outra coluna e daria outro resultado: quem chama avisa */
  let duvida = null; const cols = new Set(rec.filter((p) => p.c != null).map((p) => p.c)), nc = Math.max(...ls.map((x) => x.linha.length));
  if (nc <= 12) for (let c = 0; c < nc && !duvida; c++) if (!cols.has(c) || cols.size > 1) {
    const so = (x) => x.linha.map((t, i) => (i === c ? t : '')), r2 = aprender(exs.map((e) => ({ ...e, linha: so(e) }))); if (!r2 || r2.some((p) => p.fixo != null && /[\p{L}\p{N}]/u.test(p.fixo))) continue;
    for (const n of novos) { const t = aplicarReceita(r2, so(ls.find((x) => x.l === n.l))); if (t != null && t !== n.t) { duvida = { l: n.l, t, veio: n.t }; break; } }
  }
  return { receita: rec, novos, falhas, exemplos: exs, duvida };
}
