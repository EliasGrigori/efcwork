/* Vértice Docs · Planilha (v0.6.335): o pedido do Solver no arquivo .xlsx, e a leitura das faixas dele (sem tela: o leitor do Excel usa). */
import { lerEndereco, MAX_COL } from '../ref.js';
import { lerNumeroPt } from '../valores.js';

export const MAX_REST = 200;
export const K = (l, c) => l * MAX_COL + c, num = (t) => { const s = String(t ?? '').trim(); if (!s) return null; const v = lerNumeroPt(s.replace(/^=/, '')); return v == null || !Number.isFinite(v) ? null : v; };
/** 'B2:B4;D1' → células; só desta aba, como no Excel */
export function lerFaixas(t) { const out = [], vistos = new Set(); for (const p of String(t || '').split(';').map((x) => x.trim().replace(/\$/g, '')).filter(Boolean)) { const e = lerEndereco(p); if (!e || e.aba) return { erro: `"${p}" não é uma faixa de células desta aba.` }; const a = { l1: Math.min(e.l1, e.l2), l2: Math.max(e.l1, e.l2), c1: Math.min(e.c1, e.c2), c2: Math.max(e.c1, e.c2) }; if ((a.l2 - a.l1 + 1) * (a.c2 - a.c1 + 1) > 2000) return { erro: `"${p}" tem células demais.` }; for (let l = a.l1; l <= a.l2; l++) for (let c = a.c1; c <= a.c2; c++) if (!vistos.has(K(l, c))) { vistos.add(K(l, c)); out.push({ l, c }); } } return { cels: out }; }
/* ---------- arquivo .xlsx ---------- o Excel guarda o Solver em nomes escondidos da aba (solver_opt, solver_adj, solver_lhs1…) */
const REL = { '<=': 1, '=': 2, '>=': 3, int: 4, bin: 5, dif: 6 }, DE_REL = Object.fromEntries(Object.entries(REL).map(([a, b]) => [b, a])), MET = { grg: 1, lp: 2, evo: 3 };
export function nomesDoSolver(aba) {
  const m = aba.solver; if (!m || typeof m !== 'object' || !m.obj) return []; const ap = `'${String(aba.nome).replace(/'/g, "''")}'!`, cheio = (t) => String(t || '').split(';').map((q) => q.trim().replace(/\$/g, '')).filter(Boolean).map((q) => ap + q.replace(/([A-Za-z]+)(\d+)/g, (_, a, b) => '$' + a.toUpperCase() + '$' + b)).join(','), ok = (t) => !lerFaixas(t).erro && lerFaixas(t).cels.length > 0, out = [], por = (n, v) => out.push({ nome: 'solver_' + n, ref: String(v) }); if (!ok(m.obj) || !ok(m.vars)) return [];
  por('adj', cheio(m.vars)); por('eng', MET[m.met] || 1); por('neg', m.neg ? 1 : 2); const rs = (m.rest || []).filter((q) => ok(q.e) && REL[q.op]); por('num', rs.length); por('opt', cheio(m.obj)); rs.forEach((q, i) => { const n = num(q.d); por('lhs' + (i + 1), cheio(q.e)); por('rel' + (i + 1), REL[q.op]); por('rhs' + (i + 1), q.op === 'int' ? 'integer' : q.op === 'bin' ? 'binary' : q.op === 'dif' ? 'AllDifferent' : n != null ? n : ok(q.d) ? cheio(q.d) : 0); }); por('typ', { max: 1, min: 2, val: 3 }[m.t] || 1); por('val', num(m.v) ?? 0); por('ver', 3); return out;
}
/** nomes = { opt: "Plan1!$E$8", adj: …, lhs1: … } de uma aba → aba.solver (ou null) */
export function solverDosNomes(nomes) {
  const limpa = (t) => String(t || '').split(',').map((q) => q.trim().replace(/^(?:'(?:[^']|'')+'|[^'!]+)!/, '').replace(/\$/g, '')).filter(Boolean).join(';'), ok = (t) => { const r = lerFaixas(t); return !r.erro && r.cels.length > 0; }, obj = limpa(nomes.opt), vars = limpa(nomes.adj); if (!ok(obj) || !ok(vars)) return null;
  const rest = []; for (let i = 1; i <= Math.min(MAX_REST, +nomes.num || 0); i++) { const e = limpa(nomes['lhs' + i]), op = DE_REL[+nomes['rel' + i]]; if (!ok(e) || !op) continue; if (['int', 'bin', 'dif'].includes(op)) { rest.push({ e, op }); continue; } const bruto = String(nomes['rhs' + i] ?? '').trim(), v = bruto !== '' && Number.isFinite(Number(bruto)) ? Number(bruto) : null, d = v != null ? String(v).replace('.', ',') : limpa(bruto); if (v != null || ok(d)) rest.push({ e, op, d }); }
  const t = { 1: 'max', 2: 'min', 3: 'val' }[+nomes.typ] || 'max'; return { obj, t, ...(t === 'val' ? { v: String(Number(nomes.val) || 0).replace('.', ',') } : {}), vars, rest, neg: +nomes.neg === 2 ? 0 : 1, met: { 1: 'grg', 2: 'lp', 3: 'evo' }[+nomes.eng] || 'grg' };
}
