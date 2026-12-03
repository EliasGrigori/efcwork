/* v0.6.120 (0.7.1e): prints para o crítico visual e a página de aprovação (Layout da Tabela › Dados: Classificar e Converter em Texto;
   Inserir › Tabela › Converter Texto em Tabela; PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.119 no ar) e as medidas de
   fluidez (classificar, converter; classificar uma tabela de 50 linhas, também com o PC 4× mais lento).
   Uso: node scripts/prints-critico-v06120.mjs <antes> <depois> <pasta>. Dados inventados. */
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
  await p.click('.dc-texto'); await p.keyboard.type('Registro de cloro'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x4"]'); await p.waitForTimeout(400);
  for (const [i, t] of ['Data', 'Hora', 'Cloro', '03/12', '08:00', '0,5', '04/12', '08:10', '0,6', '05/12', '08:05', '0,4'].entries()) { await p.keyboard.type(t); if (i < 11) await p.keyboard.press('Tab'); }
  await p.waitForTimeout(400);
  return { c, p };
}
const naCelula = async (p, k) => { await p.locator('.dc-texto table.dc-tab-ed td').nth(k).click(); await p.keyboard.press('End'); await p.waitForTimeout(200); };
const tempo = (p, sel) => p.evaluate((s) => new Promise((r) => { const b = document.querySelector(s); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), sel);
const tempoEscrever = (p) => p.evaluate(() => new Promise((r) => { const t0 = performance.now(); document.execCommand('insertText', false, 'x'); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }));
const pior = async (f, n = 6) => { const v = []; for (let i = 0; i < n; i++) v.push(await f()); return Math.max(...v); };

const rolarFim = (p) => p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
const ok = (p) => tempo(p, '[data-janela-ok]');
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await naCelula(p, 4); await aba(p, 'Layout da Tabela'); if (disp === 'celular') await rolarFim(p); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-layout.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await naCelula(p, 4); await aba(p, 'Layout da Tabela'); if (disp === 'celular') await rolarFim(p); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-layout.png` });
    await p.click('.ribbon [data-cmd="tabelaDoc.classificar"]'); await p.waitForSelector('[data-janela-classificar]');
    await p.selectOption('[data-campo="col1"]', '2'); await p.click('[data-campo="ordem1-d"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-classificar.png` });
    m.classificar_ms = await ok(p); await p.waitForTimeout(300);
    await p.click('.dc-texto > p:first-of-type'); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-classificada.png` });
    await naCelula(p, 4); await aba(p, 'Layout da Tabela'); if (disp === 'celular') await rolarFim(p);
    await p.click('.ribbon [data-cmd="tabelaDoc.converterTexto"]'); await p.waitForSelector('[data-janela-converter]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-converter.png` });
    m.converter_ms = await ok(p); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-texto.png` });
    /* e de volta: os parágrafos com tabulação viram tabela */
    await p.click('.dc-texto > p:nth-of-type(2)'); await p.keyboard.press('Home'); await p.keyboard.down('Shift'); await p.click('.dc-texto > p:nth-of-type(5)'); await p.keyboard.press('End'); await p.keyboard.up('Shift');
    await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu.png` });
    await p.click('.rb-lista [data-cmd="inserir.textoEmTabela"]'); await p.waitForSelector('[data-janela-texto-tabela]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-textotabela.png` });
    m.texto_em_tabela_ms = await ok(p); await p.waitForTimeout(300);
    if (disp === 'pc' && tema === 'claro') {
      /* tabela de 50 linhas: classificar */
      await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End');
      await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.tabela"]'); await p.waitForSelector('[data-janela-tabela]');
      await p.fill('[data-campo="colunas"]', '2'); await p.fill('[data-campo="linhas"]', '50'); await p.click('[data-janela-ok]'); await p.waitForTimeout(500);
      for (let k = 0; k < 50; k++) { await p.keyboard.type(String((k * 37) % 50)); await p.keyboard.press('Tab'); await p.keyboard.type('x' + k); if (k < 49) await p.keyboard.press('Tab'); }
      const longa = async () => { await p.locator('.dc-texto > table.dc-tab-ed').last().locator('td').nth(0).click(); await aba(p, 'Layout da Tabela'); await p.click('.ribbon [data-cmd="tabelaDoc.classificar"]'); await p.waitForSelector('[data-janela-classificar]'); await p.click('[data-campo="cab-0"]'); await p.click('[data-campo="ordem1-d"]'); return ok(p); };
      m.classificar_50_linhas_ms = await longa(); await p.waitForTimeout(400);
      const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      m.lento4x_classificar_50_linhas_ms = await longa(); await p.waitForTimeout(800);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await naCelula(p, 4); await aba(p, 'Layout da Tabela');
  await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-layout.png` }); await c.close(); }
/* D-93: a Cadeia de Custódia (cópia com dados inventados) antes e depois, PC e celular */
const CADEIA = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) {
    const c = await nav.newContext({ reducedMotion: 'no-preference', ...op }); await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await c.newPage(); p.setDefaultTimeout(20000);
    await p.goto(base + '#/docx'); await p.waitForSelector('[data-abrir-word]'); await p.setInputFiles('[data-word-arquivo]', CADEIA);
    await p.waitForSelector('.dc-texto .dc-p'); await p.waitForTimeout(2500);
    await p.evaluate(() => { const f = document.querySelectorAll('.dc-folha'); (f[f.length - 1] || f[0]).scrollIntoView({ block: 'end' }); });
    if (disp === 'pc') await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' }));
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/${k}-${disp}-claro-cadeia.png` });
    if (disp === 'celular') { await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-${disp}-claro-cadeia1.png` }); }
    await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
