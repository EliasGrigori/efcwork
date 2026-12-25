/* Vértice Docs — Planilha: índice vivo das células com conteúdo, por linha e por coluna (v0.6.12, D-16).
   Serve ao Ctrl+setas, à "próxima vazia", à área usada e à linha do cabeçalho. Antes era refeito inteiro a cada tecla
   (custava o tamanho da planilha); agora é montado uma vez por aba e atualizado só com o que o diário diz que mudou. */
import { lerChave, MAX_LIN, MAX_COL } from './ref.js';
import { vigiar, desde } from '../nucleo/diario.js';

const indices = new WeakMap();
const cheia = (x) => !!x && (x.v !== undefined || x.f != null);

function montar(cel, formula = null) {
  const porCol = new Map(), porLin = new Map();
  for (const k of Object.keys(cel)) {
    const x = cel[k]; if (!cheia(x)) continue;
    const p = lerChave(k);
    if (!p) continue;
    if (formula && x.f != null) formula(p.l, p.c, x);
    let a = porCol.get(p.c); if (!a) porCol.set(p.c, (a = [])); a.push(p.l);
    a = porLin.get(p.l); if (!a) porLin.set(p.l, (a = [])); a.push(p.c);
  }
  for (const a of porCol.values()) a.sort((x, y) => x - y);
  for (const a of porLin.values()) a.sort((x, y) => x - y);
  return { porCol, porLin, rev: 0, lim: null };
}

/** v0.6.251: o índice de um objeto de células novo, em pedaços (nucleo/tarefa.js); ks = as chaves dele, se quem chamou já tem */
export function* passosIndice(cel, ks = Object.keys(cel)) {
  const porCol = new Map(), porLin = new Map(); let q = 0;
  for (const k of ks) { if (++q % 8000 === 0) yield; if (!cheia(cel[k])) continue; const p = lerChave(k); if (!p) continue; let a = porCol.get(p.c); if (!a) porCol.set(p.c, (a = [])); a.push(p.l); a = porLin.get(p.l); if (!a) porLin.set(p.l, (a = [])); a.push(p.c); }
  const emOrdem = (a) => { for (let i = 1; i < a.length; i++) if (a[i - 1] > a[i]) { a.sort((x, y) => x - y); return; } };
  for (const a of porCol.values()) { emOrdem(a); yield; } q = 0; for (const a of porLin.values()) { emOrdem(a); if (++q % 4000 === 0) yield; }
  indices.set(cel, { porCol, porLin, rev: vigiar(cel).rev, lim: null });
}

/** posição de x na lista ordenada (ou onde entraria) */
function lugar(a, x) { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < x) lo = m + 1; else hi = m; } return lo; }
function entrar(mapa, chave, x, ind) {
  let a = mapa.get(chave); if (!a) { mapa.set(chave, (a = [])); ind.lim = null; }
  const i = lugar(a, x); if (a[i] !== x) a.splice(i, 0, x);
}
function sair(mapa, chave, x, ind) {
  const a = mapa.get(chave); if (!a) return;
  const i = lugar(a, x); if (a[i] === x) a.splice(i, 1);
  if (!a.length) { mapa.delete(chave); ind.lim = null; }
}

/** Índice { porCol: Map coluna → linhas em ordem, porLin: Map linha → colunas em ordem } do objeto de células de uma aba. */
export function indiceDe(cel) {
  const d = vigiar(cel);
  let ind = indices.get(cel);
  if (ind && ind.rev === d.rev) return ind;
  const mud = ind ? desde(cel, ind.rev) : null;
  if (!mud) { ind = montar(cel); ind.rev = d.rev; indices.set(cel, ind); return ind; }
  for (const [k, m] of mud) {
    const antes = cheia(m.a), agora = cheia(m.d);
    if (antes === agora) continue;
    const p = lerChave(k); if (!p) continue;
    if (agora) { entrar(ind.porCol, p.c, p.l, ind); entrar(ind.porLin, p.l, p.c, ind); } else { sair(ind.porCol, p.c, p.l, ind); sair(ind.porLin, p.l, p.c, ind); }
  }
  ind.rev = d.rev;
  return ind;
}

/** v0.6.241: passa por todas as fórmulas, em ordem, e já deixa o índice pronto se ele ainda não existe (abrir varria as células duas vezes) */
export function cadaFormula(cel, fn) {
  const d = vigiar(cel), ind = indices.get(cel);
  if (!ind || ind.rev !== d.rev) { const n = montar(cel, fn); n.rev = d.rev; indices.set(cel, n); return; }
  for (const k of Object.keys(cel)) { const x = cel[k]; if (x && x.f != null) { const p = lerChave(k); if (p) fn(p.l, p.c, x); } }
}

/** Última linha e última coluna com conteúdo (-1 se a aba está vazia). */
export function limitesDe(cel) {
  const ind = indiceDe(cel);
  if (!ind.lim) {
    let lMax = -1, cMax = -1;
    for (const l of ind.porLin.keys()) if (l > lMax) lMax = l;
    for (const c of ind.porCol.keys()) if (c > cMax) cMax = c;
    ind.lim = { lMax, cMax };
  }
  return ind.lim;
}

/** v0.6.175 (0.8.3a): inserir n linhas (eixo 'l') ou colunas ('c') em i cria um objeto de células novo; o índice dele sai do índice
    do antigo, com as posições andando (antes era montado do zero: uns 250 ms numa aba de 360 mil células). v0.6.241: n < 0 = excluir. */
export function indiceDeslocado(celVelho, celNovo, eixo, i, n) {
  const velho = indices.get(celVelho), d0 = vigiar(celVelho);
  if (!velho || velho.rev !== d0.rev) return;
  const anda = (x) => (x < i ? x : x < i - n ? Infinity : x + n), max = eixo === 'l' ? MAX_LIN : MAX_COL; /* o que passa do fim do livro sai (como em estrutura) */
  const listas = (m) => { const out = new Map(); for (const [k, a] of m) { const b = a.map(anda).filter((x) => x < max); if (b.length) out.set(k, b); } return out; };
  const chaves = (m) => { const out = new Map(); for (const [k, a] of m) if (anda(k) < max) out.set(anda(k), a.slice()); return out; };
  const porCol = eixo === 'l' ? listas(velho.porCol) : chaves(velho.porCol), porLin = eixo === 'l' ? chaves(velho.porLin) : listas(velho.porLin);
  indices.set(celNovo, { porCol, porLin, rev: vigiar(celNovo).rev, lim: null });
}
