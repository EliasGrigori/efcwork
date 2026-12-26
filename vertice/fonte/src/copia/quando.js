/* Vértice Docs v0.6.278 — quando foi a última cópia de segurança e quando lembrar. Regra sem tela. */
import { ler, gravar } from '../nucleo/armazem.js';
const DIA = 86400000;
export const LEMBRAR_DIAS = 15, PRIMEIRA_DIAS = 7, ADIAR_DIAS = 7;
export const estadoCopia = () => ler('copia', null) || {};
export function marcarCopia(m) { const n = { ...estadoCopia(), ...m }; gravar('copia', n); try { dispatchEvent(new CustomEvent('vt-copia')); } catch { /* sem tela */ } return n; }
/** Dias desde a última cópia, quando já é hora de lembrar; null quando não é. 'nunca' = ainda não fez nenhuma. */
export function horaDeLembrar(e, fichas, agora = Date.now()) {
  const l = (fichas || []).filter((f) => f.status !== 'lixeira'); if (l.length < 3 || (e.adiado && agora - e.adiado < ADIAR_DIAS * DIA)) return null;
  if (!e.em) return e.desde && agora - e.desde > PRIMEIRA_DIAS * DIA ? 'nunca' : null;
  const t = Date.parse(e.em), dias = Math.floor((agora - t) / DIA); return dias >= LEMBRAR_DIAS && mudouDepois(l, t) ? dias : null;
}
export const mudouDepois = (fichas, t) => fichas.some((f) => Date.parse(f.alteradoEm) > t || Date.parse(f.criadoEm) > t);
/** Na pasta escolhida, uma por dia, se mudou alguma coisa. */
export const horaDaPasta = (e, fichas, agora = new Date()) => { if (!e.pastaEm) return true; const t = Date.parse(e.pastaEm); return new Date(t).toDateString() !== agora.toDateString() && mudouDepois(fichas, t); };
/** Das cópias da pasta (só as que o Vértice fez), quais saem: ficam as 10 últimas. */
export const copiasQueSaem = (nomes, ficam = 10) => nomes.filter((n) => /^Copia-Vertice-\d{4}-\d\d-\d\d\.vertice$/.test(n)).sort().reverse().slice(ficam);
