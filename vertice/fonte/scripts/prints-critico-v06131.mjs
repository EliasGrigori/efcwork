/* v0.6.131 (0.7.3a): prints para o crítico visual e a página de aprovação: Inserir › Ilustrações › Imagens, a imagem selecionada
   com as alças e a aba Formato da Imagem, a janela Texto Alternativo e a imagem menor no meio do texto; PC 1920 e 1366, celular,
   claro e escuro; antes = a v0.6.130. Uso: node scripts/prints-critico-v06131.mjs <antes> <depois> <pasta> <figura.png>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA, FIG] = process.argv.slice(2);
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
  await p.click('.dc-texto'); await p.keyboard.type('Relatório semanal da recepção · Fazenda Exemplo'); await p.keyboard.press('Enter');
  await p.keyboard.type('A recepção de frutos ficou estável na semana, com o pico na quinta-feira.'); await p.keyboard.press('Enter');
  return { c, p };
}
const verImagem = (p) => p.evaluate(() => { const i = document.querySelector('.dc-texto img.dc-img'); if (i) i.scrollIntoView({ block: 'center' }); });

for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Inserir'); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inserir.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Inserir'); if (cel) await p.evaluate(() => document.querySelector('.ribbon [data-cmd="inserir.imagem"]').scrollIntoView({ inline: 'center', block: 'nearest' })); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-inserir.png` });
    const t0 = Date.now();
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]);
    await fc.setFiles(FIG); await p.waitForSelector('.dc-img-sel.sel'); m.inserir_ms = Date.now() - t0; await p.waitForTimeout(400);
    await p.keyboard.type(''); await aba(p, 'Formato da Imagem'); await verImagem(p); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-selecionada.png` });
    await p.click('.ribbon [data-cmd="imagemDoc.textoAlt"]'); await p.waitForTimeout(500);
    await p.fill('[data-janela-alt] textarea', 'Gráfico de barras com a recepção de frutos de segunda a sábado');
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-texto-alt.png` });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(400);
    await aba(p, 'Formato da Imagem'); const campo = p.locator('.ribbon [data-num="larguraImgDoc"] input'); await campo.fill('9'); await campo.press('Enter'); await p.waitForTimeout(500);
    await p.click('.dc-texto img.dc-img'); await p.waitForTimeout(200); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.keyboard.type('Figura 1. Recepção por dia.'); await p.waitForTimeout(300);
    await p.click('.dc-texto img.dc-img'); await p.waitForTimeout(300); await verImagem(p); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menor.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Inserir'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-inserir.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
