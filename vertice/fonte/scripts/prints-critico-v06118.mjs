/* v0.6.117 e v0.6.118 (0.7.1c): prints para o crítico visual e a página de aprovação (Design da Tabela: aba, galeria, sombreamento,
   bordas; Layout › Tamanho da Célula; cabeçalho repetido no alto da folha 2; PC e celular, claro e escuro; antes = a v0.6.115 no ar)
   e as medidas de fluidez dentro da página (estilo, sombreamento, opção de estilo; escrever numa tabela longa de 50 linhas com cabeçalho
   repetido; também com o PC 4× mais lento). Uso: node scripts/prints-critico-v06118.mjs <antes> <depois> <pasta>. Dados inventados. */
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

for (const [disp, op] of [['pc', { viewport: { width: 1366, height: 860 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await naCelula(p, 4); await abas(p); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-tabela.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await naCelula(p, 4); await aba(p, 'Design da Tabela');
    await p.click('.ribbon [data-menu-faixa="estilosTabDoc"]'); await p.waitForSelector('[data-galeria-estilos]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria.png` });
    m.estilo_ms = await tempo(p, '[data-estilo-tab="grade4azul"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-design.png` });
    await aba(p, 'Design da Tabela');
    m.opcao_ms = await tempo(p, '.ribbon [data-cmd="tabelaDoc.primeiraCol"]'); await p.waitForTimeout(250);
    await p.keyboard.press('Control+z'); await p.waitForTimeout(250);
    await naCelula(p, 7); await aba(p, 'Design da Tabela'); await p.click('.ribbon [data-menu-faixa="sombreamentoDoc"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-sombreamento.png` });
    m.sombrear_ms = await tempo(p, '[data-cor-sombra="FFF2CC"]'); await p.waitForTimeout(300);
    await aba(p, 'Design da Tabela'); await p.click('.ribbon [data-menu-faixa="bordasTabDoc"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-bordas.png` });
    await p.keyboard.press('Escape');
    await naCelula(p, 4); await aba(p, 'Layout da Tabela');
    if (disp === 'celular') await p.evaluate(() => { const r = document.querySelector('.ribbon'); r.scrollLeft = r.scrollWidth; });
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-tamanho.png` });
    /* tabela longa com cabeçalho repetido */
    await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End');
    await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.tabela"]'); await p.waitForSelector('[data-janela-tabela]');
    await p.fill('[data-campo="colunas"]', '3'); await p.fill('[data-campo="linhas"]', '50'); await p.click('[data-janela-ok]'); await p.waitForTimeout(500);
    for (const t of ['Data', 'Hora', 'Cloro (mg/L)']) { await p.keyboard.type(t); await p.keyboard.press('Tab'); }
    await p.locator('.dc-texto > table.dc-tab-ed').nth(1).locator('td').nth(0).click(); await aba(p, 'Design da Tabela'); await p.click('.ribbon [data-menu-faixa="estilosTabDoc"]'); await p.click('[data-estilo-tab="grade4verde"]'); await p.waitForTimeout(300);
    await aba(p, 'Layout da Tabela'); await p.click('.ribbon [data-cmd="tabelaDoc.repetirCabecalho"]'); await p.waitForTimeout(800);
    await p.evaluate(() => { const r = document.querySelector('.dc-texto tr.dc-cab-rep'); if (r) r.scrollIntoView({ block: 'center' }); });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-repetir.png` });
    await p.locator('.dc-texto > table.dc-tab-ed').nth(1).locator('td').nth(30).click(); await p.waitForTimeout(200);
    m.escrever_tabela_longa_ms = await pior(() => tempoEscrever(p));
    if (disp === 'pc' && tema === 'claro') {
      const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      m.lento4x_escrever_tabela_longa_ms = await pior(() => tempoEscrever(p), 4);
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
