/* v0.6.138 (0.7.2e): prints para o crítico visual e a página de aprovação: Layout com Colunas e Quebras (os menus abertos), a folha com
   título numa coluna, o texto em duas colunas equilibradas e a assinatura embaixo, as quebras com o ¶ ligado, a janela Mais Colunas,
   três colunas com linha entre e a Esquerda; PC 1920, celular 390, claro e escuro; antes = a v0.6.137 (no ar).
   Uso: node scripts/prints-critico-v06138.mjs <pasta antes> <pasta depois> <pasta dos prints>. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { servir } from './servirPasta.mjs';
const [PA, PD, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const SA = await servir(PA), SD = await servir(PD);
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Layout")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const verBotao = (p, sel) => p.evaluate((s) => { const b = document.querySelector('.ribbon ' + s); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }, sel);
const L = 'Conferir a temperatura da câmara fria no começo e no fim do turno e anotar na planilha de controle.';
async function abrir(base, op, tema, texto = true) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => {
    globalThis.EFC_MENU_FIXO = true; globalThis.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) globalThis.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  if (texto) {
    await p.keyboard.type('POP 07 · CONTROLE DA CÂMARA FRIA'); await p.keyboard.press('Enter');
    for (let i = 1; i <= 12; i++) { await p.keyboard.type(`${i}. ${L}`); await p.keyboard.press('Enter'); }
    await p.keyboard.type('Responsável: ____________________   Data: ___/___/____');
  }
  return { c, p };
}
const menu = async (p, m) => { await verBotao(p, `[data-menu-faixa="${m}"]`); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(450); };
const item = async (p, m, id) => { await menu(p, m); await p.click(`.rb-lista [data-cmd="${id}"]`); await p.waitForTimeout(900); };
const fechar = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
/** cursor no fim (ou começo) do parágrafo i, pelo clique */
const cursorEm = async (p, i, comeco = false) => {
  const r = await p.evaluate(([i, c]) => { const d = document.querySelectorAll('.dc-texto > .dc-p')[i]; d.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(d, 4); let t, u = null, f = null; while ((t = w.nextNode())) if (t.data.replace(/​/g, '').length && !t.parentElement.closest('.dc-vao')) { if (!f) f = t; u = t; }
    if (!u) { const q = d.getBoundingClientRect(); return [q.left + 4, q.top + q.height / 2]; }
    const rg = document.createRange(); if (c) { rg.setStart(f, 0); rg.setEnd(f, 1); } else { rg.setStart(u, u.data.length - 1); rg.setEnd(u, u.data.length); }
    const q = [...rg.getClientRects()].pop(); return [c ? q.left + 0.5 : q.right + 2, q.top + q.height / 2]; }, [i, comeco]);
  await p.mouse.click(...r); await p.waitForTimeout(150); await p.keyboard.press(comeco ? 'Home' : 'End');
};
/** o POP: título numa coluna (Contínua), os 12 itens em duas colunas (equilibradas antes da Contínua de baixo) e a assinatura */
async function montarPop(p) {
  await cursorEm(p, 0); await aba(p, 'Layout'); await item(p, 'quebrasDoc', 'pagina.quebraSecao|continua');
  await cursorEm(p, 12); await item(p, 'quebrasDoc', 'pagina.quebraSecao|continua');
  await cursorEm(p, 3); await item(p, 'colunasDoc', 'pagina.colunas|duas');
  await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(400);
}
const foto = (p, n) => p.screenshot({ path: `${PASTA}/${n}.png` });
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(SA.url, op, tema, false); await aba(p, 'Layout'); await menu(p, 'quebrasDoc'); await foto(p, `antes-${disp}-${tema}-quebras`); await c.close(); }
    const { c, p } = await abrir(SD.url, op, tema);
    const m = { disp, tema };
    await aba(p, 'Layout'); await menu(p, 'quebrasDoc'); await foto(p, `depois-${disp}-${tema}-quebras`); await fechar(p);
    await menu(p, 'colunasDoc'); await foto(p, `depois-${disp}-${tema}-menu-colunas`); await fechar(p);
    await montarPop(p); await foto(p, `depois-${disp}-${tema}-pop`);
    await p.keyboard.press('Control+Shift+*'); await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-marcas`); await p.keyboard.press('Control+Shift+*');
    await cursorEm(p, 3); await item(p, 'colunasDoc', 'pagina.maisColunas'); await p.waitForSelector('[data-janela-colunas]'); await p.click('[data-pronta="tres"]'); await p.check('[data-campo="linha"]'); await p.waitForTimeout(300);
    await foto(p, `depois-${disp}-${tema}-janela`);
    m.janela = await p.$eval('[data-janela-colunas]', (d) => { const r = d.closest('.rg-jan, [role=dialog]') || d; const q = r.getBoundingClientRect(); return { w: Math.round(q.width), h: Math.round(q.height), cabe: q.bottom <= innerHeight + 1 && q.right <= innerWidth + 1 }; });
    await p.click('[data-janela-ok]'); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-tres`);
    await cursorEm(p, 3); await item(p, 'colunasDoc', 'pagina.colunas|esquerda'); await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-esquerda`);
    m.folhas = await p.$$eval('.dc-folha', (l) => l.length); m.cls = await p.evaluate(() => Math.round(globalThis.__cls * 1000) / 1000);
    m.botoes = await p.$$eval('.ribbon [data-menu-faixa="colunasDoc"], .ribbon [data-menu-faixa="quebrasDoc"]', (l) => l.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    medidas.push(m);
    await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close(); SA.fechar(); SD.fechar();
