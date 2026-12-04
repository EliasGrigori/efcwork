/* v0.6.124 (0.7.1h): prints para o crítico visual e a página de aprovação: Inserir › Tabela › Tabelas Rápidas (o menu, a janela e as
   tabelas que entram); PC 1920, celular, claro e escuro; antes = a versão no ar. Uso: node scripts/prints-critico-v06124.mjs <antes> <depois> <pasta>.
   Dados inventados. */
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
  await p.click('.dc-texto'); await p.keyboard.type('Controle semanal'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  return { c, p };
}
const menuTabela = async (p) => { await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForTimeout(600); };
const janela = async (p) => { await menuTabela(p); await p.click('.rb-lista [data-cmd="inserir.tabelaRapida"]'); await p.waitForSelector('[data-janela-rapidas]'); await p.waitForTimeout(500); };
const inserir = async (p, k) => { await janela(p); return p.evaluate((s) => new Promise((r) => { const b = document.querySelector(s); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), `[data-rapida="${k}"]`); };
const fim = async (p) => { await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); };

for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await menuTabela(p); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-menu.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema, inserir_ms: [] };
    await menuTabela(p); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu.png` }); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await janela(p); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela.png` });
    if (disp === 'celular') { await p.evaluate(() => { for (let e = document.querySelector('[data-janela-rapidas]'); e; e = e.parentElement) { const o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight) { e.scrollTop = e.scrollHeight; break; } } }); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-fim.png` }); }
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    m.inserir_ms.push(await inserir(p, 'registro')); await p.waitForTimeout(400);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-registro.png` });
    await fim(p); m.inserir_ms.push(await inserir(p, 'checklist')); await p.waitForTimeout(400);
    await fim(p); m.inserir_ms.push(await inserir(p, 'secoes')); await p.waitForTimeout(400);
    await p.click('.dc-texto > p:first-of-type'); await p.waitForTimeout(300);
    await p.locator('.dc-texto table.dc-tab-ed').nth(1).scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-lista-secoes.png` });
    await fim(p); m.inserir_ms.push(await inserir(p, 'calendario')); await p.waitForTimeout(400);
    await fim(p); m.inserir_ms.push(await inserir(p, 'matriz')); await p.waitForTimeout(400);
    await p.locator('.dc-texto table.dc-tab-ed').nth(3).scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-calendario.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
