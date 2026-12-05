/* v0.6.136 (0.7.3f): prints para o crítico visual e a página de aprovação: Inserir com Ícones e Gráfico, a janela do Gráfico (mini planilha
   e prévia), o gráfico na folha com a aba Design do Gráfico, Alterar Tipo, Legenda, Editar Dados, a janela dos Ícones (busca e vários)
   e a folha com os ícones; PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.135.
   Uso: node scripts/prints-critico-v06136.mjs <antes> <depois> <pasta>. */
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
  await p.click('.dc-texto'); await p.keyboard.type('Relatório mensal da recepção · Fazenda Exemplo'); await p.keyboard.press('Enter');
  await p.keyboard.type('Os lotes recebidos e bloqueados no trimestre estão no gráfico abaixo. Os ícones marcam os cuidados da área.'); await p.keyboard.press('Enter');
  return { c, p };
}
const escolherGrafico = async (p) => { const r = await p.$eval('.dc-texto .dc-grafico', (d) => { d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }); await p.mouse.click(...r); await p.waitForTimeout(400); };
const menu = async (p, m) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(450); };
const fechar = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Inserir'); await verIni(p); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inserir.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Inserir'); await verIni(p); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-inserir.png` });
    await verBotao(p, '[data-cmd="inserir.grafico"]');
    const t0 = Date.now(); await p.click('.ribbon [data-cmd="inserir.grafico"]'); await p.waitForSelector('[data-janela-grafico] .dc-graf-svg svg'); m.janela_ms = Date.now() - t0; await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-grafico.png` });
    await p.fill('[data-campo="titulo"]', 'Lotes por mês');
    for (const [k, v] of [['0:1', 'Recebidos'], ['0:2', 'Bloqueados'], ['0:3', 'Liberados'], ['1:0', 'Jan'], ['2:0', 'Fev'], ['3:0', 'Mar'], ['4:0', 'Abr'], ['1:1', '42'], ['2:1', '38'], ['3:1', '51'], ['4:1', '47'], ['1:2', '3'], ['2:2', '5'], ['3:2', '2'], ['4:2', '4'], ['1:3', '39'], ['2:3', '33'], ['3:3', '49'], ['4:3', '43']]) await p.fill(`[data-cel="${k}"]`, v).catch(() => {});
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-grafico-dados.png` });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(1500);
    await escolherGrafico(p); await aba(p, 'Design do Gráfico').catch(() => {});
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-design.png` });
    if (cel) { await verFim(p, cel); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-design-fim.png` }); await verIni(p); }
    await menu(p, 'tipoGrafDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-tipo.png` }); await fechar(p);
    await escolherGrafico(p); await aba(p, 'Design do Gráfico').catch(() => {}); await menu(p, 'legendaGrafDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-legenda.png` });
    await p.click('.rb-lista [data-cmd="graficoDoc.legenda|dir"]').catch(() => fechar(p)); await p.waitForTimeout(900);
    await escolherGrafico(p); await aba(p, 'Design do Gráfico').catch(() => {}); await p.click('.ribbon [data-cmd="graficoDoc.editarDados"]'); await p.waitForSelector('[data-janela-grafico]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-editar-dados.png` });
    await p.click('[data-janela-grafico] [data-tipo-graf="combinado"]').catch(() => {}); await p.waitForTimeout(250);
    await p.click('[data-janela-ok]'); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('.dc-texto').focus()); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
    await aba(p, 'Inserir'); await verBotao(p, '[data-cmd="inserir.icone"]'); await p.click('.ribbon [data-cmd="inserir.icone"]'); await p.waitForSelector('[data-janela-icones]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-icones.png` });
    await p.fill('[data-campo="busca"]', 'capacete'); await p.waitForTimeout(200); await p.click('[data-icone="helmet"]');
    await p.fill('[data-campo="busca"]', ''); await p.waitForTimeout(200); await p.click('[data-icone="truck"]').catch(() => {}); await p.click('[data-icone="leaf"]').catch(() => {});
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-icones-escolhidos.png` });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(1500);
    await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelector('.dc-texto').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folha.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Inserir'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-inserir.png` }); await c.close(); }
{ const { c, p } = await abrir(DEPOIS, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="inserir.grafico"]'); await p.waitForSelector('[data-janela-grafico]'); await p.click('[data-janela-ok]'); await p.waitForTimeout(1500); await escolherGrafico(p); await aba(p, 'Design do Gráfico'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/depois-pc1366-claro-design.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
