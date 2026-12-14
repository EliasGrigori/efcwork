/* Faz uma visita de verdade pela tela: entra no TD03, marca pontos com "Nada encontrado" e salva. */
import { noCentro } from '../_app.mjs';
export const clica = (p, a) => p.evaluate(a => { const e = [...document.querySelectorAll('[data-act=' + a + ']')].filter(e => e.offsetParent).pop(); if (e) { e.click(); return true; } return false; }, a);
export async function fazVisita(c, p, n = 2, { salvar = true, estadio = true } = {}) {
  await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03' }); }); await noCentro(c, p, 'TD03');
  for (let k = 0; k < n; k++) { await noCentro(c, p, 'TD03', k * 0.0002); await clica(p, 'marcar'); await p.waitForTimeout(600);
    if (estadio) await clica(p, 'est'); await clica(p, 'nadaEnc'); await p.waitForTimeout(250); await clica(p, 'salvarPt'); await p.waitForTimeout(600); }
  if (salvar) { await clica(p, 'fim'); await p.waitForTimeout(800); await clica(p, 'salvaVisita'); await p.waitForTimeout(1500); }
}
export const visitasTD03 = p => p.evaluate(async () => (await DB.col('visitas').all()).filter(v => v.areaId === 'TD03' || v.area === 'TD03').sort((a, b) => String(b.fim || b.em || '').localeCompare(String(a.fim || a.em || ''))));
