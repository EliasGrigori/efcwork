/* Vértice Docs v0.6.234 — Tabela dinâmica: os filtros de rótulo e de valor no arquivo do Excel (<filters> da tabela dinâmica), nos dois sentidos. */
import { escapar, tag, tags } from './xml.js';
import { comDois, filtroServe, numeroBr } from '../dinamicaFiltros.js';

const e = (s) => escapar(String(s), true);
const ROT = { contem: 'captionContains', naoContem: 'captionNotContains', comeca: 'captionBeginsWith', naoComeca: 'captionNotBeginsWith', termina: 'captionEndsWith', naoTermina: 'captionNotEndsWith', igual: 'captionEqual', dif: 'captionNotEqual', maior: 'captionGreaterThan', maiorIg: 'captionGreaterThanOrEqual', menor: 'captionLessThan', menorIg: 'captionLessThanOrEqual', entre: 'captionBetween', fora: 'captionNotBetween' };
const VAL = { igual: 'valueEqual', dif: 'valueNotEqual', maior: 'valueGreaterThan', maiorIg: 'valueGreaterThanOrEqual', menor: 'valueLessThan', menorIg: 'valueLessThanOrEqual', entre: 'valueBetween', fora: 'valueNotBetween' };
const TOP = { itens: 'count', pct: 'percent', soma: 'sum' };
const virar = (o) => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a])), ROT_APP = virar(ROT), VAL_APP = virar(VAL), TOP_APP = virar(TOP);
const OPER = { dif: 'notEqual', maior: 'greaterThan', maiorIg: 'greaterThanOrEqual', menor: 'lessThan', menorIg: 'lessThanOrEqual' };
const cf = (op, v) => `<customFilter${op ? ` operator="${op}"` : ''} val="${e(v)}"/>`;
const custom = (xs, eE) => `<customFilters${eE ? ' and="1"' : ''}>${xs.join('')}</customFilters>`;

/** O <filter> de um campo; fld = posição do campo, id = número dele, medida = posição do valor em Valores. */
export function filtroXml(f, { fld, id, medida, numero }) {
  const monta = (tipo, mais, dentro) => `<filter fld="${fld}" type="${tipo}" evalOrder="-1" id="${id}"${mais}><autoFilter ref="A1"><filterColumn colId="0">${dentro}</filterColumn></autoFilter></filter>`;
  if (f.t === 'top') return monta(TOP[f.m] || 'count', ` iMeasureFld="${medida}"`, `<top10${f.b ? ' top="0"' : ''}${f.m === 'pct' ? ' percent="1"' : ''} val="${f.n}" filterVal="${f.n}"/>`);
  const v = (x) => (f.t === 'val' ? x : numero && numeroBr(x) != null ? numeroBr(x) : x), a = v(f.a), b = v(f.b), entre = () => (f.op === 'entre' ? custom([cf('greaterThanOrEqual', a), cf('lessThanOrEqual', b)], true) : custom([cf('lessThan', a), cf('greaterThan', b)]));
  if (f.t === 'val') return monta(VAL[f.op], ` iMeasureFld="${medida}"`, comDois(f.op) ? entre() : custom([cf(OPER[f.op] || '', a)]));
  const neg = /^nao/.test(f.op) ? 'notEqual' : '', tx = /contem$/i.test(f.op) ? `*${a}*` : /comeca$/i.test(f.op) ? `${a}*` : /termina$/i.test(f.op) ? `*${a}` : null;
  return monta(ROT[f.op], ` stringValue1="${e(a)}"${comDois(f.op) ? ` stringValue2="${e(b)}"` : ''}`, comDois(f.op) ? entre() : tx != null ? custom([cf(neg, tx)]) : f.op === 'igual' ? `<filters><filter val="${e(a)}"/></filters>` : custom([cf(OPER[f.op], a)]));
}
/** O <filter> do arquivo como { filt } daqui; null se é de um tipo que o Vértice não tem. valDe(i) → 'campo|conta' do valor i. */
export function filtroDoXml(q, valDe) {
  const tipo = q.a.type, medida = () => valDe(+(q.a.iMeasureFld || 0));
  if (TOP_APP[tipo]) { const t = tag(q.dentro, 'top10'); if (!t) return null; const f = { t: 'top', n: +t.a.val, m: TOP_APP[tipo], ...(t.a.top === '0' || t.a.top === 'false' ? { b: 1 } : {}), v: medida() }; return filtroServe(f) && f.v ? f : null; }
  const cs = tags(tag(q.dentro, 'customFilters')?.dentro || '', 'customFilter').map((x) => x.a.val);
  if (VAL_APP[tipo]) { const op = VAL_APP[tipo], n = cs.map(Number), f = { t: 'val', op, a: n[0], ...(comDois(op) ? { b: n[1] } : {}), v: medida() }; return n.length && n.every(Number.isFinite) && filtroServe(f) && f.v ? f : null; }
  if (ROT_APP[tipo]) { const op = ROT_APP[tipo], num = (x) => (/^(maior|menor|entre|fora)/.test(op) && x != null && x !== '' && Number.isFinite(+x) ? String(+x).replace('.', ',') : x), f = { t: 'rot', op, a: num(q.a.stringValue1), ...(comDois(op) ? { b: num(q.a.stringValue2) } : {}) }; return filtroServe(f) ? f : null; }
  return null;
}
