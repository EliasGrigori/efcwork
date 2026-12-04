/* v0.6.128 (0.7.2b): prints para o crítico visual e a página de aprovação: a aba Cabeçalho e Rodapé com Opções › Primeira Página Diferente,
   o "Cabeçalho da Primeira Página" em edição, a capa e a folha 2 depois de fechar, o menu Número de Página com "Formatar…" e a janela
   Formatar Números de Página; PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.127. Uso: node scripts/prints-critico-v06128.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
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
  await p.click('.dc-texto'); await p.keyboard.type('Relatório de Auditoria Interna'); await p.keyboard.press('Enter'); await p.keyboard.type('Fazenda Exemplo · dezembro');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await p.waitForTimeout(250); await p.keyboard.type('1. Escopo da auditoria.');
  await p.waitForTimeout(300);
  /* cabeçalho e número em todas as folhas */
  await aba(p, 'Inserir'); if (op.isMobile) await rolarFim(p); await p.click('.ribbon [data-menu-faixa="cabecalhoDoc"]'); await p.click('.rb-lista [data-cmd="inserir.cabecalho|branco"]'); await p.waitForTimeout(400);
  await p.keyboard.type('Auditoria Interna · Fazenda Exemplo'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await aba(p, 'Inserir'); if (op.isMobile) await rolarFim(p); await p.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.numeroPagina|pe-direita"]'); await p.waitForTimeout(400);
  return { c, p };
}
const duplo = async (p, k, onde) => { const q = await p.evaluate(({ k, onde }) => { const el = document.querySelector(`.dc-folha[data-folha="${k}"]`); el.scrollIntoView({ block: onde === 'alto' ? 'start' : 'end' }); const f = el.getBoundingClientRect(); return { x: f.left + f.width / 2, y: onde === 'alto' ? f.top + 16 : f.bottom - 16 }; }, { k, onde }); await p.mouse.dblclick(q.x, q.y); await p.waitForTimeout(500); };
const tempo = (p, sel) => p.evaluate((s) => new Promise((r) => { const b = document.querySelector(s); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), sel);
const meio = (p) => p.evaluate(() => { const f = document.querySelectorAll('.dc-folha'); f[0].scrollIntoView({ block: 'end' }); const a = document.querySelector('.dc-area'); a.scrollTop += a.clientHeight * 0.35; });

for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Cabeçalho e Rodapé'); await p.evaluate(() => document.querySelector('.dc-cr-edicao').scrollIntoView({ block: 'center' })); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-aba.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Cabeçalho e Rodapé'); await p.evaluate(() => document.querySelector('.dc-cr-edicao').scrollIntoView({ block: 'center' })); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-aba.png` });
    if (cel) await rolarFim(p);
    m.primeira_ms = await tempo(p, '.ribbon [data-cmd="cabecalho.primeira"]'); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('.ribbon [data-cmd="cabecalho.primeira"]').scrollIntoView({ inline: 'center', block: 'nearest' })); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-primeira-ligada.png` });
    await p.click('[data-cr-fechar]'); await p.waitForTimeout(300);
    await duplo(p, 1, 'alto'); await p.keyboard.type('Relatório de Auditoria · Capa'); await p.waitForTimeout(200);
    await aba(p, 'Cabeçalho e Rodapé'); await p.evaluate(() => document.querySelector('.dc-cr-edicao').scrollIntoView({ block: 'center' })); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-primeira.png` });
    await p.click('[data-cr-fechar]'); await p.waitForTimeout(400);
    await meio(p); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-capa-e-folha2.png` });
    await aba(p, 'Inserir'); if (cel) await rolarFim(p); await p.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]'); await p.waitForTimeout(500);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-numero.png` });
    await p.click('.rb-lista [data-cmd="inserir.formatarNumeros"]'); await p.waitForSelector('[data-janela-numeros]'); await p.click('[data-campo="fmt-lowerRoman"]'); await p.click('[data-campo="modo-comecar"]'); await p.waitForTimeout(400);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela.png` });
    m.formatar_ms = await tempo(p, '[data-janela-ok]'); await p.waitForTimeout(500);
    await p.evaluate(() => { document.querySelectorAll('.dc-folha')[1].scrollIntoView({ block: 'end' }); }); await p.waitForTimeout(300); /* o pé da folha 2, com o "ii" */
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-romanos.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Cabeçalho e Rodapé'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-aba.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
