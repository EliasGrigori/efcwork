/* v0.6.130 (0.7.2d): prints para o crítico visual e a página de aprovação: a aba Design com Marca D'água, o menu dela,
   a folha com CÓPIA NÃO CONTROLADA, a janela Marca D'água Personalizada (texto e imagem), a folha com a imagem e as folhas a 50%;
   PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.129. Uso: node scripts/prints-critico-v06130.mjs <antes> <depois> <pasta> <logo.png>.
   Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA, LOGO] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const rolarFim = (p) => p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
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
  await p.click('.dc-texto'); await p.keyboard.type('POP-007 · Amostragem de frutos para análise'); await p.keyboard.press('Enter');
  await p.keyboard.type('1. Objetivo: definir como coletar as amostras de mamão e acerola na recepção do packing house.'); await p.keyboard.press('Enter');
  await p.keyboard.type('2. Responsável: Controle de Qualidade.');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await p.waitForTimeout(250); await p.keyboard.type('3. Registros.');
  await aba(p, 'Inserir'); if (op.isMobile) await rolarFim(p); await p.click('.ribbon [data-menu-faixa="cabecalhoDoc"]'); await p.click('.rb-lista [data-cmd="inserir.cabecalho|branco"]'); await p.waitForTimeout(400);
  await p.keyboard.type('Fazenda Exemplo · Revisão 3'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('.dc-area').scrollTo(0, 0));
  return { c, p };
}
const tempo = (p, sel) => p.evaluate((s) => new Promise((r) => { const b = document.querySelector(s); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), sel);
const verMeio = (p) => p.evaluate(() => { const m = document.querySelector('.dc-folha[data-folha="1"] .dc-marca'); if (m) m.scrollIntoView({ block: 'center' }); });
const verDesign = (p, cel) => (cel ? p.evaluate(() => document.querySelector('.ribbon [data-menu-faixa="marcaDaguaDoc"]').scrollIntoView({ inline: 'center', block: 'nearest' })) : null);

for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Layout'); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-aba.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Design'); await verDesign(p, cel); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-aba.png` });
    await p.click('.ribbon [data-menu-faixa="marcaDaguaDoc"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu.png` });
    m.marca_ms = await tempo(p, '.rb-lista [data-cmd="design.marca|copia"]'); await p.waitForTimeout(500);
    await verMeio(p); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-copia.png` });
    /* a janela: texto */
    await aba(p, 'Design'); await verDesign(p, cel); await p.click('.ribbon [data-menu-faixa="marcaDaguaDoc"]'); await p.click('.rb-lista [data-cmd="design.marcaPersonalizada"]'); await p.waitForTimeout(600);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-texto.png` });
    await p.click('[data-janela-marca] [data-op="imagem"]'); await p.setInputFiles('[data-janela-marca] input[type=file]', LOGO); await p.waitForTimeout(600);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-imagem.png` });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(700);
    await verMeio(p); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-imagem.png` });
    /* horizontal e vermelha, e as folhas a 50% */
    await aba(p, 'Design'); await verDesign(p, cel); await p.click('.ribbon [data-menu-faixa="marcaDaguaDoc"]'); await p.click('.rb-lista [data-cmd="design.marcaPersonalizada"]'); await p.waitForTimeout(600);
    await p.click('[data-janela-marca] [data-op="texto"]'); await p.fill('[data-janela-marca] [data-campo="texto"]', 'OBSOLETO');
    await p.click('[data-janela-marca] [data-cor="#C00000"]'); await p.click('[data-janela-marca] [data-layout="horizontal"]'); await p.click('[data-janela-ok]'); await p.waitForTimeout(700);
    await aba(p, 'Exibir'); await p.click('.ribbon [data-menu-faixa="zoomDoc"]'); await p.click('.rb-lista [data-cmd="exibir.zoom|50"]'); await p.waitForTimeout(600);
    await p.evaluate(() => document.querySelectorAll('.dc-folha')[0].scrollIntoView({ block: 'start' })); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folhas.png` });
    await p.evaluate(() => document.querySelector('.dc-folha[data-folha="2"] .dc-marca').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folhas-2.png` }); /* (crítico) o meio da folha 2, com a marca */
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, k === 'antes' ? 'Layout' : 'Design'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-aba.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
