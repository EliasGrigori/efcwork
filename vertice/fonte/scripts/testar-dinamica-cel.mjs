/* v0.6.226 (0.8.23): Tabela dinâmica no celular (390 × 844, com toque). Dados inventados.
   Uso: node scripts/_rodar.mjs testar-dinamica-cel   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const B64 = readFileSync(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url)).toString('base64');
const { page: p, ctx } = await abrirSemeado(nav, BASE, { w: 390, h: 844, toque: true, reduzido: true, escala: 2, tema: process.env.TEMA || 'claro' }); p.setDefaultTimeout(6000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
await p.evaluate((b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'Colheitas.xlsx')); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, B64);
await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().tap();
await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700);
const chips = (n) => p.locator(`[data-zona="${n}"] .din-chip`).evaluateAll((l) => l.map((x) => x.dataset.dinChip));
await passo('criar', async () => { await p.locator('button:has-text("Abas")').first().tap(); await p.locator('.tab:has-text("Inserir")').first().tap(); await p.locator('[data-cmd="dados.dinamica"]').first().tap(); await p.waitForSelector('[data-din-painel]'); diz('cria pelo botão de Inserir e o painel sobe de baixo', true); });
await passo('marcar', async () => { for (const n of ['Talhão', 'Peso (kg)', 'Produto']) await p.locator(`[data-din-campo="${n}"]`).tap(); await p.waitForTimeout(300); diz('marcar os campos com o dedo', (await chips('lin')).join() === 'Talhão,Produto' && (await chips('val')).join() === 'Peso (kg)'); });
await passo('mover', async () => { await p.locator('[data-zona="lin"] .din-chip-n').nth(1).tap(); await p.waitForTimeout(200); await foto('cel-menu'); await p.locator('.pl-menu-l button:has-text("Passar para Colunas")').tap(); await p.waitForTimeout(300); diz('mudar de área pelo menu', (await chips('col')).join() === 'Produto'); });
await passo('arrastar', async () => { /* o dedo pela alça */
  const a = await p.locator('[data-zona="col"] .din-alca').boundingBox(), b = await p.locator('[data-zona="fil"]').boundingBox(), cdp = await ctx.newCDPSession(p);
  const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }), x0 = a.x + a.width / 2, y0 = a.y + a.height / 2, x1 = b.x + b.width / 2, y1 = b.y + b.height / 2;
  await t('touchStart', x0, y0); for (let i = 1; i <= 8; i++) { await t('touchMove', x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await p.waitForTimeout(20); } await t('touchEnd'); await p.waitForTimeout(350);
  diz('arrastar com o dedo pela alça', (await chips('fil')).join() === 'Produto', (await chips('fil')).join()); await p.locator('[data-zona="fil"] .din-chip-n').tap(); await p.locator('.pl-menu-l button:has-text("Passar para Colunas")').tap(); await p.waitForTimeout(300);
});
await passo('cabe', async () => { await foto('cel-painel'); const m = await p.evaluate(() => { const a = document.querySelector('.din-painel'), b = a.getBoundingClientRect(); return { b: Math.round(b.bottom), topo: Math.round(b.top), larg: Math.round(b.width), rola: a.scrollHeight > a.clientHeight + 1, lado: document.documentElement.scrollWidth > 390, baixos: [...a.querySelectorAll('button, .din-campo')].filter((x) => x.getBoundingClientRect().height < 42).map((x) => x.className) }; }); diz('cabe na tela, sem rolar, com alvos de 44 px', m.b <= 844 && !m.rola && !m.lado && !m.baixos.length && m.topo > 200, JSON.stringify(m)); });
await passo('fechar', async () => { await p.locator('[data-din-fechar]').tap(); await p.waitForTimeout(300); diz('fechado, sobra o botão Campos', await p.locator('[data-din-abrir]').count() === 1); await foto('cel-resumo'); await p.locator('[data-din-seta="lin"]').tap(); await p.waitForTimeout(200); diz('a seta do resumo abre ordem e filtro', /Filtrar os itens/.test(await p.locator('.pl-menu').innerText())); await p.keyboard.press('Escape'); await p.locator('[data-din-abrir]').tap(); diz('Campos reabre', await p.locator('[data-din-painel]').count() === 1); });
await nav.close(); console.log(`testar-dinamica-cel: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
