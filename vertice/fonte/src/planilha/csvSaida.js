/* Vértice Docs v0.6.232 — Planilha: Salvar como CSV (uma aba). Só regra, sem tela. */
import { lerChave } from './ref.js';

/** Até onde vai o CSV: da A1 à última linha e coluna com valor (o Excel faz assim). */
export function areaDoCsv(aba, valor) {
  let l = -1, c = -1;
  for (const k of Object.keys(aba.cel)) { const x = aba.cel[k]; if (!x || (x.v === undefined && x.f == null)) continue; const p = lerChave(k); if (!p) continue; if (p.l <= l && p.c <= c) continue; const v = valor(p.l, p.c); if (v == null || v === '') continue; l = Math.max(l, p.l); c = Math.max(c, p.c); }
  return { nl: l + 1, nc: c + 1 };
}
const campo = (t, sep) => (t.includes(sep) || /["\r\n]/.test(t) || /^\s|\s$/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t);
/** Um valor sem formatação: 1234,5 (vírgula) ou 1234.5 quando o separador é vírgula; datas e horas continuam como aparecem. */
export function valorPuro(v, tela, ehData, sep) {
  if (typeof v === 'number') { if (ehData) return tela; const t = String(Math.round(v * 1e12) / 1e12); const s = /e/i.test(t) ? t.replace('e', 'E') : t; return sep === ',' ? s : s.replace('.', ','); }
  return tela;
}
/** texto(l, c) = como aparece; valor(l, c); ehData(l, c). op: { sep, puro } → o texto do arquivo (sem a marca do UTF-8) */
export function montarCsv({ nl, nc }, { sep = ';', puro = false }, texto, valor, ehData) {
  const linhas = [];
  for (let l = 0; l < nl; l++) { const r = []; for (let c = 0; c < nc; c++) { const t = String(texto(l, c) ?? ''); r.push(campo(puro ? valorPuro(valor(l, c), t, ehData(l, c), sep) : t, sep)); } linhas.push(r.join(sep)); }
  return linhas.join('\r\n') + (linhas.length ? '\r\n' : '');
}
