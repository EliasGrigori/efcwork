/* Vértice Docs v0.6.233 — Tabela dinâmica: linha do tempo, como a do Excel (contas, sem tela; a caixa fica em linhaTempoUi.jsx).
   A caixa mora em aba.seg com tempo = 'ano', 'tri', 'mes' ou 'dia' (o passo que ela mostra), din (a tabela dinâmica) e cn (o campo de
   data). O período escolhido fica na tabela dinâmica: din.per = [{ n, de, ate }], em dias inteiros, com os dois inclusos. */
import { dataDe, serialDe } from './valores.js';
import { MESES_CURTOS } from './formato.js';
import { arrumarDin, lerFonte } from './dinamica.js';
import { expandir, dinsDaAba, refsVivas } from './dinamicasVarias.js';

export const PASSOS = [['ano', 'Anos'], ['tri', 'Trimestres'], ['mes', 'Meses'], ['dia', 'Dias']];
export const TEMPO = { W: 372, H: 146, H_TOQUE: 186, W_MIN: 200, H_MIN: 120 };
const d2 = (n) => String(n).padStart(2, '0');
/** O número do período de um dia, e o primeiro dia de um período. */
export const numDoPeriodo = (dia, passo) => { if (passo === 'dia') return Math.floor(dia); const d = dataDe(Math.floor(dia)); return passo === 'ano' ? d.ano : passo === 'tri' ? d.ano * 4 + Math.floor((d.mes - 1) / 3) : d.ano * 12 + d.mes - 1; };
export const inicioDe = (i, passo) => (passo === 'dia' ? i : passo === 'ano' ? serialDe(i, 1, 1) : passo === 'tri' ? serialDe(Math.floor(i / 4), (i % 4) * 3 + 1, 1) : serialDe(Math.floor(i / 12), (i % 12) + 1, 1));
export const fimDe = (i, passo) => inicioDe(i + 1, passo) - 1;
export const nomeDoPeriodo = (i, passo) => (passo === 'dia' ? String(dataDe(i).dia) : passo === 'ano' ? String(i) : passo === 'tri' ? 'T' + ((i % 4) + 1) : MESES_CURTOS[i % 12]);
/** O texto em cima do primeiro período de cada grupo (o ano; nos dias, o mês e o ano). */
export function grupoDoPeriodo(i, passo) { if (passo === 'ano') return ''; if (passo === 'dia') { const d = dataDe(i); return `${MESES_CURTOS[d.mes - 1]} ${d.ano}`; } return String(Math.floor(i / (passo === 'tri' ? 4 : 12))); }
const dia = (n) => { const d = dataDe(n); return `${d2(d.dia)}/${d2(d.mes)}/${d.ano}`; };
/** "jan a mar 2026", "2025", "T1 2026", "05/01/2026 a 09/01/2026"; sem período: "Todos os períodos". */
export function textoDoPeriodo(de, ate) {
  if (de == null) return 'Todos os períodos';
  for (const p of ['ano', 'tri', 'mes']) {
    const a = numDoPeriodo(de, p), b = numDoPeriodo(ate, p); if (inicioDe(a, p) !== de || fimDe(b, p) !== ate) continue;
    if (p === 'ano') return a === b ? String(a) : `${a} a ${b}`;
    const na = nomeDoPeriodo(a, p), nb = nomeDoPeriodo(b, p), ga = grupoDoPeriodo(a, p), gb = grupoDoPeriodo(b, p);
    return a === b ? `${na} ${ga}` : ga === gb ? `${na} a ${nb} ${ga}` : `${na} ${ga} a ${nb} ${gb}`;
  }
  return de === ate ? dia(de) : `${dia(de)} a ${dia(ate)}`;
}

const guardados = new WeakMap(); /* c → Map: a grade redesenha a cada rolagem e a lista só é relida quando a planilha muda */
/** O que a caixa mostra: { din, tempo, campo, min, max, de, ate, itens, filtrada }, ou null se a tabela ou o campo não existe mais. */
export function estadoDoTempo(c, motor, s) {
  let m = guardados.get(c); if (!m) guardados.set(c, (m = new Map()));
  const refs = refsVivas(expandir(c), s); if (!refs.length) return null; const ch = refs[0] + '|' + s.cn;
  if (!m.has(ch)) { let r = null; try { r = ler(c, motor, { ...s, din: refs[0] }); } catch { r = null; } m.set(ch, r); }
  const e = m.get(ch); return e && { ...e, refs, tempo: s.tempo };
}
function ler(c, motor, s) {
  const aba = expandir(c).abas[s.din]; if (!aba || !aba.din) return null;
  const din = arrumarDin(aba.din), f = lerFonte(c, motor, din.src); if (f.erro) return null;
  const cp = f.campos.find((x) => x.n === s.cn); if (!cp || !cp.data) return null;
  let min = Infinity, max = -Infinity; for (let l = f.d0; l <= f.dN; l++) { const v = motor.valor(f.id, l, cp.col); if (typeof v !== 'number' || v < 1) continue; if (v < min) min = v; if (v > max) max = v; }
  if (max === -Infinity) return null;
  const p = din.per.find((x) => x.n === s.cn);
  return { din: s.din, campo: { n: s.cn }, min: Math.floor(min), max: Math.floor(max), de: p ? p.de : null, ate: p ? p.ate : null, itens: [], filtrada: !!p };
}
/** Os campos de data da lista: [nome]. */
export function camposDeData(c, motor, ref) { const a = expandir(c).abas[ref]; if (!a || !a.din) return []; const f = lerFonte(c, motor, arrumarDin(a.din).src); return f.erro ? [] : f.campos.filter((x) => x.data).map((x) => x.n); }
/** A tabela dinâmica com o período escolhido (de null = todos). */
export function dinComPeriodo(c, ref, n, de, ate) { const d = arrumarDin(expandir(c).abas[ref].din), per = d.per.filter((x) => x.n !== n); if (de != null) per.push({ n, de: Math.min(de, ate), ate: Math.max(de, ate) }); return { ...d, per }; }
/** Caixas novas, embaixo umas das outras, ao lado (ou embaixo, no celular) dos resumos da aba. Devolve a lista nova de aba.seg. */
export function novasLinhasDoTempo(c, abaId, ref, campos, { usados, nomeLivre, toque = false, embaixo = false, passo = null, motor = null } = {}) {
  const aba = expandir(c).abas[ref], as = dinsDaAba(c.abas[abaId]).map((d) => d.area).filter(Boolean), a = aba.din.area || { l1: 0, l2: 0, c1: 0, c2: 0 };
  const base = embaixo ? { l: Math.max(...as.map((x) => x.l2), a.l2) + 2, c: a.c1 } : { l: a.l1, c: Math.max(...as.map((x) => x.c2), a.c2) + 2 }, ja = c.abas[abaId].seg || [], H = toque ? TEMPO.H_TOQUE : TEMPO.H;
  let y = 0; for (const s of ja) if (s.c === base.c && s.l === base.l) y = Math.max(y, (s.dy || 0) + (s.h || 0) + 10);
  return [...ja, ...campos.map((n) => {
    const e = motor ? estadoDoTempo(c, motor, { din: ref, cn: n }) : null, p = passo || (e && numDoPeriodo(e.max, 'mes') === numDoPeriodo(e.min, 'mes') ? 'dia' : 'mes');
    const s = { nome: nomeLivre(n, usados), titulo: n, din: ref, cn: n, tempo: p, l: base.l, c: base.c, dx: 0, dy: y, w: embaixo ? 330 : TEMPO.W, h: H, novo: 1 }; y += H + 10; return s;
  })];
}
