import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const A = new URL('file:///home/claude/efcwork/vertice/fonte/testes/amostras/amostra-qualidade.xlsx').pathname;
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
mkdirSync('/tmp/prints-v06111', { recursive: true }); const img = {};
for (const [base, nome] of [['http://localhost:8732/', 'antes'], ['http://localhost:8731/', 'depois']]) for (const [disp, op] of [['pc', { viewport: { width: 1366, height: 860 } }], ['cel', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const c = await nav.newContext({ reducedMotion: 'reduce', ...op }); await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await c.newPage(); await p.goto(base + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', A); await p.click('[data-excel-abrir]', { timeout: 30000 });
  const t = await p.waitForSelector('.toast'); await p.evaluate(() => { const b = document.querySelector('.toast button'); b.style.outline = '1px dashed #c0392b'; });
  const k = `${nome}-${disp}`; await t.screenshot({ path: `/tmp/prints-v06111/${k}.png` }); img[k] = 'data:image/png;base64,' + readFileSync(`/tmp/prints-v06111/${k}.png`).toString('base64'); await c.close();
}
writeFileSync('/tmp/prints-v06111/imagens.json', JSON.stringify(img)); await nav.close(); console.log(Object.keys(img));
