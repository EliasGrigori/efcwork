/* Vértice Docs v0.6.223 (V222-S1): no tema escuro as janelas do Quadro são escuras e a folha, o Kanban e a amostra do Fundo continuam claros.
   Com "Área de trabalho escura" nada muda. Dados inventados. Falha na v0.6.222. Uso: node scripts/testar-janelas-escuras-quadro.mjs <endereço> */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(8000); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0; const espera = (ms) => p.waitForTimeout(ms), certo = (c, m) => { if (!c) throw new Error(m); };
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ': ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0].slice(0, 240)}`); } await p.keyboard.press('Escape'); await espera(300); };
/* luz de 0 a 1 do fundo e o contraste do texto */
const luz = (sel, prop = 'backgroundColor') => p.locator(sel).first().evaluate((x, prop) => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(x)[prop]; c.fillRect(0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data; return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; }, prop);
await p.goto(BASE + '#/postits'); await p.click('.pagina [data-novo=postits]'); await p.waitForSelector('.qd-mundo'); await espera(500);
if (await p.evaluate(() => document.body.dataset.theme) !== 'dark') { await p.click('[data-tema-botao]'); await espera(400); }
async function abrir(aba, cmd, menu) { await p.click(`.tabs .tab:has-text("${aba}")`); await espera(250); if (menu) { await p.click(`.ribbon [data-menu-faixa="${menu}"]`); await espera(200); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); } else await p.locator(`.ribbon [data-cmd="${cmd}"]`).first().click(); await p.waitForSelector('.sup-postits .janela'); await espera(400); }
const menuDoGrafico = async () => { await p.click('.tabs .tab:has-text("Inserir")'); await espera(250); return p.evaluate(() => { const b = [...document.querySelectorAll('.ribbon [data-menu-faixa]')].find((x) => /gr[aá]fico/i.test(x.getAttribute('data-menu-faixa') + x.textContent)); return b && b.getAttribute('data-menu-faixa'); }); };
const mg = await menuDoGrafico();
for (const [nome, aba, cmd, menu] of [['Nova assinatura', 'Inserir', 'inserir.assinatura'], ['Inserir Gráfico', 'Inserir', 'inserir.grafico|colunas', mg], ['Imprimir e PDF', 'Layout da Página', 'impressao.configurar'], ['Zoom', 'Exibir', 'exibir.zoom'], ['Localizar e substituir', 'Página Inicial', 'editar.localizar'], ['Fundo do quadro', 'Exibir', 'exibir.fundo']])
  await caso(nome + ': janela escura com letra clara', async () => { await abrir(aba, cmd, menu); const f = await luz('.sup-postits .janela'), t = await luz('.sup-postits .janela h2, .sup-postits .janela', 'color'); certo(f < 0.25 && t > 0.6, `fundo ${f.toFixed(2)}, letra ${t.toFixed(2)}`); if (cmd === 'exibir.fundo') { const a = await luz('.janela .qd-fundo-am'); certo(a > 0.9, 'amostra escura ' + a.toFixed(2)); } });
await caso('A folha do Quadro e o Kanban continuam claros', async () => { const a = await luz('.qd-area'); await p.locator('.qd-vistas button:has-text("Kanban")').click(); await p.waitForSelector('.kb-col'); await espera(300); const k = await luz('.kb-col'); certo(a > 0.9 && k > 0.85, `${a} ${k}`); await p.locator('.qd-vistas button:has-text("Quadro")').click(); });
await caso('sem erros', async () => { certo(!erros.length, erros[0]); });
await nav.close(); console.log(`\n${ok} ok, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
