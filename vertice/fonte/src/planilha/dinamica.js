/* Vértice Docs v0.6.226 (0.8.23) e v0.6.227 (0.8.24: datas por mês/trimestre/ano, % do total, ver as linhas, ida e volta com o Excel)
   — Tabela dinâmica: as contas, sem tela (a tela fica em dinamicaUi.jsx; o arquivo do Excel, em xlsx/dinamicaXlsx.js).
   aba.din = {
     src: { k } (tabela do livro; guarda também ult = última área) ou { aba, l1, c1, l2, c2 } (lista comum, com os títulos em l1),
     fil: [{ n, fora }], col e lin: [{ n, ord, fora, fech }], val: [{ n, fn, nf }],   (n = título da coluna na lista)
       g (campo de data): 'mes', 'tri' ou 'ano'; o mesmo campo pode aparecer uma vez com cada g
       val: p = '% do total': 'tot', 'lin' ou 'col'; r = nome dado no Excel
       ord: 'az' (padrão), 'za', 'maior', 'menor' (pelo primeiro campo de Valores); fora: chaves dos itens escondidos; fech: grupos fechados
     op: { gl, gc, sub } (total geral das linhas, das colunas e subtotais; ligados por padrão),
     ocu: filtros de campos que não estão em nenhuma área (os botões da segmentação; v0.6.228), est: { cor, tom, fx } (estilo de cor),
     graf: a parte do resumo que o gráfico ligado usa ({ l1, c1, l2, c2, pl, pc, nomes }),
     calc: [{ n, f }] campos calculados (v0.6.233, campoCalculado.js), per: [{ n, de, ate }] período da linha do tempo (dias, inclusive),
     filt (num campo de Linhas ou Colunas), fx e ag: filtro de rótulo ou valor, faixas de números e itens agrupados (v0.6.234, dinamicaFiltros.js),
     ic: { [campo]: [{ t, f }] } itens calculados (v0.6.260, itemCalculado.js),
     em: { l, c } (canto do resumo; A1 se não vier), xl: veio do Excel e ninguém mexeu ({ p: parte, igual, s }),
     area (onde o resumo está agora), larg (larguras postas sozinhas), tit (títulos vistos na última conta)
   }
   O resumo é gravado como células comuns: gráfico, fórmula, impressão e PDF usam como qualquer outra célula.
   Regras do Excel: linhas escondidas por filtro na lista entram; maiúscula e minúscula contam igual; total e subtotal são
   refeitos a partir das linhas (a média do total é a média de todas as linhas, não a média das médias). */
import { indiceDe } from './indice.js';
import { chave, letraCol, normalFaixa, lerEndereco, nomeAbaNaFormula, textoFaixa, MAX_COL } from './ref.js';
import { ehErro, dataDe } from './valores.js';
import { formatar, ehFormatoData, MESES_CURTOS } from './formato.js';
import { estiloDe, abaVazia, paraGuardarValor, indiceEstilo } from './modelo.js';
import { Lote } from './operacoes.js';
import { compararOrdem, tipoDeOrdem } from './dados.js';
import { tabelaEm, linhasDeDados } from './tabelaViva.js';
import { mesmoValor } from './dinamicaIgual.js';
import { prepararContas, trocarNome } from './campoCalculado.js'; /* v0.6.233 */
import { faixaDoNumero, faixaServe, filtroServe, gruposServem, saemPeloValor, testeDoRotulo, testeDaData, textoDaFaixa } from './dinamicaFiltros.js'; /* v0.6.234 */
import { calcNoFim, itensCalcDe, prepararItens } from './itemCalculado.js'; /* v0.6.260 */
import { COMO, FUNCOES_MAIS, comoDe, contaComo, formatoDoComo, resultadoMais } from './dinamicaComo.js'; import { SEP } from './dinamicaTipos.js'; /* v0.6.303 */
import { dinsDaAba, largDasOutras, chaveNova, refDin, ligadoA, semLigacao } from './dinamicasVarias.js';

export const FUNCOES_DIN = [['soma', 'Soma', 'Soma de '], ['conta', 'Contagem', 'Contagem de '], ['media', 'Média', 'Média de '], ['maior', 'Maior', 'Maior de '], ['menor', 'Menor', 'Menor de ']];
export const ORDENS_DIN = [['az', 'De A a Z (ou do menor)'], ['za', 'De Z a A (ou do maior)'], ['maior', 'Maior valor primeiro'], ['menor', 'Menor valor primeiro']];
export const ZONAS = [['fil', 'Filtros'], ['col', 'Colunas'], ['lin', 'Linhas'], ['val', 'Valores']];
export const MAX_LINHAS_DIN = 20000, MAX_COLUNAS_DIN = 400;
export const GRUPOS_DATA = [['ano', 'ano'], ['tri', 'trimestre'], ['mes', 'mês']];
export const PORCENTOS = COMO.slice(0, 3); /* os de sempre; os outros jeitos em dinamicaComo.js (v0.6.303) */
export { COMO, FUNCOES_MAIS, semItemCalc } from './dinamicaComo.js';
export const nomeDoValor = (v) => v.r || (FUNCOES_DIN.find((x) => x[0] === v.fn) || FUNCOES_MAIS.find((x) => x[0] === v.fn) || FUNCOES_DIN[0])[2] + v.n + (v.p ? (comoDe(v.p) || ['', '', ''])[2] : '');
/** Os nomes dos valores sem repetir (o segundo igual ganha 2, como no Excel). */
export function nomesDosValores(val) { const u = new Set(); return val.map((v) => { const b = nomeDoValor(v); let n = b; for (let i = 2; u.has(n.toLowerCase()); i++) n = b + i; u.add(n.toLowerCase()); return n; }); }
/** "Data (mês)": o nome do campo como aparece no painel e no resumo. */
const NOMES_G = { ...Object.fromEntries(GRUPOS_DATA), fx: 'faixas', gi: 'grupos' };
export const rotuloCampo = (x) => x.n + (x.g ? ` (${NOMES_G[x.g] || x.g})` : '');
export const mesmoCampo = (a, b) => a.n === b.n && (a.g || '') === (b.g || '');
/** O mês (1 a 12), o trimestre (1 a 4) ou o ano de uma data; o que não é data fica como está. */
const grupoDe = (v, g) => { if (!g || typeof v !== 'number' || v < 1) return v; const d = dataDe(v); return g === 'ano' ? d.ano : g === 'mes' ? d.mes : Math.ceil(d.mes / 3); };
const textoGrupo = (v, g) => (g === 'mes' ? MESES_CURTOS[v - 1] : g === 'tri' ? 'Trim' + v : v);
/** Como ler e escrever os itens de um campo: { ler(v) → valor do item, texto(v) → texto do grupo ou undefined }. v0.6.234: faixas e grupos à mão. */
const igualA = (v) => v, semTexto = () => undefined;
export function modoDe(cp, f, din) {
  if (cp.data && ['ano', 'tri', 'mes'].includes(f.g)) return { ler: (v) => grupoDe(v, f.g), texto: (v) => (typeof v === 'number' ? textoGrupo(v, f.g) : undefined) };
  if (f.g === 'fx' && din && din.fx && faixaServe(din.fx[f.n])) { const d = din.fx[f.n]; return { ler: (v) => (typeof v === 'number' ? faixaDoNumero(v, d) : v), texto: (v) => (typeof v === 'number' ? textoDaFaixa(v, d, !cp.quebrado) : undefined) }; }
  if (f.g === 'gi' && din && din.ag) { const m = new Map(); for (const x of gruposServem(din.ag[f.n])) for (const k of x.ks) m.set(k, x.t.trim()); return { ler: (v) => { const q = m.get(chaveItem(v)); return q === undefined ? v : q; }, texto: semTexto }; }
  return { ler: igualA, texto: semTexto };
}
const objeto = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : undefined);
const lista = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === 'object' && typeof y.n === 'string') : []);
/** Completa o que faltar (arquivo antigo ou estragado não derruba a tela). */
export const arrumarDin = (d) => ({ ...d, src: d.src || {}, fil: lista(d.fil), col: lista(d.col), lin: lista(d.lin), val: lista(d.val), ocu: lista(d.ocu), calc: lista(d.calc).filter((x) => typeof x.f === 'string'), per: lista(d.per).filter((x) => typeof x.de === 'number' && typeof x.ate === 'number'), ...(d.fx ? { fx: objeto(d.fx) } : {}), ...(d.ag ? { ag: objeto(d.ag) } : {}), ...(d.ic ? { ic: objeto(d.ic) } : {}), op: d.op && typeof d.op === 'object' ? d.op : {} });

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
  /* v0.6.257 (D-139): origem com a coluna inteira (A:G): lê até a última linha que tem alguma coisa, e não o milhão de linhas (abrir levava 30 s) */
  let ate; if (f.l2 - f.l1 > 5000) { let u = f.l1; for (const l of indiceDe(c.abas[src.aba].cel).porLin.keys()) if (l > u && l <= f.l2) u = l; if (u < f.l2) { ate = f.l2; f.l2 = Math.max(u, f.l1 + 1); } }
  return { id: src.aba, l1: f.l1, d0: f.l1 + 1, dN: f.l2, ate, c1: f.c1, c2: f.c2, nome: `${c.abas[src.aba].nome}!${textoFaixa({ l1: f.l1, c1: f.c1, l2: f.l2, c2: f.c2 })}` };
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
  return { id: o.id, d0: o.d0, dN: o.dN, ate: o.ate, nome: o.nome, ult: o.ult, campos, total: Math.max(0, o.dN - o.d0 + 1) };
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
  if (src.k == null && dinsDaAba(c.abas[id]).some((d) => !d.area || !(src.l1 > d.area.l2 || src.l2 < d.area.l1 || src.c1 > d.area.c2 || src.c2 < d.area.c1))) return { erro: 'Escolha uma lista de dados, não o resumo de outra tabela dinâmica.' };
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

/** v0.6.285 (Grok 226.15): há mais dados logo depois de uma ou mais linhas em branco? { em (linha em branco), n (linhas de fora) } ou null */
export function sobraDepoisDoVazio(motor, src) {
  if (!src || src.k != null || src.l2 == null) return null; const max = motor.usado(src.aba).lMax; let l = src.l2 + 1; while (l <= max && l <= src.l2 + 3 && !fileira(motor, src.aba, src, l)) l++;
  if (l > max || l > src.l2 + 3) return null; let n = 0; for (; l <= max && n < 5000; l++) if (fileira(motor, src.aba, src, l)) n++; return n ? { em: src.l2 + 1, n } : null;
}

/** Título trocado na lista (a coluna é a mesma): o campo troca de nome junto. */
export function seguirTitulos(din, campos) {
  const antes = din.tit;
  if (!Array.isArray(antes) || antes.length !== campos.length) return din;
  const agora = new Set(campos.map((x) => x.n)), troca = new Map();
  antes.forEach((n, i) => { if (!agora.has(n) && !antes.includes(campos[i].n)) troca.set(n, campos[i].n); });
  if (!troca.size) return din;
  const chaves = (o) => Object.fromEntries(Object.entries(o).map(([n, x]) => [troca.get(n) || n, x]));
  const f = (l) => l.map((x) => (troca.has(x.n) ? { ...x, n: troca.get(x.n) } : x));
  let calc = din.calc || []; for (const [de, para] of troca) calc = calc.map((x) => ({ ...x, f: trocarNome(x.f, [...antes, ...agora, ...calc.map((y) => y.n)], de, para) }));
  return { ...din, fil: f(din.fil), col: f(din.col), lin: f(din.lin), val: f(din.val), ...(calc.length ? { calc } : {}), ...(din.per && din.per.length ? { per: f(din.per) } : {}), ...(din.fx ? { fx: chaves(din.fx) } : {}), ...(din.ag ? { ag: chaves(din.ag) } : {}), ...(din.ic ? { ic: chaves(din.ic) } : {}) };
}

/* ---------------- itens ---------------- */
export const chaveItem = (v) => (vazio(v) ? 'v' : typeof v === 'number' ? 'n' + v : typeof v === 'boolean' ? 'b' + (v ? 1 : 0) : ehErro(v) ? 'e' + v.cod : 't' + String(v).trim().toLowerCase()) || 'v';
const textoItem = (v, nf, tx) => (tx && tx(v) !== undefined ? String(tx(v)) : vazio(v) || (typeof v === 'string' && !v.trim()) ? '(vazio)' : typeof v === 'string' ? v.trim() : ehErro(v) ? String(v) : typeof v === 'boolean' ? (v ? 'VERDADEIRO' : 'FALSO') : formatar(v, nf || 'General').t);
const normalItem = (v) => (typeof v === 'string' && !v.trim() ? null : v);

/** Os itens de um campo, em ordem: [{ k, t }] (para a lista de marcar do filtro). */
export function itensDoCampo(c, motor, fonte, f, din) {
  const cp = fonte.campos.find((x) => x.n === f.n); if (!cp) return [];
  const m = new Map(), q = modoDe(cp, f, din);
  for (let l = fonte.d0; l <= fonte.dN; l++) { const v = q.ler(normalItem(valorEm(motor, fonte.id, l, cp.col))), k = chaveItem(v); if (!m.has(k)) m.set(k, v); }
  const out = [...m].sort((a, b) => compararItens(a[1], b[1], false)).map(([k, v]) => ({ k, v, t: textoItem(v, cp.nf, q.texto) }));
  if (din) for (const x of itensCalcDe(din, f) || []) { const k = chaveItem(x.t); if (!m.has(k)) out.push({ k, v: x.t.trim(), t: x.t.trim(), calc: 1 }); } /* v0.6.260 */
  return out;
}
function compararItens(a, b, desc) {
  const va = tipoDeOrdem(a) === 4, vb = tipoDeOrdem(b) === 4;
  if (va || vb) return va === vb ? 0 : va ? 1 : -1;
  const r = compararOrdem(a, b); return desc ? -r : r;
}

/* ---------------- as contas ---------------- */
export { SEP } from './dinamicaTipos.js';
const novoAc = () => ({ s: 0, n: 0, cn: 0, mx: -Infinity, mn: Infinity, er: null, m: 0, m2: 0, pr: 1 });
function somar(a, v) { if (vazio(v)) return; a.n++; if (ehErro(v)) { if (!a.er) a.er = v; return; } if (typeof v === 'number') { a.s += v; a.cn++; if (v > a.mx) a.mx = v; if (v < a.mn) a.mn = v; const d = v - a.m; a.m += d / a.cn; a.m2 += d * (v - a.m); a.pr *= v; } }
const limpo = (x) => (Number.isInteger(x) ? x : +x.toPrecision(15)); /* 0,1 + 0,2 = 0,3 */
const juntarAc = (a, b) => { { const n = a.cn + b.cn, d = b.m - a.m; if (n) { a.m2 += b.m2 + (d * d * a.cn * b.cn) / n; a.m += (d * b.cn) / n; } a.pr *= b.pr; } a.s += b.s; a.n += b.n; a.cn += b.cn; if (b.mx > a.mx) a.mx = b.mx; if (b.mn < a.mn) a.mn = b.mn; if (b.er && !a.er) a.er = b.er; };
function resultado(a, fn) {
  if (!a) return undefined;
  if (fn === 'conta') return a.n;
  if (a.er) return { e: a.er.cod };
  if (fn && fn !== 'soma' && FUNCOES_MAIS.some((x) => x[0] === fn)) { const r = resultadoMais(a, fn); return typeof r === 'number' ? limpo(r) : r; }
  if (fn === 'media') return a.cn ? limpo(a.s / a.cn) : undefined;
  if (fn === 'maior') return a.cn ? a.mx : undefined;
  if (fn === 'menor') return a.cn ? a.mn : undefined;
  return limpo(a.s);
}
const formatoDoValor = (v, cp) => {
  if (v.nf) return v.nf;
  { const f = v.p && formatoDoComo(v.p); if (f) return f; }
  if (v.fn === 'conta' || v.fn === 'contanum') return '#,##0'; if (['desv', 'desvp', 'var', 'varp'].includes(v.fn)) return '#,##0.00';
  if (cp.nf) return cp.nf;
  return v.fn === 'media' || cp.quebrado ? '#,##0.00' : '#,##0';
};

/** O campo está filtrado (itens escolhidos, nome ou valor)? */
export const comFiltro = (x) => !!(x.fora && x.fora.length) || filtroServe(x.filt);

/** Refaz o resumo. Devolve { cels: Map(chave → { v, tipo, nf, ind, al }), area, marcas, fonte, din (arrumado), faltam, larg } ou { erro, fonte? }. */
export function calcularDinamica(c, motor, din0) {
  let din = arrumarDin(din0);
  const fonte = lerFonte(c, motor, din.src);
  if (fonte.erro) return { erro: fonte.erro, din };
  din = seguirTitulos(din, fonte.campos);
  const cp = new Map(fonte.campos.map((x) => [x.n, x]));
  const contas = prepararContas(din.calc.filter((x) => !cp.has(x.n)), [...cp.keys()]); /* v0.6.233: campos calculados (só em Valores, sempre sobre as somas) */
  const campoVal = (n) => cp.get(n) || (contas.has(n) ? { n, calc: contas.get(n), nf: contas.get(n).simples && contas.get(n).usa.length ? cp.get(contas.get(n).usa[0]).nf : '', quebrado: !contas.get(n).simples || contas.get(n).usa.some((u) => cp.get(u).quebrado) } : null);
  const faltam = [...new Set([...[...din.fil, ...din.col, ...din.lin, ...din.ocu].filter((x) => !cp.has(x.n)), ...din.val.filter((x) => !campoVal(x.n))].map((x) => x.n))];
  const ha = (l) => l.filter((x) => cp.has(x.n));
  const fil = ha(din.fil), col = ha(din.col), lin = ha(din.lin), val = din.val.filter((x) => campoVal(x.n)).map((x) => (cp.has(x.n) ? x : { ...x, fn: 'soma' })), ocu = ha(din.ocu), per = ha(din.per).filter((x) => cp.get(x.n).data), V = val.length;
  din = { ...din, tit: fonte.campos.map((x) => x.n), src: din.src.k == null ? { ...din.src, l2: fonte.ate ?? fonte.dN } : fonte.ult ? { ...din.src, ult: fonte.ult } : din.src };
  if (faltam.length && !fil.length && !col.length && !lin.length && !V) return { erro: 'Os campos usados no resumo não existem mais na lista de origem.', din, fonte };
  const nomesV = nomesDosValores(val), L0 = (din.em && din.em.l) || 0, C0 = (din.em && din.em.c) || 0;
  if (!fil.length && !col.length && !lin.length && !V) return { cels: new Map(), area: null, marcas: [], fonte, din, faltam, larg: {} };

  /* 1) uma passada pela lista */
  const modos = new Map([...fil, ...col, ...lin, ...ocu].map((f) => [f, modoDe(cp.get(f.n), f, din)]));
  const icDe = new Map(); for (const f of [...lin, ...col]) { const l = itensCalcDe(din, f); if (l) icDe.set(f, prepararItens(l.filter((x) => x.t.trim()), itensDoCampo(c, motor, fonte, { n: f.n }))); } /* v0.6.260: itens calculados */
  const eixos = [...fil, ...col, ...lin, ...ocu].map((f, i) => ({ col: cp.get(f.n).col, ler: modos.get(f).ler, ic: icDe.get(f), dia: i >= fil.length && i < fil.length + col.length + lin.length && filtroServe(f.filt) && f.filt.t === 'dat' ? testeDaData(f.filt) : null, fora: f.fora && f.fora.length ? new Set(f.fora) : null, ...rotulo(f, i >= fil.length && i < fil.length + col.length + lin.length) }));
  /* v0.6.234: o filtro pelo nome do item (só em Linhas e Colunas); a resposta de cada item fica guardada */
  function rotulo(f, vale) { if (!vale || !filtroServe(f.filt) || f.filt.t !== 'rot') return {}; const ok = testeDoRotulo(f.filt), nf = cp.get(f.n).nf, tx = modos.get(f).texto, m = new Map(); return { passa: (k, v) => { let r = m.get(k); if (r === undefined) m.set(k, (r = ok(tx(v) === undefined ? v : null, textoItem(v, nf, tx)))); return r; } }; }
  const nF = fil.length, nC = col.length, nL = lin.length, basesC = [...new Set(val.flatMap((v) => (campoVal(v.n).calc ? campoVal(v.n).calc.usa : [])))], posBase = new Map(basesC.map((n, i) => [n, V + i])), colsV = [...val.map((v) => (cp.has(v.n) ? cp.get(v.n).col : -1)), ...basesC.map((n) => cp.get(n).col)], V2 = colsV.length, tempos = per.map((x) => ({ col: cp.get(x.n).col, de: x.de, ate: x.ate + 1 }));
  let raizL, raizC, ac, usadas; const ks = new Array(eixos.length), vs = new Array(eixos.length), tiraL = [], tiraC = [];
  /* v0.6.234: filtros de valor (10 maiores, maior que...): cada um olha os números depois dos anteriores e tira os itens; a lista é lida de novo sem eles, para os totais só terem o que aparece */
  const porValor = V ? [...lin.map((f, d) => ({ f, d, tira: tiraL, lin: true })), ...col.map((f, d) => ({ f, d, tira: tiraC }))].filter((x) => filtroServe(x.f.filt) && x.f.filt.t !== 'rot' && x.f.filt.t !== 'dat') : [];
  const passar = () => {
  raizL = { f: new Map(), p: '' }; raizC = { f: new Map(), p: '' }; ac = new Map(); usadas = new Uint8Array(Math.max(0, fonte.dN - fonte.d0 + 1));
  let nosL = 0, nosC = 0; const folhas = new Map();
  let pC, pL;
  /* os nós da linha em cada eixo (pC e pL), criando os que faltam; true = passou do limite */
  function caminhos(kk, vv) {
    pC = [raizC]; pL = [raizL]; let no = raizC;
    for (let i = 0; i < nC; i++) { const k = kk[nF + i]; let f = no.f.get(k); if (!f) { f = { k, v: vv[nF + i], f: new Map(), p: no.p + SEP + k }; if (eixos[nF + i].ic && eixos[nF + i].ic.has(k)) f.calc = 1; no.f.set(k, f); if (++nosC > MAX_COLUNAS_DIN) return true; } pC.push((no = f)); }
    no = raizL;
    for (let i = 0; i < nL; i++) { const k = kk[nF + nC + i]; let f = no.f.get(k); if (!f) { f = { k, v: vv[nF + nC + i], f: new Map(), p: no.p + SEP + k }; if (eixos[nF + nC + i].ic && eixos[nF + nC + i].ic.has(k)) f.calc = 1; no.f.set(k, f); if (++nosL > MAX_LINHAS_DIN) return true; } pL.push((no = f)); }
    return false;
  }
  const demais = () => ({ erro: nosC > MAX_COLUNAS_DIN ? `O campo em Colunas tem itens demais (o limite é ${MAX_COLUNAS_DIN}). Passe para Linhas ou filtre antes.` : `O resumo passaria de ${MAX_LINHAS_DIN.toLocaleString('pt-BR')} linhas. Tire um campo de Linhas ou filtre antes.`, din, fonte, muitos: true });
  linhas: for (let l = fonte.d0; l <= fonte.dN; l++) {
    for (const t of tempos) { const v = valorEm(motor, fonte.id, l, t.col); if (typeof v !== 'number' || v < t.de || v >= t.ate) continue linhas; }
    let oc = 0; for (let i = 0; i < eixos.length; i++) {
      const x = normalItem(valorEm(motor, fonte.id, l, eixos[i].col)); if (eixos[i].dia && !eixos[i].dia(x)) continue linhas;
      const v = eixos[i].ler(x), k = chaveItem(v);
      if ((eixos[i].fora && eixos[i].fora.has(k)) || (eixos[i].passa && !eixos[i].passa(k, v))) { if (!eixos[i].ic) continue linhas; oc |= 1 << i; } /* v0.6.260: o item escondido ainda conta para o item calculado */
      ks[i] = k; vs[i] = v;
    }
    if (!eixos.length || V || nL || nC) { /* linha toda vazia no meio da lista não vira item */
      let algo = false; for (let i = 0; i < eixos.length && !algo; i++) algo = ks[i] !== 'v'; for (let j = 0; j < V2 && !algo; j++) algo = colsV[j] >= 0 && !vazio(valorEm(motor, fonte.id, l, colsV[j]));
      if (!algo) continue;
    }
    if (tiraL.length) { let p = ''; for (let i = 0; i < nL; i++) { p += SEP + ks[nF + nC + i]; if (tiraL[i] && tiraL[i].has(p)) { if (!eixos[nF + nC + i].ic) continue linhas; oc |= 1 << (nF + nC + i); } } }
    if (tiraC.length) { let p = ''; for (let i = 0; i < nC; i++) { p += SEP + ks[nF + i]; if (tiraC[i] && tiraC[i].has(p)) { if (!eixos[nF + i].ic) continue linhas; oc |= 1 << (nF + i); } } }
    if (icDe.size) { const kf = ks.slice(nF, nF + nC + nL).join(SEP); let q = folhas.get(kf); if (!q) folhas.set(kf, (q = { ks: ks.slice(), vs: vs.slice(), oc, x: colsV.map(novoAc) })); for (let j = 0; j < V2; j++) if (colsV[j] >= 0) somar(q.x[j], valorEm(motor, fonte.id, l, colsV[j])); if (oc) continue linhas; }
    usadas[l - fonte.d0] = 1;
    if (caminhos(ks, vs)) return demais();
    for (const a of pL) for (const b of pC) {
      const kk = a.p + '|' + b.p; let x = ac.get(kk);
      if (!x) { x = new Array(V2); for (let j = 0; j < V2; j++) x[j] = novoAc(); ac.set(kk, x); }
      for (let j = 0; j < V2; j++) if (colsV[j] >= 0) somar(x[j], valorEm(motor, fonte.id, l, colsV[j]));
    }
  }
  /* v0.6.260: os itens calculados, um campo de cada vez (Linhas, depois Colunas): a conta usa os números dos outros itens no mesmo cruzamento */
  for (const i of [...lin.map((_, d) => nF + nC + d), ...col.map((_, d) => nF + d)]) {
    const ic = eixos[i].ic; if (!ic) continue; const grupos = new Map(), nivel = i >= nF + nC ? i - nF - nC : i - nF, tira = i >= nF + nC ? tiraL : tiraC, ini = i >= nF + nC ? nF + nC : nF;
    for (const q of folhas.values()) { const g = q.ks.slice(nF, nF + nC + nL).map((k, j) => (j + nF === i ? '' : k)).join(SEP); let G = grupos.get(g); if (!G) grupos.set(g, (G = { ks: q.ks, vs: q.vs, oc: q.oc & ~(1 << i), m: new Map() })); G.m.set(q.ks[i], q.x); }
    for (const G of grupos.values()) for (const it of ic.values()) {
      if (it.usa.size && ![...it.usa].some((k) => G.m.has(k))) continue; const k2 = G.ks.slice(), v2 = G.vs.slice(); k2[i] = it.k; v2[i] = it.t; let oc = G.oc;
      if ((eixos[i].fora && eixos[i].fora.has(it.k)) || (eixos[i].passa && !eixos[i].passa(it.k, it.t)) || (tira[nivel] && tira[nivel].has(SEP + k2.slice(ini, i + 1).join(SEP)))) oc |= 1 << i;
      const x2 = colsV.map((_, j) => { const a = novoAc(); if (colsV[j] < 0) return a; const fn = j < V ? val[j].fn : 'soma', r = it.valor((k) => { const y = G.m.get(k), z = y && resultado(y[j], fn); return z === undefined ? 0 : z; }); if (r && typeof r === 'object') { a.er = { cod: r.e }; a.n = 1; } else if (fn === 'conta') a.n = r; else { a.s = a.mx = a.mn = a.m = a.pr = r; a.n = a.cn = 1; } return a; });
      folhas.set(k2.slice(nF, nF + nC + nL).join(SEP), { ks: k2, vs: v2, oc, x: x2 }); if (oc) continue;
      if (caminhos(k2, v2)) return demais();
      for (const a of pL) for (const b of pC) { const kk = a.p + '|' + b.p; let x = ac.get(kk); if (!x) ac.set(kk, (x = colsV.map(novoAc))); for (let j = 0; j < V2; j++) juntarAc(x[j], x2[j]); }
    }
  }
  return null;
  };
  const cru = (a, b, j) => { const x = ac.get(a + '|' + b); if (!x) return undefined; const q = campoVal(val[j].n).calc; return q ? q.valor((n) => { const y = x[posBase.get(n)]; return y.er ? { e: y.er.cod } : limpo(y.s); }) : resultado(x[j], val[j].fn); };
  for (let i = 0; i <= porValor.length; i++) {
    const er = passar(); if (er) return er; if (i === porValor.length) break;
    const { f, d, tira, lin: naLinha } = porValor[i], jv = Math.max(0, val.findIndex((v) => `${v.n}|${v.fn || 'soma'}` === f.filt.v)), sai = new Set();
    const descer = (no, n) => { if (n < d) { for (const x of no.f.values()) descer(x, n + 1); return; } const ir = [...no.f.values()].map((x) => { const r = cru(naLinha ? x.p : '', naLinha ? '' : x.p, jv); return { p: x.p, n: typeof r === 'number' ? r : null }; }); for (const x of saemPeloValor(f.filt, ir)) sai.add(x.p); };
    descer(naLinha ? raizL : raizC, 0); if (sai.size) tira[d] = sai; 
  }
  const celItem = (v, f) => (v == null ? { v: '(vazio)' } : ehErro(v) ? { v: { e: v.cod } } : modos.get(f).texto(v) !== undefined ? { v: modos.get(f).texto(v) } : { v: typeof v === 'string' ? v.trim() : v, nf: cp.get(f.n).nf });

  /* 2) a ordem dos itens */
  const ordenar = (no, campos, d, total) => {
    const f = campos[d]; if (!f) return [];
    const itens = [...no.f.values()], ord = f.ord || 'az';
    if ((ord === 'maior' || ord === 'menor') && V) {
      const nv = (x) => { const r = total(x.p); return typeof r === 'number' ? r : null; };
      itens.sort((a, b) => { const x = nv(a), y = nv(b); return (x == null || y == null ? (x == null) - (y == null) : ord === 'maior' ? y - x : x - y) || compararItens(a.v, b.v, false); });
    } else itens.sort((a, b) => calcNoFim(a, b) || compararItens(a.v, b.v, ord === 'za'));
    return itens;
  };

  /* v0.6.303: Mostrar valores como: cada valor com o seu jeito; os irmãos vêm na ordem da tela */
  const filhosG = new Map(), filhos = (naLinha, pai) => {
    const kg = (naLinha ? 'l' : 'c') + pai; let r = filhosG.get(kg); if (r) return r; let no = naLinha ? raizL : raizC, d = 0; for (const k of pai.split(SEP).slice(1)) { no = no && no.f.get(k); d++; }
    r = no ? ordenar(no, naLinha ? lin : col, d, (p) => (naLinha ? cru(p, '', 0) : cru('', p, 0))).map((x) => x.p) : []; filhosG.set(kg, r); return r;
  };
  const jeitos = val.map((v, j) => (comoDe(v.p) ? contaComo(v, { cru: (a, b) => cru(a, b, j), lin, col, filhos, limpo, mesmo: mesmoCampo }) : null)), conta = (a, b, j) => (jeitos[j] ? jeitos[j](a, b) : cru(a, b, j));

  /* 3) as colunas do resumo: [{ p, rot: [texto por nível], total }] */
  const op = din.op, vl = !!op.vl && V > 1, cols = [], W = vl ? 1 : Math.max(1, V); /* vl (v0.6.303): os valores um embaixo do outro, em Linhas */
  const descerC = (no, d, rot) => {
    ordenar(no, col, d, (p) => cru('', p, 0)).forEach((x, i) => {
      const r = i === 0 ? [...rot] : rot.map(() => null); r.push(celItem(x.v, col[d]));
      if (d === nC - 1) cols.push({ p: x.p, rot: r });
      else { descerC(x, d + 1, r); if (op.sub !== false) cols.push({ p: x.p, rot: [...rot.map(() => null), { v: textoItem(x.v, cp.get(col[d].n).nf, modos.get(col[d]).texto) + ' Total' }], total: true, sub: d }); }
    });
  };
  if (nC) descerC(raizC, 0, []);
  const temV = V > 0;
  if (!nC || (op.gc !== false && temV)) cols.push({ p: '', rot: nC ? [{ v: 'Total geral' }] : [], total: !!nC, geral: true });
  if (cols.length * W + 1 > MAX_COLUNAS_DIN) return { erro: `O resumo passaria de ${MAX_COLUNAS_DIN} colunas. Tire um campo de Colunas ou filtre antes.`, din, fonte, muitos: true };

  /* 4) as células */
  const cels = new Map(), marcas = [];
  let faixa = 0; /* linhas de item: uma sim, uma não (estilo com faixas) */
  const linhasP = new Map(), colsP = new Map(); /* de que grupo é cada linha e cada coluna do resumo (para ver as linhas de um número e para o Excel) */
  const por = (l, cc, x) => cels.set(chave(l + L0, cc + C0), x);
  let l = 0;
  fil.forEach((f, i) => {
    por(l, 0, { v: rotuloCampo(f), tipo: 'filtro' });
    let t = '(Tudo)';
    if (f.fora && f.fora.length) { const ficam = itensDoCampo(c, motor, fonte, f, din).filter((x) => !f.fora.includes(x.k)); t = ficam.length === 1 ? ficam[0].t : ficam.length ? '(Vários itens)' : '(Nenhum)'; }
    por(l, 1, { v: t, tipo: 'escolha' }); marcas.push({ t: 'filtro', l, c: 1, z: 'fil', i, on: !!(f.fora && f.fora.length) }); l++;
  });
  if (nF) l++;
  const largura = 1 + (temV || nC ? cols.length * W : 0), topo = l, nCab = nC ? 1 + nC + (V > 1 && !vl ? 1 : 0) : 1;
  for (let i = 0; i < nCab; i++) for (let cc = 0; cc < largura; cc++) por(topo + i, cc, { tipo: 'cab' });
  const rotL = lin.map(rotuloCampo).join(' / '), ult = topo + nCab - 1;
  if (nC) {
    if (V === 1) por(topo, 0, { v: nomesV[0], tipo: 'cab' });
    por(topo, 1, { v: col.map(rotuloCampo).join(' / '), tipo: 'cab' });
    marcas.push({ t: 'campo', l: topo, c: 1, z: 'col', on: col.some(comFiltro) });
    cols.forEach((k, i) => {
      k.rot.forEach((r, d) => { if (r) por(topo + 1 + d, 1 + i * W, { ...r, tipo: 'cab', al: 'd', livre: k.geral }); });
      if (V > 1 && !vl) val.forEach((v, j) => por(ult, 1 + i * W + j, { v: nomesV[j], tipo: 'cab', al: 'd', livre: k.geral }));
    });
  } else if (vl) por(topo, 1, { v: 'Valores', tipo: 'cab', al: 'd', livre: true }); else if (temV) val.forEach((v, j) => por(topo, 1 + j, { v: nomesV[j], tipo: 'cab', al: 'd' }));
  if (vl && !nL) por(ult, 0, { v: 'Valores', tipo: 'cab' }); if (nL) { por(ult, 0, { v: vl ? rotL + ' / Valores' : rotL, tipo: 'cab' }); marcas.push({ t: 'campo', l: ult, c: 0, z: 'lin', on: lin.some(comFiltro) }); }
  l = ult + 1;
  const nfs = val.map((v) => formatoDoValor(v, campoVal(v.n)));
  if (temV) cols.forEach((k, i) => { for (let j = 0; j < W; j++) colsP.set(C0 + 1 + i * W + j, { p: k.p, j }); });
  const valores = (li, p, tipo) => { linhasP.set(L0 + li, p); if (temV) cols.forEach((k, i) => { for (let j = 0; j < V; j++) por(li, 1 + i * W + j, { v: conta(p, k.p, j), nf: nfs[j], tipo: k.total && !tipo ? 'forte' : tipo, z: tipo ? 0 : faixa % 2 }); }); };
  /* v0.6.303: uma linha para cada valor (rótulo antes: 'Total ' ou o nome do grupo) */
  const linhasV = (p, tipo, ind, antes, extra) => val.forEach((v, j) => {
    ordemL.push({ p, l: L0 + l, j, ...extra }); por(l, 0, { v: antes + nomesV[j], tipo: tipo || 'item', z: tipo ? 0 : ++faixa % 2, ind, al: 'e' }); if (tipo) for (let cc = 1; cc < largura; cc++) por(l, cc, { tipo });
    linhasP.set(L0 + l, p); linhasJ.set(L0 + l, j); cols.forEach((k, i) => por(l, 1 + i, { v: conta(p, k.p, j), nf: nfs[j], tipo: k.total && !tipo ? 'forte' : tipo, z: tipo ? 0 : faixa % 2 })); l++;
  });
  const linhasJ = new Map(), textoDoItem = (x, f) => textoItem(x.v, cp.get(f.n).nf, modos.get(f).texto);
  const descerVL = (no, d) => {
    for (const x of ordenar(no, lin, d, (p) => cru(p, '', 0))) {
      const grupo = d < nL - 1, fechado = grupo && (lin[d].fech || []).includes(x.p), folha = !grupo || fechado; ordemL.push({ p: x.p, d, l: L0 + l, grupo, fechado, cab: 1 });
      por(l, 0, { ...celItem(x.v, lin[d]), tipo: 'grupo', z: 0, ind: nL > 1 ? 2 * d + (grupo ? 2 : 1) : 0, al: 'e' }); for (let cc = 1; cc < largura; cc++) por(l, cc, { tipo: 'grupo' }); if (grupo) marcas.push({ t: 'grupo', l, c: 0, i: d, p: x.p, d, aberto: !fechado }); l++;
      if (folha) linhasV(x.p, '', (nL > 1 ? 2 * d + 1 : 0) + 2, '', { d: d + 1, v: 1 }); else { descerVL(x, d + 1); if (op.sub !== false) linhasV(x.p, 'grupo', 2 * d + 2, textoDoItem(x, lin[d]) + ' ', { d, sub: 1 }); }
    }
  };
  const descerL = (no, d) => {
    for (const x of ordenar(no, lin, d, (p) => cru(p, '', 0))) {
      const grupo = d < nL - 1, fechado = grupo && (lin[d].fech || []).includes(x.p);
      ordemL.push({ p: x.p, d, l: L0 + l, grupo, fechado });
      por(l, 0, { ...celItem(x.v, lin[d]), tipo: grupo ? 'grupo' : 'item', z: grupo ? 0 : ++faixa % 2, ind: nL > 1 ? 2 * d + (grupo ? 2 : 1) : 0, al: 'e' });
      if (grupo) marcas.push({ t: 'grupo', l, c: 0, i: d, p: x.p, d, aberto: !fechado });
      if (!grupo || fechado || op.sub !== false) valores(l, x.p, grupo ? 'grupo' : ''); else for (let cc = 1; cc < largura; cc++) por(l, cc, { tipo: 'grupo' });
      l++;
      if (grupo && !fechado) descerL(x, d + 1);
    }
  };
  const ordemL = [];
  if (vl) { if (nL) descerVL(raizL, 0); if (!nL) linhasV('', '', 0, '', { d: 0, v: 1 }); else if (op.gl !== false) linhasV('', 'total', 0, 'Total ', { total: true }); }
  else if (nL) descerL(raizL, 0);
  if (!vl && (op.gl !== false || !nL) && (temV || !nL)) { ordemL.push({ total: true, l: L0 + l }); por(l, 0, { v: 'Total geral', tipo: 'total' }); for (let cc = 1; cc < largura; cc++) por(l, cc, { tipo: 'total' }); valores(l, '', 'total'); l++; }

  /* 5) larguras (texto mais comprido de cada coluna) */
  const larg = {};
  for (const [k, x] of cels) {
    if (x.v === undefined) continue;
    const m = /^([A-Z]+)/.exec(k)[1]; const t = typeof x.v === 'object' ? '#######' : typeof x.v === 'string' ? x.v : formatar(x.v, x.nf || 'General').t;
    const px = Math.round(t.length * (x.tipo && x.tipo !== 'item' && x.tipo !== 'escolha' ? 7.8 : 7.2)) + 22 + (x.ind || 0) * 9 + (x.tipo === 'cab' && x.al !== 'd' || x.tipo === 'escolha' ? 18 : 0);
    if (!(larg[m] >= px)) larg[m] = px;
  }
  const largN = {}; for (let cc = 0; cc < Math.max(largura, nF ? 2 : 1); cc++) largN[cc + C0] = Math.max(80, Math.min(320, larg[letraCol(cc + C0)] || 0));
  for (const m of marcas) { m.l += L0; m.c += C0; }
  return { cels, area: { l1: L0, c1: C0, l2: L0 + l - 1, c2: C0 + Math.max(largura - 1, nF ? 1 : 0) }, marcas, fonte, din, faltam, larg: largN,
    linhasP, colsP, linhasJ, contas, usadas, modos, est: { fil, col, lin, val, ocu, per, contas, icDe, nomesV, cols, ordemL, nfs, vl, topo: L0 + topo, nCab, largura } };
}

/* ---------------- gravar ---------------- */
const FUNDO = '#DCE9F5';
/** Estilos de cor (v0.6.228): [cor, nome, claro, linha, faixa, forte, nº do estilo do Excel claro e forte]. */
export const CORES_DIN = [
  ['azul', 'Azul', '#DCE9F5', '#8FB3D9', '#F3F8FC', '#2F75B5', 16, 2], ['verde', 'Verde', '#E2EFDA', '#A9D08E', '#F5FAF2', '#548235', 21, 7],
  ['laranja', 'Laranja', '#FCE4D6', '#F4B084', '#FEF6F1', '#C65911', 17, 3], ['ouro', 'Dourado', '#FFF2CC', '#E5C05C', '#FFFBEF', '#806000', 19, 5],
  ['cinza', 'Cinza', '#EDEDED', '#BFBFBF', '#F8F8F8', '#595959', 18, 4],
];
const SIMPLES = ['', '', '', '#7F7F7F', '#F5F5F5', ''];
const corDin = (est) => (est && est.tom === 'simples' ? SIMPLES : CORES_DIN.find((x) => x[0] === (est && est.cor)) || CORES_DIN[0]);
export const estiloDoExcel = (est) => (est && est.tom === 'simples' ? 'PivotStyleLight1' : est && est.tom === 'forte' ? 'PivotStyleMedium' + corDin(est)[7] : 'PivotStyleLight' + corDin(est)[6]);
export function estiloVindoDoExcel(nome, faixas) {
  const m = /^PivotStyle(Light|Medium)(\d+)$/.exec(nome || ''), n = m && +m[2], q = m && CORES_DIN.find((x) => x[m[1] === 'Light' ? 6 : 7] === n);
  const e = q ? { ...(q[0] !== 'azul' ? { cor: q[0] } : {}), ...(m[1] === 'Medium' ? { tom: 'forte' } : {}) } : m && m[1] === 'Light' && n === 1 ? { tom: 'simples' } : {};
  if (faixas) e.fx = 1;
  return Object.keys(e).length ? e : undefined;
}
export function estiloDin(x, est) {
  const e = {}, q = corDin(est), forte = est && est.tom === 'forte', FUNDO = q[2], LINHA = q[3];
  if (x.nf && x.nf !== 'General') e.nf = x.nf;
  if (x.ind) e.ind = x.ind;
  if (x.al === 'd') e.al = 'd'; else if (x.al === 'e') e.al = 'e';
  if (x.tipo === 'cab' || x.tipo === 'total') { e.b = true; if (FUNDO) e.fundo = FUNDO; if (forte && x.tipo === 'cab') { e.fundo = q[5]; e.cor = '#FFFFFF'; } if (!FUNDO && x.tipo === 'cab') { e.bd = { b: 1 }; e.bdc = LINHA; } }
  if (forte && x.tipo === 'grupo') e.fundo = q[2];
  if (est && est.fx && x.z) e.fundo = q[4];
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
    const e = estiloDin(x, r.din.est), ke = JSON.stringify(e);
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
    let da = larg[cc]; if (da !== undefined && da !== minhas[cc]) { if (!(largDasOutras(aba, cc) === da && r.larg[cc] > da)) continue; } /* ajustada pela pessoa */
    const n = r.larg[cc]; if (n === undefined) { if (da !== undefined) { delete larg[cc]; mexeu = true; } continue; }
    postas[cc] = n; if (da !== n) { larg[cc] = n; mexeu = true; }
  }
  if (mexeu) mud[`conteudo.abas.${abaId}.larg`] = larg;
  const din = { ...r.din, area: r.area || undefined, larg: postas, graf: faixaDoGrafico(r) };
  if (aba.din && aba.din.xl && !din.xl && aba.din.xl.p) { mud[`conteudo.abas.${abaId}.dinX`] = [...(aba.dinX || []), aba.din.xl.p]; Object.assign(mud, segsParaCa(c, abaId)); } /* a do Excel não volta mais: vai a feita aqui */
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

/** Mais uma tabela dinâmica na aba abaId, a partir da célula em (v0.6.233). */
export function criarOutraDinamica(c, abaId, src, campos, em) {
  const aba = c.abas[abaId], d = { src, fil: [], col: [], lin: [], val: [], op: {}, larg: {}, em, tit: campos.map((x) => x.n) }; if (!aba.din) return { ref: abaId, mud: { [`conteudo.abas.${abaId}.din`]: d } };
  const k = chaveNova(aba); return { ref: refDin(abaId, k), mud: { [`conteudo.abas.${abaId}.dins`]: [...(aba.dins || []), { ...d, k }] } };
}

/* ---------------- segmentação (botões de filtro) e gráfico ligados ao resumo (v0.6.228) ---------------- */
/** O filtro do campo f, onde ele estiver: numa área ou só nos botões. */
export const foraDe = (din, f) => { for (const z of ['fil', 'col', 'lin', 'ocu']) { const x = (din[z] || []).find((y) => mesmoCampo(y, f)); if (x) return x.fora || []; } return []; };
export function comFora(din, f, fora) {
  for (const z of ['fil', 'col', 'lin', 'ocu']) { const i = din[z].findIndex((y) => mesmoCampo(y, f)); if (i >= 0) return mudarItem(din, z, i, { fora }); }
  return fora.length ? { ...din, ocu: [...din.ocu, { n: f.n, ...(f.g ? { g: f.g } : {}), fora }] } : din;
}
/** Os campos que têm botões de filtro ligados a esta tabela dinâmica (em qualquer aba). */
export function camposComBotoes(c, abaId) {
  const out = []; for (const id of c.ordem) for (const s of c.abas[id].seg || []) if (ligadoA(s, abaId) && !s.tempo && !out.some((x) => mesmoCampo(x, { n: s.cn, g: s.g }))) out.push({ n: s.cn, ...(s.g ? { g: s.g } : {}) });
  return out;
}
/** Campo com botões que entra ou sai das áreas leva o filtro junto; filtro sem botões e sem área some. */
export function guardarOcultos(c, abaId, antes, novo) {
  let d = { ...novo, ocu: [] };
  for (const f of camposComBotoes(c, abaId)) {
    const fora = foraDe(antes, f), z = ['fil', 'col', 'lin'].find((q) => novo[q].some((x) => mesmoCampo(x, f)));
    if (!z) { const o = foraDe(novo, f), v = novo.ocu.some((x) => mesmoCampo(x, f)) ? o : fora; if (v.length) d.ocu.push({ ...f, fora: v }); continue; }
    if (['fil', 'col', 'lin'].some((q) => antes[q].some((x) => mesmoCampo(x, f)))) continue; /* já estava numa área: vale o que a pessoa acabou de fazer */
    if (fora.length && !foraDe({ fil: novo.fil, col: novo.col, lin: novo.lin }, f).length) d = comFora(d, f, fora);
  }
  return d;
}
/** As segmentações que vieram do Excel ligadas a esta passam a ser do app (a tabela dinâmica original não volta mais). */
function segsParaCa(c, abaId) {
  const mud = {};
  for (const id of c.ordem) { const a = c.abas[id], l = a.seg || [], eh = (s) => ligadoA(s, abaId) && !s.novo; if (!l.some(eh)) continue; mud[`conteudo.abas.${id}.seg`] = l.map((s) => (eh(s) ? { ...s, novo: 1 } : s)); mud[`conteudo.abas.${id}.segFora`] = [...(a.segFora || []), ...l.filter(eh).map((s) => s.nome)]; }
  return mud;
}
/** Tira do livro as segmentações ligadas só a esta tabela dinâmica (ela foi excluída); as ligadas também a outras ficam com as outras.
    comMinha = olhar também a aba dela (que fica). */
export function semSegsDaDinamica(c, abaId, comMinha = false) {
  const mud = {};
  for (const id of c.ordem) { const a = c.abas[id], l = a.seg || []; if ((id === abaId && !comMinha) || !l.some((s) => ligadoA(s, abaId))) continue; const r = l.map((s) => { if (!ligadoA(s, abaId)) return s; const q = semLigacao(s, abaId); return q && { ...q, novo: 1 }; }).filter(Boolean), f = l.filter((s) => ligadoA(s, abaId) && !s.novo).map((s) => s.nome); mud[`conteudo.abas.${id}.seg`] = r.length ? r : undefined; if (f.length) mud[`conteudo.abas.${id}.segFora`] = [...(a.segFora || []), ...f]; }
  return mud;
}
/** O que os botões de um campo mostram: [{ k, t, ok (tem linha com os outros filtros), marcado }], ou null se a tabela ou o campo não existe mais. */
export function itensDosBotoes(c, motor, abaId, f) {
  const aba = c.abas[abaId]; if (!aba || !aba.din) return null;
  const din = arrumarDin(aba.din), fonte = lerFonte(c, motor, din.src); if (fonte.erro) return null;
  const cp = new Map(fonte.campos.map((x) => [x.n, x])), meu = cp.get(f.n); if (!meu) return null;
  const tempos = din.per.filter((x) => cp.has(x.n) && cp.get(x.n).data).map((x) => ({ col: cp.get(x.n).col, de: x.de, ate: x.ate + 1 }));
  const outros = [...din.fil, ...din.col, ...din.lin, ...din.ocu].filter((x) => cp.has(x.n) && x.fora && x.fora.length && !mesmoCampo(x, f)).map((x) => ({ col: cp.get(x.n).col, ler: modoDe(cp.get(x.n), x, din).ler, fora: new Set(x.fora) }));
  const com = new Set(), eu = modoDe(meu, f, din);
  linhas: for (let l = fonte.d0; l <= fonte.dN; l++) { for (const t of tempos) { const v = valorEm(motor, fonte.id, l, t.col); if (typeof v !== 'number' || v < t.de || v >= t.ate) continue linhas; } for (const o of outros) if (o.fora.has(chaveItem(o.ler(normalItem(valorEm(motor, fonte.id, l, o.col)))))) continue linhas; com.add(chaveItem(eu.ler(normalItem(valorEm(motor, fonte.id, l, meu.col))))); }
  const fora = new Set(foraDe(din, f));
  return itensDoCampo(c, motor, fonte, f, din).map((x) => ({ k: x.k, t: x.t, ok: x.calc ? true : com.has(x.k), marcado: !fora.has(x.k) }));
}

/** A parte do resumo que vira gráfico: sem totais; com grupos, o grupo de fora (com o subtotal dele). */
export function faixaDoGrafico(r) {
  if (!r.area || !r.est || !r.est.val.length || !r.est.lin.length || r.est.vl) return undefined; /* com os valores em Linhas não há colunas para o gráfico ligado */
  const { ordemL, cols, nomesV, val, lin, col, topo, nCab } = r.est, V = val.length, C0 = r.area.c1, cab = topo + nCab - 1;
  const itens = ordemL.filter((o) => !o.total), comSub = lin.length === 1 || r.din.op.sub !== false, usa = itens.filter((o) => (comSub ? o.d === 0 : !o.grupo || o.fechado)); if (!usa.length) return undefined;
  const l2 = usa[usa.length - 1].l, tem = new Set(usa.map((o) => o.l)), pl = []; for (let l = cab + 1; l < l2; l++) if (!tem.has(l)) pl.push(l);
  const pc = [], nomes = [null], rot = []; let ult = C0;
  cols.forEach((k, i) => { k.rot.forEach((x, d) => { if (x) { rot[d] = x.v == null ? '(vazio)' : typeof x.v === 'object' ? x.v.e || String(x.v) : typeof x.v === 'string' ? x.v : formatar(x.v, x.nf || 'General').t; rot.length = d + 1; } }); for (let j = 0; j < V; j++) { const cc = C0 + 1 + i * V + j, fora = col.length && k.total; nomes.push([...(col.length ? rot : []), ...(V > 1 || !col.length ? [nomesV[j]] : [])].join(' · ')); if (fora) pc.push(cc); else ult = cc; } });
  if (ult === C0) return undefined;
  return { l1: cab, c1: C0, l2, c2: ult, ...(pl.length ? { pl } : {}), ...(col.length > 1 || (col.length && V > 1) ? { lit: 1 } : {}), ...(pc.some((x) => x < ult) ? { pc: pc.filter((x) => x < ult) } : {}), nomes: nomes.slice(0, ult - C0 + 1) };
}

/* ---------------- ver as linhas que formaram um número ---------------- */
export const MAX_DETALHE = 50000;
/** As linhas da lista que entraram na célula (l, cc) do resumo r. null = a célula não é um número do resumo. */
export function linhasDoNumero(motor, r, l, cc) {
  if (!r || !r.linhasP || !r.linhasP.has(l) || !r.colsP.has(cc)) return null;
  const { col, lin } = r.est, f = r.fonte, cp = new Map(f.campos.map((x) => [x.n, x])), pL = r.linhasP.get(l), pC = r.colsP.get(cc).p, out = [];
  const caminho = (es, i) => { let p = ''; for (const x of es) p += SEP + chaveItem(r.modos.get(x).ler(normalItem(valorEm(motor, f.id, i, cp.get(x.n).col)))); return p; }, dentroDe = (p, alvo) => p === alvo || p.startsWith(alvo + SEP);
  /* v0.6.234: r.usadas = as linhas que passaram por todos os filtros na conta */
  for (let i = f.d0; i <= f.dN; i++) if (r.usadas[i - f.d0] && dentroDe(caminho(lin, i), pL) && dentroDe(caminho(col, i), pC) && fileira(motor, f.id, { c1: f.campos[0].col, c2: f.campos[f.campos.length - 1].col }, i)) out.push(i);
  return out;
}
/** A célula (l, cc) é de um item calculado? (não tem linhas da lista) */
export function celulaDeItemCalc(r, l, cc) {
  const de = (p, fs) => String(p || '').split(SEP).slice(1).some((k, d) => { const m = r.est.icDe.get(fs[d]); return !!m && m.has(k); });
  return !!(r && r.linhasP && r.linhasP.has(l) && r.colsP.has(cc)) && (de(r.linhasP.get(l), r.est.lin) || de(r.colsP.get(cc).p, r.est.col));
}
/** Põe, muda ou tira os itens calculados do campo n (lista vazia = tira todos). */
export function comItensCalc(din, n, l) { const ic = { ...(din.ic || {}) }; if (l.length) ic[n] = l; else delete ic[n]; return { ...din, ic: Object.keys(ic).length ? ic : undefined }; }
/** Aba nova "Detalhe 1" com as linhas da lista (valores copiados, sem ligação com a lista). */
export function criarDetalhe(c, motor, depoisDe, r, linhas) {
  const usados = new Set(c.ordem.map((id) => c.abas[id].nome.toLowerCase())); let n = 1; while (usados.has('detalhe ' + n)) n++;
  const id = 'a' + c.seq, ordem = [...c.ordem]; ordem.splice(ordem.indexOf(depoisDe) + 1, 0, id);
  const f = r.fonte, orig = c.abas[f.id], cel = {}, larg = {}; let estilos = c.estilos;
  const cab = indiceEstilo(estilos, { b: true, fundo: FUNDO }); estilos = cab.estilos;
  const limpos = new Map();
  const soFormato = (x) => { const nf = estiloDe(c, x).nf; if (!nf) return 0; if (!limpos.has(nf)) { const q = indiceEstilo(estilos, { nf }); estilos = q.estilos; limpos.set(nf, q.s); } return limpos.get(nf); };
  f.campos.forEach((cp, j) => {
    cel[chave(0, j)] = { v: cp.n, s: cab.s }; const w = orig.larg && orig.larg[cp.col]; larg[j] = Math.max(90, Math.min(320, w || 0, 320), Math.min(320, cp.n.length * 8 + 24));
    linhas.forEach((l, i) => { const v = valorEm(motor, f.id, l, cp.col); if (vazio(v)) return; const s = soFormato(orig.cel[chave(l, cp.col)]); cel[chave(i + 1, j)] = { v: paraGuardarValor(v), ...(s ? { s } : {}) }; });
  });
  const aba = { ...abaVazia(id, 'Detalhe ' + n), cel, larg, cong: { l: 1, c: 0 }, fil: { fx: textoFaixa({ l1: 0, c1: 0, l2: linhas.length, c2: f.campos.length - 1 }), cr: {} } };
  return { id, nome: aba.nome, mud: { [`conteudo.abas.${id}`]: aba, 'conteudo.ordem': ordem, 'conteudo.seq': c.seq + 1, ...(estilos !== c.estilos ? { 'conteudo.estilos': estilos } : {}) } };
}

/** O corpo do resumo r é o mesmo que está na aba? (títulos do canto não contam: o Excel escreve "Rótulos de Linha") */
export function mesmoCorpo(aba, r) {
  const a = r.area, b = aba.din && aba.din.area; if (!a || !b || a.l1 !== b.l1 || a.c1 !== b.c1 || a.l2 !== b.l2 || a.c2 !== b.c2) return false;
  const x = (v) => (v === undefined || v === '' ? null : typeof v === 'object' && v ? v.e : typeof v === 'string' ? v.trim().toLowerCase() : v);
  for (const [k, n] of r.cels) {
    if (n.tipo === 'cab' && n.al !== 'd' || n.livre || n.tipo === 'escolha' || n.v === 'Total geral') continue; /* textos que o Excel escreve de outro jeito ou em outra língua */
    const p = x((aba.cel[k] || {}).v), q = x(n.v);
    if (p === q || (typeof p === 'number' && typeof q === 'number' && Math.abs(p - q) <= 1e-9 * Math.max(1, Math.abs(p)))) continue;
    if (String(p) === String(q)) continue; /* o ano vem como texto do Excel */
    return false;
  }
  return true;
}

/* ---------------- mexer nos campos (o painel) ---------------- */
const ONDE = ['fil', 'col', 'lin'];
export const zonaDoCampo = (din, n) => ONDE.find((z) => din[z].some((x) => x.n === n)) || (din.val.some((x) => x.n === n) ? 'val' : null);
export const estaEmUso = (din, n) => !!zonaDoCampo(din, n);
/** Marcar a caixinha: número vai para Valores; o resto, para Linhas; data entra por mês (e ano, se a lista tem mais de um). Desmarcar tira de todas as áreas. */
export function alternarCampo(din, campo, grupos) {
  if (estaEmUso(din, campo.n)) { const d = { ...din }; for (const z of [...ONDE, 'val']) d[z] = d[z].filter((x) => x.n !== campo.n); return d; }
  if (campo.data && grupos && grupos.length) return grupos.reduce((d, g) => porCampo(d, { ...campo, g }, 'lin'), din);
  return porCampo(din, campo, campo.num ? 'val' : 'lin');
}
/** Os grupos de data para começar: ano e mês, ou só mês quando tudo é do mesmo ano. Datas de um mês só ficam por dia. */
export function gruposIniciais(motor, fonte, campo) {
  let mn = Infinity, mx = -Infinity;
  for (let l = fonte.d0; l <= fonte.dN; l++) { const v = valorEm(motor, fonte.id, l, campo.col); if (typeof v === 'number' && v >= 1) { if (v < mn) mn = v; if (v > mx) mx = v; } }
  if (mx === -Infinity) return [];
  const a = dataDe(mn), b = dataDe(mx); return a.ano !== b.ano ? ['ano', 'mes'] : a.mes !== b.mes ? ['mes'] : [];
}
/** Troca como a data em (z, i) é agrupada: gs = lista de 'ano', 'tri', 'mes' ('' = por dia), na ordem do maior para o menor. */
export function agruparData(din, z, i, gs) {
  const it = din[z][i], l = din[z], prim = l.findIndex((x) => x.n === it.n), d = { ...din };
  for (const o of ONDE) if (o !== z) d[o] = d[o].filter((x) => x.n !== it.n);
  const novos = gs.map((g) => l.find((x) => x.n === it.n && (x.g || '') === g) || { n: it.n, ...(g ? { g } : {}) });
  { const f = l.find((x) => x.n === it.n && x.filt && x.filt.t === 'dat'); if (f && novos.length && !novos.some((x) => x.filt)) { const { fora: _f, ...r } = novos[0]; novos[0] = { ...r, filt: f.filt }; } } /* v0.6.260: o filtro de data continua */
  const resto = l.filter((x) => x.n !== it.n); resto.splice(l.slice(0, prim).filter((x) => x.n !== it.n).length, 0, ...novos); d[z] = resto;
  return semFechados(d);
}
/** v0.6.234: números em faixas (def = { de, ate, por }) ou de volta a um por um (def null). O campo fica no mesmo lugar. */
export function agruparFaixas(din, n, def) {
  const fx = { ...(din.fx || {}) }; if (def) fx[n] = def; else delete fx[n];
  const troca = (l) => l.map((x) => (x.n !== n || (x.g && x.g !== 'fx') ? x : { n, ...(def ? { g: 'fx' } : {}), ...(x.ord ? { ord: x.ord } : {}) }));
  return semFechados({ ...din, fx: Object.keys(fx).length ? fx : undefined, fil: troca(din.fil), col: troca(din.col), lin: troca(din.lin), ocu: din.ocu.filter((x) => x.n !== n || (x.g && x.g !== 'fx')) });
}
/** v0.6.234: itens agrupados à mão: grupos = [{ t, ks }]. O campo dos grupos entra logo antes do campo (z, i); sem grupos, sai de tudo. */
export function agruparItens(din, z, i, n, grupos) {
  const l = gruposServem(grupos), ag = { ...(din.ag || {}) }; if (l.length) ag[n] = l; else delete ag[n];
  const d = { ...din, ag: Object.keys(ag).length ? ag : undefined }, eh = (x) => x.n === n && x.g === 'gi', limpa = (x) => (eh(x) ? { n, g: 'gi', ...(x.ord ? { ord: x.ord } : {}) } : x);
  for (const q of [...ONDE, 'ocu']) d[q] = l.length && q !== 'ocu' ? d[q].map(limpa) : d[q].filter((x) => !eh(x));
  if (l.length && !ONDE.some((q) => d[q].some(eh))) { const m = [...d[z]]; m.splice(i, 0, { n, g: 'gi' }); d[z] = m; }
  return semFechados(d);
}
/** Põe o campo na área z, na posição pos (fim, se não vier). Em Filtros, Colunas e Linhas um campo só aparece uma vez (a data, uma vez com cada grupo). */
export function porCampo(din, campo, z, pos) {
  if (campo.calc && z !== 'val') return din; /* v0.6.233: a conta só vale em Valores */
  const d = { ...din }; let item = { n: campo.n, ...(campo.g ? { g: campo.g } : {}) };
  if (z !== 'val') for (const o of ONDE) { const i = d[o].findIndex((x) => mesmoCampo(x, item)); if (i >= 0) { item = d[o][i]; if (o === z && pos != null && i < pos) pos--; d[o] = d[o].filter((_, j) => j !== i); } }
  else item = { n: campo.n, fn: campo.num ? 'soma' : 'conta' };
  const l = [...d[z]]; l.splice(pos == null ? l.length : Math.max(0, Math.min(pos, l.length)), 0, item); d[z] = l;
  return semFechados(d);
}
/** Leva o item i da área z para a área destino, na posição pos. */
export function moverItem(din, z, i, destino, pos, campo) {
  const it = din[z][i]; if (!it || (campo && campo.calc && destino !== 'val')) return din;
  const cp = { ...(campo || it), g: it.g };
  if (z === 'val' && destino === 'val') { const l = [...din.val]; l.splice(i, 1); l.splice(pos == null ? l.length : i < pos ? pos - 1 : pos, 0, it); return { ...din, val: l }; }
  if (z === 'val') { const d = porCampo(din, cp, destino, pos); return { ...d, val: d.val.filter((_, j) => j !== i) }; }
  const d = porCampo(din, cp, destino, pos);
  return destino === 'val' ? { ...d, [z]: d[z].filter((x) => !mesmoCampo(x, it)) } : d;
}
export const tirarItem = (din, z, i) => semFechados({ ...din, [z]: din[z].filter((_, j) => j !== i) });
/* v0.6.234: um filtro por campo, como no Excel: escolher itens tira o de nome ou valor, e o contrário também */
export const mudarItem = (din, z, i, cs) => comItem(din, z, i, 'fora' in cs && !('filt' in cs) ? { ...cs, filt: undefined } : 'filt' in cs && !('fora' in cs) ? { ...cs, fora: undefined } : cs);
const comItem = (din, z, i, campos) => ({ ...din, [z]: din[z].map((x, j) => { if (j !== i) return x; const o = { ...x, ...campos }; for (const k of Object.keys(o)) if (o[k] === undefined || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o; }) });
/* os grupos fechados valem para a ordem dos campos em que foram fechados: mudou a ordem, abre tudo */
const semFechados = (d) => ({ ...d, lin: d.lin.map(({ fech: _f, ...x }) => x) });
export function alternarGrupo(din, i, p) { const f = new Set(din.lin[i].fech || []); if (f.has(p)) f.delete(p); else f.add(p); return mudarItem(din, 'lin', i, { fech: [...f] }); }
