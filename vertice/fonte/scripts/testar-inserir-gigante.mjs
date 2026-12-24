/* v0.6.249: inserir e excluir linha numa planilha gigante (25 mil linhas, 300 mil células) sem prender a tela, num computador imitado 4 vezes
   mais lento; digitar e clicar no meio não perde nada; pelo menu do número da linha também; desfazer na hora. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-inserir-gigante */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'ig-')), arq = process.env.ARQ || join(tmp, 'Leituras.xlsx'), num = {};
if (!process.env.ARQ) execFileSync('python3', [new URL('./gerar-planilha-grande.py', import.meta.url).pathname, arq, process.env.LINHAS || '25000']);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (x ? ' · ' + x : '')); };
const ctx = await nav.newContext({ viewport: { width: 1366, height: 800 }, locale: 'pt-BR' }); await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.__l = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); });
const p = await ctx.newPage(); p.setDefaultTimeout(90000); const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0]); } }, espera = (n) => p.waitForTimeout(n), agora = () => p.evaluate(() => performance.now()), maior = (t, a = 1e12) => p.evaluate(([x, y]) => Math.round(Math.max(0, ...window.__l.filter((q) => q[0] >= x - 5 && q[0] < y).map((q) => q[1]))), [t, a]);
const cdp = await ctx.newCDPSession(p), freio = (n) => cdp.send('Emulation.setCPUThrottlingRate', { rate: n }), foto = async (n) => { if (FOTOS) { await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await espera(200); }, barra = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).replace(/‹[^›]*›/g, '').trim(); };
await p.goto(BASE + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', arq); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await espera(7000);
const pronta = (e, t) => p.waitForFunction(([, q]) => (document.querySelector('.pl-fx-campo') || {}).innerText !== q && !/Inserindo|Excluindo/.test(document.body.innerText), [e, t]);
const L10 = await barra('E10'), L11 = await barra('E11');

await passo('inserir', async () => {
  await ir('10:10'); await espera(1500); await freio(4); await espera(500); const t = await agora(); await p.keyboard.press('Control+Shift+Equal'); let viu = false, qs = [];
  const mede = p.evaluate(async () => { const a = document.querySelector('.pl-rol'), d = []; let u = performance.now(), n = 0; while (n++ < 70) { a.scrollTop += 60; await new Promise((ok) => requestAnimationFrame(ok)); const x = performance.now(); d.push(Math.round(x - u)); u = x; } return d; }); await espera(700); viu = /Inserindo/.test(await p.locator('body').innerText()); await foto('inserindo'); qs = await mede;
  await p.waitForFunction(() => !/Inserindo/.test(document.body.innerText)); const fim = await agora(); await espera(1200); num.inserirMaior = await maior(t, fim + 900); num.inserirTotal = Math.round(fim - t); num.quadroMaior = Math.max(...qs); await freio(1);
  diz('inserir linha: nenhuma parada de mais de meio segundo, num computador 4 vezes mais lento', num.inserirMaior < 500, `maior parada ${num.inserirMaior} ms; tudo em ${num.inserirTotal} ms`); diz('no meio do trabalho a barra de baixo diz "Inserindo…" e a planilha rola', viu && num.quadroMaior < 600, `maior espera entre dois quadros: ${num.quadroMaior} ms`);
  diz('a linha entrou no lugar certo', await barra('E10') === '' && await barra('E11') === L10, await barra('E11')); diz('as fórmulas desceram', await barra('J11') === '=F11*G11', await barra('J11'));
});
await passo('desfazer', async () => { await ir('E10'); await freio(4); await espera(400); const t = await agora(); await p.keyboard.press('Control+z'); await p.waitForFunction((q) => document.querySelector('.pl-fx-campo').innerText.trim() === q, L10); num.desfazer = Math.round(await agora() - t); await espera(1500); num.desfazerMaior = await maior(t); await freio(1); diz('desfazer logo depois é na hora', num.desfazerMaior < 700, `maior parada ${num.desfazerMaior} ms`); diz('e volta tudo', await barra('E11') === L11 && await barra('J10') === '=F10*G10'); });
await passo('digitar no meio', async () => {
  await ir('E10'); await espera(800); await p.evaluate(() => { document.activeElement.blur(); }); await p.locator('.pl-rol').focus().catch(() => {}); await ir('10:10'); await p.keyboard.press('Control+Shift+Equal'); await p.keyboard.type('Lote do meio'); await p.keyboard.press('Enter'); await espera(1500);
  const a = await barra('A10'), b = await barra('E11'); diz('digitar logo depois de inserir: o texto cai inteiro na linha nova', a === 'Lote do meio' && b === L10, a + ' | ' + b); await p.keyboard.press('Control+z'); await espera(500); await p.keyboard.press('Control+z'); await espera(900); diz('dois Ctrl+Z desfazem o texto e a linha', await barra('E10') === L10, await barra('E10'));
});
await passo('menu do número da linha', async () => {
  await ir('E12'); const q = await barra('E12'), g = await p.locator('.pl-cv').first().boundingBox(); await p.evaluate(() => { document.querySelector('.pl-rol').scrollTop = 0; }); await espera(400); await ir('E5'); const l5 = await barra('E5'), cont = await p.evaluate(() => { const c = document.querySelector('.pl-cv').getBoundingClientRect(); return [c.left, c.top]; });
  for (let y = 40; y < 200; y += 6) { await p.mouse.click(cont[0] + 12, cont[1] + y, { button: 'right' }); await espera(120); if (/5/.test(await cx.inputValue()) && (await cx.inputValue()).startsWith('5:')) break; await p.keyboard.press('Escape'); }
  const it = p.getByRole('menuitem', { name: 'Inserir', exact: true }).first(); await foto('menu-linha'); const t = await agora(); await it.click(); await espera(2500); num.menuMaior = await maior(t); diz('Inserir pelo menu do número da linha: também em pedaços e no lugar certo (D-118)', await barra('E5') === '' && await barra('E6') === l5, `maior parada ${num.menuMaior} ms`); await p.keyboard.press('Control+z'); await espera(900);
});
await passo('excluir', async () => { await ir('11:11'); await espera(500); await freio(4); const t = await agora(); await p.keyboard.press('Control+Minus'); await espera(700); await p.waitForFunction(() => !/Excluindo/.test(document.body.innerText)); await espera(1500); num.excluirMaior = await maior(t); await freio(1); diz('excluir linha também não prende', num.excluirMaior < 600, `maior parada ${num.excluirMaior} ms`); diz('quem estava embaixo subiu', await barra('E11') !== L11 && await barra('J11') === '=F11*G11'); });
await passo('fechar e abrir', async () => { const v = await barra('E11'); await espera(6000); await p.reload(); await p.waitForSelector('.pl-cv'); await espera(3500); diz('fechou e abriu: ficou guardado do jeito certo', await barra('E11') === v && await barra('J24000') === '=F24000*G24000' && await barra('E10') === L10, [await barra('E11'), v, await barra('J24000')].join(' | ')); });
if (process.env.NUM) writeFileSync(process.env.NUM, JSON.stringify(num)); diz('nenhum erro na tela', !erros.length, erros.slice(0, 2).join(' | ')); console.log(`testar-inserir-gigante: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
