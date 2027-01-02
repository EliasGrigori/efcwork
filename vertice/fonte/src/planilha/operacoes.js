/* EFCdocs — Planilha: as ações que mudam o arquivo (sempre como "mudanças" { caminho: valor },
   que viram uma linha no desfazer e gravam só o que mudou). */
import { dimsDoCx } from './xlsx/cxXlsx.js'; import { tudo } from '../nucleo/tarefa.js';
import { chave, lerChave, MAX_COL, MAX_LIN, letraCol, textoFaixa, normalFaixa } from './ref.js'; import { titularColunasNovas } from './tituloColuna.js'; /* v0.6.61 */
import { reescrever, deslocar, ajustarEstrutura, renomearAbaNaArvore, excluirAbaNaArvore, renomearNomeNaArvore, paraMostrar, lerGuardada, escrever, mapearRefs } from './formula.js';
import { indiceEstilo, estiloDe, abaVazia, mescladas, valorGuardado, paraGuardarValor, eixo as eixoTam, largPadrao, altPadrao } from './modelo.js';
import { criarDiff, aplicarDiff } from '../nucleo/diff.js';
import { ajustarObjetosEstrutura } from './objetos.js'; import { rtComEstilo, rtDe } from './ricoCelula.js';
import { refsDoPlano } from './graficoPlano.js';
import { reescreverContas, moverTabelas } from './painel.js'; import { ESTRUTURAS, moverIntervalos } from './protecao.js'; /* v0.6.240 */
import { continuarSerie } from './entrada.js'; import { descerNoTexto } from './molde.js'; import { chavesDe, guardarChaves, GRANDES } from '../nucleo/diario.js'; import { passosIndice } from './indice.js'; /* v0.6.251 */
import { moverRegras, moverFaixa, faixasDe, textoFaixas, ancoraDe, tirarDeFaixas, novoIdRegra } from './regras.js'; import { normalizarImp, impParaGuardar, lerAreas, lerIntervalo } from './impressao.js';
import { ehFormatoData } from './formato.js'; import { moverMinis, andar, novoGrupo, semMinisNaFaixa } from './minigraficos.js'; /* v0.6.231 */
import { moverFiltro, moverColunasDoFiltro } from './dados.js'; import { moverModos } from './modosExibicao.js'; import { normalSeg } from './segmentacao.js'; import { andarCelulas, andarDeFora } from './andarCelulas.js'; import { indiceDeslocado } from './indice.js'; /* v0.6.175 */

export const LOTE_INTEIRO = 4000;
/** Junta mudanças de células de uma aba; com muitas, troca o objeto inteiro (mais rápido e leve). */
export class Lote {
  constructor(c) { this.c = c; this.cels = {}; this.ks = {}; /* as chaves de cada aba, em lista: tirar 300 mil de um objeto para a tela */ this.outras = {}; this.estilos = c.estilos; this.jaEst = new Map(); }
  pegar(abaId, k) {
    const m = this.cels[abaId];
    if (m && k in m) return m[k];
    return this.c.abas[abaId].cel[k];
  }
  por(abaId, k, cel) {
    if (!this.cels[abaId]) { this.cels[abaId] = {}; this.ks[abaId] = []; } if (!(k in this.cels[abaId])) this.ks[abaId].push(k);
    if (cel && cel.im && (cel.v !== undefined || cel.f != null)) { const { im: _im, ...r } = cel; cel = r; } /* v0.6.232: a célula com foto que ganha valor perde a foto */
    const limpo = cel && (cel.v !== undefined || cel.f != null || cel.s || cel.im) ? cel : undefined;
    this.cels[abaId][k] = limpo;
  }
  estilo(e) { const j = this.jaEst.get(e); if (j !== undefined) return j; const r = indiceEstilo(this.estilos, e); this.estilos = r.estilos; if (e) this.jaEst.set(e, r.s); return r.s; } /* v0.6.251: o mesmo estilo em 50 mil células é procurado uma vez */
  /** v0.6.251: as mudanças em pedaços (planilha gigante); as células novas já saem com o índice e a lista de chaves prontos */
  *passosMudancas() {
    const out = { ...this.outras }, trocadas = {};
    for (const [abaId, m] of Object.entries(this.cels)) {
      const de = this.c.abas[abaId].cel, ks = chavesDe(de), cel = {}, nks = [], novas = this.ks[abaId]; let q = 0; yield;
      for (const k of ks) { if (++q % 8000 === 0) yield; const v = k in m ? m[k] : de[k]; if (v !== undefined) { cel[k] = v; nks.push(k); } }
      yield; for (const k of novas) { if (++q % 8000 === 0) yield; if (m[k] !== undefined && de[k] === undefined) { cel[k] = m[k]; nks.push(k); } }
      if (nks.length > 41000) { GRANDES.add(cel); guardarChaves(cel, nks); } yield* passosIndice(cel, nks);
      out[`conteudo.abas.${abaId}.cel`] = cel; trocadas[abaId] = novas;
    }
    if (this.estilos !== this.c.estilos) out['conteudo.estilos'] = this.estilos;
    return { mud: out, trocadas };
  }
  mudancas() {
    const out = { ...this.outras };
    for (const [abaId, m] of Object.entries(this.cels)) {
      const ks = this.ks[abaId];
      /* v0.6.12 (D-16): até 4.000 células vão uma a uma (a troca é no lugar e o motor só olha essas); acima disso troca o objeto inteiro */
      if (ks.length > LOTE_INTEIRO) {
        const cel = { ...this.c.abas[abaId].cel };
        for (const k of ks) { if (m[k] === undefined) delete cel[k]; else cel[k] = m[k]; }
        out[`conteudo.abas.${abaId}.cel`] = cel;
      } else for (const k of ks) out[`conteudo.abas.${abaId}.cel.${k}`] = m[k];
    }
    if (this.estilos !== this.c.estilos) out['conteudo.estilos'] = this.estilos;
    return out;
  }
  get vazio() { return !Object.keys(this.cels).length && !Object.keys(this.outras).length; }
  /** v0.6.22: cópia do que está no lote agora (para gravar em dois passos: o que foi digitado e o que a tabela fez sozinha) */
  copia() { const n = new Lote(this.c); n.estilos = this.estilos; n.outras = { ...this.outras }; for (const [a, m] of Object.entries(this.cels)) { n.cels[a] = { ...m }; n.ks[a] = this.ks[a].slice(); } return n; }
}

const celulasDaFaixa = function* (f) {
  for (let l = f.l1; l <= f.l2; l++) for (let c = f.c1; c <= f.c2; c++) yield [l, c];
};

/** Células que existem dentro da faixa (rápido mesmo com a coluna inteira selecionada). */
export function existentes(aba, f) {
  const out = [];
  const area = (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1);
  if (area <= 5000) {
    for (const [l, c] of celulasDaFaixa(f)) { const k = chave(l, c); if (aba.cel[k]) out.push([l, c, k]); }
    return out;
  }
  for (const k of Object.keys(aba.cel)) {
    const p = lerChave(k);
    if (p && p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2) out.push([p.l, p.c, k]);
  }
  return out;
}

/** v0.6.254: o mesmo, em pedaços (planilha gigante) */
export function* passosExistentes(aba, f) {
  if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) <= 5000) return existentes(aba, f); const out = []; let q = 0;
  for (const k of chavesDe(aba.cel)) { if (++q % 6000 === 0) yield; const p = lerChave(k); if (p && p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2) out.push([p.l, p.c, k]); }
  return out;
}

/* ---------------- conteúdo ---------------- */

/* v0.6.316 (D-235): com o filtro ligado, copiar, apagar, formatar, preencher e excluir linhas mexem só no que aparece, como no Excel. A linha escondida à
   mão continua entrando (no Excel também). filtrada(aba)(l) → a linha l foi escondida pelo filtro. */
const NAO = () => false;
export function filtrada(aba) { const F = aba && aba.ocF, H = aba && aba.ocL; if (!F || !H) return NAO; for (const k in F) if (F[k]) return (l) => !!(F[k] && F[l] && H[l]); return NAO; }
/** as linhas da faixa que aparecem, em trechos seguidos: [[de, até]] */
export function trechosVisiveis(aba, l1, l2) { const some = filtrada(aba), out = []; if (some === NAO) return [[l1, l2]]; let i = l1; for (let l = l1; l <= l2 + 1; l++) if (l > l2 || some(l)) { if (l > i) out.push([i, l - 1]); i = l + 1; } return out; }

export const contorno = (fs) => ({ l1: Math.min(...fs.map((f) => f.l1)), l2: Math.max(...fs.map((f) => f.l2)), c1: Math.min(...fs.map((f) => f.c1)), c2: Math.max(...fs.map((f) => f.c2)) });
/** trechos que se tocam ou se repetem viram um só: [[de, até]] em ordem */
export function juntarTrechos(l) { const r = []; for (const [a, b] of [...l].sort((x, y) => x[0] - y[0])) { const u = r[r.length - 1]; if (u && a <= u[1] + 1) u[1] = Math.max(u[1], b); else r.push([a, b]); } return r; }
/** várias faixas que juntas são "estas linhas × estas colunas" → { L, C }; senão null. fim = até onde há conteúdo */
export function gradeDeFaixas(fs, fim) {
  const gl = juntarTrechos(fs.map((f) => [f.l1, Math.min(f.l2, Math.max(f.l1, fim.l))])), gc = juntarTrechos(fs.map((f) => [f.c1, Math.min(f.c2, Math.max(f.c1, fim.c))])), lista = (g) => g.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)), nl = gl.reduce((q, [a, b]) => q + b - a + 1, 0), nc = gc.reduce((q, [a, b]) => q + b - a + 1, 0); if (nl * nc > 1e6) return null;
  let area = 0; for (const f of fs) area += (Math.min(f.l2, Math.max(f.l1, fim.l)) - f.l1 + 1) * (Math.min(f.c2, Math.max(f.c1, fim.c)) - f.c1 + 1); return area === nl * nc ? { L: lista(gl), C: lista(gc) } : null;
}

/** Apaga só o conteúdo (Delete): o formato fica. */
export const limparConteudo = (c, abaId, faixas) => tudo(passosLimparConteudo(c, abaId, faixas));
export function* passosLimparConteudo(c, abaId, faixas) { /* v0.6.254: em pedaços */
  let q = 0;
  const lote = new Lote(c);
  const aba = c.abas[abaId], some = filtrada(aba);
  for (const f of faixas) for (const [l, , k] of yield* passosExistentes(aba, f)) {
    if (++q % 2000 === 0) yield; if (some(l)) continue; const cel = aba.cel[k];
    if (cel.v === undefined && cel.f == null && !cel.im) continue;
    const { v, f: ff, im, ...resto } = cel;
    lote.por(abaId, k, resto);
  }
  return lote;
}

export function limparFormatos(c, abaId, faixas) {
  const lote = new Lote(c);
  const aba = c.abas[abaId], some = filtrada(aba);
  for (const f of faixas) for (const [l, , k] of existentes(aba, f)) {
    const cel = aba.cel[k];
    if (!cel.s || some(l)) continue;
    const { s, ...resto } = cel;
    lote.por(abaId, k, resto);
  }
  /* v0.6.333 (D-330): a cor que vale para a coluna (ou a linha) inteira também sai, quando ela toda está escolhida */
  for (const [k, de, a, maximo, i, j] of [['estC', 'l1', 'l2', MAX_LIN, 'c1', 'c2'], ['estL', 'c1', 'c2', MAX_COL, 'l1', 'l2']]) { const fs = faixas.filter((f) => f[de] === 0 && f[a] >= maximo - 1), m = aba[k]; if (!fs.length || !m) continue; const nova = Object.fromEntries(Object.entries(m).filter(([q]) => !fs.some((f) => +q >= f[i] && +q <= f[j]))); if (Object.keys(nova).length !== Object.keys(m).length) lote.outras[`conteudo.abas.${abaId}.${k}`] = Object.keys(nova).length ? nova : undefined; if (k === 'estC' && aba.estCFim && fs.some((f) => f.c1 <= aba.estCFim.c && f.c2 >= MAX_COL - 1)) lote.outras[`conteudo.abas.${abaId}.estCFim`] = undefined; }
  const mesc = (aba.mesc || []).filter((t) => !faixas.some((f) => { const m = mescladas({ mesc: [t] })[0]; return m && m.l1 >= f.l1 && m.l2 <= f.l2 && m.c1 >= f.c1 && m.c2 <= f.c2; }));
  if (mesc.length !== (aba.mesc || []).length) lote.outras[`conteudo.abas.${abaId}.mesc`] = mesc;
  return lote;
}

/**
 * Muda o estilo das células (cria as que não existem). fn(estiloAtual) → estilo novo.
 * Com coluna/linha inteira selecionada, mexe só nas células que existem (mais as da área usada).
 */
export function mudarEstilo(c, abaId, faixas, fn, lote = new Lote(c)) {
  const aba = c.abas[abaId], some = filtrada(aba);
  const visto = new Set();
  for (const f0 of faixas) {
    const area = (f0.l2 - f0.l1 + 1) * (f0.c2 - f0.c1 + 1);
    const lista = area <= 20000 ? [...celulasDaFaixa(f0)].map(([l, cc]) => [l, cc, chave(l, cc)]) : existentes(aba, f0);
    for (const [l, , k] of lista) {
      if (visto.has(k) || some(l)) continue;
      visto.add(k);
      const cel = lote.pegar(abaId, k) || {};
      const e = estiloDe({ estilos: lote.estilos }, cel);
      const novo = fn({ ...e });
      const s = lote.estilo(novo);
      if ((cel.s || 0) === s) continue;
      const nc = { ...cel };
      if (s) nc.s = s; else delete nc.s;
      if (nc.rt) { const rt = rtDe(nc); if (rt) nc.rt = rtComEstilo(rt, e, novo); else delete nc.rt; } /* v0.6.310: negrito na célula toda vale para todos os pedaços */
      lote.por(abaId, k, nc);
    }
  }
  return lote;
}

/** Bordas: tipo 'todas' | 'contorno' | 'baixo' | 'cima' | 'esq' | 'dir' | 'nenhuma' | 'grossa' */
export function aplicarBordas(c, abaId, faixas, tipo) {
  const lote = new Lote(c), some = filtrada(c.abas[abaId]);
  for (const f of faixas) {
    mudarEstilo(c, abaId, [f], (e) => e, lote); // garante as células
    for (const [l, cc] of celulasDaFaixa(f)) {
      if (some(l)) continue; const k = chave(l, cc);
      const cel = lote.pegar(abaId, k) || {};
      const e = { ...estiloDe({ estilos: lote.estilos }, cel) };
      let bd = { ...(e.bd || {}) };
      const borda = { top: l === f.l1, bot: l === f.l2, esq: cc === f.c1, dir: cc === f.c2 };
      if (tipo === 'nenhuma') bd = {};
      if (tipo === 'todas') bd = { t: 1, b: 1, l: 1, r: 1 };
      if (tipo === 'contorno' || tipo === 'grossa') {
        const w = tipo === 'grossa' ? 2 : 1;
        if (borda.top) bd.t = w; if (borda.bot) bd.b = w; if (borda.esq) bd.l = w; if (borda.dir) bd.r = w;
      }
      if (tipo === 'baixo' && borda.bot) bd.b = 1;
      if (tipo === 'cima' && borda.top) bd.t = 1;
      if (tipo === 'esq' && borda.esq) bd.l = 1;
      if (tipo === 'dir' && borda.dir) bd.r = 1;
      if (Object.keys(bd).length) e.bd = bd; else delete e.bd;
      delete e.bdt; delete e.bdcs; /* v0.6.14 (D-53), v0.6.15 (D-57): borda posta no app é a lisa (o tracejado do Excel fica só onde ninguém mexeu) */
      const s = lote.estilo(e);
      const nc = { ...cel };
      if (s) nc.s = s; else delete nc.s;
      lote.por(abaId, k, nc);
    }
  }
  return lote;
}

/** Fórmula copiada de (lo, co) para (ld, cd): anda as referências sem $. */
export function moverFormula(f, dl, dc) {
  if (!dl && !dc) return f;
  if (!dc) { const t = descerNoTexto(f, dl); if (t != null) return t; } /* v0.6.251 */
  return reescrever(f, (a) => deslocar(a, dl, dc));
}

/** v0.6.285 (Grok V198-02): a fórmula colada com Transpor. A distância até cada célula troca de linha para coluna, como no Excel: em C2,
    =B2*2 (a da esquerda) vira, uma linha abaixo, a de cima. Endereço com $ continua na mesma célula. */
export function transporFormula(f, lO, cO, lN, cN) {
  const fora = (l, c) => l < 0 || c < 0 || l >= MAX_LIN || c >= MAX_COL, ERR = { t: 'err', v: '#REF!' };
  return reescrever(f, (a) => mapearRefs(a, (n) => {
    if (n.t === 'ref') { if (n.al || n.ac) return n; const l = lN + (n.c - cO), c = cN + (n.l - lO); return fora(l, c) ? ERR : { ...n, l, c }; }
    if (n.tipo === 'col' || n.tipo === 'lin' || n.al1 || n.al2 || n.ac1 || n.ac2) return n;
    const l1 = lN + (n.c1 - cO), l2 = lN + (n.c2 - cO), c1 = cN + (n.l1 - lO), c2 = cN + (n.l2 - lO); return fora(l1, c1) || fora(l2, c2) ? ERR : { ...n, l1, l2, c1, c2 };
  }));
}

/* ---------------- alça de preenchimento e Ctrl+Enter / Ctrl+D ---------------- */

/**
 * Preenche "destino" continuando a "origem" (mesma largura ou altura).
 * dir: 'b' (baixo), 'c' (cima), 'd' (direita), 'e' (esquerda).
 */
export const preencher = (c, abaId, origem, destino, dir) => tudo(passosPreencher(c, abaId, origem, destino, dir));
/* na lista filtrada preencher é copiar: a linha escondida não dá nem recebe, e não há sequência (o Excel faz igual) */
function* preencherFiltrada(c, abaId, o, d, dir, lote, some) {
  const aba = c.abas[abaId], vert = dir === 'b' || dir === 'c', tras = dir === 'c' || dir === 'e'; let q = 0; const lista = (a, b) => { const r = []; for (let l = a; l <= b; l++) if (!some(l)) r.push(l); return r; }, poe = function* (lo, co, ld, cd) { if (++q % 500 === 0) yield; const x = aba.cel[chave(lo, co)]; lote.por(abaId, chave(ld, cd), x ? (x.f != null ? { ...x, f: moverFormula(x.f, ld - lo, cd - co) } : { ...x }) : undefined); };
  if (vert) { const L = lista(o.l1, o.l2), D = lista(d.l1, d.l2); if (!L.length) return; if (tras) { L.reverse(); D.reverse(); } for (let i = 0; i < D.length; i++) for (let k = o.c1; k <= o.c2; k++) yield* poe(L[i % L.length], k, D[i], k); return; }
  const n = o.c2 - o.c1 + 1; for (const l of lista(o.l1, o.l2)) for (let k = d.c1; k <= d.c2; k++) yield* poe(l, tras ? o.c2 - ((o.c1 - 1 - k) % n) : o.c1 + ((k - d.c1) % n), l, k);
}
export function* passosPreencher(c, abaId, origem, destino, dir) { /* v0.6.254: em pedaços */
  let q = 0;
  const lote = new Lote(c);
  const aba = c.abas[abaId];
  const vertical = dir === 'b' || dir === 'c', some = filtrada(aba); let pulos = false; if (some !== NAO) for (let l = Math.min(origem.l1, destino.l1); l <= Math.max(origem.l2, destino.l2); l++) if (some(l)) { pulos = true; break; }
  if (pulos) { yield* preencherFiltrada(c, abaId, origem, destino, dir, lote, some); return lote; }
  const nOrig = vertical ? origem.l2 - origem.l1 + 1 : origem.c2 - origem.c1 + 1;
  const nDest = vertical ? destino.l2 - destino.l1 + 1 : destino.c2 - destino.c1 + 1;
  const faixas = vertical ? origem.c2 - origem.c1 + 1 : origem.l2 - origem.l1 + 1;
  const mini = aba.mini ? { ...aba.mini } : null; let mexeuMini = false; /* v0.6.231 */
  for (let i = 0; i < faixas; i++) {
    const pega = (j) => (vertical ? [origem.l1 + j, origem.c1 + i] : [origem.l1 + i, origem.c1 + j]);
    const iniciais = [];
    for (let j = 0; j < nOrig; j++) { const [l, cc] = pega(j); iniciais.push(aba.cel[chave(l, cc)]); }
    const valores = iniciais.map((x) => (x && x.f == null ? valorGuardado(x) : null));
    const temFormula = iniciais.some((x) => x && x.f != null);
    const ehData = iniciais.some((x) => x && x.s && ehFormatoData((c.estilos[x.s] || {}).nf || ''));
    const reversa = dir === 'c' || dir === 'e';
    let serie = null;
    if (!temFormula && valores.every((v) => v != null)) {
      const base = reversa ? [...valores].reverse() : valores;
      serie = continuarSerie(base, nDest, { ehData });
    }
    for (let j = 0; j < nDest; j++) {
      if (++q % 500 === 0) yield; const pos = reversa ? -(j + 1) : nOrig + j; // posição relativa ao início da origem
      const idxOrig = ((pos % nOrig) + nOrig) % nOrig;
      const fonte = iniciais[idxOrig];
      const [lo, co] = pega(idxOrig);
      const [ld, cd] = vertical ? [reversa ? origem.l1 - j - 1 : origem.l2 + j + 1, origem.c1 + i] : [origem.l1 + i, reversa ? origem.c1 - j - 1 : origem.c2 + j + 1];
      if (ld < 0 || cd < 0 || ld >= MAX_LIN || cd >= MAX_COL) continue;
      const k = chave(ld, cd);
      if (mini) { const mo = aba.mini[chave(lo, co)], mn = mo && andar(mo, ld - lo, cd - co); if (mn || mini[k]) { mexeuMini = true; if (mn) mini[k] = mn; else delete mini[k]; } }
      if (!fonte) { lote.por(abaId, k, undefined); continue; }
      const nova = { ...fonte };
      if (fonte.f != null) nova.f = moverFormula(fonte.f, ld - lo, cd - co);
      else if (serie) nova.v = serie[j];
      lote.por(abaId, k, nova);
    }
  }
  if (mexeuMini) lote.outras[`conteudo.abas.${abaId}.mini`] = Object.keys(mini).length ? mini : undefined;
  return lote;
}

/** Ctrl+Enter: o mesmo conteúdo em toda a seleção (fórmula anda como no Excel). */
export const preencherSelecao = (c, abaId, faixas, celBase, lBase, cBase) => tudo(passosPreencherSelecao(c, abaId, faixas, celBase, lBase, cBase));
export function* passosPreencherSelecao(c, abaId, faixas, celBase, lBase, cBase) {
  const lote = new Lote(c), some = filtrada(c.abas[abaId]); let q = 0;
  for (const f of faixas) for (const [l, cc] of celulasDaFaixa(f)) {
    if (++q % 500 === 0) yield; if (some(l)) continue; const k = chave(l, cc);
    const atual = c.abas[abaId].cel[k] || {};
    const nova = { ...atual };
    delete nova.v; delete nova.f; delete nova.da; delete nova.lg;
    if (celBase.f != null) { nova.f = moverFormula(celBase.f, l - lBase, cc - cBase); if (celBase.lg) nova.lg = 1; }
    else if (celBase.v !== undefined) nova.v = celBase.v;
    if (celBase.s != null && !atual.s) nova.s = celBase.s;
    lote.por(abaId, k, nova);
  }
  return lote;
}

/* ---------------- copiar e colar ---------------- */

/** O que vai para a área de transferência interna: as células com fórmulas e estilos. */
export const copiar = (c, abaId, f, motor) => tudo(passosCopiar(c, abaId, f, motor));
/* v0.6.316: so = { L: [linhas], C: [colunas] }: copia só essas (lista filtrada, várias faixas, células visíveis); f é o retângulo em volta */
export const linhaDoClip = (clip, i) => (clip.L ? clip.L[i] : clip.f.l1 + i), colunaDoClip = (clip, j) => (clip.C ? clip.C[j] : clip.f.c1 + j);
const seguidos = (l) => { const r = []; l.forEach((x, i) => { const u = r[r.length - 1]; if (u && x === u.a + u.n) u.n++; else r.push({ a: x, i, n: 1 }); }); return r; };
function regrasSalteadas(aba, so) {
  const R = { val: [], cf: [], com: [], mini: [] }; if (!(aba.val || aba.cf || aba.com || aba.mini)) return R; const gl = seguidos(so.L), gc = seguidos(so.C); if (gl.length * gc.length > 2000) return R;
  for (const a of gl) for (const b of gc) { const r = regrasDaFaixa(aba, { l1: a.a, l2: a.a + a.n - 1, c1: b.a, c2: b.a + b.n - 1 }); for (const k of ['val', 'cf']) for (const x of r[k]) { const q = ancoraDe(x.rel); R[k].push({ ...x, orig: { l: a.a + q.l, c: b.a + q.c }, rel: x.rel.map((z) => ({ l1: z.l1 + a.i, l2: z.l2 + a.i, c1: z.c1 + b.i, c2: z.c2 + b.i })) }); } for (const k of ['com', 'mini']) for (const x of r[k]) R[k].push({ ...x, ol: a.a + x.l, oc: b.a + x.c, l: x.l + a.i, c: x.c + b.i }); }
  return R;
}
export function* passosCopiar(c, abaId, f, motor, so = null) { /* v0.6.254: em pedaços */
  const aba = c.abas[abaId];
  const linhas = [], LL = so ? so.L : Array.from({ length: f.l2 - f.l1 + 1 }, (_, i) => f.l1 + i), CC = so ? so.C : Array.from({ length: f.c2 - f.c1 + 1 }, (_, j) => f.c1 + j);
  for (let i = 0; i < LL.length; i++) {
    const l = LL[i]; if (i % 50 === 0) yield; const lin = [];
    for (const cc of CC) {
      const cel = aba.cel[chave(l, cc)];
      lin.push({ cel: cel ? { ...cel } : null, estilo: cel && cel.s ? c.estilos[cel.s] : null, valor: motor ? motor.valor(abaId, l, cc) : valorGuardado(cel) });
    }
    linhas.push(lin);
  }
  return { abaId, f, linhas, larguras: null, ...(so ? { L: so.L, C: so.C, regras: regrasSalteadas(aba, so) } : { regras: regrasDaFaixa(aba, f), mesc: mescladas(aba).filter((m) => m.l1 >= f.l1 && m.l2 <= f.l2 && m.c1 >= f.c1 && m.c2 <= f.c2).map((m) => ({ l1: m.l1 - f.l1, l2: m.l2 - f.l1, c1: m.c1 - f.c1, c2: m.c2 - f.c1 })) }) };
}

/* v0.6.0: validação, cores por regra e comentários vão junto ao copiar (como "Colar tudo" do Excel) */
const cruza = (a, b) => !(a.l1 > b.l2 || a.l2 < b.l1 || a.c1 > b.c2 || a.c2 < b.c1);
const corta = (a, b) => ({ l1: Math.max(a.l1, b.l1), c1: Math.max(a.c1, b.c1), l2: Math.min(a.l2, b.l2), c2: Math.min(a.c2, b.c2) });
function moverParams(r, dl, dc) {
  const n = { ...r };
  for (const k of ['f1', 'f2']) {
    const v = r[k];
    if (typeof v !== 'string' || !v || (r.t === 'list' && v[0] === '"')) continue;
    try { n[k] = moverFormula(v, dl, dc); } catch { /* fica igual */ }
  }
  return n;
}
/** Regras que tocam a faixa, cortadas a ela e com as faixas relativas ao canto (0,0). */
function regrasDaFaixa(aba, f) {
  const pega = (lista) => (lista || []).flatMap((r) => {
    const fs = faixasDe(r.fx).filter((x) => cruza(x, f)).map((x) => corta(x, f));
    if (!fs.length) return [];
    const a0 = ancoraDe(faixasDe(r.fx)), a1 = ancoraDe(fs);
    const r2 = moverParams(r, a1.l - a0.l, a1.c - a0.c);
    return [{ ...r2, rel: fs.map((x) => ({ l1: x.l1 - f.l1, c1: x.c1 - f.c1, l2: x.l2 - f.l1, c2: x.c2 - f.c1 })) }];
  });
  const com = [];
  for (const [k, v] of Object.entries(aba.com || {})) { const p = lerChave(k); if (p && p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2) com.push({ l: p.l - f.l1, c: p.c - f.c1, v }); }
  const mini = []; for (const [k, v] of Object.entries(aba.mini || {})) { const p = lerChave(k); if (p && p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2) mini.push({ l: p.l - f.l1, c: p.c - f.c1, v }); } /* v0.6.231 */
  return { val: pega(aba.val), cf: pega(aba.cf), com, mini };
}
const mesmaRegra = (a, b) => { const x = { ...a }, y = { ...b }; for (const o of [x, y]) { delete o.fx; delete o.id; delete o.rel; delete o.orig; } return JSON.stringify(x) === JSON.stringify(y); };
/** Põe as regras copiadas no destino (lote.outras). blocos: [{ l, c }] cantos onde cada cópia foi colada. */
export function colarRegras(c, abaId, clip, blocos, modo, lote, recortar) { /* v0.6.198: também 'validacao' e 'comentarios' (Colar Especial) */
  const R = clip.regras;
  if (!R) return;
  const aba = c.abas[abaId];
  const k = (campo) => `conteudo.abas.${abaId}.${campo}`;
  const atual = (campo) => (k(campo) in lote.outras ? lote.outras[k(campo)] : aba[campo]) || [];
  const area = blocos.map((b) => ({ l1: b.l, c1: b.c, l2: b.l + clip.linhas.length - 1, c2: b.c + clip.linhas[0].length - 1 }));
  /* recortar: as regras saem da origem */
  if (recortar && clip.abaId) {
    const ao = c.abas[clip.abaId];
    const ko = (campo) => `conteudo.abas.${clip.abaId}.${campo}`;
    for (const campo of ['val', 'cf']) {
      const lista = (ko(campo) in lote.outras ? lote.outras[ko(campo)] : ao[campo]) || [];
      if (!lista.length) continue;
      const nova = lista.map((r) => { const fx = tirarDeFaixas(r.fx, [clip.f]); return fx ? { ...r, fx } : null; }).filter(Boolean);
      lote.outras[ko(campo)] = nova.length ? nova : undefined;
    }
    if (R.com.length && ao.com) { const m = { ...(lote.outras[ko('com')] || ao.com) }; for (const x of R.com) delete m[chave(clip.f.l1 + x.l, clip.f.c1 + x.c)]; lote.outras[ko('com')] = Object.keys(m).length ? m : undefined; }
  }
  /* v0.6.231: minigráficos: copiar leva os dados junto (como fórmula sem $); recortar mantém os dados; o que estava no destino sai */
  if (modo === 'tudo' && (R.mini && R.mini.length || aba.mini)) {
    const mao = { ...(semMinisNaFaixa({ mini: atual('mini') }, area).mapa || {}) }, mesmaAba = clip.abaId === abaId;
    if (recortar && clip.abaId && R.mini.length) { const o = mesmaAba ? mao : { ...(c.abas[clip.abaId].mini || {}) }; for (const x of R.mini) delete o[chave(clip.f.l1 + x.l, clip.f.c1 + x.c)]; if (!mesmaAba) lote.outras[`conteudo.abas.${clip.abaId}.mini`] = Object.keys(o).length ? o : undefined; }
    for (const b of blocos) { const gs = {}; for (const x of (R.mini || [])) { const g = gs[x.v.g] || (gs[x.v.g] = recortar ? x.v.g : novoGrupo()), v = recortar ? { ...x.v, ...(mesmaAba || x.v.a ? {} : { a: clip.abaId }) } : andar(x.v, b.l + x.l - (x.ol ?? clip.f.l1 + x.l), b.c + x.c - (x.oc ?? clip.f.c1 + x.c), g); if (v) mao[chave(b.l + x.l, b.c + x.c)] = v; } }
    if (Object.keys(mao).length || aba.mini) lote.outras[k('mini')] = Object.keys(mao).length ? mao : undefined;
  }
  const novasDe = (lista) => {
    const out = [];
    for (const r of lista) for (const b of blocos) {
      const fs = r.rel.map((x) => ({ l1: b.l + x.l1, c1: b.c + x.c1, l2: Math.min(MAX_LIN - 1, b.l + x.l2), c2: Math.min(MAX_COL - 1, b.c + x.c2) }));
      const a0 = r.orig || ancoraDe(r.rel.map((x) => ({ l1: clip.f.l1 + x.l1, c1: clip.f.c1 + x.c1 }))), a1 = ancoraDe(fs);
      const { rel, orig, ...resto } = moverParams(r, a1.l - a0.l, a1.c - a0.c); void rel; void orig;
      out.push({ ...resto, fx: textoFaixas(fs) });
    }
    return out;
  };
  /* validação: substitui a do destino (como no Excel) */
  if (modo === 'tudo' || modo === 'validacao') {
    const fica = atual('val').map((r) => { const fx = tirarDeFaixas(r.fx, area); return fx ? { ...r, fx } : null; }).filter(Boolean);
    const nova = [...fica];
    for (const r of novasDe(R.val)) { const igual = nova.find((x) => mesmaRegra(x, r)); if (igual) igual.fx = textoFaixas([...faixasDe(igual.fx), ...faixasDe(r.fx)]); else nova.push({ ...r, id: novoIdRegra() }); }
    if (R.val.length || fica.length !== atual('val').length) lote.outras[k('val')] = nova.length ? nova : undefined;
  }
  /* cores por regra: junta com a regra igual que já existe; senão entra uma nova (embaixo, com menos força) */
  if ((modo === 'tudo' || modo === 'formatos') && R.cf.length) {
    const nova = atual('cf').map((r) => ({ ...r }));
    for (const r of novasDe(R.cf)) { const igual = nova.find((x) => mesmaRegra(x, r)); if (igual) igual.fx = textoFaixas([...faixasDe(igual.fx), ...faixasDe(r.fx)]); else nova.push({ ...r, id: novoIdRegra() }); }
    lote.outras[k('cf')] = nova;
  }
  if ((modo === 'tudo' || modo === 'comentarios') && R.com.length) {
    const m = { ...((k('com') in lote.outras ? lote.outras[k('com')] : aba.com) || {}) };
    for (const b of blocos) for (const x of R.com) m[chave(b.l + x.l, b.c + x.c)] = x.v;
    lote.outras[k('com')] = m;
  }
}

/** v0.6.317 (D-237): as mescladas do que foi copiado entram no destino (e as que estavam lá saem), como no Excel; antes, só vinham ao colar de fora. em = mescladas a partir do canto de cada bloco */
export function colarMescladas(c, abaId, em, blocos, tam, lote, { transpor = false, recortar = null } = {}) {
  const k = `conteudo.abas.${abaId}.mesc`, nome = (m) => m.t || textoFaixa(m), origem = recortar && recortar.em && recortar.em.length ? recortar : null, tira = (l, f) => l.filter((m) => m.l2 < f.l1 || m.l1 > f.l2 || m.c2 < f.c1 || m.c1 > f.c2);
  const nova = blocos.flatMap((b) => em.map((m) => (transpor ? { l1: b.l + m.c1, l2: b.l + m.c2, c1: b.c + m.l1, c2: b.c + m.l2 } : { l1: b.l + m.l1, l2: b.l + m.l2, c1: b.c + m.c1, c2: b.c + m.c2 }))).filter((m) => m.l2 < MAX_LIN && m.c2 < MAX_COL);
  if (origem && origem.abaId !== abaId) lote.outras[`conteudo.abas.${origem.abaId}.mesc`] = tira(mescladas(c.abas[origem.abaId]), origem.f).map(nome);
  const tem = mescladas(k in lote.outras ? { mesc: lote.outras[k] } : c.abas[abaId]); if (!nova.length && !origem && (tam.l * tam.c === 1 || !tem.length)) return;
  let fica = origem && origem.abaId === abaId ? tira(tem, origem.f) : tem; for (const b of blocos) fica = tira(fica, { l1: b.l, c1: b.c, l2: b.l + (transpor ? tam.c : tam.l) - 1, c2: b.c + (transpor ? tam.l : tam.c) - 1 });
  if (nova.length || fica.length !== tem.length) lote.outras[k] = [...fica, ...nova].map(nome);
}

/** Cola o que foi copiado a partir de (l, c). modo: 'tudo' | 'valores' | 'formatos'. Devolve { lote, area }. */
/** v0.6.317: o Pincel leva o desenho da faixa inteira (formatos, mescladas e cores por regra), como no Excel: num toque, do tamanho copiado; numa faixa maior, repete até encher. Uma célula só na lista filtrada não mexe nas escondidas */
export function pincelar(c, abaId, clip, faixas) {
  const L = clip.linhas.length, C = clip.linhas[0].length, lote = new Lote(c); if (L * C === 1) { const x = clip.linhas[0][0], fs = faixas.map((f) => ({ ...f })), l = mudarEstilo(c, abaId, fs, () => ({ ...((x && x.estilo) || {}) })), R = clip.regras; if (R && R.cf.length) { const u = fs[0]; colarRegras(c, abaId, { ...clip, regras: { ...R, val: [], com: [], mini: [], cf: R.cf.map((r) => ({ ...r, rel: fs.map((f) => ({ l1: f.l1 - u.l1, c1: f.c1 - u.c1, l2: f.l2 - u.l1, c2: f.c2 - u.c1 })) })) } }, [{ l: u.l1, c: u.c1 }], 'formatos', l, false); } return { lote: l, areas: fs }; }
  const areas = []; let feitas = 0;
  for (const f of faixas) {
    const nl = Math.min(MAX_LIN - f.l1, Math.max(L, f.l2 - f.l1 + 1)), nc = Math.min(MAX_COL - f.c1, Math.max(C, f.c2 - f.c1 + 1)); if (nl * nc > 200000 || (feitas += nl * nc) > 400000) return { erro: 'Faixa grande demais para o Pincel (mais de 200 mil células).' };
    const linhas = Array.from({ length: nl }, (_, i) => Array.from({ length: nc }, (_, j) => clip.linhas[i % L][j % C])), rep = (m) => { const o = []; for (let i = 0; i < nl; i += L) for (let j = 0; j < nc; j += C) { const x = { l1: m.l1 + i, l2: m.l2 + i, c1: m.c1 + j, c2: m.c2 + j }; o.push(x); } return o; }, cabe = (x) => x.l2 < nl && x.c2 < nc;
    const cl = { ...clip, linhas, L: undefined, C: undefined, mesc: (clip.mesc || []).flatMap(rep).filter(cabe), regras: { val: [], com: [], mini: [], cf: ((clip.regras && clip.regras.cf) || []).map((r) => ({ ...r, rel: r.rel.flatMap(rep).filter((x) => x.l1 < nl && x.c1 < nc).map((x) => ({ ...x, l2: Math.min(x.l2, nl - 1), c2: Math.min(x.c2, nc - 1) })) })) } };
    areas.push(tudo(passosColar(c, abaId, f.l1, f.c1, cl, { modo: 'formatos', lote, pular: f.l2 > f.l1 })).area);
  }
  return { lote, areas };
}
export const colar = (c, abaId, l0, c0, clip, op) => tudo(passosColar(c, abaId, l0, c0, clip, op));
export function* passosColar(c, abaId, l0, c0, clip, { modo = 'tudo', recortar = false, destinoFaixa = null, lote = new Lote(c), pular = false } = {}) { /* v0.6.251: em pedaços */
  let q = 0;
  const L = clip.linhas.length, C = clip.linhas[0].length;
  /* seleção maior que o copiado e múltipla dele: repete (como o Excel) */
  let repL = 1, repC = 1;
  const transpor = modo === 'transpor'; /* v0.6.194 (R51): as Opções de Colagem do Excel: Transpor, Fórmulas e Colar Vínculo */
  if (destinoFaixa && !transpor) {
    const dl = destinoFaixa.l2 - destinoFaixa.l1 + 1, dc = destinoFaixa.c2 - destinoFaixa.c1 + 1;
    if (dl % L === 0 && dc % C === 0) { repL = dl / L; repC = dc / C; }
  }
  const some = pular || (L === 1 && repL > 1) ? filtrada(c.abas[abaId]) : NAO; /* v0.6.316: uma linha colada em várias: só nas que aparecem */
  if (recortar && clip.abaId) {
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) {
      if (++q % 2000 === 0) yield; lote.por(clip.abaId, chave(clip.f.l1 + i, clip.f.c1 + j), undefined);
    }
  }
  for (let ri = 0; ri < repL; ri++) for (let rj = 0; rj < repC; rj++) {
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) {
      if (++q % 1000 === 0) yield; const l = transpor ? l0 + j : l0 + ri * L + i, cc = transpor ? c0 + i : c0 + rj * C + j;
      if (l >= MAX_LIN || cc >= MAX_COL || some(l)) continue;
      const item = clip.linhas[i][j];
      const k = chave(l, cc);
      const atual = lote.pegar(abaId, k) || {};
      let nova;
      if (modo === 'vinculo') {
        /* Colar Vínculo: a célula passa a mostrar a de origem (=A1, ou ='Outra aba'!A1), com o formato que já tinha */
        nova = { ...atual }; delete nova.v;
        const nomeO = clip.abaId && clip.abaId !== abaId && c.abas[clip.abaId] ? c.abas[clip.abaId].nome : null;
        const ref = letraCol(colunaDoClip(clip, j)) + (linhaDoClip(clip, i) + 1);
        if (clip.f) nova.f = nomeO ? (/^[A-Za-z_][A-Za-z0-9_.]*$/.test(nomeO) ? nomeO : "'" + nomeO.replace(/'/g, "''") + "'") + '!' + ref : ref;
      } else if (modo === 'formulas' || transpor) {
        /* Fórmulas: o conteúdo (fórmula ou valor) sem o formato de lá; Transpor: tudo, com linhas e colunas trocadas */
        nova = modo === 'formulas' ? { ...atual } : {};
        delete nova.f; delete nova.v; delete nova.rt; delete nova.da; delete nova.lg;
        if (item && item.cel && item.cel.f != null) nova.f = transpor ? transporFormula(item.cel.f, linhaDoClip(clip, i), colunaDoClip(clip, j), l, cc) : moverFormula(item.cel.f, l - linhaDoClip(clip, i), cc - colunaDoClip(clip, j));
        if (nova.f != null) { if (item.cel.lg) nova.lg = 1; }
        else if (item && item.cel && item.cel.v !== undefined) { nova.v = item.cel.v; if (transpor && item.cel.rt) nova.rt = item.cel.rt; if (transpor && item.cel.lk) nova.lk = { ...item.cel.lk }; } /* v0.6.317 (D-238): a letra dos pedaços e o link também ao transpor */
        else if (item && item.valor != null) nova.v = paraGuardarValor(item.valor);
        if (transpor && item && item.cel && item.cel.im && nova.f == null && nova.v === undefined) nova.im = { ...item.cel.im };
        if (transpor && item && item.estilo) { const s = lote.estilo(item.estilo); if (s) nova.s = s; }
      } else if (modo === 'formatos') {
        nova = { ...atual };
        const s = item && item.estilo ? lote.estilo(item.estilo) : 0;
        if (s) nova.s = s; else delete nova.s;
      } else if (modo === 'valores') {
        nova = { ...atual };
        delete nova.f; delete nova.v; delete nova.rt; delete nova.da; delete nova.lg;
        const v = item ? item.valor : null;
        if (v != null) nova.v = paraGuardarValor(v);
      } else {
        nova = {};
        if (item && item.cel) {
          if (item.cel.f != null) {
            nova.f = recortar ? item.cel.f : moverFormula(item.cel.f, l - linhaDoClip(clip, i), cc - colunaDoClip(clip, j));
            if (item.cel.lg) nova.lg = 1; /* v0.6.317: a conta antiga de matriz continua do mesmo jeito */
          } else if (item.cel.v !== undefined) { nova.v = item.cel.v; if (item.cel.rt) nova.rt = item.cel.rt; }
          if (item.cel.im && nova.f == null && nova.v === undefined) nova.im = { ...item.cel.im }; /* v0.6.285 (Grok 232.4): a foto da célula vai junto */ if (item.cel.lk) nova.lk = { ...item.cel.lk }; // v0.6.4 (Grok B07): o link vai junto ao colar
          if (item.estilo) { const s = lote.estilo(item.estilo); if (s) nova.s = s; }
        } else if (item && item.valor != null && !item.cel) {
          nova.v = item.valor;
          if (item.estilo) { const s = lote.estilo(item.estilo); if (s) nova.s = s; }
        }
      }
      lote.por(abaId, k, nova);
    }
  }
  if (modo === 'tudo' || modo === 'formatos' || transpor) { const bs = []; for (let ri = 0; ri < repL; ri++) for (let rj = 0; rj < repC; rj++) bs.push({ l: l0 + ri * L, c: c0 + rj * C }); if (bs.length < 20000) colarMescladas(c, abaId, clip.mesc || [], bs, { l: L, c: C }, lote, { transpor, recortar: recortar && clip.abaId ? { abaId: clip.abaId, f: clip.f, em: clip.mesc } : null }); }
  if (!transpor && modo !== 'vinculo') { const blocos = []; for (let ri = 0; ri < repL; ri++) for (let rj = 0; rj < repC; rj++) blocos.push({ l: l0 + ri * L, c: c0 + rj * C }); colarRegras(c, abaId, clip, blocos, modo === 'formulas' ? 'valores' : modo, lote, recortar); }
  /* recortar e colar: fórmulas que apontavam para a origem passam a apontar para o destino */
  if (recortar && clip.abaId && modo === 'tudo') {
    const dl = l0 - clip.f.l1, dc = c0 - clip.f.c1;
    const nomeOrig = c.abas[clip.abaId].nome, nomeDest = c.abas[abaId].nome, outra = clip.abaId !== abaId, foram = new Set();
    /* v0.6.288: as contas que mudaram de lugar: a que aponta para dentro do que foi recortado segue junto; levada para outra aba, a que aponta para fora continua na aba de onde
       saiu, como no Excel (antes a conta movida para células vazias ficava apontando para o lugar que esvaziou, e mostrava 0) */
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) {
      const item = clip.linhas[i][j]; if (!item || !item.cel || item.cel.f == null) continue; if (++q % 1000 === 0) yield;
      for (let ri = 0; ri < repL; ri++) for (let rj = 0; rj < repC; rj++) {
        const k = chave(l0 + ri * L + i, c0 + rj * C + j), cel = lote.pegar(abaId, k); if (!cel || cel.f == null) continue; foram.add(k);
        const novo = reescrever(cel.f, (a) => mapearRefs(a, (r) => {
          const daOrig = r.aba == null || r.aba.toLowerCase() === nomeOrig.toLowerCase(); if (!daOrig) return r;
          if (r.t === 'ref' && r.l >= clip.f.l1 && r.l <= clip.f.l2 && r.c >= clip.f.c1 && r.c <= clip.f.c2) return { ...r, l: r.l + dl, c: r.c + dc, aba: r.aba == null ? r.aba : nomeDest };
          if (r.t === 'area' && r.tipo === 'cel' && r.l1 >= clip.f.l1 && r.l2 <= clip.f.l2 && r.c1 >= clip.f.c1 && r.c2 <= clip.f.c2) return { ...r, l1: r.l1 + dl, l2: r.l2 + dl, c1: r.c1 + dc, c2: r.c2 + dc, aba: r.aba == null ? r.aba : nomeDest };
          return outra && r.aba == null ? { ...r, aba: nomeOrig } : r;
        }));
        if (novo !== cel.f) lote.por(abaId, k, { ...cel, f: novo });
      }
    }
    for (const id of c.ordem) {
      const aba = c.abas[id];
      for (const k of chavesDe(aba.cel)) {
        if (++q % 4000 === 0) yield; const cel = lote.pegar(id, k);
        if (!cel || cel.f == null || (id === abaId && foram.has(k))) continue; yield;
        const novo = reescrever(cel.f, (a) => mapearRefs(a, (r) => {
          const abaR = r.aba == null ? c.abas[id].nome : r.aba;
          if (abaR.toLowerCase() !== nomeOrig.toLowerCase()) return r;
          if (r.t === 'ref' && r.l >= clip.f.l1 && r.l <= clip.f.l2 && r.c >= clip.f.c1 && r.c <= clip.f.c2) {
            return { ...r, l: r.l + dl, c: r.c + dc, aba: clip.abaId !== abaId ? nomeDest : r.aba };
          }
          if (r.t === 'area' && r.tipo === 'cel' && r.l1 >= clip.f.l1 && r.l2 <= clip.f.l2 && r.c1 >= clip.f.c1 && r.c2 <= clip.f.c2) {
            return { ...r, l1: r.l1 + dl, l2: r.l2 + dl, c1: r.c1 + dc, c2: r.c2 + dc, aba: clip.abaId !== abaId ? nomeDest : r.aba };
          }
          return r;
        }));
        if (novo !== cel.f) lote.por(id, k, { ...cel, f: novo });
      }
    }
  }
  if (transpor) return { lote, area: { l1: l0, c1: c0, l2: Math.min(MAX_LIN - 1, l0 + C - 1), c2: Math.min(MAX_COL - 1, c0 + L - 1) } };
  return { lote, area: { l1: l0, c1: c0, l2: Math.min(MAX_LIN - 1, l0 + L * repL - 1), c2: Math.min(MAX_COL - 1, c0 + C * repC - 1) } };
}

/* ---------------- inserir e excluir linhas e colunas ---------------- */

/** n > 0 insere, n < 0 exclui, a partir do índice i. eixo 'l' ou 'c'. Ajusta fórmulas de todas as abas. */
/** v0.6.316: exclui várias linhas (ou colunas) separadas de uma vez. grupos: [[de, até]] em ordem. Devolve o conteúdo novo. */
export function excluirGrupos(c, abaId, eixo, grupos) { let e = { conteudo: c }; for (let k = grupos.length - 1; k >= 0; k--) e = aplicarDiff(e, criarDiff(e, estrutura(e.conteudo, abaId, eixo, grupos[k][0], -(grupos[k][1] - grupos[k][0] + 1)))); return e.conteudo; }
export const estrutura = (c, abaId, eixo, i, n) => tudo(passosEstrutura(c, abaId, eixo, i, n));
/** v0.6.249: a mesma conta em pedaços (nucleo/tarefa.js), para a planilha gigante */
export function* passosEstrutura(c, abaId, eixo, i, n, guardar = false) {
  const exclui = n < 0, k = Math.abs(n);
  const aba = c.abas[abaId];
  const nomeAba = aba.nome;
  const mud = {};
  const move = (x) => (exclui ? (x >= i && x < i + k ? null : x >= i + k ? x - k : x) : x >= i ? x + k : x);
  /* 1) células da aba, com as fórmulas (v0.6.241: numa passada só, andarCelulas.js) */
  const ajustaAbaMin = (f, idDaFormula) => reescrever(f, (a) => ajustarEstrutura(a, { abaAlvo: nomeAba, abaDaFormula: c.abas[idDaFormula].nome, eixo, i, n }));
  const cel = yield* andarCelulas(aba.cel, eixo, i, n, nomeAba, (f) => ajustaAbaMin(f, abaId), guardar && eixo === 'l');
  mud[`conteudo.abas.${abaId}.cel`] = cel; indiceDeslocado(aba.cel, cel, eixo, i, n); /* v0.6.175 */
  /* 2) fórmulas das outras abas */
  for (const id of c.ordem) {
    if (id === abaId) continue;
    const de = c.abas[id].cel; let cel2 = null, q = 0; yield;
    for (const ch in de) {
      if (++q % 20000 === 0) yield;
      const x = de[ch];
      if (x.f == null || !x.f.includes('!')) continue;
      const nf = andarDeFora(x.f, eixo, i, n, nomeAba, (f) => ajustaAbaMin(f, id));
      if (nf !== x.f) { if (!cel2) cel2 = { ...de }; cel2[ch] = { ...x, f: nf }; }
    }
    if (cel2) mud[`conteudo.abas.${id}.cel`] = cel2;
  }
  /* 3) tamanhos, ocultas, mescladas e congelamento */
  const mapaIdx = (obj) => {
    if (!obj) return obj;
    const out = {};
    const max = eixo === 'l' ? MAX_LIN : MAX_COL, fim = obj[max - 1]; /* v0.6.45 (D-70): nada passa do fim do livro; escondidas até o fim continuam até o fim ao excluir */
    for (const key of Object.keys(obj)) { const v = move(+key); if (v != null && v < max) out[v] = obj[key]; } if (exclui && fim && (obj === aba.ocL || obj === aba.ocC || obj === aba.ocF)) for (let x = max - k; x < max; x++) out[x] = fim;
    return out;
  };
  if (eixo === 'l') {
    if (aba.alt) mud[`conteudo.abas.${abaId}.alt`] = mapaIdx(aba.alt);
    if (aba.ocL) mud[`conteudo.abas.${abaId}.ocL`] = mapaIdx(aba.ocL);
    if (aba.ocF) mud[`conteudo.abas.${abaId}.ocF`] = mapaIdx(aba.ocF);
    if (aba.estL) mud[`conteudo.abas.${abaId}.estL`] = mapaIdx(aba.estL); /* v0.6.14 (D-47) */
    if (aba.grpL) mud[`conteudo.abas.${abaId}.grpL`] = mapaIdx(aba.grpL); /* v0.6.37: grupos andam junto */
    if (aba.grpFL) mud[`conteudo.abas.${abaId}.grpFL`] = mapaIdx(aba.grpFL);
  } else {
    if (aba.larg) mud[`conteudo.abas.${abaId}.larg`] = mapaIdx(aba.larg);
    if (aba.ocC) mud[`conteudo.abas.${abaId}.ocC`] = mapaIdx(aba.ocC);
    if (aba.grpC) mud[`conteudo.abas.${abaId}.grpC`] = mapaIdx(aba.grpC); /* v0.6.37 */
    if (aba.grpFC) mud[`conteudo.abas.${abaId}.grpFC`] = mapaIdx(aba.grpFC);
    /* v0.6.11 (D-23): "ocultas até o fim da aba" anda junto com as colunas */
    if (Number.isInteger(aba.ocCFim)) { const v = move(aba.ocCFim); mud[`conteudo.abas.${abaId}.ocCFim`] = v == null ? undefined : v; }
    if (Number.isInteger(aba.ocCFimAte)) { const v = move(aba.ocCFimAte); mud[`conteudo.abas.${abaId}.ocCFimAte`] = v == null || v >= MAX_COL - 1 ? undefined : v; } /* v0.6.14 (D-52) */
    if (aba.zeros) mud[`conteudo.abas.${abaId}.zeros`] = mapaIdx(aba.zeros);
    /* v0.6.14 (D-47): estilo da coluna inteira anda junto; o "até o fim" começa onde a exclusão parou */
    if (aba.estC) mud[`conteudo.abas.${abaId}.estC`] = mapaIdx(aba.estC);
    if (aba.estCFim) { const v = move(aba.estCFim.c); mud[`conteudo.abas.${abaId}.estCFim`] = { ...aba.estCFim, c: v == null ? i : v }; }
  }
  if (aba.fil) mud[`conteudo.abas.${abaId}.fil`] = moverFiltro(aba.fil, eixo, move);
  if (aba.filA) { const f = moverFiltro({ fx: aba.filA, cr: {} }, eixo, move); mud[`conteudo.abas.${abaId}.filA`] = f ? f.fx : undefined; } /* v0.6.331: a área do Filtro Avançado */
  if (aba.modosP || aba.modoPad || aba.modos) for (const [k, v] of Object.entries(moverModos(aba, eixo, move))) mud[`conteudo.abas.${abaId}.${k}`] = v; /* v0.6.340 */
  if (aba.mesc && aba.mesc.length) {
    const nova = [];
    for (const m of mescladas(aba)) {
      let { l1, l2, c1, c2 } = m;
      const [a, b] = eixo === 'l' ? [l1, l2] : [c1, c2];
      let na, nb;
      if (!exclui) { na = a >= i ? a + k : a; nb = b >= i ? b + k : b; }
      else { na = a < i ? a : a >= i + k ? a - k : i; nb = b < i ? b : b >= i + k ? b - k : i - 1; }
      if (nb < na || (eixo === 'l' ? (nb === na && c1 === c2) : (nb === na && l1 === l2))) continue;
      if (eixo === 'l') { l1 = na; l2 = nb; } else { c1 = na; c2 = nb; }
      nova.push(textoFaixa({ l1, c1, l2, c2 }));
    }
    mud[`conteudo.abas.${abaId}.mesc`] = nova;
  }
  /* 3a2) v0.6.6: as tabelas do Excel desta aba crescem/encolhem com as linhas e colunas (como as mescladas) */
  if (c.tabelas && Object.values(c.tabelas).some((t) => t && t.aba === abaId)) {
    const nt = {};
    let mexeu = false;
    for (const [kt, t] of Object.entries(c.tabelas)) {
      if (!t || t.aba !== abaId) { nt[kt] = t; continue; }
      const [a, b] = eixo === 'l' ? [t.l1, t.l2] : [t.c1, t.c2];
      let na, nb;
      if (!exclui) { na = a >= i ? a + k : a; nb = b >= i ? b + k : b; }
      else { na = a < i ? a : a >= i + k ? a - k : i; nb = b < i ? b : b >= i + k ? b - k : i - 1; }
      if (na === a && nb === b) { nt[kt] = t; continue; }
      mexeu = true;
      if (nb < na + (eixo === 'l' && t.cab ? 1 : 0)) continue; // a tabela inteira saiu
      const nova = eixo === 'l' ? { ...t, l1: na, l2: nb } : { ...(t.fil ? (({ fcx: _x, ...r }) => r)(t) : t), c1: na, c2: nb, ...(t.fil ? { fil: moverColunasDoFiltro(t.fil, move) } : {}) }; /* v0.6.40 (T2): os critérios do filtro da tabela mudam de coluna junto (o fcx cru, pela posição, sai) */
      if (eixo === 'c' && Array.isArray(t.cols)) nova.cols = undefined; // os títulos são relidos das células ao salvar
      if (eixo === 'c' && !exclui && t.cab && a < i && b >= i) titularColunasNovas(cel, t.l1, na, nb, i, k); /* v0.6.61 (V56-03): Coluna1, Coluna2... (tituloColuna.js) */
      nt[kt] = nova;
    }
    if (mexeu) mud['conteudo.tabelas'] = nt;
  }
  /* 3a3) v0.6.226: a lista de origem das tabelas dinâmicas acompanha as linhas e colunas */
  for (const id of c.ordem) {
    const anda = (d) => { const s = d && d.src; if (!s || s.k != null || s.aba !== abaId) return d; const f = moverFaixa({ l1: s.l1, c1: s.c1, l2: s.l2, c2: s.c2 }, eixo, i, n); return f && (f.l1 !== s.l1 || f.c1 !== s.c1 || f.l2 !== s.l2 || f.c2 !== s.c2) ? { ...d, src: { ...s, ...f } } : d; };
    const d = c.abas[id].din, nd = anda(d); if (nd !== d) mud[`conteudo.abas.${id}.din`] = nd;
    const ds = c.abas[id].dins, nds = ds && ds.map(anda); if (ds && nds.some((x, j) => x !== ds[j])) mud[`conteudo.abas.${id}.dins`] = nds; /* v0.6.233: as outras da mesma aba */
  }
  /* v0.6.227: o resumo anda inteiro quando as linhas ou colunas entram ou saem antes dele (o que veio do Excel e está diferente do daqui, não) */
  { const xls = [], andar = (d) => {
      const a = d && d.area, ini = a && (eixo === 'l' ? a.l1 : a.c1); if (!a || (d.xl && !d.xl.igual) || !(exclui ? i + k <= ini : i <= ini && ini > 0)) return d;
      const s = exclui ? -k : k, l = eixo === 'l' ? s : 0, cc = eixo === 'l' ? 0 : s, { xl, ...r } = d, larg = {};
      for (const [kk, w] of Object.entries(d.larg || {})) larg[+kk + cc] = w;
      if (xl) xls.push(xl.p);
      return { ...r, larg, em: { l: a.l1 + l, c: a.c1 + cc }, area: { l1: a.l1 + l, c1: a.c1 + cc, l2: a.l2 + l, c2: a.c2 + cc }, ...(d.graf ? { graf: { ...d.graf, l1: d.graf.l1 + l, c1: d.graf.c1 + cc, l2: d.graf.l2 + l, c2: d.graf.c2 + cc, ...(d.graf.pl ? { pl: d.graf.pl.map((x) => x + l) } : {}), ...(d.graf.pc ? { pc: d.graf.pc.map((x) => x + cc) } : {}) } } : {}) };
    };
    const p1 = `conteudo.abas.${abaId}.din`, p2 = `conteudo.abas.${abaId}.dins`, d1 = mud[p1] || aba.din, n1 = andar(d1), l2 = mud[p2] || aba.dins, n2 = l2 && l2.map(andar); /* v0.6.233: e as outras da mesma aba */
    if (n1 !== d1) mud[p1] = n1; if (l2 && n2.some((x, j) => x !== l2[j])) mud[p2] = n2;
    if (xls.length) mud[`conteudo.abas.${abaId}.dinX`] = [...(aba.dinX || []), ...xls]; }
  /* 3b) objetos sobre a grade (assinatura) descem/sobem junto com a célula em que estão presos */
  if (aba.objs && aba.objs.length) {
    const med = eixo === 'l' ? { ...eixoTam(aba.alt, aba.ocL, altPadrao(aba), MAX_LIN), padrao: altPadrao(aba) } : { ...eixoTam(aba.larg, aba.ocC, largPadrao(aba), MAX_COL), padrao: largPadrao(aba) };
    mud[`conteudo.abas.${abaId}.objs`] = ajustarObjetosEstrutura(aba.objs, eixo, i, n, med);
  }
  if (aba.seg && aba.seg.length) mud[`conteudo.abas.${abaId}.seg`] = ajustarObjetosEstrutura(aba.seg.map((x) => ({ ...normalSeg(aba, x), ...(x.novo ? {} : { mexida: 1 }) })), eixo, i, n); /* v0.6.42 (S2): a segmentação anda com as células (o tamanho fica) */
  /* 3b1) v0.6.6: o texto ligado das formas (=C40) e o link "ir para a célula" acompanham as linhas/colunas desta aba
     (antes a caixa ligada mostrava a célula antiga, vazia, depois de inserir linhas acima dela) */
  for (const id of c.ordem) {
    const chaveO = `conteudo.abas.${id}.objs`;
    const lista = mud[chaveO] || c.abas[id].objs;
    if (!lista || !lista.some((o) => o.tipo === 'forma')) continue;
    let mudou = false;
    const moverRef = (ref) => {
      const f = faixasDe(ref)[0];
      if (!f) return ref;
      const nf = moverFaixa(f, eixo, i, n);
      return nf ? textoFaixas([nf]) : ref;
    };
    const nova = lista.map((o) => {
      if (o.tipo !== 'forma') return o;
      let mexeu = false;
      const partes = o.partes.map((p) => {
        let q = p;
        const lg = p.texto && p.texto.ligado;
        if (lg && lg.ref && (lg.aba || id) === abaId) { const r = moverRef(lg.ref); if (r !== lg.ref) { q = { ...q, texto: { ...q.texto, ligado: { ...lg, ref: r } } }; mexeu = true; } }
        const lk = p.link;
        if (lk && lk.aba === abaId && lk.ref) { const r = moverRef(lk.ref); if (r !== lk.ref) { q = { ...q, link: { ...lk, ref: r } }; mexeu = true; } }
        return q;
      });
      if (!mexeu) return o;
      mudou = true;
      return { ...o, partes };
    });
    if (mudou) mud[chaveO] = nova;
  }
  /** o gráfico g (de um objeto ou de uma peça do painel da aba idDono) com as faixas que caem nesta aba mudadas */
  const moverG = (g0, idDono) => {
    if (g0.t === 'excel' && g0.plano) {
      /* v0.6.1: gráfico que veio do Excel: cada referência das séries acompanha; v0.6.6: também o título ligado e os rótulos das células */
      let mexeu = false;
      const plano = JSON.parse(JSON.stringify(g0.plano));
      for (const r of refsDoPlano(plano)) {
        if (!r || (r.aba || idDono) !== abaId) continue;
        const fs = faixasDe(r.fx).map((f) => moverFaixa(f, eixo, i, n)).filter(Boolean);
        const nfx = fs.length ? textoFaixas(fs) : r.fx;
        if (nfx !== r.fx) { r.fx = nfx; mexeu = true; }
      }
      return mexeu ? { ...g0, plano } : g0;
    }
    if (g0.t === 'cx' && g0.cx) {
      /* v0.6.247 (D-115): o gráfico novo do Excel (Cascata, Funil, Mapa de Árvore...) também acompanha; antes ficava lendo as células antigas */
      let mexeu = false; const cx = JSON.parse(JSON.stringify(g0.cx));
      for (const r of [...dimsDoCx(cx).map((d) => d.r), cx.rs, ...(cx.mais || []).map((m) => m.rs)]) { if (!r || (r.aba || idDono) !== abaId) continue; const fs = faixasDe(r.fx).map((f) => moverFaixa(f, eixo, i, n)).filter(Boolean), nfx = fs.length ? textoFaixas(fs) : r.fx; if (nfx !== r.fx) { r.fx = nfx; mexeu = true; } }
      return mexeu ? { ...g0, cx } : g0;
    }
    if (!g0.dados || (g0.dados.aba || idDono) !== abaId) return g0;
    const fs = faixasDe(g0.dados.fx).map((f) => moverFaixa(f, eixo, i, n)).filter(Boolean);
    const fx = fs.length ? textoFaixas(fs) : g0.dados.fx;
    return fx === g0.dados.fx ? g0 : { ...g0, dados: { ...g0.dados, fx } };
  };
  /* 3b2) v0.6.0: a faixa dos dados dos gráficos (de qualquer aba) acompanha as linhas/colunas desta aba */
  for (const id of c.ordem) {
    const chaveO = `conteudo.abas.${id}.objs`;
    const lista = mud[chaveO] || c.abas[id].objs;
    if (!lista || !lista.some((o) => o.tipo === 'grafico')) continue;
    let mudou = false;
    const nova = lista.map((o) => {
      if (o.tipo !== 'grafico') return o;
      const g = moverG(o.g, id);
      if (g === o.g) return o;
      mudou = true;
      return { ...o, g };
    });
    if (mudou) mud[chaveO] = nova;
  }
  /* 3b3) v0.6.7: painéis: as contas dos números, as tabelas e os gráficos acompanham as linhas/colunas desta aba */
  for (const id of c.ordem) {
    const A = c.abas[id];
    if (!A.painel || !Array.isArray(A.painel.pecas)) continue;
    let pn = reescreverContas(A.painel, (f) => ajustaAbaMin(f, id));
    pn = moverTabelas(pn, abaId, (f) => moverFaixa(f, eixo, i, n));
    let mexeu = pn !== A.painel;
    const pecas = pn.pecas.map((q) => { if (q.t !== 'grafico') return q; const g = moverG(q.g, id); if (g === q.g) return q; mexeu = true; return { ...q, g }; });
    if (mexeu) mud[`conteudo.abas.${id}.painel`] = { ...pn, pecas };
  }
  if (aba.imp) { const v = moverImp(aba.imp, eixo, i, n); if (v !== aba.imp) mud[`conteudo.abas.${abaId}.imp`] = v; } /* v0.6.292 */
  { const mm = moverMinis(c, abaId, eixo, i, n); for (const id of Object.keys(mm)) mud[`conteudo.abas.${id}.mini`] = mm[id]; } /* v0.6.231 */
  if (aba.cen) { const l = aba.cen.map((s) => { const cel = {}; for (const [k, v] of Object.entries(s.cel)) { const p = lerChave(k), q = p && moverFaixa({ l1: p.l, l2: p.l, c1: p.c, c2: p.c }, eixo, i, n); if (q) cel[chave(q.l1, q.c1)] = v; } return { ...s, cel }; }).filter((s) => Object.keys(s.cel).length); mud[`conteudo.abas.${abaId}.cen`] = l.length ? l : undefined; } /* v0.6.239 */
  if (aba.inter) { const v = moverIntervalos(aba.inter, eixo, i, n); if (!v || v.some((q, j) => q !== aba.inter[j]) || v.length !== aba.inter.length) mud[`conteudo.abas.${abaId}.inter`] = v; } /* v0.6.240 */
  if (aba.insp) { const v = aba.insp.map((k) => { const p = lerChave(k), q = moverFaixa({ l1: p.l, l2: p.l, c1: p.c, c2: p.c }, eixo, i, n); return q ? chave(q.l1, q.c1) : null; }).filter(Boolean); mud[`conteudo.abas.${abaId}.insp`] = v.length ? v : undefined; }
  /* 3c) v0.5.1: faixas da validação, da formatação condicional e dos comentários acompanham as linhas/colunas; as fórmulas das regras também */
  const mr = moverRegras(aba, eixo, i, n);
  for (const kk of Object.keys(mr)) mud[`conteudo.abas.${abaId}.${kk}`] = mr[kk];
  for (const id of c.ordem) {
    for (const campo of ['val', 'cf']) {
      const lista = id === abaId && campo in mr ? mr[campo] : c.abas[id][campo];
      if (!lista || !lista.length) continue;
      let mudou = false;
      const nova = lista.map((r) => {
        let x = r;
        for (const fk of ['f1', 'f2']) {
          const f = r[fk];
          if (!f || (id !== abaId && !f.includes('!')) || (campo === 'val' && r.t === 'list' && f[0] === '"')) continue;
          let nf = f;
          try { nf = ajustaAbaMin(f, id); } catch { nf = f; }
          if (nf !== f) { if (x === r) x = { ...r }; x[fk] = nf; mudou = true; }
        }
        return x;
      });
      if (mudou) mud[`conteudo.abas.${id}.${campo}`] = nova;
    }
  }
  /* 4) nomes definidos que apontam para a aba */
  const nomes = { ...c.nomes };
  let nomesMudaram = false;
  for (const [key, def] of Object.entries(c.nomes || {})) {
    const nr = reescrever(def.ref, (a) => ajustarEstrutura(a, { abaAlvo: nomeAba, abaDaFormula: null, eixo, i, n }));
    if (nr !== def.ref) { nomes[key] = { ...def, ref: nr }; nomesMudaram = true; }
  }
  if (nomesMudaram) mud['conteudo.nomes'] = nomes;
  ESTRUTURAS.set(mud, { abaId, eixo, i, n }); return mud;
}

/* ---------------- abas ---------------- */

export function novaAba(c, depoisDe) {
  let n = c.ordem.length + 1;
  const usados = new Set(c.ordem.map((id) => c.abas[id].nome.toLowerCase()));
  while (usados.has(('Planilha' + n).toLowerCase())) n++;
  const id = 'a' + c.seq;
  const ordem = [...c.ordem];
  const pos = depoisDe ? ordem.indexOf(depoisDe) + 1 : ordem.length;
  ordem.splice(pos, 0, id);
  return { id, mud: { [`conteudo.abas.${id}`]: abaVazia(id, 'Planilha' + n), 'conteudo.ordem': ordem, 'conteudo.seq': c.seq + 1 } };
}

/** Renomear a aba troca o nome em todas as fórmulas e nomes (como o Excel). */
export function renomearAba(c, abaId, novo) {
  const velho = c.abas[abaId].nome;
  const mud = { [`conteudo.abas.${abaId}.nome`]: novo };
  for (const id of c.ordem) {
    const aba = c.abas[id];
    const cel = { ...aba.cel };
    let mudou = false;
    for (const ch of Object.keys(cel)) {
      const x = cel[ch];
      if (x.f == null || !x.f.includes('!')) continue;
      const nf = reescrever(x.f, (a) => renomearAbaNaArvore(a, velho, novo));
      if (nf !== x.f) { cel[ch] = { ...x, f: nf }; mudou = true; }
    }
    if (mudou) mud[`conteudo.abas.${id}.cel`] = cel;
    /* v0.6.7: as contas dos números do painel */
    if (aba.painel && Array.isArray(aba.painel.pecas)) { const pn = reescreverContas(aba.painel, (f) => reescrever(f, (a) => renomearAbaNaArvore(a, velho, novo))); if (pn !== aba.painel) mud[`conteudo.abas.${id}.painel`] = pn; }
    /* v0.6.1 (Grok): a fonte da lista suspensa e as regras de cor que apontam para a aba renomeada acompanham */
    for (const campo of ['val', 'cf']) {
      const lista = aba[campo];
      if (!lista || !lista.length) continue;
      let mexeu = false;
      const nova = lista.map((r) => {
        const o = { ...r };
        for (const k of ['f1', 'f2']) {
          if (typeof r[k] !== 'string' || !r[k].includes('!')) continue;
          try { const nf = reescrever(r[k], (a) => renomearAbaNaArvore(a, velho, novo)); if (nf !== r[k]) { o[k] = nf; mexeu = true; } } catch { /* fica */ }
        }
        return o;
      });
      if (mexeu) mud[`conteudo.abas.${id}.${campo}`] = nova;
    }
  }
  const nomes = {};
  let nm = false;
  for (const [k, d] of Object.entries(c.nomes || {})) {
    const r = reescrever(d.ref, (a) => renomearAbaNaArvore(a, velho, novo));
    nomes[k] = r !== d.ref ? { ...d, ref: r } : d;
    if (r !== d.ref) nm = true;
  }
  if (nm) mud['conteudo.nomes'] = nomes;
  return mud;
}

/** Excluir a aba: quem apontava para ela passa a mostrar #REF! (como o Excel). */
export function excluirAba(c, abaId) {
  const nome = c.abas[abaId].nome, nomesAntes = c.ordem.map((id) => c.abas[id].nome);
  const mud = { [`conteudo.abas.${abaId}`]: undefined, 'conteudo.ordem': c.ordem.filter((x) => x !== abaId) };
  { const l = Object.entries(c.nomes || {}), fica = l.filter(([k]) => !k.endsWith('@' + abaId)); if (fica.length < l.length) mud['conteudo.nomes'] = Object.fromEntries(fica); } /* v0.6.292: o nome que só valia nela sai junto */
  for (const id of c.ordem) {
    if (id === abaId) continue;
    const aba = c.abas[id];
    const cel = { ...aba.cel };
    let mudou = false;
    for (const ch of Object.keys(cel)) {
      const x = cel[ch];
      if (x.f == null || !x.f.includes('!')) continue;
      const nf = reescrever(x.f, (a) => excluirAbaNaArvore(a, nome, nomesAntes));
      if (nf !== x.f) { cel[ch] = { ...x, f: nf }; mudou = true; }
    }
    if (mudou) mud[`conteudo.abas.${id}.cel`] = cel;
    { const perde = (ref, d) => d && !d.xl && ((d.ocu && d.ocu.length) || (d.per && d.per.length)) && (c.abas[abaId].seg || []).some((s) => s.din === ref || (s.tb && s.tb.includes(ref))) ? { ...d, ocu: undefined, per: undefined } : d; if (perde(id, aba.din) !== aba.din) mud[`conteudo.abas.${id}.din`] = perde(id, aba.din); const ds = aba.dins, nds = ds && ds.map((d) => perde(`${id}~${d.k}`, d)); if (ds && nds.some((x, j) => x !== ds[j])) mud[`conteudo.abas.${id}.dins`] = nds; } /* v0.6.228: os botões saíram com a aba; o filtro que só eles faziam também (o resumo se refaz ao abrir) */
    if (aba.mini && Object.values(aba.mini).some((m) => m.a === abaId)) { const v = Object.fromEntries(Object.entries(aba.mini).filter(([, m]) => m.a !== abaId)); mud[`conteudo.abas.${id}.mini`] = Object.keys(v).length ? v : undefined; } /* v0.6.231 */
    if (aba.painel && Array.isArray(aba.painel.pecas)) { const pn = reescreverContas(aba.painel, (f) => reescrever(f, (a) => excluirAbaNaArvore(a, nome, nomesAntes))); if (pn !== aba.painel) mud[`conteudo.abas.${id}.painel`] = pn; }
  }
  return mud;
}

export function duplicarAba(c, abaId) {
  const orig = c.abas[abaId];
  const usados = new Set(c.ordem.map((id) => c.abas[id].nome.toLowerCase()));
  let n = 2;
  const base = orig.nome.replace(/ \(\d+\)$/, '').slice(0, 25);
  while (usados.has(`${base} (${n})`.toLowerCase())) n++;
  const id = 'a' + c.seq;
  const ordem = [...c.ordem];
  ordem.splice(ordem.indexOf(abaId) + 1, 0, id);
  const copia = JSON.parse(JSON.stringify(orig));
  copia.id = id; copia.nome = `${base} (${n})`;
  for (const d of [copia.din, ...(copia.dins || [])]) if (d) { delete d.xl; delete d.ocu; delete d.per; /* a cópia não leva os botões: o filtro só deles também não */ } delete copia.dinX; delete copia.dinNao; /* v0.6.227 */
  delete copia.org; delete copia.seg; delete copia.segFora; /* v0.6.13 (D-29): a cópia não leva as partes do original (a tabela dinâmica e as segmentações ficam com a aba de origem; v0.6.44: também no app) */
  const locais = Object.entries(c.nomes || {}).filter(([, n]) => n && n.loc === abaId), troca = (r) => reescrever(r, (a) => renomearAbaNaArvore(a, orig.nome, copia.nome)); /* v0.6.292: a cópia leva os nomes que só valem na aba, apontando para ela (como o Excel) */
  return { id, mud: { [`conteudo.abas.${id}`]: copia, 'conteudo.ordem': ordem, 'conteudo.seq': c.seq + 1, ...(locais.length ? { 'conteudo.nomes': { ...c.nomes, ...Object.fromEntries(locais.map(([k, n]) => [k.replace(/@.*$/, '') + '@' + id, { ...n, ref: troca(n.ref), loc: id }])) } } : {}) } };
}

export function moverAba(c, abaId, delta) {
  const ordem = [...c.ordem];
  const i = ordem.indexOf(abaId);
  const j = Math.max(0, Math.min(ordem.length - 1, i + delta));
  if (i === j) return null;
  ordem.splice(i, 1);
  ordem.splice(j, 0, abaId);
  return { 'conteudo.ordem': ordem };
}

/** v0.6.292: a área de impressão, as quebras de página e os títulos que repetem acompanham as linhas e colunas (como no Excel). */
export function moverImp(imp0, eixo, i, n) {
  const imp = normalizarImp(imp0), out = { ...imp }, k = eixo === 'l' ? 'qL' : 'qC', t = eixo === 'l' ? 'titLin' : 'titCol';
  const fs = imp.area ? lerAreas(imp.area) : null;
  if (fs && fs.length) out.area = fs.map((f) => moverFaixa(f, eixo, i, n)).filter(Boolean).map((f) => textoFaixa(f)).join(';');
  out[k] = imp[k].map((q) => (q < i ? q : n > 0 ? q + n : q > i - n - 1 ? q + n : 0)).filter((q) => q > 0);
  const r = lerIntervalo(imp[t], eixo); if (r) { const f = moverFaixa(eixo === 'l' ? { l1: r.a, l2: r.b, c1: 0, c2: 0 } : { l1: 0, l2: 0, c1: r.a, c2: r.b }, eixo, i, n); out[t] = !f ? '' : eixo === 'l' ? `${f.l1 + 1}:${f.l2 + 1}` : `${letraCol(f.c1)}:${letraCol(f.c2)}`; }
  return JSON.stringify(normalizarImp(out)) === JSON.stringify(imp) ? imp0 : impParaGuardar(out);
}

/* ---------------- nomes definidos (PL16) ---------------- */

export function definirNome(c, nome, refTexto, k = nome.toLowerCase()) {
  const v = (c.nomes || {})[k]; return { 'conteudo.nomes': { ...c.nomes, [k]: { n: nome, ref: refTexto, ...(v && v.loc ? { loc: v.loc } : {}) } } }; /* inteiro: nome com ponto (Meta.Cloro) não pode virar caminho (D-203) */
}

/** v0.6.292: a chave de um nome da lista: 'nome', ou 'nome@aba' quando ele só vale numa aba e há outro igual. */
export const chaveDoNome = (c, def) => Object.keys(c.nomes || {}).find((k) => c.nomes[k] === def) || String(def.n).toLowerCase();

/** Renomear troca em todas as fórmulas de uma vez ("renomear símbolo"). kv = chaveDoNome: o que só vale numa aba troca só nela. */
export function renomearNome(c, velho, novo, kv = velho.toLowerCase()) {
  const soEm = kv.includes('@') ? kv.slice(kv.indexOf('@') + 1) : '';
  const def = c.nomes[kv];
  const nomes = { ...c.nomes };
  delete nomes[kv];
  nomes[novo.toLowerCase() + (soEm ? '@' + soEm : '')] = { ...def, n: novo };
  const mud = { 'conteudo.nomes': nomes };
  const rx = new RegExp('(^|[^\\wÀ-ÿ.])' + velho.replace(/[.\\]/g, '\\$&') + '(?![\\wÀ-ÿ.(!])', 'i');
  for (const id of c.ordem) {
    if (soEm ? id !== soEm : c.nomes[kv + '@' + id]) continue; /* na aba que tem o próprio nome, é ele que vale */
    const aba = c.abas[id];
    const cel = { ...aba.cel };
    let mudou = false;
    for (const ch of Object.keys(cel)) {
      const x = cel[ch];
      if (x.f == null || !rx.test(x.f)) continue;
      const nf = reescrever(x.f, (a) => renomearNomeNaArvore(a, velho, novo));
      if (nf !== x.f) { cel[ch] = { ...x, f: nf }; mudou = true; }
    }
    if (mudou) mud[`conteudo.abas.${id}.cel`] = cel;
  }
  return mud;
}

export function excluirNome(c, nome, k = nome.toLowerCase()) {
  const nomes = { ...c.nomes };
  delete nomes[k];
  return { 'conteudo.nomes': nomes };
}

/** Texto da referência absoluta para um nome: 'Planilha1'!$B$2:$B$9 */
export function refAbsoluta(c, abaId, f) {
  const nome = c.abas[abaId].nome;
  const a = { t: f.l1 === f.l2 && f.c1 === f.c2 ? 'ref' : 'area', tipo: 'cel', aba: nome, l: f.l1, c: f.c1, al: true, ac: true, l1: f.l1, c1: f.c1, l2: f.l2, c2: f.c2, al1: true, ac1: true, al2: true, ac2: true };
  return escrever(a, 'en');
}

/* ---------------- mesclar ---------------- */
export function mesclar(c, abaId, f, centralizar = true) { /* v0.6.176: Mesclar Células não centraliza */
  const aba = c.abas[abaId];
  const lista = mescladas(aba).filter((m) => m.l2 < f.l1 || m.l1 > f.l2 || m.c2 < f.c1 || m.c1 > f.c2);
  const lote = new Lote(c);
  /* fica só o valor da primeira célula (como o Excel avisa) */
  for (const [l, cc] of celulasDaFaixa(f)) {
    if (l === f.l1 && cc === f.c1) continue;
    const k = chave(l, cc);
    const cel = aba.cel[k];
    if (cel && (cel.v !== undefined || cel.f != null)) { const { v, f: ff, ...r } = cel; lote.por(abaId, k, r); }
  }
  if (centralizar) mudarEstilo(c, abaId, [{ l1: f.l1, c1: f.c1, l2: f.l1, c2: f.c1 }], (e) => ({ ...e, al: 'c', av: e.av || 'm' }), lote);
  lote.outras[`conteudo.abas.${abaId}.mesc`] = [...lista.map((m) => m.t), textoFaixa(f)];
  return lote;
}
export function desmesclar(c, abaId, f) {
  const aba = c.abas[abaId];
  const lista = mescladas(aba).filter((m) => m.l2 < f.l1 || m.l1 > f.l2 || m.c2 < f.c1 || m.c1 > f.c2);
  return { [`conteudo.abas.${abaId}.mesc`]: lista.map((m) => m.t) };
}
export function perdeValoresAoMesclar(c, abaId, f) {
  const aba = c.abas[abaId];
  for (const [l, cc] of celulasDaFaixa(f)) {
    if (l === f.l1 && cc === f.c1) continue;
    const cel = aba.cel[chave(l, cc)];
    if (cel && (cel.v !== undefined || cel.f != null)) return true;
  }
  return false;
}

/**
 * v0.6.9 — quais colunas (ou linhas) mudam de tamanho quando se arrasta a divisa de uma delas.
 * Como no Excel: se a arrastada faz parte de uma seleção de colunas (ou linhas) INTEIRAS, todas mudam juntas;
 * fora da seleção, muda só ela. O limite evita um passo gigante ao selecionar a planilha toda.
 */
export function inteirasSelecionadas(faixas, qual, k, { maxLin, maxCol, limite = 500 } = {}) {
  const dentro = new Set();
  for (const f of faixas || []) {
    const l1 = Math.min(f.l1, f.l2), l2 = Math.max(f.l1, f.l2);
    const c1 = Math.min(f.c1, f.c2), c2 = Math.max(f.c1, f.c2);
    const inteira = qual === 'col' ? l1 === 0 && l2 >= maxLin - 1 : c1 === 0 && c2 >= maxCol - 1;
    if (!inteira) continue;
    const de = qual === 'col' ? c1 : l1, ate = qual === 'col' ? c2 : l2;
    for (let i = de; i <= ate; i++) { dentro.add(i); if (dentro.size > limite) break; }
  }
  if (!dentro.has(k)) return [k];
  return [...dentro].sort((a, b) => a - b).slice(0, limite);
}

export { paraMostrar, lerGuardada, letraCol, normalFaixa };
