/* Vértice Docs — fotos da página de aprovação da etapa 0.8.19 (v0.6.222, revisão geral do Quadro). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06222.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 200)); } };
const caixa = (p, sel) => p.evaluate((sel) => { const j = [...document.querySelectorAll(sel)].find((x) => x.offsetParent); if (!j) return null; const r = j.getBoundingClientRect(); return { x: Math.max(0, r.x - 6), y: Math.max(0, r.y - 6), width: Math.min(innerWidth - Math.max(0, r.x - 6), r.width + 12), height: Math.min(innerHeight - Math.max(0, r.y - 6), r.height + 12) }; }, sel);
async function cenas(BASE, q) {
  for (const cel of [false, true]) await tentar(`${cel ? 'cel' : 'pc'} ${q}`, async () => {
    const ctx = await nav.newContext(cel ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' } : { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
    await ctx.addInitScript((c) => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; if (c) globalThis.EFC_CEL_ABAS = true; }, cel);
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    await p.goto(BASE + '#/postits'); await p.click('[data-novo=postits]'); await p.waitForSelector('.qd-mundo'); await p.waitForTimeout(600);
    const abas = await p.$$eval('.tabs .tab', (l) => l.map((x) => x.textContent.trim()));
    const abrir = async (cmd) => {
      for (const aba of abas) {
        await p.click(`.tabs .tab:has-text("${aba}")`).catch(() => {}); await p.waitForTimeout(150);
        const b = p.locator(`.ribbon [data-cmd="${cmd}"]`).first();
        if (await b.isVisible().catch(() => false)) { await b.click(); await p.waitForTimeout(700); return; }
        for (const m of await p.$$eval('.ribbon [data-menu-faixa]', (l) => l.filter((x) => x.offsetParent).map((x) => x.getAttribute('data-menu-faixa')))) {
          await p.click(`.ribbon [data-menu-faixa="${m}"]`).catch(() => {}); await p.waitForTimeout(120);
          const it = p.locator(`.rb-lista-it[data-cmd="${cmd}"]`).first();
          if (await it.isVisible().catch(() => false)) { await it.click(); await p.waitForTimeout(700); return; }
          await p.keyboard.press('Escape'); await p.waitForTimeout(60);
        }
      }
      throw new Error('sem ' + cmd);
    };
    const pre = cel ? 'cel-' : '';
    const foto = async (n, sel) => { await p.waitForTimeout(350); const c = !cel && sel ? await caixa(p, sel) : null; await p.screenshot({ path: `${PASTA}/fotos/${pre}${n}-${q}.png`, ...(c ? { clip: c } : {}) }); feitas++; console.log('ok: ' + pre + n + '-' + q); };
    const fechar = async () => { for (let i = 0; i < 3 && (await p.$('.janela')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(200); } };
    for (const [cmd, nome] of [['inserir.assinatura', 'assinatura'], ['inserir.grafico|colunas', 'grafico'], ['impressao.margens', 'imprimir'], ['exibir.zoom', 'zoom']]) { await abrir(cmd); await foto(nome, '.janela'); await fechar(); }
    await p.locator('.qd-vistas button:has-text("Kanban")').first().click(); await p.waitForSelector('.kb-h'); await p.waitForTimeout(500);
    await p.locator('.kb-h').first().hover(); await p.waitForTimeout(200);
    if (cel) await foto('kanban'); else { await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/fotos/kanban-${q}.png`, clip: { x: 212, y: 200, width: 1154, height: 290 } }); feitas++; console.log('ok: kanban-' + q); }
    await ctx.close();
  });
}
await cenas(DEPOIS, 'depois');
await cenas(ANTES, 'antes');
await nav.close();
console.log('fotos: ' + feitas);
