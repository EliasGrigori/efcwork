/* Vértice Docs v0.6.251: quanto a tela para ao ordenar, colar (de dentro e de fora) e deslocar células soltas numa planilha gigante,
   e no Desfazer de cada um. Uso: node scripts/medir-gigante-colar.mjs <pasta do dist> <arquivo.xlsx> [freio] [saida.json] */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { servir } from './servirPasta.mjs';
const [D, ARQ, FREIO = '1', SAIDA] = process.argv.slice(2), srv = await servir(D), nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.__l = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); });
const p = await ctx.newPage(); p.setDefaultTimeout(300000); const cdp = await ctx.newCDPSession(p), erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
await p.goto(srv.url + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', ARQ); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(3000);
if (+FREIO > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: +FREIO });
const quieta = async () => { for (let i = 0, q = 0; i < 400 && q < 4; i++) { await p.waitForTimeout(250); q = await p.evaluate(() => { const u = window.__l[window.__l.length - 1]; return !/ndo…/.test((document.querySelector('.pl-st-modo') || {}).textContent || '') && (!u || performance.now() - u[0] - u[1] > 700); }) ? q + 1 : 0; } };
const ir = async (r) => { await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await quieta(); };
const val = async (r) => { await ir(r); return p.locator('.pl-fx-campo').innerText(); };
const out = { freio: +FREIO, acoes: {} };
const medir = async (nome, f) => { await quieta(); const t = await p.evaluate(() => performance.now()); await f(); await p.waitForTimeout(400); await quieta(); const l = await p.evaluate((t0) => window.__l.filter((x) => x[0] >= t0 - 5).map((x) => [Math.round(x[0] - t0), x[1]]), t); const r = { maior: Math.max(0, ...l.map((x) => x[1])), soma: l.reduce((a, x) => a + x[1], 0), fim: l.length ? l[l.length - 1][0] + l[l.length - 1][1] : 0 }; out.acoes[nome] = r; console.log(nome.padEnd(30), JSON.stringify(r), l.filter((x) => x[1] > 150).map((x) => x.join('+')).join(' ')); };
const so = (process.env.SO || 'ordenar,colar,fora,deslocar').split(',');
await ir('F5');
if (so.includes('ordenar')) { await p.click('.tabs .tab:has-text("Dados")'); await p.waitForTimeout(500); await ir('F5'); const b = p.locator('[data-cmd="dados.za"], [data-id="dados.za"]').first(); await medir('ordenar (Z a A)', () => b.click()); console.log('F5', await val('F5')); await medir('ordenar: desfazer', () => p.keyboard.press('Control+z')); console.log('F5', await val('F5')); }
if (so.includes('colar')) { await ir('A2:J5001'); await medir('copiar 50 mil', () => p.keyboard.press('Control+c')); await ir('A30001'); await medir('colar 50 mil', () => p.keyboard.press('Control+v')); console.log('F30004', await val('F30004')); await medir('colar: desfazer', () => p.keyboard.press('Control+z')); console.log('F30004', await val('F30004')); }
if (so.includes('fora')) { await p.evaluate(async () => { const l = []; for (let i = 0; i < 10000; i++) l.push(['T-' + (i % 90), 'Produto ' + i, i, (i % 700) / 10 + 1, '05/10/2026'].join('\t').replace('.', ',')); await navigator.clipboard.writeText(l.join('\n')); }); await ir('N2'); await medir('colar de fora (50 mil)', () => p.keyboard.press('Control+v')); console.log('P5', await val('P5')); await medir('de fora: desfazer', () => p.keyboard.press('Control+z')); }
if (so.includes('deslocar')) { await ir('C10:D20'); await medir('excluir células: janela', () => p.keyboard.press('Control+Minus')); await p.waitForTimeout(500); const ok = p.locator('.jan button, [role=dialog] button').filter({ hasText: /^(OK|Excluir)$/ }).first(); await medir('excluir células', () => ok.click()); await medir('excluir: desfazer', () => p.keyboard.press('Control+z')); }
if (erros.length) console.log('ERROS', erros); if (SAIDA) writeFileSync(SAIDA, JSON.stringify(out, null, 1)); await nav.close(); srv.fechar();
