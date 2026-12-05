/* v0.6.135 (0.7.3e): prints para o crítico visual e a página de aprovação: Página Inicial › Selecionar, três formas escolhidas juntas
   (Ctrl + clique), o laço do Selecionar Objetos, Alinhar e Distribuir, Agrupar, o grupo escolhido e o Painel de Seleção (com uma oculta);
   PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.134. Uso: node scripts/prints-critico-v06135.mjs <antes> <depois> <pasta>. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const verBotao = (p, sel) => p.evaluate((s) => { const b = document.querySelector('.ribbon ' + s); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }, sel);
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
  await p.click('.dc-texto'); await p.keyboard.type('Planta baixa do galpão · Fazenda Exemplo'); await p.keyboard.press('Enter');
  for (let i = 0; i < 4; i++) { await p.keyboard.type('Registro da inspeção do galpão: piso limpo, ralos tampados e lixeiras com tampa. '); await p.keyboard.press('Enter'); }
  return { c, p };
}
const folha = (p) => p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top, k: r.width / 595.3 }; });
async function desenhar(p, prst, x0, y0, x1, y1) {
  await aba(p, 'Inserir'); await verBotao(p, '[data-menu-faixa="formasDoc"]'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await p.waitForTimeout(700);
  await p.click(`[data-forma-gal="${prst}"]`); await p.waitForTimeout(250);
  await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x1, y1, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(700);
}
const caixa = (p, prst) => p.$eval(`.dc-texto .dc-forma[data-forma="${prst}"]`, (d) => { const r = d.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
const clicar = async (p, prst, mod) => { const c = await caixa(p, prst); if (mod) await p.keyboard.down(mod); await p.mouse.click(c.cx, c.cy); if (mod) await p.keyboard.up(mod); await p.waitForTimeout(350); };
const menu = async (p, m) => { await verBotao(p, `[data-menu-faixa="${m}"]`); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(450); };
const item = async (p, id) => { await p.click(`.rb-lista [data-cmd="${id}"]`); await p.waitForTimeout(800); };
const fechar = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Página Inicial'); await p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; }); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inicial.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Página Inicial'); await menu(p, 'selecionarDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-selecionar.png` }); await fechar(p);
    const F = await folha(p), K = F.k * 4 / 3;
    await desenhar(p, 'rect', F.x + 70 * K, F.y + 260 * K, F.x + 150 * K, F.y + 300 * K);
    await desenhar(p, 'ellipse', F.x + 200 * K, F.y + 280 * K, F.x + 260 * K, F.y + 330 * K);
    await desenhar(p, 'triangle', F.x + 330 * K, F.y + 250 * K, F.x + 390 * K, F.y + 300 * K);
    await clicar(p, 'rect'); await clicar(p, 'ellipse', 'Control'); await clicar(p, 'triangle', 'Control');
    m.marcadas = await p.$$eval('.dc-texto .dc-multi', (l) => l.length);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-varias.png` });
    await aba(p, 'Formato da Forma'); await menu(p, 'alinharObjDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-alinhar.png` });
    await item(p, 'objetos.alinhar|meio');
    await clicar(p, 'rect'); await clicar(p, 'ellipse', 'Control'); await clicar(p, 'triangle', 'Control');
    await aba(p, 'Formato da Forma'); await menu(p, 'alinharObjDoc'); await item(p, 'objetos.alinhar|distH');
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-alinhadas.png` });
    if (!cel) {
      await p.mouse.click(F.x + 20, F.y + 20); await aba(p, 'Página Inicial'); await menu(p, 'selecionarDoc'); await item(p, 'editar.selecionarObjetos');
      const [a, b] = [await caixa(p, 'rect'), await caixa(p, 'triangle')];
      await p.mouse.move(a.l - 14, Math.min(a.t, b.t) - 14); await p.mouse.down(); await p.mouse.move((a.l + b.r) / 2, (a.b + b.b) / 2 + 10, { steps: 4 });
      await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-laco.png` });
      await p.mouse.move(b.r + 14, Math.max(a.b, b.b) + 14, { steps: 3 }); await p.mouse.up(); await p.waitForTimeout(400); await fechar(p);
    }
    await clicar(p, 'rect'); await clicar(p, 'ellipse', 'Control'); await clicar(p, 'triangle', 'Control');
    await aba(p, 'Formato da Forma'); await menu(p, 'agruparObjDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-agrupar.png` });
    await item(p, 'objetos.agrupar|agrupar');
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-grupo.png` });
    await p.mouse.click(F.x + 20, F.y + 20); await p.waitForTimeout(300);
    await desenhar(p, 'star5', F.x + 420 * K, F.y + 380 * K, F.x + 480 * K, F.y + 440 * K);
    await aba(p, 'Página Inicial'); await menu(p, 'selecionarDoc'); await item(p, 'objetos.painel'); await p.waitForSelector('[data-painel-selecao]'); await p.waitForTimeout(300);
    await p.click('[data-painel-selecao] [data-ps-olho] >> nth=0').catch(() => {}); await p.waitForTimeout(500);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-painel.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Página Inicial'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-inicial.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
