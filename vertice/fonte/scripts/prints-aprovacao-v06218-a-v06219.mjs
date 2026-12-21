/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.17 (v0.6.218 e v0.6.219, revisão geral da Planilha). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06218-a-v06219.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 200)); } };
async function preparar(p, BASE) {
  await p.goto(BASE + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700);
  const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(200); };
  await ir('A1'); for (const l of [['Lote', 'Peso', 'Brix'], ['L-01', '12', '9'], ['L-02', '8', '11'], ['L-03', '15', '10']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }
  await ir('A1');
  const abas = await p.$$eval('.tabs .tab', (l) => l.map((x) => x.textContent.trim()));
  const abrir = async (cmd) => {
    for (const aba of abas) {
      await p.click(`.tabs .tab:has-text("${aba}")`).catch(() => {}); await p.waitForTimeout(150);
      const b = p.locator(`.ribbon [data-cmd="${cmd}"]`).first();
      if (await b.isVisible().catch(() => false)) { await b.click(); await p.waitForTimeout(600); return; }
      for (const m of await p.$$eval('.ribbon [data-menu-faixa]', (l) => l.filter((x) => x.offsetParent).map((x) => x.getAttribute('data-menu-faixa')))) {
        await p.click(`.ribbon [data-menu-faixa="${m}"]`).catch(() => {}); await p.waitForTimeout(120);
        const it = p.locator(`.rb-lista-it[data-cmd="${cmd}"]`).first();
        if (await it.isVisible().catch(() => false)) { await it.click(); await p.waitForTimeout(600); return; }
        await p.keyboard.press('Escape'); await p.waitForTimeout(60);
      }
    }
    throw new Error('sem ' + cmd);
  };
  return { ir, abrir };
}
const caixa = (p, sel) => p.evaluate((sel) => { const j = [...document.querySelectorAll(sel)].find((x) => x.offsetParent); if (!j) return null; const r = j.getBoundingClientRect(); return { x: Math.max(0, r.x - 6), y: Math.max(0, r.y - 6), width: Math.min(innerWidth - Math.max(0, r.x - 6), r.width + 12), height: Math.min(innerHeight - Math.max(0, r.y - 6), r.height + 12) }; }, sel);
async function cenas(BASE, q) {
  await tentar('v218 ' + q, async () => {
    const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    const { ir, abrir } = await preparar(p, BASE);
    const foto = async (nome, sel = '.janela') => { await p.waitForTimeout(350); const c = await caixa(p, sel); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(c ? { clip: c } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
    const fechar = async () => { for (let i = 0; i < 3 && (await p.$('.janela')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(200); } };
    for (const [cmd, nome] of [['formatar.corFonte', 'cor-fonte'], ['inserir.link', 'link'], ['inserir.formas', 'forma'], ['impressao.cabecalho', 'imprimir'], ['inserir.assinatura', 'assinatura'], ['exibir.zoom', 'zoom']]) {
      await ir('B2'); await abrir(cmd); await foto(nome); await fechar();
    }
    await abrir('arquivo.camposCwork'); await p.waitForTimeout(500); await foto('campos-cwork', '.painel-campos');
    await p.evaluate(() => { for (const b of document.querySelectorAll('.painel-campos button[aria-label^="Fechar"]')) b.click(); }); await p.waitForTimeout(300);
    await ir('B2'); await p.keyboard.press('Control+a'); await p.keyboard.press('Control+a'); await abrir('inserir.grafico'); await p.waitForTimeout(800); await foto('grafico-tudo');
    await ctx.close();
  });
  await tentar('v219 ' + q, async () => {
    const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.EFC_CEL_ABAS = true; window.print = () => {}; });
    const c = await ctx.newPage(); c.setDefaultTimeout(15000);
    const { ir, abrir } = await preparar(c, BASE);
    const fc = async (n) => { await c.waitForTimeout(400); await c.screenshot({ path: `${PASTA}/fotos/${n}-${q}.png` }); feitas++; console.log('ok: ' + n + '-' + q); };
    for (const [cmd, nome] of [['formatar.corFonte', 'cel-cor'], ['inserir.formas', 'cel-forma'], ['inserir.link', 'cel-link'], ['impressao.cabecalho', 'cel-imprimir'], ['inserir.assinatura', 'cel-assinatura']]) {
      await ir('B2'); await abrir(cmd); await fc(nome); for (let i = 0; i < 3 && (await c.$('.janela')); i++) { await c.keyboard.press('Escape'); await c.waitForTimeout(200); }
    }
    await ctx.close();
    const ctx2 = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    await ctx2.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await ctx2.newPage(); p.setDefaultTimeout(30000);
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
    await p.setInputFiles('[data-excel-arquivo]', join(AQUI, '../testes/amostras/amostra-auditoria.xlsx')); await p.waitForSelector('[data-excel-abrir]');
    await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(1200);
    const ir2 = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(250); };
    await ir2('P4'); await p.keyboard.type('Células preenchidas em N8:N12'); await p.keyboard.press('Enter');
    await ir2('P5'); await p.keyboard.type('=CONT.VALORES(N8:N12)'); await p.keyboard.press('Enter'); await ir2('P5'); await p.waitForTimeout(500);
    await p.screenshot({ path: `${PASTA}/fotos/excel-vazio-${q}.png`, clip: { x: 0, y: 190, width: 1366, height: 380 } }); feitas++; console.log('ok: excel-vazio-' + q);
    await ctx2.close();
  });
}
await cenas(DEPOIS, 'depois');
await cenas(ANTES, 'antes');
await nav.close();
console.log('fotos: ' + feitas);
