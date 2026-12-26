/* Vértice Docs v0.6.259 — .xls gravado pelo Excel 2007 em diante: escalas de cor, barras, ícones, primeiros e últimos e regras de data (registros
   CONDFMT12 e CF12), e as setas do filtro com o critério (AUTOFILTER e AUTOFILTER12). Descrição simples, como em xlsExtras.js. */
import { corDe } from './estilos.js';
import { escapar } from './xml.js';
import { lerChave } from '../ref.js';
import { criterioDoXlsx } from '../filtroCriterios.js';
import { estiloDaRegra, faixasXls } from './xlsExtras.js';

const TEMA = ['FFFFFF', '000000', 'EEECE1', '1F497D', '4F81BD', 'C0504D', '9BBB59', '8064A2', '4BACC6', 'F79646', '0000FF', '800080'];
const CFVO = [null, 'num', 'min', 'max', 'percent', 'percentile', null, 'formula'], ICONES = ['3Arrows', '3ArrowsGray', '3Flags', '3TrafficLights1', '3TrafficLights2', '3Signs', '3Symbols', '3Symbols2', '4Arrows', '4ArrowsGray', '4RedToBlack', '4Rating', '4TrafficLights', '5Arrows', '5ArrowsGray', '5Rating', '5Quarters'];
const OC = [null, 'between', 'notBetween', 'equal', 'notEqual', 'greaterThan', 'lessThan', 'greaterThanOrEqual', 'lessThanOrEqual'];

export const condFmt12 = (r, K) => { const fx = faixasXls(K, r.i + 24); return fx ? { fx, base: { l: K.u16(r.i + 16), c: K.u16(r.i + 20) } } : null; };
/** CF12 → { fx, a, fs, e, dentro } ou null */
export function cf12(r, K, faixa) {
  const { b, u16, u32, cor } = K, v = new DataView(b.buffer, b.byteOffset, b.byteLength), ct = b[r.i + 12]; if (!faixa) return null; const n1 = u16(r.i + 14), n2 = u16(r.i + 16), nd = u32(r.i + 18); let p = r.i + 22, e = {}; if (nd) { e = estiloDaRegra(K, p); p += nd; } else p += 2;
  const f1 = n1 ? K.formula(p, n1, faixa.base) : null, f2 = n2 ? K.formula(p + n1, n2, faixa.base) : null; p += n1 + n2; p += 2 + u16(p); const par = b[p] & 2 ? { stopIfTrue: 1 } : {}; p += 1 + 2 + 2; p += 1 + b[p];
  const fx = faixa.fx, num = () => { const x = v.getFloat64(p, true); p += 8; return x; }, cx = () => { const t = u32(p), x = u32(p + 4), tint = v.getFloat64(p + 8, true); p += 16; const c = t === 2 ? [x & 255, (x >>> 8) & 255, (x >>> 16) & 255].map((q) => q.toString(16).padStart(2, '0')).join('') : t === 3 ? (corDe({ theme: String(x), tint: String(tint) }, TEMA) || '#000000').slice(1) : (cor(x) || '#000000').slice(1); return `<color rgb="FF${c.toUpperCase()}"/>`; };
  const cfvo = (gte) => { const t = CFVO[b[p]] || 'num', n = u16(p + 1); p += 3; let val = null; if (n) { val = K.formula(p, n, faixa.base); p += n; } else if (t !== 'min' && t !== 'max') val = num(); let g = ''; if (gte) { if (!b[p]) g = ' gte="0"'; p += 5; } return `<cfvo type="${t}"${val == null ? '' : ` val="${escapar(String(val), true)}"`}${g}/>`; };
  if (ct === 1) return f1 == null || (n2 && f2 == null) ? null : { fx, a: { type: 'cellIs', operator: OC[b[r.i + 13]] || 'equal', ...par }, fs: n2 ? [f1, f2] : [f1], e };
  if (ct === 2) return f1 == null ? null : { fx, a: { type: 'expression', ...par }, fs: [f1], e };
  if (ct === 5) { const g = b[p + 3]; return { fx, a: { type: 'top10', rank: u16(p + 4), ...(g & 1 ? {} : { bottom: 1 }), ...(g & 2 ? { percent: 1 } : {}), ...par }, fs: [], e }; }
  if (ct === 3) { const a = b[p + 3], c = b[p + 4]; p += 6; const vs = [], cs = []; for (let k = 0; k < a; k++) { vs.push(cfvo()); p += 8; } for (let k = 0; k < c; k++) { p += 8; cs.push(cx()); } return a === c && a > 1 ? { fx, a: { type: 'colorScale' }, dentro: `<colorScale>${vs.join('')}${cs.join('')}</colorScale>` } : null; }
  if (ct === 4) { const g = b[p + 3], mi = b[p + 4], ma = b[p + 5]; p += 6; const c = cx(), x = cfvo(), y = cfvo(); return { fx, a: { type: 'dataBar' }, dentro: `<dataBar minLength="${mi}" maxLength="${ma}"${g & 1 ? ' showValue="0"' : ''}>${x}${y}${c}</dataBar>` }; }
  if (ct === 6) { const n = b[p + 3], q = ICONES[b[p + 4]], g = b[p + 5]; p += 6; if (!q || !n) return null; let s = ''; for (let k = 0; k < n; k++) s += cfvo(true); return { fx, a: { type: 'iconSet' }, dentro: `<iconSet iconSet="${q}"${g & 1 ? ' showValue="0"' : ''}${g & 4 ? ' reverse="1"' : ''}>${s}</iconSet>` }; }
  return null;
}

/* ---------- filtro ---------- */
const SINAL = { 1: 'lessThan', 2: 'equal', 3: 'lessThanOrEqual', 4: 'greaterThan', 5: 'notEqual', 6: 'greaterThanOrEqual' };
const rkNum = (n) => { let x; if (n & 2) x = (n | 0) >> 2; else { const d = new DataView(new ArrayBuffer(8)); d.setUint32(4, (n & 0xfffffffc) >>> 0, true); x = d.getFloat64(0, true); } return n & 1 ? x / 100 : x; };
/** duas condições (10 bytes cada) e, depois, os textos delas → { conds: [{ op, val, vt }], p } */
function condicoes(K, p0, n, ps) { const { b, u32 } = K, v = new DataView(b.buffer, b.byteOffset, b.byteLength), out = []; let p = ps; for (let k = 0; k < n; k++) { const q = p0 + k * 10, vt = b[q], op = SINAL[b[q + 1]] || 'equal'; let val = null; if (vt === 2) val = rkNum(u32(q + 2)); else if (vt === 4) val = v.getFloat64(q + 2, true); else if (vt === 8) val = b[q + 3] ? '#N/D' : b[q + 2] ? 'VERDADEIRO' : 'FALSO'; else if (vt === 6) { const m = b[q + 6], larg = b[p] & 1; val = ''; for (let j = 0; j < m; j++) val += String.fromCharCode(larg ? K.u16(p + 1 + 2 * j) : b[p + 1 + j]); p += 1 + m * (larg + 1); } out.push({ op, val, vt }); } return { conds: out, p }; }
/** AUTOFILTER → { col, cr } (cr null quando o critério não cabe no app) */
export function filtroXls(r, K) {
  const { u16 } = K, col = u16(r.i), g = u16(r.i + 2); if (g & 0x10) return { col, cr: { k: 'top', n: g >>> 7, pct: !!(g & 0x40), baixo: !(g & 0x20) } };
  const cs = condicoes(K, r.i + 4, 2, r.i + 24).conds.filter((q) => q.vt); if (!cs.length) return { col, cr: null }; const e = !(g & 3);
  if (cs.length === 1 && cs[0].vt === 12) return { col, cr: { v: [''] } }; if (cs.some((q) => q.vt === 12 || q.vt === 14)) return { col, cr: null };
  if (cs.every((q) => q.op === 'equal' && !/[*?]/.test(String(q.val))) && (!e || cs.length === 1)) return { col, cr: { v: cs.map((q) => String(q.val)) } };
  return { col, cr: criterioDoXlsx(`<customFilters${e ? ' and="1"' : ''}>${cs.map((q) => `<customFilter operator="${q.op}" val="${escapar(String(q.val), true)}"/>`).join('')}</customFilters>`) };
}
/** AUTOFILTER12 (lista com mais de dois valores): seg = os registros CONTINUEFRT12 que vêm depois */
export function filtro12Xls(r, seg, K) {
  const { u16, u32 } = K, col = u16(r.i + 12), ft = u32(r.i + 18), cft = u32(r.i + 22), nc = u32(r.i + 26), nd = u32(r.i + 30), v = []; if (ft !== 0 || nd) { const DIN = { 1: 'aboveAverage', 2: 'belowAverage', 8: 'tomorrow', 9: 'today', 10: 'yesterday', 11: 'nextWeek', 12: 'thisWeek', 13: 'lastWeek', 14: 'nextMonth', 15: 'thisMonth', 16: 'lastMonth', 20: 'nextYear', 21: 'thisYear', 22: 'lastYear' }[cft]; return { col, cr: ft === 3 && DIN ? criterioDoXlsx(`<dynamicFilter type="${DIN}"/>`) : null }; }
  for (const s of seg.slice(0, nc)) { const q = condicoes(K, s.i + 12, 1, s.i + 22).conds[0]; if (q.vt === 12) v.push(''); else if (q.op === 'equal' && q.val != null) v.push(String(q.val)); else return { col, cr: null }; }
  return { col, cr: v.length ? { v } : null };
}
/** a faixa do filtro e os critérios → s.fil; devolve quantos critérios não couberam */
export function porFiltro(s, ref, lista) {
  const [a, z] = String(ref || '').replace(/^.*!/, '').replace(/\$/g, '').split(':'), p = lerChave(a || ''), q = lerChave(z || a || ''); if (!p || !q) return null; if (q.l <= p.l) return 0; /* só a linha dos títulos: sem setas, como no .xlsx */ let fora = 0; const cr = {};
  for (const x of lista) if (x.cr) { cr[p.c + x.col] = x.cr; } else if (!cr[p.c + x.col]) fora++; s.fil = { fx: `${a}:${z || a}`, cr }; return fora;
}
