/* v0.6.125 (0.7.1i): prints para o crítico visual e a página de aprovação: Layout da Tabela › Desenhar (Desenhar Tabela e Borracha);
   o traço do Lápis no meio do arrasto, a célula dividida, a Borracha e as células juntas; PC 1920 e 1366, celular, claro e escuro;
   antes = a versão no ar. Uso: node scripts/prints-critico-v06125.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
async function abrir(base, op, tema) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => {
    globalThis.EFC_MENU_FIXO = true; globalThis.__cls = 0; globalThis.__longas = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) globalThis.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) globalThis.__longas.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
  });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Inspeção de campo'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x4"]'); await p.waitForTimeout(400);
  for (const [i, t] of ['Talhão', 'Data', 'Situação', 'T1', '02/12', 'ok', 'T2', '03/12', 'ok', 'T3', '04/12', 'ver'].entries()) { await p.keyboard.type(t); if (i < 11) await p.keyboard.press('Tab'); }
  await p.waitForTimeout(400);
  return { c, p };
}
const naCelula = async (p, k) => { await p.locator('.dc-texto table.dc-tab-ed td').nth(k).click(); await p.keyboard.press('End'); await p.waitForTimeout(200); };
const caixa = (p, k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k).boundingBox();
const rolarFim = (p) => p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = 0; });
/** o traço: pointerdown na célula, pointermove; tira o print no meio; pointerup; mede até a tela pintar */
async function traco(p, txt, deitado, nome) {
  const b = await p.locator('.dc-texto table.dc-tab-ed td', { hasText: txt }).first().boundingBox(), y = b.y + b.height / 2, x = b.x + b.width / 2;
  const de = deitado ? { x: b.x + 4, y } : { x, y: b.y + 1 }, ate = deitado ? { x: b.x + b.width - 4, y: y + 1 } : { x: x + 1, y: b.y + b.height - 1 };
  await p.evaluate(({ de, ate, txt }) => { const td = [...document.querySelectorAll('.dc-texto table.dc-tab-ed td')].find((x) => x.textContent === txt); const ev = (t, q, alvo) => alvo.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerType: 'mouse', isPrimary: true, clientX: q.x, clientY: q.y }));
    ev('pointerdown', de, td); ev('pointermove', { x: (de.x + ate.x) * 0.5 + (ate.x - de.x) * 0.3, y: (de.y + ate.y) * 0.5 + (ate.y - de.y) * 0.3 }, window); }, { de, ate, txt });
  await p.waitForTimeout(150);
  if (nome) await p.screenshot({ path: nome });
  return p.evaluate((q) => new Promise((r) => { const t0 = performance.now(); dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerType: 'mouse', isPrimary: true, clientX: q.x, clientY: q.y })); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), ate);
}

for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await naCelula(p, 4); await aba(p, 'Layout da Tabela'); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-layout.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await naCelula(p, 4); await aba(p, 'Layout da Tabela'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-layout.png` });
    await p.click('.ribbon [data-cmd="tabelaDoc.desenhar"]'); await p.waitForTimeout(200);
    m.lapis_ms = await traco(p, '03/12', true, `${PASTA}/depois-${disp}-${tema}-traco.png`); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-dividida.png` });
    await traco(p, 'ver', false, null); await p.waitForTimeout(300);
    await p.click('.ribbon [data-cmd="tabelaDoc.borracha"]'); await p.waitForTimeout(200);
    const a = await caixa(p, 0);
    m.borracha_ms = await p.evaluate(({ x, y }) => new Promise((r) => { const t0 = performance.now(); const el = document.elementFromPoint(x, y); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y })); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), { x: a.x + a.width - 2, y: a.y + a.height / 2 });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-borracha.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await naCelula(p, 4); await aba(p, 'Layout da Tabela');
  await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-layout.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
