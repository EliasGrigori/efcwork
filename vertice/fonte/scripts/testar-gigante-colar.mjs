/* v0.6.251: colar, ordenar e deslocar células soltas numa planilha gigante (o computador 4 vezes mais lento): a tela não prende, o resultado é o
   certo, o Desfazer é na hora e o que a pessoa digita no meio não se perde. Dados inventados. CEL=1 no celular. DIST/PORTA pelo _rodar. */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const CEL = !!process.env.CEL, BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, NOME = 'testar-gigante-colar' + (CEL ? '-cel' : ''), SO = process.env.SO;
const arq = process.env.ARQ || join(mkdtempSync(join(tmpdir(), 'gco-')), 'Leituras.xlsx'); if (!process.env.ARQ) execFileSync('python3', [new URL('./gerar-planilha-grande.py', import.meta.url).pathname, arq, '12000']);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }), ctx = await nav.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1366, height: 860 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: CEL ? 2 : 1, locale: 'pt-BR', permissions: ['clipboard-read', 'clipboard-write'] });
await ctx.addInitScript(() => { globalThis.EFC_CEL_ABAS = true; globalThis.EFC_MENU_FIXO = true; window.__l = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__l.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (x !== '' ? ' · ' + x : '')); };
const p = await ctx.newPage(); p.setDefaultTimeout(60000); const erros = []; p.on('pageerror', (e) => erros.push(String(e))); const espera = (n) => p.waitForTimeout(n), cdp = await ctx.newCDPSession(p), foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
await p.goto(BASE + '#/'); await espera(600); await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [(await import('node:fs')).readFileSync(arq).toString('base64'), 'Leituras.xlsx']);
await p.locator('[data-excel-abrir]').click(); await p.waitForSelector('.pl-cv'); await espera(5000);
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await espera(200); }, barra = async (e) => { await ir(e); return (await p.evaluate(() => (document.querySelector('.pl-fx-campo') || {}).innerText || (document.querySelector('.pl-fx textarea, .pl-fx input:not(.pl-nome)') || {}).value || '')).replace(/‹[^›]*›/g, '').trim(); };
const freio = (n) => cdp.send('Emulation.setCPUThrottlingRate', { rate: n }), LIM = CEL ? 700 : 600;
/** faz a ação com o freio, espera acabar e diz a maior parada */
const medir = async (f, { ms = 700, foto: nf } = {}) => { await freio(4); const t = await p.evaluate(() => performance.now()); await f(); if (nf) { await p.waitForFunction(() => /Colando…|Ordenando…|Excluindo…/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {}); await foto(nf); } await espera(ms); for (let i = 0, q = 0; i < 200 && q < 4; i++) { await espera(200); q = await p.evaluate(() => { const u = window.__l[window.__l.length - 1]; return !/Colando…|Ordenando…|Excluindo…/.test(document.body.innerText) && (!u || performance.now() - u[0] - u[1] > 500); }) ? q + 1 : 0; } await freio(1); return p.evaluate((a) => Math.round(Math.max(0, ...window.__l.filter((x) => x[0] >= a).map((x) => x[1]))), t); };
const passo = async (n, f) => { if (SO && !n.includes(SO)) return; try { await f(); } catch (e) { await freio(1); diz(n, false, String(e.message).split('\n')[0]); await foto('falha-' + n.replace(/\W+/g, '-')); await p.keyboard.press('Escape'); } };
const cmd = async (aba, c) => { await p.locator(`.tabs .tab:has-text("${aba}")`).first().click(); await espera(300); const b = p.locator(`.ribbon [data-cmd="${c}"]`).first(); await b.evaluate((e) => e.scrollIntoView({ inline: 'center' })); await espera(200); return b; };
const desfaz = () => p.locator('[data-cmd="editar.desfazer"]:visible, [aria-label^="Desfazer"]:visible').first().click();
const num = (t) => Number(String(t).replace(/\./g, '').replace(',', '.'));

await passo('ordenar', async () => {
  const antes = [await barra('F5'), await barra('A5'), await barra('J5')]; await ir('F5'); const b = await cmd('Dados', 'dados.za'); await ir('F5');
  const mx = await medir(() => b.click(), { foto: 'ordenando' }); diz('ordenar 12 mil linhas não prende a tela', mx < LIM, `maior parada ${mx} ms`); const v = []; for (const r of ['F3', 'F4', 'F40', 'F6000']) v.push(num(await barra(r))); diz('ficou do maior para o menor', v.every((x, i) => !i || v[i - 1] >= x) && v[0] > v[3], v.join(' ')); diz('a conta da linha acompanha', /5/.test(await barra('J5')), await barra('J5')); await foto('ordenada');
  const d = await medir(desfaz); diz('desfazer a ordem é na hora', d < LIM, `${d} ms`); diz('e volta igual', JSON.stringify([await barra('F5'), await barra('A5'), await barra('J5')]) === JSON.stringify(antes));
});
await passo('colar de fora', async () => {
  const cola = (n) => p.evaluate((q) => { const l = []; for (let i = 0; i < q; i++) l.push(['L-' + (i % 90), 'Leitura ' + i, String(i), ((i % 700) / 10 + 1).toFixed(1).replace('.', ',')].join('\t')); const dt = new DataTransfer(); dt.setData('text/plain', l.join('\n')); (document.activeElement || document.body).dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt })); }, n);
  await ir('N2'); await p.evaluate(() => document.querySelector('.pl-nome').blur()); if (!CEL) await p.locator('.pl-cv').first().click({ position: { x: 300, y: 300 } }); await ir('N2'); const mx = await medir(() => cola(8000), { foto: 'colando' }); diz('colar 32 mil células de fora não prende a tela', mx < LIM, `maior parada ${mx} ms`); diz('entrou tudo', await barra('P8001') === '7999' && await barra('Q12') === '2', [await barra('P8001'), await barra('Q12')].join(' ')); await foto('colada');
  if (!CEL) { /* digitar logo depois de colar: termina na hora e a tecla vale */
    await ir('S2'); await freio(4); await cola(8000); await espera(250); await p.keyboard.type('77'); await p.keyboard.press('Enter'); await freio(1); await espera(1500); diz('digitar no meio: a colagem termina e o número entra', await barra('S2') === '77' && await barra('U8001') === '7999', [await barra('S2'), await barra('U8001')].join(' ')); await desfaz(); await espera(500); diz('Ctrl+Z tira só o número', await barra('S2') === 'L-0', await barra('S2')); await desfaz(); await espera(700); diz('e depois a colagem', await barra('S2') === '' && await barra('U8001') === ''); }
  await ir('N2'); const d = await medir(desfaz); diz('desfazer a colagem é na hora', d < LIM, `${d} ms`); diz('saiu tudo', await barra('P8001') === '');
});
if (!CEL) await passo('colar de dentro', async () => {
  const de = [await barra('B2'), await barra('F2'), await barra('J2')]; await ir('A2:J4001'); await p.keyboard.press('Control+c'); await espera(1500); await ir('A14001'); const mx = await medir(() => p.keyboard.press('Control+v')); diz('copiar e colar 40 mil células não prende a tela', mx < LIM, `maior parada ${mx} ms`);
  diz('os valores e as contas entram', await barra('B14001') === de[0] && await barra('F14001') === de[1] && (await barra('J14001')).replace(/14001/g, '2') === de[2], await barra('J14001')); await desfaz(); await espera(800);
  await ir('A2:J4001'); await p.keyboard.press('Control+x'); await espera(1500); await ir('A14001'); const m2 = await medir(() => p.keyboard.press('Control+v')); diz('recortar e colar também', m2 < LIM * 1.5, `maior parada ${m2} ms`); diz('saiu de um lugar e entrou no outro', await barra('B2') === '' && await barra('B14001') === de[0]); await desfaz(); await espera(800); diz('desfazer devolve', await barra('B2') === de[0] && await barra('B14001') === '');
});
await passo('excluir células', async () => {
  const c13 = await barra('C13'), c10 = await barra('C10'), d10 = await barra('D10'); await ir('C10:C12'); await p.locator('.tabs .tab:has-text("Página Inicial")').first().click(); await espera(300);
  await p.locator('.ribbon [data-menu-faixa="excluir"]').first().evaluate((e) => e.scrollIntoView({ inline: 'center' })); await espera(200); await p.locator('.ribbon [data-menu-faixa="excluir"]').first().click(); await espera(250); await p.locator('[data-cmd="planilha.excluirCelulas"]').last().click(); await p.locator('[data-deslocar=cima]').click(); const mx = await medir(() => p.locator('[data-deslocar-ok]').click(), { foto: 'excluindo' });
  diz('excluir células soltas não prende a tela', mx < LIM, `maior parada ${mx} ms`); diz('as de baixo subiram, só naquela coluna', await barra('C10') === c13 && await barra('D10') === d10, await barra('C10')); const d = await medir(desfaz); diz('desfazer é na hora', d < LIM && await barra('C10') === c10, `${d} ms`);
});
await passo('ordem pelo filtro', async () => {
  await ir('F2'); await p.locator('[data-seta-filtro="5"]').first().dispatchEvent('pointerdown'); await espera(800); const o = p.locator('[data-filtro-ordem]').first(); if (!await o.count()) { diz('o menu do filtro tem a ordem', false); return; }
  const mx = await medir(() => o.click()); diz('a ordem pelo menu do filtro não prende a tela', mx < LIM, `maior parada ${mx} ms`); const v = []; for (const r of ['F3', 'F4', 'F6000']) v.push(num(await barra(r))); diz('do menor para o maior', v[0] <= v[1] && v[1] < v[2], v.join(' '));
});
diz('nenhum erro na tela', !erros.length, erros.join(' | ')); console.log(`${NOME}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
