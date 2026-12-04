/* v0.6.134 (0.7.3d): prints para o crítico visual e a página de aprovação: Inserir com Formas e Caixa de Texto, a galeria das formas,
   desenhar na folha, a folha com um fluxograma pequeno, a aba Formato da Forma, Alterar Forma, Estilos, Preenchimento, Contorno,
   Espessura, Traços, Setas, Direção e Alinhar Texto, escrever dentro, os modelos de Caixa de Texto e a janela Formatar Forma;
   PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.133. Uso: node scripts/prints-critico-v06134.mjs <antes> <depois> <pasta>. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const verFim = (p, cel) => (cel ? p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; }) : null);
const verIni = (p) => p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = 0; });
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
  await p.click('.dc-texto'); await p.keyboard.type('Fluxo da recepção de frutos · Fazenda Exemplo'); await p.keyboard.press('Enter');
  for (let i = 0; i < 3; i++) { await p.keyboard.type('Cada lote é conferido na chegada. O que não atende vai para a área de bloqueio até a decisão do responsável. '); await p.keyboard.press('Enter'); }
  return { c, p };
}
const folha = (p) => p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, k: r.width / 595.3 }; });
async function desenhar(p, prst, x0, y0, x1, y1, cel) {
  await aba(p, 'Inserir'); await verFim(p, cel); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await p.waitForTimeout(700);
  await p.click(`[data-forma-gal="${prst}"]`); await p.waitForTimeout(250);
  await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x1, y1, { steps: 4 }); await p.mouse.up(); /* também no celular: arrastar (um toque faz a de 2,54 cm) */
  await p.waitForTimeout(700);
}
const escolher = async (p, prst) => { const f = await p.$(`.dc-texto .dc-forma[data-forma="${prst}"]`); const r = await f.boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await p.waitForTimeout(350); };
const menu = async (p, m) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(450); };
const fechar = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Inserir'); await verFim(p, cel); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inserir.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Inserir'); await verFim(p, cel); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-inserir.png` });
    await menu(p, 'formasDoc'); await p.waitForTimeout(500); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-formas.png` }); await fechar(p);
    const F = await folha(p), K = F.k * 4 / 3;
    await desenhar(p, 'flowChartTerminator', F.x + 60 * K, F.y + 250 * K, F.x + 170 * K, F.y + 285 * K, cel);
    await desenhar(p, 'flowChartDecision', F.x + 240 * K, F.y + 240 * K, F.x + 340 * K, F.y + 300 * K, cel);
    await desenhar(p, 'straightConnector1:seta', F.x + 172 * K, F.y + 268 * K, F.x + 238 * K, F.y + 268 * K, cel);
    await escolher(p, 'flowChartTerminator'); await p.mouse.dblclick(...(await p.$eval('.dc-texto .dc-forma[data-forma="flowChartTerminator"]', (d) => { const r = d.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })));
    await p.waitForTimeout(700); await p.keyboard.type('Início');
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-escrevendo.png` });
    await p.mouse.click(F.x + 20, F.y + 20); await p.waitForTimeout(500);
    await escolher(p, 'flowChartDecision'); await aba(p, 'Formato da Forma');
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-formato.png` });
    if (cel) { await verFim(p, cel); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-formato-fim.png` }); await verIni(p); }
    await menu(p, 'estilosFormaDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-estilos.png` });
    await p.click('[data-estilo-forma="accent6:cheio"]'); await p.waitForTimeout(500);
    await escolher(p, 'flowChartDecision'); await aba(p, 'Formato da Forma'); await menu(p, 'alterarFormaDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-alterar.png` }); await fechar(p);
    await escolher(p, 'flowChartDecision'); await aba(p, 'Formato da Forma'); await menu(p, 'preenchimentoFormaDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-preenchimento.png` }); await fechar(p);
    await escolher(p, 'flowChartDecision'); await aba(p, 'Formato da Forma'); await verFim(p, cel); await menu(p, 'setasFormaDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-setas.png` }); await fechar(p);
    await escolher(p, 'flowChartDecision'); await aba(p, 'Formato da Forma'); await verFim(p, cel); await menu(p, 'direcaoFormaDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-direcao.png` }); await fechar(p);
    await escolher(p, 'flowChartDecision'); await aba(p, 'Formato da Forma'); await verFim(p, cel); await p.click('.ribbon [data-cmd="formaDoc.painel"]'); await p.waitForSelector('[data-janela-forma]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-forma.png` });
    await p.click('[data-janela-forma] [data-aba="texto"]'); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-forma-texto.png` });
    await p.click('.janela button:has-text("Cancelar")'); await p.waitForTimeout(300);
    await p.click('.dc-texto p >> nth=3'); await aba(p, 'Inserir'); await verFim(p, cel); await menu(p, 'caixaTextoDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-caixa.png` });
    m.caixa_ms = await p.evaluate(() => new Promise((r) => { const b = document.querySelector('[data-caixa-modelo="atencao"]'); const t0 = performance.now(); b.click(); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))), 0); }));
    await p.waitForTimeout(900);
    await p.mouse.click(F.x + 20, F.y + 20); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('.dc-texto').scrollIntoView({ block: 'start' })); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folha.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Inserir'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-inserir.png` }); await c.close(); }
{ const { c, p } = await abrir(DEPOIS, { viewport: { width: 1366, height: 860 } }, 'claro'); const F = await folha(p), K = F.k * 4 / 3; await desenhar(p, 'rect', F.x + 60 * K, F.y + 250 * K, F.x + 170 * K, F.y + 285 * K, false); await aba(p, 'Formato da Forma'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/depois-pc1366-claro-formato.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
