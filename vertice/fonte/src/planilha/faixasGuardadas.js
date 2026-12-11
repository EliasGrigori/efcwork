/* Vértice Docs · Planilha (v0.6.175, 0.8.3a): as faixas montadas pelo motor (matrizes de valores de A:A, B2:B30000...) ficam
   guardadas de um recálculo para o outro. Quando uma célula de dentro muda (ou é uma fórmula que vai ser recalculada), a faixa
   não é jogada fora: a célula fica anotada e só ela é lida de novo na próxima vez que alguém pedir a faixa (numa cópia, para quem
   já tinha a matriz não ver a troca). Muitas células mudadas numa faixa (mais de 400): a faixa sai e é montada de novo.
   Antes, a cada número digitado, SOMASE(B:B;...;F:F) remontava as colunas inteiras. */
import { Mat } from './tipos.js';

const MAX_SUJAS = 400, MAX_CELULAS = 3000;

/** anota as células [abaId, l, c] que mudaram nas faixas guardadas do motor */
export function esquecerFaixas(motor, celulas) {
  if (!motor.cacheMat || !motor.cacheMat.size) return;
  if (celulas.length > MAX_CELULAS) { motor.limparCacheMat(); return; }
  for (const ch of [...motor.cacheMat.keys()]) {
    const ps = ch.split('|'), c2 = +ps.pop(), l2 = +ps.pop(), c1 = +ps.pop(), l1 = +ps.pop(), id = ps.join('|');
    const dentro = celulas.filter(([a, l, c]) => a === id && l >= l1 && l <= l2 && c >= c1 && c <= c2);
    if (!dentro.length) continue;
    const suj = motor.sujasMat.get(ch) || [];
    if (suj.length + dentro.length > MAX_SUJAS) { motor.cacheMat.delete(ch); motor.sujasMat.delete(ch); motor.cacheCel -= (l2 - l1 + 1) * (c2 - c1 + 1); continue; }
    for (const [, l, c] of dentro) suj.push([l - l1, c - c1]);
    motor.sujasMat.set(ch, suj);
  }
}

/** a faixa guardada m0 (chave ch, ref x), com as células anotadas lidas de novo */
export function faixaGuardada(motor, ch, m0, x) {
  const suj = motor.sujasMat && motor.sujasMat.get(ch);
  if (!suj) return m0;
  motor.sujasMat.delete(ch);
  const d = m0.d.slice();
  for (const [i, j] of suj) { if (d[i] === m0.d[i]) d[i] = d[i].slice(); d[i][j] = motor.valor(x.abaId, x.l1 + i, x.c1 + j); }
  const m1 = new Mat(d);
  motor.cacheMat.set(ch, m1);
  return m1;
}
