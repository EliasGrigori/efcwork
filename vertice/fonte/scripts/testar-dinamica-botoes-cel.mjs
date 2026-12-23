/* v0.6.228 (0.8.25): Tabela dinâmica: botões de filtro, gráfico e estilo no celular (390 × 844, com toque). Dados inventados.
   Uso: node scripts/_rodar.mjs testar-dinamica-botoes-cel   (FOTOS=<pasta> guarda as telas) */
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
const painel = async () => { if (!await p.locator('[data-din-painel]').count()) await p.locator('.din-abrir').tap(); await p.waitForTimeout(300); };
const dentro = (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].every((e) => { const b = e.getBoundingClientRect(); return b.left >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1; }), sel);
await passo('criar', async () => { await p.locator('button:has-text("Abas")').first().tap(); await p.locator('.tab:has-text("Inserir")').first().tap(); await p.locator('[data-cmd="dados.dinamica"]').first().tap(); await p.waitForSelector('[data-din-painel]'); for (const n of ['Talhão', 'Peso (kg)']) await p.locator(`[data-din-campo="${n}"]`).tap(); await p.waitForTimeout(300); await foto('painel');
  const b = await p.locator('.din-pe .btn').evaluateAll((l) => l.map((x) => { const r = x.getBoundingClientRect(); return [r.height, r.left, r.right]; })); diz('rodapé do painel cabe, com alvo de 44 px', b.length === 4 && b.every((r) => r[0] >= 43.5 && r[1] >= 0 && r[2] <= 390), JSON.stringify(b)); });
const semAviso = () => p.waitForFunction(() => !document.querySelector('.toast'), null, { timeout: 15000 });
await passo('estilo', async () => { await semAviso(); await p.locator('[data-din-estilo]').tap(); await p.waitForTimeout(400); await p.locator('[data-din-est="claro-verde"]').tap(); await foto('estilo'); diz('janela de estilo cabe na tela', await dentro('.din-jest, .din-est')); await p.locator('[data-din-est-ok]').tap(); await p.waitForTimeout(300); });
await passo('botoes', async () => { await p.locator('[data-zona="lin"] .din-chip-n').tap(); await p.locator('.pl-menu-l button:has-text("Pôr botões de filtro")').tap(); await p.waitForTimeout(500); await foto('botoes'); diz('nascem dentro da tela', await dentro('[data-seg]')); diz('os botões aparecem e o painel sai da frente', await p.locator('[data-seg="Talhão"]').count() === 1 && !await p.locator('[data-din-painel]').count());
  const h = await p.locator('[data-seg="Talhão"] .seg-it').first().evaluate((e) => e.getBoundingClientRect().height); diz('botão com 44 px para o dedo', h >= 43.5, String(h)); });
await passo('tocar', async () => { const it = p.locator('[data-seg="Talhão"] .seg-it'); await it.nth(1).tap(); await p.waitForTimeout(400); const m = await p.locator('[data-seg="Talhão"] .seg-it.on').count(); await foto('filtrado'); diz('tocar num botão filtra', m === 1, String(m)); });
await passo('grafico', async () => { await semAviso(); await painel(); await p.locator('[data-din-grafico]').tap(); await p.waitForTimeout(600); await foto('janela-grafico'); await p.locator('.gr-jan .btn.primary').last().tap(); await p.waitForTimeout(700); await foto('grafico'); diz('gráfico inserido', await p.locator('.pl-obj svg').count() >= 1); });
diz('nenhuma rolagem lateral na página', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
console.log(`Botões da tabela dinâmica: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
