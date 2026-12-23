/* v0.6.231 e v0.6.232 no celular (390 × 844, com toque): as janelas de Minigráficos, Consolidar, Inspeção, CSV e Foto cabem na tela e os alvos têm 44 px. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-janelas-novas-cel   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const B64 = readFileSync(new URL('../testes/amostras/amostra-excel3.xlsx', import.meta.url)).toString('base64');
const { page: p, ctx } = await abrirSemeado(nav, BASE, { w: 390, h: 844, toque: true, reduzido: true, escala: 2, tema: process.env.TEMA || 'claro' }); p.setDefaultTimeout(6000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
await p.evaluate((b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'Colheitas.xlsx')); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, B64);
await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().tap();
await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700);
const chips = (n) => p.locator(`[data-zona="${n}"] .din-chip`).evaluateAll((l) => l.map((x) => x.dataset.dinChip));
const painel = async () => { if (!await p.locator('[data-din-painel]').count()) await p.locator('.din-abrir').tap(); await p.waitForTimeout(300); };
const dentro = (sel) => p.evaluate((s) => [...document.querySelectorAll(s)].every((e) => { const b = e.getBoundingClientRect(); return b.left >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1; }), sel);
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(150); };
const abas = async () => { if (!await p.locator('.tab:has-text("Fórmulas")').first().isVisible().catch(() => false)) await p.locator('button:has-text("Abas")').first().tap(); };
const cmd = async (guia, id) => { await abas(); await p.locator(`.tab:has-text("${guia}")`).first().tap(); await p.waitForTimeout(200); await p.locator(`[data-cmd="${id}"]`).first().tap(); await p.waitForTimeout(500); };
const conferir = async (nome, sel) => { const r = await p.evaluate((s) => { const j = document.querySelector(s), b = j.getBoundingClientRect(); return { fora: b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1 || j.scrollWidth > j.clientWidth + 1, ruins: [...j.querySelectorAll('button, select, input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]), label:has(input[type=checkbox])')].filter((e) => e.offsetParent !== null).map((e) => { const q = e.getBoundingClientRect(); return [Math.round(q.width), Math.round(q.height), (e.textContent || e.getAttribute('aria-label') || e.dataset.foco || e.tagName).slice(0, 20)]; }).filter((q) => q[1] < 43) }; }, sel); diz(`${nome}: cabe na tela`, !r.fora); diz(`${nome}: alvos com 44 px`, !r.ruins.length, JSON.stringify(r.ruins)); await foto(nome); };
await passo('mini', async () => { await p.locator('.pl-aba', { hasText: 'Fevereiro' }).first().tap(); await p.waitForTimeout(400); await ir('B2:E4'); await cmd('Inserir', 'mini.coluna'); await conferir('Minigráficos', '.pl-jmini'); await p.locator('[data-mini-ok]').tap(); await p.waitForTimeout(300); });
await passo('consolidar', async () => { await p.locator('.pl-aba', { hasText: 'Resumo' }).first().tap(); await p.waitForTimeout(400); await ir('B2'); await cmd('Dados', 'dados.consolidar'); await p.locator('[data-cons-sug]').first().tap(); await conferir('Consolidar', '.janela'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); });
await passo('inspeção', async () => { await cmd('Fórmulas', 'formula.inspecao'); await p.locator('[data-insp-add]').tap(); await p.waitForTimeout(200); await conferir('Inspeção', '.pl-insp'); await p.locator('.pl-insp [aria-label^="Fechar"]').tap(); });
await passo('csv', async () => { await cmd('Arquivo', 'arquivo.exportarCsv'); await conferir('CSV', '.janela'); await p.keyboard.press('Escape'); await p.waitForTimeout(300); });
await passo('foto', async () => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), cmd('Inserir', 'inserir.foto')]); await fc.setFiles({ name: 'f.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') }); await p.waitForTimeout(700); await cmd('Inserir', 'inserir.foto'); await conferir('Foto', '.janela'); });
console.log(`testar-janelas-novas-cel: ${ok} ok, ${ruim} falha(s)`); await ctx.close(); await nav.close(); process.exit(ruim ? 1 : 0);
