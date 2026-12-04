/* v0.6.126 (0.7.2a): prints para o crítico visual e a página de aprovação: Inserir › Cabeçalho e Rodapé (os menus), a edição do cabeçalho
   e do rodapé na folha com a aba Cabeçalho e Rodapé, as folhas depois de fechar e o cabeçalho de um .docx do Word aberto para editar;
   PC 1920 e 1366, celular, claro e escuro; antes = a versão no ar. Uso: node scripts/prints-critico-v06126.mjs <antes> <depois> <pasta>. Dados inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const ARQ = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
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
  await p.click('.dc-texto'); await p.keyboard.type('Relatório semanal de qualidade'); await p.keyboard.press('Enter'); await p.keyboard.type('Inspeções de campo concluídas nos talhões 1 a 4.');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await p.waitForTimeout(300); await p.keyboard.type('Pendências da semana seguinte.'); await p.waitForTimeout(400);
  return { c, p };
}
const ver = (p, k, onde) => p.evaluate(({ k, onde }) => document.querySelector(`.dc-folha[data-folha="${k}"]`).scrollIntoView({ block: onde }), { k, onde });
const menu = async (p, cel, m, id) => { await aba(p, 'Inserir'); if (cel) await rolarFim(p); await p.click(`.ribbon [data-menu-faixa="${m}"]`); if (id) { await p.click(`.rb-lista [data-cmd="${id}"]`); } await p.waitForTimeout(500); };
const tempo = (p, sel) => p.evaluate((s) => new Promise((r) => { const b = document.querySelector(s); const t0 = performance.now(); b.click(); requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))); }), sel);

for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await aba(p, 'Inserir'); if (cel) await rolarFim(p); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-inserir.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await aba(p, 'Inserir'); if (cel) await rolarFim(p); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-inserir.png` });
    await p.click('.ribbon [data-menu-faixa="cabecalhoDoc"]'); await p.waitForTimeout(500); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-cabecalho.png` });
    m.abrir_ms = await tempo(p, '.rb-lista [data-cmd="inserir.cabecalho|branco"]'); await p.waitForTimeout(400);
    await p.keyboard.type('Fazenda Exemplo · Controle de Qualidade');
    await aba(p, 'Página Inicial'); await p.click('.ribbon [data-cmd="formatar.centro"]'); await p.waitForTimeout(200);
    await aba(p, 'Cabeçalho e Rodapé'); await p.evaluate(() => document.querySelector('.dc-cr-edicao').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-editando-cabecalho.png` });
    await menu(p, cel, 'numeroPaginaDoc', null); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-numero.png` });
    await p.click('.rb-lista [data-cmd="inserir.numeroPagina|pe-xy"]'); await p.waitForTimeout(500);
    await aba(p, 'Cabeçalho e Rodapé'); await p.evaluate(() => document.querySelector('.dc-cr-edicao').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-editando-rodape.png` });
    await aba(p, 'Cabeçalho e Rodapé'); if (cel) await rolarFim(p);
    m.fechar_ms = await tempo(p, '.ribbon [data-cmd="cabecalho.fechar"]'); await p.waitForTimeout(400);
    await p.evaluate(() => { const f = document.querySelectorAll('.dc-folha'); f[0].scrollIntoView({ block: 'end' }); const a = document.querySelector('.dc-area'); a.scrollTop += a.clientHeight * 0.35; }); await p.waitForTimeout(300); /* o pé da folha 1 e o alto da folha 2 */
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folhas.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
/* o cabeçalho de um .docx do Word (a Cadeia de Custódia anonimizada, com tabela e logotipo) aberto para editar */
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op }); await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(DEPOIS + '#/docx'); await p.waitForSelector('[data-abrir-word]'); await p.setInputFiles('[data-word-arquivo]', ARQ); await p.waitForSelector('.dc-texto .dc-p'); await p.waitForTimeout(1800);
  await p.evaluate(() => document.querySelector('.dc-folha[data-folha="1"]').scrollIntoView({ block: 'start' })); await p.waitForTimeout(200);
  const q = await p.evaluate(() => { const r = document.querySelector('.dc-folha[data-folha="1"]').getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.top + r.height * 0.03 }; });
  await p.mouse.dblclick(q.x, q.y); await p.waitForTimeout(600);
  await p.screenshot({ path: `${PASTA}/depois-${disp}-claro-cadeia-cabecalho.png` });
  await c.close();
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await aba(p, 'Inserir'); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-inserir.png` });
  if (k === 'depois') { await p.click('.ribbon [data-menu-faixa="cabecalhoDoc"]'); await p.click('.rb-lista [data-cmd="inserir.cabecalho|tres"]'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('.dc-cr-edicao').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/depois-pc1366-claro-tres-partes.png` }); }
  await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
