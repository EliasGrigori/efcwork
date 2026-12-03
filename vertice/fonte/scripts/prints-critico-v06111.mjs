/* Prints para o crítico visual da v0.6.111: antes e depois, PC e celular, claro e escuro. Amostra inventada. */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const A = new URL('../testes/amostras/amostra-qualidade.xlsx', import.meta.url).pathname;
const PASTA = process.argv[2] || '/tmp/critico-v06111';
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
for (const [base, nome] of [['http://localhost:8732/', 'antes'], ['http://localhost:8731/', 'depois']])
  for (const [disp, op] of [['pc', { viewport: { width: 1366, height: 860 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]])
    for (const tema of ['claro', 'escuro']) {
      const c = await nav.newContext({ reducedMotion: 'reduce', ...op });
      await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
      const p = await c.newPage(); p.setDefaultTimeout(30000);
      await p.goto(base + '#/');
      if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
      await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', A); await p.click('[data-excel-abrir]');
      await p.waitForSelector('.toast button'); await p.waitForTimeout(500);
      await p.screenshot({ path: `${PASTA}/${nome}-${disp}-${tema}-tela.png` });
      const t = await p.$('.toast'); const r = await t.boundingBox();
      await p.screenshot({ path: `${PASTA}/${nome}-${disp}-${tema}-aviso.png`, clip: { x: Math.max(0, r.x - 16), y: Math.max(0, r.y - 16), width: Math.min(op.viewport.width - Math.max(0, r.x - 16), r.width + 32), height: r.height + 32 } });
      if (disp === 'pc') { await p.hover('.toast button'); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/${nome}-${disp}-${tema}-aviso-mouse.png`, clip: { x: Math.max(0, r.x - 16), y: Math.max(0, r.y - 16), width: r.width + 32, height: r.height + 32 } }); }
      await c.close();
    }
await nav.close();
console.log('ok');
