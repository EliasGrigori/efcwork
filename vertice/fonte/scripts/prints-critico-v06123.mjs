/* v0.6.123 (0.7.1g): prints para o crítico visual e a página de aprovação: Design da Tabela › Bordas (Estilo, Espessura e Cor da Caneta,
   Pincel de Bordas) e Layout da Tabela › Exibir Linhas de Grade; PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.120 no ar.
   Uso: node scripts/prints-critico-v06123.mjs <antes> <depois> <pasta>. Dados inventados. */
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
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await naCelula(p, 4); await aba(p, 'Design da Tabela'); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-design.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await naCelula(p, 4); await aba(p, 'Design da Tabela'); if (disp === 'celular') await rolarFim(p); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-design.png` });
    await p.click('.ribbon [data-menu-faixa="estiloCanetaDoc"]'); await p.waitForTimeout(700); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-estilo.png` });
    m.estilo_ms = await tempo(p, '.rb-lista [data-cmd="tabelaDoc.estiloCaneta|dashed"]'); await p.waitForTimeout(200);
    await aba(p, 'Design da Tabela'); if (disp === 'celular') await rolarFim(p); await p.click('.ribbon [data-menu-faixa="espessuraDoc"]'); await p.waitForTimeout(700); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-espessura.png` });
    await p.click('.rb-lista [data-cmd="tabelaDoc.espessura|12"]'); await p.waitForTimeout(200);
    await aba(p, 'Design da Tabela'); if (disp === 'celular') await rolarFim(p); await p.click('.ribbon [data-menu-faixa="corCanetaDoc"]'); await p.waitForTimeout(700); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-cor.png` });
    await p.click('[data-paleta-sombra] [data-cor-sombra="0070C0"]'); await p.waitForTimeout(200);
    await p.locator('.dc-texto table.dc-tab-ed td').nth(0).click(); await p.keyboard.down('Shift'); await p.locator('.dc-texto table.dc-tab-ed td').nth(2).click(); await p.keyboard.up('Shift');
    await aba(p, 'Design da Tabela'); if (disp === 'celular') await rolarFim(p); await p.click('.ribbon [data-menu-faixa="bordasTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.bordas|inferior"]'); await p.waitForTimeout(300);
    await aba(p, 'Design da Tabela'); if (disp === 'celular') await rolarFim(p); await p.click('.ribbon [data-cmd="tabelaDoc.pincel"]'); await p.waitForTimeout(200);
    const r = await p.locator('.dc-texto table.dc-tab-ed td').nth(11).boundingBox();
    m.pincel_ms = await p.evaluate(({ x, y }) => new Promise((res) => { const t0 = performance.now(); const el = document.elementFromPoint(x, y); el.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, clientX: x, clientY: y })); requestAnimationFrame(() => requestAnimationFrame(() => res(Math.round(performance.now() - t0)))); }), { x: r.x + r.width / 2, y: r.y + r.height - 2 });
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-pincel.png` });
    await p.keyboard.press('Escape');
    await naCelula(p, 4); await aba(p, 'Layout da Tabela'); await p.click('.ribbon [data-cmd="tabelaDoc.linhasGrade"]'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-grade.png` });
    /* a tabela sem bordas: a grade aparece em tudo (o caso de uso principal) */
    await naCelula(p, 0); await aba(p, 'Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="selecionarTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.selecionar|tabela"]');
    await aba(p, 'Design da Tabela'); if (disp === 'celular') await rolarFim(p); await p.click('.ribbon [data-menu-faixa="bordasTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.bordas|nenhuma"]'); await p.waitForTimeout(300);
    await p.click('.dc-texto > p:first-of-type'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-grade-sem-borda.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) for (const ab of ['Design da Tabela', 'Layout da Tabela']) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await naCelula(p, 4); await aba(p, ab);
  await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-${ab.startsWith('D') ? 'design' : 'layout'}.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
