/* v0.6.121 (S1 a S3) e v0.6.122 (0.7.1f): prints para o crítico visual e a página de aprovação. Antes = a v0.6.120 no ar.
   Cadeia de Custódia com a caixa "Certificado"; abas do celular depois de sair da tabela; aviso de abrir do Word; Layout da Tabela com
   Propriedades; janelas Propriedades da Tabela e Excluir Células (PC 1920 e 1366, celular, claro e escuro) e as medidas.
   Uso: node scripts/prints-critico-v06122.mjs <antes> <depois> <pasta>. Dados inventados. */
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
const CADEIA = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
/* S1 e S3: a Cadeia (com a caixa) e o aviso logo depois de abrir */
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) {
    const c = await nav.newContext({ reducedMotion: 'no-preference', ...op }); await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await c.newPage(); p.setDefaultTimeout(20000);
    await p.goto(base + '#/docx'); await p.waitForSelector('[data-abrir-word]'); await p.setInputFiles('[data-word-arquivo]', CADEIA);
    await p.waitForSelector('.dc-texto .dc-p'); await p.waitForTimeout(900);
    await p.screenshot({ path: `${PASTA}/${k}-${disp}-claro-aviso.png` });
    await p.waitForTimeout(5500);
    await p.evaluate((d) => document.querySelector('.dc-folha').scrollIntoView({ block: d === 'pc' ? 'start' : 'end' }), disp); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/${k}-${disp}-claro-cadeia.png` });
    await c.close();
  }
}
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await naCelula(p, 4); await aba(p, 'Layout da Tabela'); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-layout.png` });
      if (disp === 'celular' && tema === 'claro') { await rolarFim(p); await p.evaluate(() => { const n = document.querySelector('nav.tabs'); if (n) n.scrollLeft = n.scrollWidth; }); await p.click('.dc-texto > p:first-of-type'); await p.waitForTimeout(500); await p.screenshot({ path: `${PASTA}/antes-celular-claro-abas.png` }); }
      await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await naCelula(p, 4); await aba(p, 'Layout da Tabela'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-layout.png` });
    await p.click('.ribbon [data-cmd="tabelaDoc.propriedades"]'); await p.waitForSelector('[data-janela-propriedades]'); await p.waitForTimeout(250);
    await p.fill('[data-campo="prop-largura"]', '12'); await p.click('[data-campo="jc-centro"]'); await p.waitForTimeout(150);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-prop-tabela.png` });
    await p.click('[data-campo="aba-linha"]'); await p.waitForTimeout(150); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-prop-linha.png` });
    await p.click('[data-campo="aba-alt"]'); await p.fill('[data-campo="prop-titulo"]', 'Registro de cloro'); await p.waitForTimeout(150); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-prop-alt.png` });
    m.propriedades_ms = await ok(p); await p.waitForTimeout(400);
    await p.click('.dc-texto > p:first-of-type'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-centrada.png` });
    await naCelula(p, 3); await aba(p, 'Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-excluir.png` });
    await p.click('.rb-lista [data-cmd="tabelaDoc.excluir|celulas"]'); await p.waitForSelector('[data-janela-excluir-cel]'); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-excluir.png` });
    m.excluir_ms = await ok(p); await p.waitForTimeout(300);
    if (disp === 'celular' && tema === 'claro') { await aba(p, 'Layout da Tabela'); await rolarFim(p); await p.evaluate(() => { const n = document.querySelector('nav.tabs'); if (n) n.scrollLeft = n.scrollWidth; }); await p.click('.dc-texto > p:first-of-type'); await p.waitForTimeout(500); await p.screenshot({ path: `${PASTA}/depois-celular-claro-abas.png` }); }
    if (disp === 'pc' && tema === 'claro') {
      const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await naCelula(p, 0); await aba(p, 'Layout da Tabela'); await p.click('.ribbon [data-cmd="tabelaDoc.propriedades"]'); await p.waitForSelector('[data-janela-propriedades]'); await p.fill('[data-campo="prop-largura"]', '14');
      m.lento4x_propriedades_ms = await ok(p); await p.waitForTimeout(600);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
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
