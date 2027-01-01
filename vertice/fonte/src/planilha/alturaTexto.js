/* Vértice Docs · Planilha (v0.6.302): a altura da linha acompanha o texto, como no Excel (fecha o L-117).
   - o arquivo feito por programa não traz a altura das linhas: o Excel mede ao abrir; aqui também (só as linhas sem altura gravada);
   - digitar numa célula com Quebrar Texto, ligar a quebra ou aumentar a letra faz a linha crescer (e voltar), menos quando a altura foi
     escolhida à mão; - Ajustar altura mede o texto (antes só voltava à padrão).
   Célula mesclada não conta, como no Excel. Medidas em px, com zoom 1. */
import { altPadrao, estiloDe, largCol } from './modelo.js';
import { fonteCanvas, quebrar } from './grade.js';
import { alturaGirada } from './alturaGirada.js';
import { chave } from './ref.js';
import { linhasRico, pedacosRico, rtDe, tamDoPedaco } from './ricoCelula.js';

const MAX = 546, PAD = 4; /* 409,5 pontos, o limite do Excel */
/** a altura de uma linha de texto nesse tamanho de letra (11 pt = 20 px, 14 pt = 25 px, 20 pt = 35 px: a tabela do Excel com Calibri) */
export const umaLinha = (pt) => Math.round(pt * (4 / 3) * 1.28 + 1);
/* v0.5.0: planilha que veio do Excel usa a fonte padrão do arquivo (Calibri, Arial...) quando o aparelho tem */
export function familiaDa(c) {
  const base = typeof document !== 'undefined' ? getComputedStyle(document.body).fontFamily : 'sans-serif';
  return c && c.fonteBase && /^[\w À-ÿ-]{1,40}$/.test(c.fonteBase) ? `"${c.fonteBase}", ${base}` : base;
}
export const criarMedidor = () => { try { return document.createElement('canvas').getContext('2d'); } catch { return null; } };

/** quanto a célula pede, em px (0 = cabe na altura padrão) */
export function alturaDaCelula(ctx, familia, e, texto, larg, rt = null) {
  const pt = e.tam || 11, t = String(texto ?? ''); if (!t) return 0; if (e.ind > 0 && e.al !== 'c') larg = Math.max(8, larg - Math.min(250, e.ind) * 9);
  if (rt && !e.rot) { /* v0.6.310: pedaços com outra letra: a linha tem a altura do maior */
    const peds = pedacosRico(rt, e), fontes = peds.map((p) => fonteCanvas({ ...p.e, tam: tamDoPedaco(p) }, 1, familia)), medir = (k, s) => { if (!ctx) return s.length * (peds[k].e.tam || 11) * 0.6; ctx.font = fontes[k]; return ctx.measureText(s).width; };
    const ls = linhasRico(peds, e.qb ? Math.max(4, larg - 2 * PAD) : Infinity, medir).map((l) => Math.max(...(l.length ? l.map((s) => peds[s.k].e.tam || 11) : [pt]))); return ls.length === 1 && ls[0] <= 11 ? 0 : Math.min(MAX, ls.reduce((a, q) => a + umaLinha(q), 0));
  }
  const h1 = umaLinha(pt), quebra = e.qb || t.includes('\n'); if (!quebra && !e.rot) return pt > 11 ? h1 : 0;
  if (ctx) ctx.font = fonteCanvas(e, 1, familia);
  if (!quebra) return Math.min(MAX, alturaGirada(ctx ? ctx.measureText(t).width : t.length * pt * 0.6, pt * (4 / 3) * 0.9, e.rot, [...t].length));
  const util = Math.max(4, larg - 2 * PAD), curto = !t.includes('\n') && t.length * pt * 1.1 < util; /* cabe com folga: nem mede */
  const n = curto ? 1 : ctx ? quebrar(ctx, t, util).length : t.split('\n').reduce((s, p) => s + Math.max(1, Math.ceil((p.length * pt * 0.62) / util)), 0);
  return n === 1 && pt <= 11 ? 0 : Math.min(MAX, n * h1);
}

/** a altura da linha l pelo texto dela, ou null (a padrão). textoDe(l, c, cel) devolve o que a célula mostra */
export function alturaDaLinha({ c, aba, l, cols, ctx, familia = familiaDa(c), celDe = (k) => aba.cel[k], estilos = c.estilos, textoDe = (_l, _c, x) => (typeof x.v === 'string' ? x.v : x.v == null ? '' : String(x.v)) }) {
  const mesc = aba.mesc || []; let h = 0;
  for (const col of cols) {
    const x = celDe(chave(l, col)); if (!x || (x.v === undefined && x.f == null)) continue; const e = estiloDe({ estilos }, x); if (!e.qb && !(e.tam > 11) && !e.rot && !x.rt && !(typeof x.v === 'string' && x.v.includes('\n'))) continue;
    const w = largCol(aba, col); if (!w || mesc.some((m) => l >= m.l1 && l <= m.l2 && col >= m.c1 && col <= m.c2)) continue;
    h = Math.max(h, alturaDaCelula(ctx, familia, e, textoDe(l, col, x), w, x.rt ? rtDe(x) : null));
  }
  return h > altPadrao(aba) ? h : null;
}

/** depois de digitar ou mudar o estilo: põe no lote a altura nova das linhas que estavam na automática. cheias = índice das colunas com valor por linha */
export function acompanharTexto({ c, abaId, lote, linhas, cheias, textoDe }) {
  const aba = c.abas[abaId], cam = `conteudo.abas.${abaId}.alt`, ctx = criarMedidor(), familia = familiaDa(c); let alt = lote.outras[cam] || aba.alt || {}, mudou = false; const jaPos = lote.outras[cam];
  const novas = Object.keys((lote.cels || {})[abaId] || {}).slice(0, 5000), porL = new Map(); for (const k of novas) { const m = /^([A-Z]+)(\d+)$/.exec(k); if (!m) continue; let n = 0; for (const ch of m[1]) n = n * 26 + ch.charCodeAt(0) - 64; const l = +m[2] - 1; if (!porL.has(l)) porL.set(l, []); porL.get(l).push(n - 1); }
  for (const l of linhas) {
    if (jaPos && jaPos[l] !== (aba.alt || {})[l]) continue; /* já ganhou altura (Alt+Enter, texto girado) */
    const cols = [...new Set([...(cheias.porLin.get(l) || []), ...(porL.get(l) || [])])], atual = alt[l] ?? null, velha = alturaDaLinha({ c, aba, l, cols, ctx, familia, textoDe });
    if (atual != null && (velha == null || Math.abs(atual - velha) > 6)) continue; /* escolhida à mão */
    const nova = alturaDaLinha({ c, aba, l, cols, ctx, familia, estilos: lote.estilos, celDe: (k) => lote.pegar(abaId, k), textoDe: (a, b, x) => (x.f != null ? textoDe(a, b, x) : String(x.v ?? '')) });
    if (nova === atual) continue; if (!mudou) { alt = { ...alt }; mudou = true; } if (nova == null) delete alt[l]; else alt[l] = nova;
  }
  if (mudou) lote.outras[cam] = alt;
  return mudou;
}

/** arquivo sem a altura das linhas (relatorio.semAlt = { aba: [linhas] }): mede agora, antes de abrir */
export function medirSemAltura(conteudo, semAlt, ctx = criarMedidor()) {
  let conta = 0; const familia = familiaDa(conteudo);
  for (const [id, ls] of Object.entries(semAlt || {})) {
    const aba = conteudo.abas[id]; if (!aba) continue; let alt = null;
    for (const [l, cols] of ls) { conta += cols.length; const h = alturaDaLinha({ c: conteudo, aba, l, cols, familia, ctx: conta < 40000 ? ctx : null }); if (h) (alt || (alt = { ...(aba.alt || {}) }))[l] = h; } /* acima de 40 mil textos vai pela conta das letras, para não segurar a tela */
    if (alt) aba.alt = alt;
  }
  return conteudo;
}
