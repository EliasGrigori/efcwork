/* Vértice Docs v0.6.226 (0.8.23) — Tabela dinâmica: as contas, sem tela (a tela fica em dinamicaUi.jsx).
   aba.din = {
     src: { k } (tabela do livro; guarda também ult = última área) ou { aba, l1, c1, l2, c2 } (lista comum, com os títulos em l1),
     fil: [{ n, fora }], col e lin: [{ n, ord, fora, fech }], val: [{ n, fn, nf }],   (n = título da coluna na lista)
       ord: 'az' (padrão), 'za', 'maior', 'menor' (pelo primeiro campo de Valores); fora: chaves dos itens escondidos; fech: grupos fechados
     op: { gl, gc, sub } (total geral das linhas, das colunas e subtotais; ligados por padrão),
     area (onde o resumo está agora), larg (larguras postas sozinhas), tit (títulos vistos na última conta)
   }
   O resumo é gravado como células comuns: gráfico, fórmula, impressão e PDF usam como qualquer outra célula.
   Regras do Excel: linhas escondidas por filtro na lista entram; maiúscula e minúscula contam igual; total e subtotal são
   refeitos a partir das linhas (a média do total é a média de todas as linhas, não a média das médias). */
import { chave, letraCol, normalFaixa, lerEndereco, nomeAbaNaFormula, textoFaixa, MAX_COL } from './ref.js';
import { ehErro } from './valores.js';
import { formatar, ehFormatoData } from './formato.js';
import { estiloDe, abaVazia } from './modelo.js';
import { Lote } from './operacoes.js';
import { compararOrdem, tipoDeOrdem } from './dados.js';
import { tabelaEm, linhasDeDados } from './tabelaViva.js';
import { mesmoValor } from './dinamicaIgual.js';

export const FUNCOES_DIN = [['soma', 'Soma', 'Soma de '], ['conta', 'Contagem', 'Contagem de '], ['media', 'Média', 'Média de '], ['maior', 'Maior', 'Maior de '], ['menor', 'Menor', 'Menor de ']];
export const ORDENS_DIN = [['az', 'De A a Z (ou do menor)'], ['za', 'De Z a A (ou do maior)'], ['maior', 'Maior valor primeiro'], ['menor', 'Menor valor primeiro']];
export const ZONAS = [['fil', 'Filtros'], ['col', 'Colunas'], ['lin', 'Linhas'], ['val', 'Valores']];
export const MAX_LINHAS_DIN = 20000, MAX_COLUNAS_DIN = 400;
export const nomeDoValor = (v) => (FUNCOES_DIN.find((x) => x[0] === v.fn) || FUNCOES_DIN[0])[2] + v.n;
const lista = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === 'object' && typeof y.n === 'string') : []);
/** Completa o que faltar (arquivo antigo ou estragado não derruba a tela). */
export const arrumarDin = (d) => ({ ...d, src: d.src || {}, fil: lista(d.fil), col: lista(d.col), lin: lista(d.lin), val: lista(d.val), op: d.op && typeof d.op === 'object' ? d.op : {} });

/* ---------------- a lista de origem ---------------- */
const vazio = (v) => v == null || v === '';
const valorEm = (motor, id, l, c) => { const v = motor.valor(id, l, c); return v && typeof v === 'object' && !ehErro(v) ? null : v; };

/** Lista em volta da célula, sem limite de linhas. */
export function listaEmVolta(motor, abaId, l0, c0) {
  const tem = (l, c) => !vazio(valorEm(motor, abaId, l, c));
  const f = { l1: l0, l2: l0, c1: c0, c2: c0 };
  const linha = (l) => { for (let c = Math.max(0, f.c1 - 1); c <= f.c2 + 1; c++) if (tem(l, c)) return true; return false; };
  const coluna = (c) => { for (let l = Math.max(0, f.l1 - 1); l <= f.l2 + 1; l++) if (tem(l, c)) return true; return false; };
  for (let mudou = true; mudou;) {
    mudou = false;
    while (f.l1 > 0 && linha(f.l1 - 1)) { f.l1--; mudou = true; }
    while (linha(f.l2 + 1)) { f.l2++; mudou = true; }
    while (f.c1 > 0 && coluna(f.c1 - 1)) { f.c1--; mudou = true; }
    while (f.c2 < MAX_COL - 2 && coluna(f.c2 + 1)) { f.c2++; mudou = true; }
  }
  while (f.l1 < f.l2 && !fileira(motor, abaId, f, f.l1)) f.l1++; /* a vizinhança pode trazer uma beirada vazia */
  while (f.c1 < f.c2 && !pilha(motor, abaId, f, f.c1)) f.c1++;
  while (f.c2 > f.c1 && !pilha(motor, abaId, f, f.c2)) f.c2--;
  while (f.l2 > f.l1 && !fileira(motor, abaId, f, f.l2)) f.l2--;
  return f;
}
function fileira(motor, id, f, l) { for (let c = f.c1; c <= f.c2; c++) if (!vazio(valorEm(motor, id, l, c))) return true; return false; }
function pilha(motor, id, f, c) { for (let l = f.l1; l <= f.l2; l++) if (!vazio(valorEm(motor, id, l, c))) return true; return false; }

/** Onde está a lista agora: { id, l1 (títulos ou -1), d0, dN, c1, c2, nome, cols } ou { erro }. */
function ondeEsta(c, motor, src) {
  if (src.k != null) {
    const t = c.tabelas && c.tabelas[src.k];
    if (t && c.abas[t.aba]) { const { d0, dN } = linhasDeDados(t); return { id: t.aba, l1: t.cab ? t.l1 : -1, d0, dN, c1: t.c1, c2: t.c2, nome: 'tabela ' + t.nome, cols: t.cols, ult: { aba: t.aba, l1: t.l1, c1: t.c1, l2: t.l2, c2: t.c2 } }; }
    if (!src.ult || (t === undefined && !c.abas[src.ult.aba])) return { erro: 'A lista de origem não existe mais.' };
    src = src.ult; /* a tabela virou intervalo comum: segue lendo o mesmo lugar */
  }
  if (!c.abas[src.aba]) return { erro: 'A lista de origem não existe mais.' };
  const f = { ...src };
  if (src.cresce) while (fileira(motor, src.aba, f, f.l2 + 1)) f.l2++; /* linhas novas logo embaixo entram sozinhas (se a pessoa escolheu só um pedaço da lista, não) */
  return { id: src.aba, l1: f.l1, d0: f.l1 + 1, dN: f.l2, c1: f.c1, c2: f.c2, nome: `${c.abas[src.aba].nome}!${textoFaixa({ l1: f.l1, c1: f.c1, l2: f.l2, c2: f.c2 })}` };
}

/** Os campos da lista: { id, d0, dN, nome, ult, campos: [{ n, col, num, nf }] } ou { erro }. */
export function lerFonte(c, motor, src) {
  const o = ondeEsta(c, motor, src);
  if (o.erro) return o;
  const usados = new Set(), campos = [], aba = c.abas[o.id];
  for (let col = o.c1; col <= o.c2; col++) {
    const v = o.l1 >= 0 ? valorEm(motor, o.id, o.l1, col) : (o.cols || [])[col - o.c1];
    const cru = vazio(v) ? '' : ehErro(v) ? '' : typeof v === 'number' ? formatar(v, estiloDe(c, aba.cel[chave(o.l1, col)]).nf).t : String(v);
    const base = cru.replace(/\s+/g, ' ').trim() || 'Coluna ' + letraCol(col);
    let n = base; for (let i = 2; usados.has(n.toLowerCase()); i++) n = `${base} ${i}`;
    usados.add(n.toLowerCase());
    let cheias = 0, nums = 0, nf, quebrado = false;
    for (let l = o.d0; l <= o.dN && cheias < 2000; l++) {
      const x = valorEm(motor, o.id, l, col); if (vazio(x)) continue;
      cheias++;
      if (typeof x !== 'number') continue;
      nums++; if (!Number.isInteger(x)) quebrado = true;
      if (nf === undefined) nf = estiloDe(c, aba.cel[chave(l, col)]).nf || '';
    }
    const data = !!nf && ehFormatoData(nf);
    campos.push({ n, col, data, num: cheias > 0 && nums > cheias / 2 && !data, nf: nf && nf !== 'General' ? nf : '', quebrado });
  }
  return { id: o.id, d0: o.d0, dN: o.dN, nome: o.nome, ult: o.ult, campos, total: Math.max(0, o.dN - o.d0 + 1) };
}

/** A origem a partir da célula ou da seleção. Devolve { src } ou { erro }. */
export function origemDaCelula(c, motor, abaId, ativa, faixa) {
  const t = tabelaEm(c, abaId, ativa.l, ativa.c);
  let src;
  if (t) src = { k: t.k };
  else {
    const f = normalFaixa(faixa), so = f.l1 === f.l2 || (f.l1 === f.l2 && f.c1 === f.c2);
    const g = so ? listaEmVolta(motor, abaId, ativa.l, ativa.c) : { ...f, l2: Math.min(f.l2, listaEmVolta(motor, abaId, f.l1, f.c1).l2) };
    src = { aba: abaId, l1: g.l1, c1: g.c1, l2: g.l2, c2: g.c2 };
  }
  return conferirOrigem(c, motor, src);
}
/** "Colheitas", "Colheitas!A1:E97" ou "A1:E97" (na aba abaId). */
export function origemDoTexto(c, motor, texto, abaId) {
  const t = String(texto || '').trim().replace(/^=/, '');
  const k = Object.keys(c.tabelas || {}).find((x) => c.tabelas[x] && String(c.tabelas[x].nome).toLowerCase() === t.toLowerCase());
  if (k != null) return conferirOrigem(c, motor, { k });
  const e = lerEndereco(t);
  if (!e) return { erro: 'Digite o nome de uma tabela ou um endereço, como Colheitas!A1:E97.' };
  const id = e.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === e.aba.toLowerCase()) : abaId;
  if (!id) return { erro: `Não existe a aba "${e.aba}".` };
  return conferirOrigem(c, motor, { aba: id, l1: e.l1, c1: e.c1, l2: e.l2, c2: e.c2 });
}
function conferirOrigem(c, motor, src) {
  const id = src.k != null ? c.tabelas[src.k].aba : src.aba;
  if (c.abas[id].din && src.k == null) return { erro: 'Escolha uma lista de dados, não o resumo de outra tabela dinâmica.' };
  const o = lerFonte(c, motor, src);
  if (o.erro) return o;
  if (o.total < 1 || !fileira(motor, o.id, { c1: o.campos[0].col, c2: o.campos[o.campos.length - 1].col }, o.d0)) return { erro: 'Clique numa célula da lista (com os títulos na primeira linha e os dados embaixo) para criar a tabela dinâmica.' };
  return { src: src.k != null ? { ...src, ult: o.ult } : { ...src, ...(fileira(motor, src.aba, src, src.l2 + 1) ? {} : { cresce: 1 }) }, fonte: o };
}
export function textoDaOrigem(c, src) {
  if (src.k != null && c.tabelas && c.tabelas[src.k]) return c.tabelas[src.k].nome;
  const f = src.k != null ? src.ult : src;
  return f && c.abas[f.aba] ? `${nomeAbaNaFormula(c.abas[f.aba].nome)}!${textoFaixa({ l1: f.l1, c1: f.c1, l2: f.l2, c2: f.c2 })}` : '';
}

/** Título trocado na lista (a coluna é a mesma): o campo troca de nome junto. */
export function seguirTitulos(din, campos) {
  const antes = din.tit;
  if (!Array.isArray(antes) || antes.length !== campos.length) return din;
  const agora = new Set(campos.map((x) => x.n)), troca = new Map();
  antes.forEach((n, i) => { if (!agora.has(n) && !antes.includes(campos[i].n)) troca.set(n, campos[i].n); });
  if (!troca.size) return din;
  const f = (l) => l.map((x) => (troca.has(x.n) ? { ...x, n: troca.get(x.n) } : x));
  return { ...din, fil: f(din.fil), col: f(din.col), lin: f(din.lin), val: f(din.val) };
}

/* ---------------- itens ---------------- */
export const chaveItem = (v) => (vazio(v) ? 'v' : typeof v === 'number' ? 'n' + v : typeof v === 'boolean' ? 'b' + (v ? 1 : 0) : ehErro(v) ? 'e' + v.cod : 't' + String(v).trim().toLowerCase()) || 'v';
const textoItem = (v, nf) => (vazio(v) || (typeof v === 'string' && !v.trim()) ? '(vazio)' : typeof v === 'string' ? v.trim() : ehErro(v) ? String(v) : typeof v === 'boolean' ? (v ? 'VERDADEIRO' : 'FALSO') : formatar(v, nf || 'General').t);
const normalItem = (v) => (typeof v === 'string' && !v.trim() ? null : v);

/** Os itens de um campo, em ordem: [{ k, t }] (para a lista de marcar do filtro). */
export function itensDoCampo(c, motor, fonte, n) {
  const cp = fonte.campos.find((x) => x.n === n); if (!cp) return [];
  const m = new Map();
  for (let l = fonte.d0; l <= fonte.dN; l++) { const v = normalItem(valorEm(motor, fonte.id, l, cp.col)), k = chaveItem(v); if (!m.has(k)) m.set(k, v); }
  return [...m].sort((a, b) => compararItens(a[1], b[1], false)).map(([k, v]) => ({ k, t: textoItem(v, cp.nf) }));
}
function compararItens(a, b, desc) {
  const va = tipoDeOrdem(a) === 4, vb = tipoDeOrdem(b) === 4;
  if (va || vb) return va === vb ? 0 : va ? 1 : -1;
  const r = compararOrdem(a, b); return desc ? -r : r;
}

/* ---------------- as contas ---------------- */
const SEP = '\u0001';
const novoAc = () => ({ s: 0, n: 0, cn: 0, mx: -Infinity, mn: Infinity, er: null });
function somar(a, v) { if (vazio(v)) return; a.n++; if (ehErro(v)) { if (!a.er) a.er = v; return; } if (typeof v === 'number') { a.s += v; a.cn++; if (v > a.mx) a.mx = v; if (v < a.mn) a.mn = v; } }
const limpo = (x) => (Number.isInteger(x) ? x : +x.toPrecision(15)); /* 0,1 + 0,2 = 0,3 */
function resultado(a, fn) {
  if (!a) return undefined;
  if (fn === 'conta') return a.n;
  if (a.er) return { e: a.er.cod };
  if (fn === 'media') return a.cn ? limpo(a.s / a.cn) : undefined;
  if (fn === 'maior') return a.cn ? a.mx : undefined;
  if (fn === 'menor') return a.cn ? a.mn : undefined;
  return limpo(a.s);
}
const formatoDoValor = (v, cp) => {
  if (v.nf) return v.nf;
  if (v.fn === 'conta') return '#,##0';
  if (cp.nf) return cp.nf;
  return v.fn === 'media' || cp.quebrado ? '#,##0.00' : '#,##0';
};

/** Refaz o resumo. Devolve { cels: Map(chave → { v, tipo, nf, ind, al }), area, marcas, fonte, din (arrumado), faltam, larg } ou { erro, fonte? }. */
export function calcularDinamica(c, motor, din0) {
  let din = arrumarDin(din0);
  const fonte = lerFonte(c, motor, din.src);
  if (fonte.erro) return { erro: fonte.erro, din };
  din = seguirTitulos(din, fonte.campos);
  const cp = new Map(fonte.campos.map((x) => [x.n, x]));
  const faltam = [...new Set([...din.fil, ...din.col, ...din.lin, ...din.val].filter((x) => !cp.has(x.n)).map((x) => x.n))];
  const ha = (l) => l.filter((x) => cp.has(x.n));
  const fil = ha(din.fil), col = ha(din.col), lin = ha(din.lin), val = ha(din.val), V = val.length;
  din = { ...din, tit: fonte.campos.map((x) => x.n), src: din.src.k == null ? { ...din.src, l2: fonte.dN } : fonte.ult ? { ...din.src, ult: fonte.ult } : din.src };
  if (faltam.length && !fil.length && !col.length && !lin.length && !V) return { erro: 'Os campos usados no resumo não existem mais na lista de origem.', din, fonte };
  if (!fil.length && !col.length && !lin.length && !V) return { cels: new Map(), area: null, marcas: [], fonte, din, faltam, larg: {} };

  /* 1) uma passada pela lista */
  const eixos = [...fil, ...col, ...lin].map((f) => ({ col: cp.get(f.n).col, fora: f.fora && f.fora.length ? new Set(f.fora) : null }));
  const nF = fil.length, nC = col.length, nL = lin.length, colsV = val.map((v) => cp.get(v.n).col);
  const raizL = { f: new Map(), p: '' }, raizC = { f: new Map(), p: '' }, ac = new Map(), ks = new Array(eixos.length), vs = new Array(eixos.length);
  let nosL = 0, nosC = 0;
  linhas: for (let l = fonte.d0; l <= fonte.dN; l++) {
    for (let i = 0; i < eixos.length; i++) {
      const v = normalItem(valorEm(motor, fonte.id, l, eixos[i].col)), k = chaveItem(v);
      if (eixos[i].fora && eixos[i].fora.has(k)) continue linhas;
      ks[i] = k; vs[i] = v;
    }
    if (!eixos.length || V || nL || nC) { /* linha toda vazia no meio da lista não vira item */
      let algo = false; for (let i = 0; i < eixos.length && !algo; i++) algo = ks[i] !== 'v'; for (let j = 0; j < V && !algo; j++) algo = !vazio(valorEm(motor, fonte.id, l, colsV[j]));
      if (!algo) continue;
    }
    const pC = [raizC], pL = [raizL];
    let no = raizC;
    for (let i = 0; i < nC; i++) { const k = ks[nF + i]; let f = no.f.get(k); if (!f) { f = { k, v: vs[nF + i], f: new Map(), p: no.p + SEP + k }; no.f.set(k, f); if (++nosC > MAX_COLUNAS_DIN) return { erro: `O campo em Colunas tem itens demais (o limite é ${MAX_COLUNAS_DIN}). Passe para Linhas ou filtre antes.`, din, fonte, muitos: true }; } pC.push((no = f)); }
    no = raizL;
    for (let i = 0; i < nL; i++) { const k = ks[nF + nC + i]; let f = no.f.get(k); if (!f) { f = { k, v: vs[nF + nC + i], f: new Map(), p: no.p + SEP + k }; no.f.set(k, f); if (++nosL > MAX_LINHAS_DIN) return { erro: `O resumo passaria de ${MAX_LINHAS_DIN.toLocaleString('pt-BR')} linhas. Tire um campo de Linhas ou filtre antes.`, din, fonte, muitos: true }; } pL.push((no = f)); }
    for (const a of pL) for (const b of pC) {
      const kk = a.p + '|' + b.p; let x = ac.get(kk);
      if (!x) { x = new Array(V); for (let j = 0; j < V; j++) x[j] = novoAc(); ac.set(kk, x); }
      for (let j = 0; j < V; j++) somar(x[j], valorEm(motor, fonte.id, l, colsV[j]));
    }
  }
  const conta = (a, b, j) => { const x = ac.get(a + '|' + b); return x ? resultado(x[j], val[j].fn) : undefined; };

  /* 2) a ordem dos itens */
  const ordenar = (no, campos, d, total) => {
    const f = campos[d]; if (!f) return [];
    const itens = [...no.f.values()], ord = f.ord || 'az';
    if ((ord === 'maior' || ord === 'menor') && V) {
      const nv = (x) => { const r = total(x.p); return typeof r === 'number' ? r : null; };
      itens.sort((a, b) => { const x = nv(a), y = nv(b); return (x == null || y == null ? (x == null) - (y == null) : ord === 'maior' ? y - x : x - y) || compararItens(a.v, b.v, false); });
    } else itens.sort((a, b) => compararItens(a.v, b.v, ord === 'za'));
    return itens;
  };

  /* 3) as colunas do resumo: [{ p, rot: [texto por nível], total }] */
  const cols = [], W = Math.max(1, V), op = din.op;
  const descerC = (no, d, rot) => {
    ordenar(no, col, d, (p) => conta('', p, 0)).forEach((x, i) => {
      const r = i === 0 ? [...rot] : rot.map(() => null); r.push({ v: x.v, nf: cp.get(col[d].n).nf });
      if (d === nC - 1) cols.push({ p: x.p, rot: r });
      else { descerC(x, d + 1, r); if (op.sub !== false) cols.push({ p: x.p, rot: [...rot.map(() => null), { v: textoItem(x.v, cp.get(col[d].n).nf) + ' Total' }], total: true }); }
    });
  };
  if (nC) descerC(raizC, 0, []);
  const temV = V > 0;
  if (!nC || (op.gc !== false && temV)) cols.push({ p: '', rot: nC ? [{ v: 'Total geral' }] : [], total: !!nC, geral: true });
  if (cols.length * W + 1 > MAX_COLUNAS_DIN) return { erro: `O resumo passaria de ${MAX_COLUNAS_DIN} colunas. Tire um campo de Colunas ou filtre antes.`, din, fonte, muitos: true };

  /* 4) as células */
  const cels = new Map(), marcas = [];
  const por = (l, cc, x) => cels.set(chave(l, cc), x);
  let l = 0;
  fil.forEach((f, i) => {
    por(l, 0, { v: f.n, tipo: 'filtro' });
    let t = '(Tudo)';
    if (f.fora && f.fora.length) { const ficam = itensDoCampo(c, motor, fonte, f.n).filter((x) => !f.fora.includes(x.k)); t = ficam.length === 1 ? ficam[0].t : ficam.length ? '(Vários itens)' : '(Nenhum)'; }
    por(l, 1, { v: t, tipo: 'escolha' }); marcas.push({ t: 'filtro', l, c: 1, z: 'fil', i, on: !!(f.fora && f.fora.length) }); l++;
  });
  if (nF) l++;
  const largura = 1 + (temV || nC ? cols.length * W : 0), topo = l, nCab = nC ? 1 + nC + (V > 1 ? 1 : 0) : 1;
  for (let i = 0; i < nCab; i++) for (let cc = 0; cc < largura; cc++) por(topo + i, cc, { tipo: 'cab' });
  const rotL = lin.map((x) => x.n).join(' / '), ult = topo + nCab - 1;
  if (nC) {
    if (V === 1) por(topo, 0, { v: nomeDoValor(val[0]), tipo: 'cab' });
    por(topo, 1, { v: col.map((x) => x.n).join(' / '), tipo: 'cab' });
    marcas.push({ t: 'campo', l: topo, c: 1, z: 'col', on: col.some((x) => x.fora && x.fora.length) });
    cols.forEach((k, i) => {
      k.rot.forEach((r, d) => { if (r) por(topo + 1 + d, 1 + i * W, { v: r.v == null ? '(vazio)' : ehErro(r.v) ? { e: r.v.cod } : r.v, nf: r.nf, tipo: 'cab', al: 'd' }); });
      if (V > 1) val.forEach((v, j) => por(ult, 1 + i * W + j, { v: nomeDoValor(v), tipo: 'cab', al: 'd' }));
    });
  } else if (temV) val.forEach((v, j) => por(topo, 1 + j, { v: nomeDoValor(v), tipo: 'cab', al: 'd' }));
  if (nL) { por(ult, 0, { v: rotL, tipo: 'cab' }); marcas.push({ t: 'campo', l: ult, c: 0, z: 'lin', on: lin.some((x) => x.fora && x.fora.length) }); }
  l = ult + 1;
  const nfs = val.map((v) => formatoDoValor(v, cp.get(v.n)));
  const valores = (li, p, tipo) => { if (temV) cols.forEach((k, i) => { for (let j = 0; j < V; j++) por(li, 1 + i * W + j, { v: conta(p, k.p, j), nf: nfs[j], tipo: k.total && !tipo ? 'forte' : tipo }); }); };
  const descerL = (no, d) => {
    for (const x of ordenar(no, lin, d, (p) => conta(p, '', 0))) {
      const grupo = d < nL - 1, fechado = grupo && (lin[d].fech || []).includes(x.p), cx = cp.get(lin[d].n);
      por(l, 0, { v: x.v == null ? '(vazio)' : ehErro(x.v) ? { e: x.v.cod } : typeof x.v === 'string' ? x.v.trim() : x.v, nf: cx.nf, tipo: grupo ? 'grupo' : 'item', ind: nL > 1 ? 2 * d + (grupo ? 2 : 1) : 0, al: 'e' });
      if (grupo) marcas.push({ t: 'grupo', l, c: 0, i: d, p: x.p, d, aberto: !fechado });
      if (!grupo || fechado || op.sub !== false) valores(l, x.p, grupo ? 'grupo' : ''); else for (let cc = 1; cc < largura; cc++) por(l, cc, { tipo: 'grupo' });
      l++;
      if (grupo && !fechado) descerL(x, d + 1);
    }
  };
  if (nL) descerL(raizL, 0);
  if ((op.gl !== false || !nL) && (temV || !nL)) { por(l, 0, { v: 'Total geral', tipo: 'total' }); for (let cc = 1; cc < largura; cc++) por(l, cc, { tipo: 'total' }); valores(l, '', 'total'); l++; }

  /* 5) larguras (texto mais comprido de cada coluna) */
  const larg = {};
  for (const [k, x] of cels) {
    if (x.v === undefined) continue;
    const m = /^([A-Z]+)/.exec(k)[1]; const t = typeof x.v === 'object' ? '#######' : typeof x.v === 'string' ? x.v : formatar(x.v, x.nf || 'General').t;
    const px = Math.round(t.length * (x.tipo && x.tipo !== 'item' && x.tipo !== 'escolha' ? 7.8 : 7.2)) + 22 + (x.ind || 0) * 9 + (x.tipo === 'cab' && x.al !== 'd' || x.tipo === 'escolha' ? 18 : 0);
    if (!(larg[m] >= px)) larg[m] = px;
  }
  const largN = {}; for (let cc = 0; cc < Math.max(largura, nF ? 2 : 1); cc++) largN[cc] = Math.max(80, Math.min(320, larg[letraCol(cc)] || 0));
  return { cels, area: { l1: 0, c1: 0, l2: l - 1, c2: Math.max(largura - 1, nF ? 1 : 0) }, marcas, fonte, din, faltam, larg: largN };
}

/* ---------------- gravar ---------------- */
const FUNDO = '#DCE9F5', LINHA = '#8FB3D9';
export function estiloDin(x) {
  const e = {};
  if (x.nf && x.nf !== 'General') e.nf = x.nf;
  if (x.ind) e.ind = x.ind;
  if (x.al === 'd') e.al = 'd'; else if (x.al === 'e') e.al = 'e';
  if (x.tipo === 'cab' || x.tipo === 'total') { e.b = true; e.fundo = FUNDO; }
  if (x.tipo === 'grupo' || x.tipo === 'forte' || x.tipo === 'filtro') e.b = true;
  if (x.tipo === 'total') { e.bd = { t: 1 }; e.bdc = LINHA; }
  return e;
}

/** Células que o resumo novo cobriria e que têm conteúdo da pessoa: lista de endereços. */
export function porCima(aba, area, velha) {
  const out = []; if (!area) return out;
  for (const k of Object.keys(aba.cel)) {
    const x = aba.cel[k]; if (!x || (x.f == null && (x.v === undefined || x.v === ''))) continue;
    const m = /^([A-Z]+)(\d+)$/.exec(k); if (!m) continue;
    const li = +m[2] - 1; if (li < area.l1 || li > area.l2) continue;
    let cc = 0; for (const h of m[1]) cc = cc * 26 + h.charCodeAt(0) - 64; cc--;
    if (cc < area.c1 || cc > area.c2) continue;
    if (velha && li >= velha.l1 && li <= velha.l2 && cc >= velha.c1 && cc <= velha.c2) continue;
    out.push(k);
  }
  return out;
}

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** As mudanças que levam a aba do resumo ao resultado r (de calcularDinamica). null = já está igual. */
export function mudancasDaDinamica(c, abaId, r) {
  const aba = c.abas[abaId], velha = aba.din && aba.din.area, lote = new Lote(c), cache = new Map();
  if (velha) for (let l = velha.l1; l <= velha.l2; l++) for (let cc = velha.c1; cc <= velha.c2; cc++) { const k = chave(l, cc); if (aba.cel[k] && !r.cels.has(k)) lote.por(abaId, k, undefined); }
  for (const [k, x] of r.cels) {
    const e = estiloDin(x), ke = JSON.stringify(e);
    let s = cache.get(ke); if (s === undefined) { s = lote.estilo(e); cache.set(ke, s); }
    const nova = { ...(x.v !== undefined ? { v: x.v } : {}), ...(s ? { s } : {}) }, atual = aba.cel[k];
    if (mesmoValor(atual, nova) && ((atual && atual.s) || 0) === (s || 0)) continue;
    if (!atual && !('v' in nova) && !s) continue;
    lote.por(abaId, k, nova);
  }
  const mud = lote.vazio ? {} : lote.mudancas();
  /* larguras: só as que a pessoa não mexeu */
  const minhas = (aba.din && aba.din.larg) || {}, postas = {}, larg = { ...(aba.larg || {}) }; let mexeu = false;
  for (const cc of new Set([...Object.keys(minhas), ...Object.keys(r.larg)])) {
    const da = larg[cc]; if (da !== undefined && da !== minhas[cc]) continue; /* ajustada pela pessoa */
    const n = r.larg[cc]; if (n === undefined) { if (da !== undefined) { delete larg[cc]; mexeu = true; } continue; }
    postas[cc] = n; if (da !== n) { larg[cc] = n; mexeu = true; }
  }
  if (mexeu) mud[`conteudo.abas.${abaId}.larg`] = larg;
  const din = { ...r.din, area: r.area || undefined, larg: postas };
  if (!igual(din, aba.din)) mud[`conteudo.abas.${abaId}.din`] = din;
  return Object.keys(mud).length ? mud : null;
}

/** Cria a aba do resumo, vazia, logo depois da lista. */
export function criarDinamica(c, depoisDe, src, campos) {
  const usados = new Set(c.ordem.map((id) => c.abas[id].nome.toLowerCase()));
  let n = 1; while (usados.has('dinâmica ' + n)) n++;
  const id = 'a' + c.seq, ordem = [...c.ordem]; ordem.splice(ordem.indexOf(depoisDe) + 1, 0, id);
  const aba = { ...abaVazia(id, 'Dinâmica ' + n), din: { src, fil: [], col: [], lin: [], val: [], op: {}, larg: {}, tit: campos.map((x) => x.n) } };
  return { id, nome: aba.nome, mud: { [`conteudo.abas.${id}`]: aba, 'conteudo.ordem': ordem, 'conteudo.seq': c.seq + 1 } };
}

/* ---------------- mexer nos campos (o painel) ---------------- */
const ONDE = ['fil', 'col', 'lin'];
export const zonaDoCampo = (din, n) => ONDE.find((z) => din[z].some((x) => x.n === n)) || (din.val.some((x) => x.n === n) ? 'val' : null);
export const estaEmUso = (din, n) => !!zonaDoCampo(din, n);
/** Marcar a caixinha: número vai para Valores; o resto, para Linhas. Desmarcar tira de todas as áreas. */
export function alternarCampo(din, campo) {
  if (estaEmUso(din, campo.n)) { const d = { ...din }; for (const z of [...ONDE, 'val']) d[z] = d[z].filter((x) => x.n !== campo.n); return d; }
  return porCampo(din, campo, campo.num ? 'val' : 'lin');
}
/** Põe o campo na área z, na posição pos (fim, se não vier). Em Filtros, Colunas e Linhas um campo só aparece uma vez. */
export function porCampo(din, campo, z, pos) {
  const d = { ...din }; let item = { n: campo.n };
  if (z !== 'val') for (const o of ONDE) { const i = d[o].findIndex((x) => x.n === campo.n); if (i >= 0) { item = d[o][i]; if (o === z && pos != null && i < pos) pos--; d[o] = d[o].filter((_, j) => j !== i); } }
  else item = { n: campo.n, fn: campo.num ? 'soma' : 'conta' };
  const l = [...d[z]]; l.splice(pos == null ? l.length : Math.max(0, Math.min(pos, l.length)), 0, item); d[z] = l;
  return semFechados(d);
}
/** Leva o item i da área z para a área destino, na posição pos. */
export function moverItem(din, z, i, destino, pos, campo) {
  const it = din[z][i]; if (!it) return din;
  if (z === 'val' && destino === 'val') { const l = [...din.val]; l.splice(i, 1); l.splice(pos == null ? l.length : i < pos ? pos - 1 : pos, 0, it); return { ...din, val: l }; }
  if (z === 'val') { const d = porCampo(din, campo || it, destino, pos); return { ...d, val: d.val.filter((_, j) => j !== i) }; }
  const d = porCampo(din, campo || it, destino, pos);
  return destino === 'val' ? { ...d, [z]: d[z].filter((x) => x.n !== it.n) } : d;
}
export const tirarItem = (din, z, i) => semFechados({ ...din, [z]: din[z].filter((_, j) => j !== i) });
export const mudarItem = (din, z, i, campos) => ({ ...din, [z]: din[z].map((x, j) => { if (j !== i) return x; const o = { ...x, ...campos }; for (const k of Object.keys(o)) if (o[k] === undefined || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o; }) });
/* os grupos fechados valem para a ordem dos campos em que foram fechados: mudou a ordem, abre tudo */
const semFechados = (d) => ({ ...d, lin: d.lin.map(({ fech: _f, ...x }) => x) });
export function alternarGrupo(din, i, p) { const f = new Set(din.lin[i].fech || []); if (f.has(p)) f.delete(p); else f.add(p); return mudarItem(din, 'lin', i, { fech: [...f] }); }
