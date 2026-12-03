/* v0.6.112: prints para o crítico visual e para a página de aprovação (as três janelas de listas, antes e depois,
   PC e celular, claro e escuro) e as medidas de fluidez (abrir e aplicar cada janela, salto de tela, tarefas longas).
   Uso: node scripts/prints-critico-v06112.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const img = {}, medidas = [];
const guardar = (k) => { img[k] = 'data:image/png;base64,' + readFileSync(`${PASTA}/${k}.png`).toString('base64'); };
const JANELAS = [['marcadoresDoc', 'formatar.novoMarcador', 'marcador'], ['numeradaDoc', 'formatar.novoFormatoNumero', 'numero'], ['niveisDoc', 'formatar.novaListaNiveis', 'niveis']];
async function abrirDoc(base, op, tema) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => {
    globalThis.EFC_MENU_FIXO = true;
    globalThis.__cls = 0; globalThis.__longas = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) globalThis.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) globalThis.__longas.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
  });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  for (const t of ['Coletar a amostra', 'Medir o cloro', 'Anotar o resultado']) { await p.keyboard.type(t); await p.keyboard.press('Enter'); }
  await p.keyboard.type('Lavar o frasco'); await p.waitForTimeout(500);
  await p.keyboard.press('Control+a');
  return { c, p };
}
const abrirMenu = async (p, m) => { if (!(await p.$('.ribbon'))) return false; await p.click('.tab:has-text("Página Inicial")'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(250); return true; };
for (const [disp, op] of [['pc', { viewport: { width: 1366, height: 860 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    /* antes: o menu sem as janelas */
    { const { c, p } = await abrirDoc(ANTES, op, tema);
      if (disp === 'pc') { await abrirMenu(p, 'marcadoresDoc'); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-menu.png` }); guardar(`antes-${disp}-${tema}-menu`); }
      await c.close(); }
    const { c, p } = await abrirDoc(DEPOIS, op, tema);
    if (disp === 'pc') { await abrirMenu(p, 'marcadoresDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu.png` }); guardar(`depois-${disp}-${tema}-menu`); await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
    for (const [m, cmd, nome] of JANELAS) {
      let t0 = 0;
      if (disp === 'pc') { await abrirMenu(p, m); t0 = await p.evaluate(() => performance.now()); await p.click(`.rb-lista [data-cmd="${cmd}"]`); }
      else { await p.keyboard.press('Alt+q').catch(() => {}); const i = await p.waitForSelector('.paleta input, [data-paleta] input'); await i.fill({ marcador: 'Definir Novo Marcador', numero: 'Definir Novo Formato', niveis: 'Definir Nova Lista' }[nome]); t0 = await p.evaluate(() => performance.now()); await p.keyboard.press('Enter'); }
      await p.waitForSelector(`[data-janela-lista="${nome}"]`);
      const abrir = await p.evaluate((t) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t))))), t0);
      await p.waitForTimeout(450);
      if (nome === 'marcador') { await p.click('[data-simbolo="★"]'); await p.selectOption('[data-campo="cor"]', 'C00000'); }
      if (nome === 'numero') { await p.selectOption('[data-campo="fmt"]', 'upperRoman'); await p.fill('[data-campo="antes"]', 'Etapa '); await p.fill('[data-campo="depois"]', ':'); }
      if (nome === 'niveis') { await p.click('[data-nivel="2"]'); await p.selectOption('[data-campo="fmt"]', 'lowerLetter'); await p.fill('[data-campo="depois"]', ')'); await p.uncheck('[data-campo="incluir"]'); }
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-${nome}.png` }); guardar(`depois-${disp}-${tema}-${nome}`);
      /* aplicar: do clique no OK até a folha mostrar o marcador novo */
      const antesOk = await p.evaluate(() => performance.now());
      await p.click('[data-janela-ok]');
      const aplicar = await p.evaluate((t) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t))))), antesOk);
      await p.waitForTimeout(400);
      medidas.push({ disp, tema, janela: nome, abrir_ms: abrir, aplicar_ms: aplicar });
    }
    if (disp === 'pc' && tema === 'claro') { await p.screenshot({ path: `${PASTA}/depois-pc-claro-folha.png`, clip: { x: 300, y: 150, width: 760, height: 330 } }); guardar('depois-pc-claro-folha'); }
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ disp, tema, cls: extra.cls, tarefas_longas_ms: extra.longas });
    await c.close();
  }
}
writeFileSync(`${PASTA}/imagens.json`, JSON.stringify(img));
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
await nav.close();
console.log(JSON.stringify(medidas));
