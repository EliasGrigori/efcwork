/* v0.6.139 (0.7.2f): prints para o crítico visual e a página de aprovação: um documento com a 1ª seção em pé e a 2ª deitada (as duas
   folhas na tela), o cabeçalho da folha 2 aberto com "-Seção 2-" e "Igual ao Anterior" e a aba Cabeçalho e Rodapé (Anterior, Próxima,
   Vincular ao Anterior), o cabeçalho desvinculado, e a janela Configurar Página com "Aplicar a"; PC 1920 e celular 390, claro e escuro;
   antes = a v0.6.138. Uso: node scripts/prints-critico-v06139.mjs <pasta antes> <pasta depois> <pasta dos prints>. */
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
const menu = async (p, m) => { await verBotao(p, `[data-menu-faixa="${m}"]`); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(450); };
const item = async (p, m, id) => { await menu(p, m); await p.click(`.rb-lista [data-cmd="${id}"]`); await p.waitForTimeout(900); };
const cursorEm = async (p, i) => {
  const r = await p.evaluate((i) => { const d = document.querySelectorAll('.dc-texto > .dc-p')[i]; d.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(d, 4); let t, u = null; while ((t = w.nextNode())) if (t.data.replace(/​/g, '').length && !t.parentElement.closest('.dc-vao')) u = t;
    if (!u) { const q = d.getBoundingClientRect(); return [q.left + 4, q.top + q.height / 2]; }
    const rg = document.createRange(); rg.setStart(u, u.data.length - 1); rg.setEnd(u, u.data.length); const q = [...rg.getClientRects()].pop(); return [q.right + 2, q.top + q.height / 2]; }, i);
  await p.mouse.click(...r); await p.waitForTimeout(150); await p.keyboard.press('End');
};
const abrirCab = async (p, k) => { if (k > 1 || (await p.$('.app.cel'))) { await cursorEm(p, k === 1 ? 0 : 2); await aba(p, 'Inserir'); await item(p, 'cabecalhoDoc', 'cabecalho.editar'); return; } const r = await p.evaluate((k) => { const f = document.querySelector(`.dc-folha[data-folha="${k}"]`); f.scrollIntoView({ block: 'start' }); const q = f.getBoundingClientRect(); return [q.left + q.width / 2, q.top + Math.min(25, q.height * 0.04)]; }, k); await p.mouse.dblclick(...r); await p.waitForTimeout(800); };
async function abrir(base, op, tema) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) globalThis.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  await p.keyboard.type('POP 12 · Recebimento de frutas'); await p.keyboard.press('Enter');
  await p.keyboard.type('Este procedimento vale para o recebimento no packing house. A planilha de temperaturas vem na folha seguinte, deitada.'); await p.keyboard.press('Enter');
  await p.keyboard.type('Planilha de temperaturas (folha deitada): data, lote, temperatura da polpa, responsável.');
  /* a 2ª seção deitada */
  await cursorEm(p, 1); await aba(p, 'Layout'); await item(p, 'quebrasDoc', 'pagina.quebraSecao|proxima');
  await cursorEm(p, 2); await item(p, 'orientacaoDoc', 'pagina.orientacao|paisagem');
  /* o cabeçalho escrito na folha 1 */
  await abrirCab(p, 1); await p.keyboard.type('Fazenda Exemplo · POP 12'); await p.keyboard.press('Escape'); await p.waitForTimeout(700);
  return { c, p };
}
const foto = (p, n) => p.screenshot({ path: `${PASTA}/${n}.png` });
const verTudo = async (p) => { await aba(p, 'Exibir'); await item(p, 'zoomDoc', 'exibir.zoom|50'); await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(500); };
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(SA.url, op, tema); await verTudo(p); await foto(p, `antes-${disp}-${tema}-folhas`); await c.close(); }
    const { c, p } = await abrir(SD.url, op, tema);
    const m = { disp, tema };
    await verTudo(p); await foto(p, `depois-${disp}-${tema}-folhas`);
    m.folhas = await p.$$eval('.dc-folha', (l) => l.map((f) => { const r = f.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    await aba(p, 'Exibir'); await item(p, 'zoomDoc', 'exibir.zoom|100');
    await abrirCab(p, 2); await aba(p, 'Cabeçalho e Rodapé'); await verBotao(p, '[data-cmd="cabecalho.vincular"]'); await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-cab-vinculado`);
    m.rotulo = await p.$eval('.dc-cr-rotulo', (e) => e.textContent).catch(() => '');
    await p.click('.ribbon [data-cmd="cabecalho.vincular"]'); await p.waitForTimeout(900);
    await p.keyboard.press('Control+End'); await p.keyboard.type(' · Anexo A'); await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-cab-proprio`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500);
    await cursorEm(p, 2); await aba(p, 'Layout'); await item(p, 'margensDoc', 'pagina.configurar|margens'); await p.waitForSelector('[data-janela-pagina]');
    await p.evaluate(() => { const e = document.querySelector('[data-secao="aplicar"]'); if (e) e.scrollIntoView({ block: 'nearest' }); }); await p.waitForTimeout(300);
    await foto(p, `depois-${disp}-${tema}-configurar`);
    m.cls = await p.evaluate(() => Math.round(globalThis.__cls * 1000) / 1000);
    medidas.push(m);
    await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close(); SA.fechar(); SD.fechar();
