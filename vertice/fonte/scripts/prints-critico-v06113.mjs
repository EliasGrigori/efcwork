/* v0.6.113 (0.7.1a): prints para o crítico visual e para a página de aprovação (Inserir › Tabela, a grade, a janela,
   a tabela nova escrita e o formulário de tabelas antes e depois; PC e celular, claro e escuro) e as medidas de fluidez
   feitas dentro da página (inserir, Tab, escrever na célula e num parágrafo do formulário; também com o PC 4× mais lento).
   Uso: node scripts/prints-critico-v06113.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
const FORM = join(dirname(fileURLToPath(import.meta.url)), '../testes/amostras/doc-formulario-tabelas-teste.docx');
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const doisQuadros = (p, t) => p.evaluate((t0) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0))))), t);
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
  return { c, p };
}
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const novo = async (p) => { await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); await p.keyboard.type('Registro de cloro do poço'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); };
const abrirWord = async (p, arq) => {
  await abas(p); await p.click('.tab:has-text("Arquivo")');
  const [e] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await e.setFiles(arq); await p.waitForSelector('.dc-folha'); await p.waitForTimeout(1500);
};
/** tempo dentro da página: Tab (tecla para o editor) e escrever (insertText) até a tela mostrar */
const tempoTecla = (p, tecla) => p.evaluate((k) => new Promise((r) => { const t0 = performance.now(); document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: k, bubbles: true, cancelable: true })); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), tecla);
const tempoEscrever = (p) => p.evaluate(() => new Promise((r) => { const t0 = performance.now(); document.execCommand('insertText', false, 'x'); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }));
const pior = async (f, n = 8) => { const v = []; for (let i = 0; i < n; i++) { v.push(await f()); } return Math.max(...v); };

for (const [disp, op] of [['pc', { viewport: { width: 1366, height: 860 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    /* antes: a aba Inserir sem Tabela e o formulário só para ver */
    { const { c, p } = await abrir(ANTES, op, tema);
      await novo(p);
      if (disp === 'pc') { await p.click('.tab:has-text("Inserir")'); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inserir.png` }); }
      await abrirWord(p, FORM);
      await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-formulario.png` });
      if (disp === 'pc' && tema === 'claro') { await p.locator('.dc-folha').first().screenshot({ path: `${PASTA}/antes-pc-claro-formulario-folha.png` }); medidas.push({ versao: 'antes', disp, tema, escrever_paragrafo_form_ms: await (async () => { await p.locator('.dc-texto > p.dc-p').nth(0).click(); await p.keyboard.press('End'); return pior(() => tempoEscrever(p)); })() }); }
      await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    await novo(p);
    await abas(p); await p.click('.tab:has-text("Inserir")'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]');
    if (disp === 'pc') await p.hover('[data-q="3x2"]'); else await p.evaluate(() => document.querySelector('[data-q="3x2"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true })));
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-grade.png` });
    const inserir = await p.evaluate(() => new Promise((r) => { const t0 = performance.now(); document.querySelector('[data-q="3x2"]').click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }));
    await p.waitForTimeout(400);
    for (const [i, t] of ['Data', 'Hora', 'Cloro (mg/L)', '03/12', '08:00', '0,5'].entries()) { await p.keyboard.type(t); if (i < 5) await p.keyboard.press('Tab'); }
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-tabela.png` });
    const tab = await pior(() => tempoTecla(p, 'Tab'));
    const escrever = await pior(() => tempoEscrever(p));
    await abas(p); await p.click('.tab:has-text("Inserir")'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.tabela"]'); await p.waitForSelector('[data-janela-tabela]'); await p.waitForTimeout(350);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela.png` });
    await p.click('.janela button:has-text("Cancelar")'); await p.waitForTimeout(250);
    await abrirWord(p, FORM);
    await p.locator('.dc-texto table.dc-tab-ed td').nth(3).click(); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-formulario.png` });
    const m = { versao: 'depois', disp, tema, inserir_ms: inserir, tab_ms: tab, escrever_celula_ms: escrever, escrever_celula_form_ms: await pior(() => tempoEscrever(p)) };
    if (disp === 'pc' && tema === 'claro') {
      await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
      await p.locator('.dc-folha').first().screenshot({ path: `${PASTA}/depois-pc-claro-formulario-folha.png` });
      await p.locator('.dc-texto > p.dc-p').nth(0).click(); await p.keyboard.press('End');
      m.escrever_paragrafo_form_ms = await pior(() => tempoEscrever(p));
      const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.locator('.dc-texto table.dc-tab-ed td').nth(3).click();
      m.lento4x = { tab_ms: await pior(() => tempoTecla(p, 'Tab'), 5), escrever_celula_form_ms: await pior(() => tempoEscrever(p), 5) };
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, cls: extra.cls, tarefas_longas_ms: extra.longas });
    await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
