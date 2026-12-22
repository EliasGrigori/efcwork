/* Vértice Docs — fotos da página de aprovação da etapa 0.8.20 (v0.6.223: tela inicial, Pastas e janelas do Quadro no escuro). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06223.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirCheio } from './layout/encher.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 200)); } };
async function cenas(BASE, q) {
  const foto = async (p, n, clip) => { await p.waitForTimeout(500); await p.screenshot({ path: `${PASTA}/fotos/${n}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; };
  { const { page: p, ir, ctx } = await abrirCheio(nav, BASE, { escala: 1.5 });
    await tentar('novo', async () => { await ir(''); await p.click('.novo-drive-b'); await p.waitForTimeout(500); await foto(p, 'novo', { x: 0, y: 0, width: 760, height: 480 }); await p.keyboard.press('Escape'); await p.mouse.move(700, 700); });
    await tentar('menu', async () => { await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await p.mouse.move(700, 700); await foto(p, 'menu', { x: 0, y: 50, width: 620, height: 440 }); });
    await tentar('pasta', async () => { await ir('pastas/p-tre'); await foto(p, 'pasta', { x: 0, y: 0, width: 1000, height: 420 }); });
    await tentar('coluna', async () => { await ir('externos'); await p.click('[data-ext-sub="Fluxogramas"]'); await p.click('[data-col-menu=validade]'); await foto(p, 'coluna', { x: 212, y: 160, width: 900, height: 400 }); await p.keyboard.press('Escape'); });
    await tentar('pdf', async () => { await p.click('[data-ext-sub="Formulários"]'); await p.locator('[data-ext-ver]').nth(1).click(); await p.waitForTimeout(900); const b = await p.locator('.ext-ver .janela-r').boundingBox(); await foto(p, 'pdf', { x: b.x, y: b.y - 40, width: b.width, height: b.height + 44 }); await p.keyboard.press('Escape'); });
    await tentar('1024', async () => { await p.setViewportSize({ width: 1024, height: 768 }); await ir('externos'); await p.click('[data-ext-sub="Fluxogramas"]'); await p.mouse.move(700, 700); await foto(p, 'w1024', { x: 212, y: 50, width: 812, height: 320 }); await ir('pastas/p-tre'); await foto(p, 'w1024reg', { x: 212, y: 50, width: 812, height: 320 }); await p.setViewportSize({ width: 1366, height: 768 }); });
    await tentar('quebrado', async () => { await ir('pastas/%'); await foto(p, 'quebrado', { x: 0, y: 0, width: 1366, height: 320 }); });
    await ctx.close(); }
  { const { page: p, ir, ctx } = await abrirCheio(nav, BASE, { cel: true, escala: 1.5 });
    for (const [n, r, antes] of [['cel-pasta', 'pastas/p-tre'], ['cel-externos', 'externos', '[data-ext-sub="Formulários"]'], ['cel-lixeira', 'lixeira'], ['cel-excluidas', 'pastas', '[data-pst-aba=exc]']]) await tentar(n, async () => { await ir(r); if (antes) await p.click(antes); await foto(p, n, { x: 0, y: 0, width: 390, height: 520 }); });
    await tentar('cel-pdf', async () => { await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await p.locator('[data-ext-ver]').nth(1).click(); await foto(p, 'cel-pdf', { x: 0, y: 0, width: 390, height: 520 }); await p.keyboard.press('Escape'); });
    await tentar('cel-menu', async () => { await ir(''); await p.click('.navcel button'); await foto(p, 'cel-menu', { x: 0, y: 0, width: 390, height: 560 }); });
    await ctx.close(); }
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce', deviceScaleFactor: 1.25 }); await ctx.addInitScript(() => { window.print = () => {}; });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  await p.goto(BASE + '#/postits'); await p.click('.pagina [data-novo=postits]'); await p.waitForSelector('.qd-mundo'); await p.waitForTimeout(500);
  if (await p.evaluate(() => document.body.dataset.theme) !== 'dark') await p.click('[data-tema-botao]');
  const aba = async (a) => { await p.click(`.tabs .tab:has-text("${a}")`); await p.waitForTimeout(300); };
  await aba('Inserir'); await p.locator('[data-cmd="inserir.postit"]').first().click(); await p.waitForTimeout(300); await p.keyboard.type('Coletar amostra'); await p.keyboard.press('Control+Enter');
  const mg = await p.evaluate(() => { const b = [...document.querySelectorAll('.ribbon [data-menu-faixa]')].find((x) => /gr[aá]fico/i.test(x.getAttribute('data-menu-faixa') + x.textContent)); return b.getAttribute('data-menu-faixa'); });
  for (const [n, a, cmd, m] of [['q-fundo', 'Exibir', 'exibir.fundo'], ['q-imprimir', 'Layout da Página', 'impressao.configurar'], ['q-grafico', 'Inserir', 'inserir.grafico|colunas', mg], ['q-assinatura', 'Inserir', 'inserir.assinatura'], ['q-zoom', 'Exibir', 'exibir.zoom']])
    await tentar(n, async () => { await aba(a); if (m) { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(200); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); } else await p.locator(`.ribbon [data-cmd="${cmd}"]`).first().click(); await p.waitForSelector('.sup-postits .janela'); await foto(p, n); await p.keyboard.press('Escape'); await p.waitForTimeout(300); });
  await ctx.close();
}
await cenas(DEPOIS, 'depois'); await cenas(ANTES, 'antes');
await nav.close(); console.log('fotos: ' + feitas);
