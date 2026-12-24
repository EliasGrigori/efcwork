/* Vértice Docs · Planilha (v0.6.239): "e se esta célula valesse outra coisa?" Faz a conta com valores de teste, sem gravar nada: refaz só o que depende das
   células trocadas e depois devolve tudo como estava. Usado pelo Atingir Meta, pelos Cenários e pela Tabela de Dados. */
import { MAX_COL } from './ref.js';
import { ehRef } from './tipos.js';
import { E, ehErro } from './valores.js';

const K = (l, c) => l * MAX_COL + c;
/** entradas e alvos: [{ abaId, l, c }]. calc([valores]) → [resultados]; fim() devolve o motor como estava (sempre chamar). */
export function abrirSimulacao(motor, entradas) {
  const ini = new Set(); for (const e of entradas) for (const fk of motor.quemUsa(e.abaId, e.l, e.c)) ini.add(fk);
  const fms = [...motor.espalhar(ini)].map((fk) => { const i = fk.lastIndexOf('|'); const f = motor.form[fk.slice(0, i)]; return f && f.get(+fk.slice(i + 1)); }).filter((f) => f && !motor.pilha.has(f.fk));
  const antes = fms.map((f) => (motor.vals[f.abaId].has(f.k) ? { v: motor.vals[f.abaId].get(f.k) } : null)), circ = fms.filter((f) => motor.circ.has(f.fk)), ovs0 = motor.ovs, derrama = new Set(), ver = () => { for (const f of fms) if (motor.spillDe[f.abaId].has(f.k)) derrama.add(f); };
  const semUso = () => { for (const id of Object.keys(motor.usados)) motor.usados[id] = null; }; ver();
  return {
    calc(valores, alvos) {
      motor.limparCacheMat(); motor.ovs = new Map([...(ovs0 || []), ...entradas.map((e, i) => [e.abaId + '|' + K(e.l, e.c), valores[i]])]);
      for (const f of fms) { motor.vals[f.abaId].delete(f.k); motor.circ.delete(f.fk); }
      const pend = motor.spillPendente; motor.spillPendente = []; const ler = () => alvos.map((a) => { const v = motor.valor(a.abaId, a.l, a.c); return v == null ? 0 : v; }); let r = ler();
      /* uma área que derrama mudou de tamanho: quem lê a faixa confere de novo */
      for (let i = 0; i < 5 && motor.spillPendente.length; i++) { motor.spillPendente = []; ver(); semUso(); motor.limparCacheMat(); for (const f of fms) if (!motor.spillDe[f.abaId].has(f.k)) motor.vals[f.abaId].delete(f.k); r = ler(); }
      motor.spillPendente = pend; ver(); return r;
    },
    fim() {
      motor.ovs = ovs0; motor.limparCacheMat(); fms.forEach((f, i) => { if (antes[i]) motor.vals[f.abaId].set(f.k, antes[i].v); else motor.vals[f.abaId].delete(f.k); motor.circ.delete(f.fk); }); for (const f of circ) motor.circ.add(f.fk);
      if (derrama.size) { const pend = motor.spillPendente; for (const f of derrama) { motor.vals[f.abaId].delete(f.k); motor.valorFormula(f); } semUso(); motor.limparCacheMat(); motor.spillPendente = pend; } /* a área derramada volta ao tamanho de antes */
    },
  };
}
export function simular(motor, entradas, valores, alvos) { const s = abrirSimulacao(motor, entradas); try { return s.calc(valores, alvos); } finally { s.fim(); } }

/** TABELA(conta; entrada1; valor1; [entrada2; valor2]): cada célula da Tabela de Dados (no Excel, {=TABELA(...)}) */
export const tabelaDeDados = () => ({
  TABLE: (args, ctx) => {
    const r = args.map((a) => ctx.av(a)); for (const x of r) if (ehErro(x)) return x; if (!ehRef(r[0]) || !ehRef(r[1]) || (r.length > 3 && (r.length !== 5 || !ehRef(r[3])))) return E.REF;
    const um = (x) => ({ abaId: x.abaId, l: x.l1, c: x.c1 }), ent = [um(r[1])], vals = [ctx.deref(r[2])]; if (r.length === 5) { ent.push(um(r[3])); vals.push(ctx.deref(r[4])); }
    if (ent.some((e) => e.abaId === ctx.abaId && e.l === ctx.l && e.c === ctx.c)) return E.REF; return simular(ctx.motor, ent, vals.map((v) => (v == null ? 0 : v)), [um(r[0])])[0];
  },
});

/** Atingir Meta: acha x para o alvo dar meta. → { x, y, achou } (o mais perto que chegou, quando não achou) */
export function atingirMeta(motor, alvo, meta, entrada, x0) {
  const s = abrirSimulacao(motor, [entrada]); let melhor = null, n = 0;
  const tol = 1e-9 * Math.max(1, Math.abs(meta)), f = (x) => { n++; const y = s.calc([x], [alvo])[0]; if (typeof y !== 'number') return NaN; const d = y - meta; if (melhor == null || Math.abs(d) < Math.abs(melhor.d)) melhor = { x, y, d }; return d; };
  try {
    let a = x0, fa = f(a); if (Math.abs(fa) <= tol) return fim(); let b = a + (Math.abs(a) * 0.01 || 0.01), fb = f(b);
    /* secante: rápida quando a conta é bem comportada */
    for (let i = 0; i < 60 && Number.isFinite(fa) && Number.isFinite(fb) && Math.abs(fb) > tol && fb !== fa; i++) { const x = b - fb * (b - a) / (fb - fa); if (!Number.isFinite(x) || Math.abs(x) > 1e15) break; a = b; fa = fb; b = x; fb = f(b); }
    if (melhor && Math.abs(melhor.d) <= tol) return fim();
    /* senão, procura uma troca de sinal em volta e divide ao meio */
    const base = Math.max(1, Math.abs(x0)), pts = [x0]; for (let k = -12; k <= 40; k++) { const p = base * 2 ** (k / 1.5); pts.push(x0 + p, x0 - p); } pts.push(0); pts.sort((p, q) => p - q);
    let ant = null, tr = null; for (const x of pts) { const y = f(x); if (!Number.isFinite(y)) { ant = null; continue; } if (ant && ant.y * y <= 0) { const d = Math.min(Math.abs(ant.x - x0), Math.abs(x - x0)); if (!tr || d < tr.dist) tr = { a: ant.x, fa: ant.y, b: x, dist: d }; } ant = { x, y }; }
    if (tr) { let { a: p, fa: fp, b: q } = tr; for (let i = 0; i < 200 && Math.abs(melhor.d) > tol; i++) { const m = (p + q) / 2; if (m === p || m === q) break; const y = f(m); if (!Number.isFinite(y)) break; if (fp * y <= 0) q = m; else { p = m; fp = y; } } }
    return fim();
  } finally { s.fim(); }
  function fim() {
    if (!melhor) return { achou: false, n };
    const ok = Math.abs(melhor.d) <= Math.max(tol, 1e-7 * Math.max(1, Math.abs(meta))); if (ok) for (let c = 6; c <= 14; c++) { const r = Number(melhor.x.toPrecision(c)); if (r === melhor.x) break; const y = s.calc([r], [alvo])[0]; if (typeof y === 'number' && Math.abs(y - meta) <= tol) return { x: r, y, achou: true, n }; } /* 470 em vez de 470,0000000001 */
    return { x: melhor.x, y: melhor.y, achou: ok, n };
  }
}
