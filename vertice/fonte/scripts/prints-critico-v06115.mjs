/* v0.6.115 (0.7.1b): prints para o crítico visual e para a página de aprovação (Layout da Tabela: a aba, Selecionar,
   coluna escolhida, mesclar, Dividir Células, Excluir; PC e celular, claro e escuro; antes = a faixa sem a aba) e as medidas
   de fluidez dentro da página (inserir linha, coluna, mesclar; no formulário do Word; também com o PC 4× mais lento).
   Uso: node scripts/prints-critico-v06115.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
const FORM = join(dirname(fileURLToPath(import.meta.url)), '../testes/amostras/doc-formulario-tabelas-teste.docx');
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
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
  await abas(p); await p.click('.tab:has-text("Inserir")'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await p.waitForTimeout(400);
  for (const [i, t] of ['Data', 'Hora', 'Cloro', '03/12', '08:00', '0,5', '04/12', '08:10', '0,6'].entries()) { await p.keyboard.type(t); if (i < 8) await p.keyboard.press('Tab'); }
  await p.waitForTimeout(400);
  return { c, p };
}
async function abas(p) { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); }
const naCelula = async (p, k) => { await p.locator('.dc-texto table.dc-tab-ed td').nth(k).click(); await p.keyboard.press('End'); await p.waitForTimeout(200); };
const aba = async (p) => { await abas(p); await p.click('.tab:has-text("Layout da Tabela")'); await p.waitForTimeout(300); };
/** tempo dentro da página: do clique no botão até a tela mostrar (dois quadros) */
const tempo = (p, sel) => p.evaluate((s) => new Promise((r) => { const b = document.querySelector(s); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), sel);

for (const [disp, op] of [['pc', { viewport: { width: 1366, height: 860 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await naCelula(p, 4); await abas(p); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-tabela.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    await naCelula(p, 4); await aba(p);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-layout.png` });
    await p.click('.ribbon [data-menu-faixa="selecionarTabDoc"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-selecionar.png` });
    await p.click('.rb-lista [data-cmd="tabelaDoc.selecionar|coluna"]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-coluna.png` });
    const m = { disp, tema };
    await naCelula(p, 4); await aba(p);
    m.inserir_abaixo_ms = await tempo(p, '.ribbon [data-cmd="tabelaDoc.inserirAbaixo"]'); await p.waitForTimeout(250);
    m.inserir_direita_ms = await tempo(p, '.ribbon [data-cmd="tabelaDoc.inserirDireita"]'); await p.waitForTimeout(250);
    await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
    await naCelula(p, 0); { const bb = await p.locator('.dc-texto table.dc-tab-ed td').nth(4).boundingBox(); await p.keyboard.down('Shift'); await p.mouse.click(bb.x + bb.width / 3, bb.y + bb.height / 2); await p.keyboard.up('Shift'); } await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-escolhidas.png` });
    await aba(p);
    m.mesclar_ms = await tempo(p, '.ribbon [data-cmd="tabelaDoc.mesclar"]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-mesclar.png` });
    await naCelula(p, 0); await aba(p); await p.click('.ribbon [data-cmd="tabelaDoc.dividir"]'); await p.waitForSelector('[data-janela-dividir]'); await p.waitForTimeout(350);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-dividir.png` });
    await p.click('.janela button:has-text("Cancelar")'); await p.waitForTimeout(250);
    await aba(p); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-excluir.png` });
    await p.keyboard.press('Escape');
    if (disp === 'pc' && tema === 'claro') {
      await abas(p); await p.click('.tab:has-text("Arquivo")');
      const [e] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
      await e.setFiles(FORM); await p.waitForSelector('.dc-folha'); await p.waitForTimeout(1500);
      await p.locator('.dc-texto > table.dc-tab-ed').nth(3).locator('td').nth(8).click(); await aba(p);
      m.form_inserir_abaixo_ms = await tempo(p, '.ribbon [data-cmd="tabelaDoc.inserirAbaixo"]'); await p.waitForTimeout(400);
      await p.screenshot({ path: `${PASTA}/depois-pc-claro-formulario.png` });
      const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      m.lento4x_form_inserir_abaixo_ms = await tempo(p, '.ribbon [data-cmd="tabelaDoc.inserirAbaixo"]');
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    }
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
