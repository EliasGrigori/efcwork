/* Vértice Docs v0.6.261 — a planilha gigante abre com a tela livre: o índice das células e o motor de cálculo são montados aos poucos, antes de a
   Planilha aparecer. A Planilha pega o motor pronto daqui (pegarMotor); sem ele, monta na hora, como sempre. */
import { Motor } from './motor.js';
import { passosIndice } from './indice.js';
import { chavesDe, GRANDES } from '../nucleo/diario.js';
import { lerChave } from './ref.js';
import { tarefa } from '../nucleo/tarefa.js';

const prontos = new WeakMap(), MUITAS = 40000;
const muitas = (cel) => { if (GRANDES.has(cel)) return true; let n = 0; for (const k in cel) if (++n > MUITAS) { GRANDES.add(cel); return true; } return false; };
export const ehGigante = (c) => !!c && !!c.abas && Object.values(c.abas).some((a) => a && a.cel && muitas(a.cel));
export function* passosMotor(c) {
  for (const id of c.ordem) { const cel = c.abas[id].cel; if (muitas(cel)) { const ks = chavesDe(cel); yield; yield* passosIndice(cel, ks); } }
  const m = Object.create(Motor.prototype);
  yield* m.passosCarregar(c, true, function* (id) { const cel = c.abas[id].cel; let q = 0; for (const k of chavesDe(cel)) { if (++q % 8000 === 0) yield null; const x = cel[k]; if (x && x.f != null) { const p = lerChave(k); if (p) yield [p.l, p.c, x.f, !!x.lg]; } } });
  if (c.calcExcel) yield* m.passosSemear(); else yield* m.passosRecalcular();
  return m;
}
/** Prepara o motor da planilha gigante; espera = função que diz se ainda interessa (saiu do arquivo: para). */
export function prepararMotor(c, vivo = () => true) {
  if (!ehGigante(c)) return Promise.resolve(null);
  return new Promise((ok) => { const g = passosMotor(c), t = tarefa((function* () { let r = g.next(); while (!r.done) { if (!vivo()) return null; yield; r = g.next(); } return r.value; })(), (m) => { if (m) prontos.set(c, m); ok(m || null); }, 24); if (typeof document !== 'undefined' && document.visibilityState === 'hidden') t.terminar(); });
}
export function pegarMotor(c) { const m = prontos.get(c); prontos.delete(c); return m && m.c === c ? m : new Motor(c); }
