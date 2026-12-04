/* v0.6.132 (0.7.3b): prints para o crítico visual e a página de aprovação: a aba Inserir com Texto e Símbolos, a galeria do Símbolo,
   a janela Símbolo (categorias e Caracteres Especiais), Data e Hora, Linha de Assinatura e a folha com o resultado; PC 1920 e 1366,
   celular, claro e escuro; antes = a v0.6.131. Uso: node scripts/prints-critico-v06132.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const verFim = (p, cel) => (cel ? p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; }) : null);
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
  await p.click('.dc-texto'); await p.keyboard.type('Registro de temperatura da câmara fria · Fazenda Exemplo'); await p.keyboard.press('Enter');
  await p.keyboard.type('Faixa aceita: 8 a 12');
  return { c, p };
}
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Inserir'); await verFim(p, cel); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inserir.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Inserir'); await verFim(p, cel); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-inserir.png` });
    await p.click('.ribbon [data-menu-faixa="simboloDoc"]'); await p.waitForTimeout(350);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria.png` });
    m.simbolo_ms = await p.evaluate(() => new Promise((r) => { const b = document.querySelector('[data-simbolo="°"]'); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }));
    await p.keyboard.type('C.'); await p.keyboard.press('Enter'); await p.keyboard.type('Responsável: ');
    await aba(p, 'Inserir'); await verFim(p, cel); await p.click('.ribbon [data-menu-faixa="simboloDoc"]'); await p.click('.rb-lista [data-cmd="inserir.maisSimbolos"]'); await p.waitForTimeout(500);
    await p.selectOption('[data-janela-simbolo] [data-campo="categoria"]', 'Setas'); await p.click('[data-janela-simbolo] [data-simbolo="→"]'); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-simbolo.png` });
    await p.click('[data-janela-simbolo] [data-aba="especiais"]'); await p.click('[data-janela-simbolo] [data-especial=" "]'); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-especiais.png` });
    await p.click('[data-janela-simbolo-fechar]'); await p.waitForTimeout(300);
    await p.keyboard.type('Controle de Qualidade'); await p.keyboard.press('Enter'); await p.keyboard.type('Data: ');
    await aba(p, 'Inserir'); await verFim(p, cel); await p.click('.ribbon [data-cmd="inserir.dataHora"]'); await p.waitForTimeout(500);
    await p.click(`[data-janela-data] [data-formato="d 'de' MMMM 'de' yyyy"]`);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-data.png` });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(300); await p.keyboard.press('Enter');
    await aba(p, 'Inserir'); await verFim(p, cel); await p.click('.ribbon [data-cmd="inserir.assinatura"]'); await p.waitForTimeout(500);
    await p.fill('[data-janela-assinatura] [data-campo="signatario"]', 'Ana Exemplo'); await p.fill('[data-janela-assinatura] [data-campo="cargo"]', 'Analista de Qualidade');
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-assinatura.png` });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(900);
    await p.click('.dc-texto > :nth-child(2)'); await p.waitForTimeout(200);
    await p.evaluate(() => document.querySelector('.dc-texto').scrollIntoView({ block: 'start' })); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folha.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Inserir'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-inserir.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
