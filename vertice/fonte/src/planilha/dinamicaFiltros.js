/* Vértice Docs v0.6.234 — Tabela dinâmica, parte 3 (contas, sem tela): filtro de rótulo e de valor, números em faixas e itens agrupados à mão.
   Num campo de Linhas ou Colunas: filt = { t: 'rot', op, a, b } (pelo nome do item), { t: 'val', op, a, b, v } (pelo número) ou
   { t: 'top', n, m: 'itens' | 'pct' | 'soma', b: 1 = os menores, v }; v = 'campo|conta' de Valores. Como no Excel, um filtro por campo:
   escolher itens na lista tira o filtro, e o contrário também.
   v0.6.260: { t: 'dat', op, a, b } = filtro de data (a e b em dias; os períodos contam a partir de hoje). Vale para a data da lista, mesmo com o campo por mês ou ano.
   Grupos: o campo aparece como { n, g: 'fx' } (din.fx[n] = { de, ate, por }) ou { n, g: 'gi' } (din.ag[n] = [{ t: nome, ks: [itens] }]). */
import { compararOrdem } from './dados.js';
import { faixaDoPeriodo, PERIODOS, serial } from './filtroCriterios.js';

export const OPS_ROTULO = [['contem', 'Contém'], ['naoContem', 'Não contém'], ['comeca', 'Começa com'], ['naoComeca', 'Não começa com'], ['termina', 'Termina com'], ['naoTermina', 'Não termina com'], ['igual', 'É igual a'], ['dif', 'É diferente de'], ['maior', 'É maior que'], ['maiorIg', 'É maior ou igual a'], ['menor', 'É menor que'], ['menorIg', 'É menor ou igual a'], ['entre', 'Está entre'], ['fora', 'Não está entre']];
export const OPS_VALOR = OPS_ROTULO.slice(6);
export const MODOS_TOP = [['itens', 'itens'], ['pct', '% do total'], ['soma', 'até somar']];
/* v0.6.260: filtro de data */
export const OPS_DATA = [['igual', 'É igual a'], ['dif', 'É diferente de'], ['antes', 'É antes de'], ['depois', 'É depois de'], ['entre', 'Está entre'], ...PERIODOS.slice(0, 9), ['esteTri', 'Este trimestre'], ['triPassado', 'Trimestre passado'], ['proximoTri', 'Próximo trimestre'], ...PERIODOS.slice(9), ['ateHoje', 'Do começo do ano até hoje'],
  ...['1º', '2º', '3º', '4º'].map((t, i) => ['t' + (i + 1), `${t} trimestre de qualquer ano`]), ...['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'].map((t, i) => ['m' + (i + 1), `${t} de qualquer ano`])];
export const comDataDigitada = (op) => ['igual', 'dif', 'antes', 'depois', 'entre'].includes(op);
/** O dia (número do Excel) entra? O que não é data fica de fora, como no Excel. */
export function testeDaData(f, hoje = new Date()) {
  const { op } = f, m = /^([mt])(\d+)$/.exec(op), mes = (v) => new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000).getUTCMonth(); let de = -Infinity, ate = Infinity;
  if (m) return (v) => typeof v === 'number' && v >= 1 && (m[1] === 'm' ? mes(v) === +m[2] - 1 : Math.floor(mes(v) / 3) === +m[2] - 1);
  if (op === 'dif') return (v) => typeof v === 'number' && Math.floor(v) !== f.a;
  const y = hoje.getFullYear(), t = Math.floor(hoje.getMonth() / 3), tri = (k) => [serial(new Date(y, (t + k) * 3, 1)), serial(new Date(y, (t + k + 1) * 3, 0))];
  if (op === 'igual') de = ate = f.a; else if (op === 'antes') ate = f.a - 1; else if (op === 'depois') de = f.a + 1; else if (op === 'entre') { de = f.a; ate = f.b; }
  else [de, ate] = { esteTri: () => tri(0), triPassado: () => tri(-1), proximoTri: () => tri(1), ateHoje: () => [serial(new Date(y, 0, 1)), serial(hoje)] }[op]?.() || faixaDoPeriodo(op, hoje) || [de, ate];
  return (v) => typeof v === 'number' && Math.floor(v) >= de && Math.floor(v) <= ate;
}
const brData = (n) => { const d = new Date(Date.UTC(1899, 11, 30) + n * 86400000); return [d.getUTCDate(), d.getUTCMonth() + 1].map((x) => String(x).padStart(2, '0')).join('/') + '/' + d.getUTCFullYear(); };
export const comDois = (op) => op === 'entre' || op === 'fora';
const nomeOp = (op) => (OPS_ROTULO.find((x) => x[0] === op) || ['', op])[1].toLowerCase();
/** "contém ma", "10 maiores por Soma de Peso": para a dica e o painel. */
export function textoDoFiltro(f, nomeValor = '') {
  if (!f) return '';
  if (f.t === 'dat') return `${(OPS_DATA.find((x) => x[0] === f.op) || ['', f.op])[1].toLowerCase()}${comDataDigitada(f.op) ? ' ' + brData(f.a) : ''}${f.op === 'entre' ? ' e ' + brData(f.b) : ''}`;
  if (f.t === 'top') return `${f.m === 'soma' ? (f.b ? 'menores' : 'maiores') + ' até somar ' + br(f.n) : br(f.n) + (f.m === 'pct' ? '%' : '') + (f.b ? ' menores' : ' maiores')}${nomeValor ? ' por ' + nomeValor : ''}`;
  return `${f.t === 'val' && nomeValor ? nomeValor + ' ' : ''}${nomeOp(f.op)} ${br(f.a)}${comDois(f.op) ? ' e ' + br(f.b) : ''}`;
}
const br = (n) => (typeof n === 'number' ? n.toLocaleString('pt-BR', { maximumFractionDigits: 10 }) : String(n == null ? '' : n));
/** "1.234,5" vira número; texto que não é número volta null. */
export function numeroBr(t) { const s = String(t == null ? '' : t).trim(); if (!/^-?(\d{1,3}(\.\d{3})+|\d+)?(,\d+)?$/.test(s) || !/\d/.test(s)) return null; return Number(s.replace(/\./g, '').replace(',', '.')); }

export const filtroServe = (f) => !!f && typeof f === 'object' && (f.t === 'dat' ? OPS_DATA.some((x) => x[0] === f.op) && (!comDataDigitada(f.op) || Number.isInteger(f.a)) && (f.op !== 'entre' || (Number.isInteger(f.b) && f.b >= f.a)) : f.t === 'top' ? f.n > 0 : (f.t === 'rot' || f.t === 'val') && OPS_ROTULO.some((x) => x[0] === f.op) && f.a !== undefined && f.a !== '' && (!comDois(f.op) || (f.b !== undefined && f.b !== '')));
const cmp = (op, r1, r2) => (op === 'igual' ? r1 === 0 : op === 'dif' ? r1 !== 0 : op === 'maior' ? r1 > 0 : op === 'maiorIg' ? r1 >= 0 : op === 'menor' ? r1 < 0 : op === 'menorIg' ? r1 <= 0 : op === 'entre' ? r1 >= 0 && r2 <= 0 : r1 < 0 || r2 > 0);
/* * e ? valem como no Excel (~* é o asterisco mesmo) */
const curinga = (t, antes, depois) => new RegExp('^' + (antes ? '[^]*' : '') + String(t).replace(/~([*?~])|([*?])|([.+^${}()|[\]\\])/g, (m, esc, c, x) => (esc ? '\\' + esc : c ? (c === '*' ? '[^]*' : '[^]') : '\\' + x)) + (depois ? '[^]*' : '') + '$', 'iu');
/** O item (valor v, texto t) fica? */
export function testeDoRotulo(f) {
  const { op } = f, neg = /^nao|^dif$/.test(op), tx = /contem$/i.test(op) ? curinga(f.a, 1, 1) : /comeca$/i.test(op) ? curinga(f.a, 0, 1) : /termina$/i.test(op) ? curinga(f.a, 1, 0) : op === 'igual' || op === 'dif' ? curinga(f.a) : null;
  if (tx) return (v, t) => tx.test(t) !== neg;
  const na = typeof f.a === 'number' ? f.a : numeroBr(f.a), nb = comDois(op) ? (typeof f.b === 'number' ? f.b : numeroBr(f.b)) : null;
  return (v, t) => { if (typeof v === 'number') { if (na == null || (comDois(op) && nb == null)) return false; return cmp(op, v - na, comDois(op) ? v - nb : 0); } return cmp(op, compararOrdem(t, String(f.a)), comDois(op) ? compararOrdem(t, String(f.b)) : 0); };
}
/** Dos irmãos [{ p, n }] (n = número do item ou null), os que saem pelo filtro de valor. */
export function saemPeloValor(f, irmaos) {
  if (f.t === 'val') return irmaos.filter((x) => x.n == null || !cmp(f.op, x.n - f.a, comDois(f.op) ? x.n - f.b : 0));
  const ord = irmaos.filter((x) => x.n != null).sort((a, b) => (f.b ? a.n - b.n : b.n - a.n)); if (!ord.length) return irmaos;
  let i = 0;
  if (f.m === 'pct' || f.m === 'soma') { const alvo = f.m === 'soma' ? f.n : ord.reduce((s, x) => s + x.n, 0) * f.n / 100; let s = 0; while (i < ord.length && s < alvo - 1e-9) s += ord[i++].n; if (!i) i = 1; } else i = Math.min(ord.length, Math.round(f.n));
  const lim = ord[i - 1].n, ficam = new Set(ord.filter((x) => (f.b ? x.n <= lim : x.n >= lim)).map((x) => x.p)); /* empate no último entra junto, como no Excel */
  return irmaos.filter((x) => !ficam.has(x.p));
}

/* ---------------- números em faixas ---------------- */
export const MAX_FAIXAS = 1000;
export const faixaServe = (d) => !!d && [d.de, d.ate, d.por].every((x) => typeof x === 'number' && Number.isFinite(x)) && d.por > 0 && d.ate > d.de && (d.ate - d.de) / d.por <= MAX_FAIXAS;
export const quantasFaixas = (d) => Math.max(1, Math.ceil((d.ate - d.de) / d.por - 1e-9));
/** O número da faixa: -1 = abaixo, 0 em diante, quantasFaixas = acima. O último valor entra na última faixa. */
export const faixaDoNumero = (v, d) => (v < d.de ? -1 : v > d.ate ? quantasFaixas(d) : Math.min(quantasFaixas(d) - 1, Math.floor((v - d.de) / d.por + 1e-9)));
const curto = (x) => +x.toPrecision(12);
export function textoDaFaixa(i, d, inteiro, num = br) {
  const n = quantasFaixas(d); if (i < 0) return '<' + num(d.de); if (i >= n) return '>' + num(d.ate);
  const a = curto(d.de + i * d.por), so = inteiro && Number.isInteger(d.de) && Number.isInteger(d.por); return `${num(a)}-${num(i === n - 1 ? d.ate : curto(a + d.por - (so ? 1 : 0)))}`;
}
/** Faixas para começar: do menor ao maior número, em até 10 partes redondas. */
export function faixaInicial(mn, mx) {
  if (!(mx > mn)) return { de: Math.floor(mn), ate: Math.floor(mn) + 10, por: 10 };
  const cru = (mx - mn) / 10, b = 10 ** Math.floor(Math.log10(cru)), por = curto([1, 2, 5, 10].map((x) => x * b).find((x) => x >= cru - 1e-12)); return { de: curto(Math.floor(mn / por) * por), ate: curto(Math.ceil(mx / por) * por), por };
}
/* ---------------- itens agrupados à mão ---------------- */
export const gruposServem = (l) => (Array.isArray(l) ? l.filter((x) => x && typeof x.t === 'string' && x.t.trim() && Array.isArray(x.ks) && x.ks.length) : []);
