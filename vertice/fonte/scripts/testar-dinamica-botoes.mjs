/* v0.6.228 (0.8.25): Tabela dinâmica: botões de filtro, gráfico ligado e estilos, no PC. Dados inventados (testes/amostras/amostra-dinamica.xlsx: tabela Colheitas, 96 linhas).
   Uso: node scripts/_rodar.mjs testar-dinamica-botoes   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const B64 = readFileSync(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url)).toString('base64');
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro' }); p.setDefaultTimeout(6000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
await p.evaluate((b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'Colheitas.xlsx')); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, B64);
await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click();
await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700);
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(120); };
const ler = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).trim(); };
const aba = async (n) => { await p.getByText(n, { exact: true }).last().click(); await p.waitForTimeout(500); };
const sim = () => p.locator('.janela .btn.perigo, .janela .btn.primary').last().click();
const menu = async (n) => { await p.locator('.pl-menu-l button', { hasText: n }).last().click(); await p.waitForTimeout(300); };
const cmd = async () => { await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForTimeout(700); };
const campo = (n) => p.locator(`[data-din-campo="${n}"]`), z = (n) => p.locator(`[data-zona="${n}"]`), chips = (n) => z(n).locator('.din-chip').evaluateAll((l) => l.map((x) => x.dataset.dinChip));
const total = async () => { const m = await p.evaluate(() => null); void m; return +(await ler('B6')); };
const bt = (seg, t) => p.locator(`[data-seg="${seg}"] button`, { hasText: t }).first();
await passo('criar', async () => { await aba('Colheitas'); await ir('C20'); await cmd(); await p.waitForSelector('[data-din-painel]'); await campo('Talhão').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300); diz('resumo pronto', await total() === 52950, String(await total())); });
await passo('inserir', async () => {
  await z('lin').locator('.din-chip-n').click(); await foto('menu'); await menu('Pôr botões de filtro'); diz('o menu do campo põe os botões ao lado do resumo', await p.locator('[data-seg="Talhão"]').count() === 1);
  await z('lin').locator('.din-chip-n').click(); diz('campo que já tem botões fica apagado no menu', await p.locator('.pl-menu-l button', { hasText: 'Pôr botões de filtro' }).last().isDisabled()); await p.keyboard.press('Escape');
  await ir('A3'); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="inserir.segmentacao"]').first().click(); await p.waitForTimeout(400); await foto('janela-campos');
  const l = await p.locator('[data-segi-col]').evaluateAll((x) => x.map((y) => y.dataset.segiCol)); diz('Inserir › Segmentação lista os campos, com a data por ano, trimestre e mês', l.includes('Data (mês)') && l.includes('Data (ano)') && l.includes('Produto'), l.join());
  await p.locator('[data-segi-col="Produto"]').check(); await p.locator('[data-segi-col="Data (mês)"]').check(); await p.locator('[data-segi-ok]').click(); await p.waitForTimeout(400);
  const r = await p.locator('[data-seg]').evaluateAll((x) => x.map((y) => { const b = y.getBoundingClientRect(); return [b.top, b.bottom, b.right]; })), pn = await p.evaluate(() => document.querySelector('.din-painel').getBoundingClientRect().left);
  diz('três grupos de botões, sem um cobrir o outro nem ficar atrás do painel', r.length === 3 && r.every((a, i) => r.every((b, j) => i === j || a[1] <= b[0] || b[1] <= a[0])) && r.every((a) => a[2] <= pn), JSON.stringify([r, pn])); await foto('botoes');
});
await passo('tocar', async () => {
  await bt('Produto', 'Acerola').click(); await p.waitForTimeout(400); const a = await total(); await foto('filtrado');
  await p.keyboard.down('Control'); await bt('Produto', 'Mamão formosa').click(); await p.keyboard.up('Control'); await p.waitForTimeout(400); const b = await total();
  await bt('Produto', 'Mamão formosa').click(); await p.waitForTimeout(300); const f = await total(); diz('tocar filtra e Ctrl soma mais um (campo que não está em nenhuma área)', a > 0 && a < 52950 && Math.abs(b - a - f) < 1e-6, [a, b, f].join());
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('Ctrl+Z desfaz o toque', Math.abs(await total() - b) < 1e-6);
  await p.locator('[data-seg="Produto"] .seg-ic').last().click(); await p.waitForTimeout(300); diz('limpar volta tudo', await total() === 52950, String(await total()));
});
await passo('campo das linhas', async () => {
  await bt('Talhão', 'Talhão 2').click(); await p.waitForTimeout(300); diz('botão do campo que está em Linhas filtra as Linhas', await ler('A2') === 'Talhão 2' && /Total geral/.test(await ler('A3')), await ler('A3'));
  await p.locator('[data-seg="Talhão"] .seg-ic').last().click(); await p.waitForTimeout(300);
});
await passo('grafico', async () => {
  await p.locator('[data-din-grafico]').click(); await p.waitForTimeout(500); diz('a janela do gráfico diz que usa a tabela dinâmica', await p.locator('[data-gr-resumo]').count() === 1); await foto('janela-grafico');
  await p.locator('.gr-jan .btn.primary').last().click(); await p.waitForTimeout(600); await foto('grafico');
  const caixas = await p.evaluate(() => [...document.querySelectorAll('[data-seg], .din-painel, .pl-obj')].map((e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom, e.className].map((v) => (typeof v === 'number' ? Math.round(v) : v)); })), gr = caixas.find((x) => /pl-obj/.test(x[4]));
  diz('o gráfico nasce sem cobrir os botões nem o painel', gr && caixas.every((x) => x === gr || gr[2] <= x[0] || x[2] <= gr[0] || gr[3] <= x[1] || x[3] <= gr[1]), JSON.stringify(caixas));
  const cats = () => p.evaluate(() => [...document.querySelectorAll('.pl-graf text, .pl-obj svg text')].map((x) => x.textContent)), t = await cats(); diz('gráfico com os talhões e sem o total', t.some((x) => /Talhão 1/.test(x)) && !t.some((x) => /Total geral/.test(x)), t.join('|').slice(0, 200));
  await bt('Talhão', 'Talhão 2').click(); await p.waitForTimeout(500); const q = await cats(); diz('tocar num botão muda o gráfico', q.some((x) => /Talhão 2/.test(x)) && !q.some((x) => /Talhão 3/.test(x)), q.join('|').slice(0, 200)); await p.locator('[data-seg="Talhão"] .seg-ic').last().click(); await p.waitForTimeout(300);
});
await passo('estilo', async () => {
  await ir('A2'); if (!await p.locator('[data-din-estilo]').count()) await p.locator('.din-abrir').click(); await p.locator('[data-din-estilo]').click(); await p.waitForTimeout(400); await foto('janela-estilo');
  await p.locator('[data-din-est="forte-verde"]').click(); await p.locator('[data-din-est-fx]').check(); await foto('janela-estilo2'); await p.locator('[data-din-est-ok]').click(); await p.waitForTimeout(400); await foto('estilo');
  diz('mudar o estilo não muda os números', await total() === 52950); await p.locator('[data-din-estilo]').click(); await p.waitForTimeout(300); diz('a janela lembra o estilo escolhido', await p.locator('[data-din-est="forte-verde"]').getAttribute('aria-checked') === 'true' && await p.locator('[data-din-est-fx]').isChecked()); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
});
await passo('apagar', async () => {
  await bt('Produto', 'Acerola').click(); await p.waitForTimeout(300); await p.locator('[data-seg="Produto"] .seg-cab').click(); await p.waitForTimeout(500); await p.locator('[data-seg-apagar]').click(); await p.waitForTimeout(400);
  diz('apagar os botões solta o filtro que só eles faziam', await p.locator('[data-seg="Produto"]').count() === 0 && await total() === 52950, String(await total()));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(400); diz('um Ctrl+Z traz os botões e o filtro de volta', await p.locator('[data-seg="Produto"]').count() === 1 && await total() < 52950);
});
await passo('do Excel', async () => {
  const b2 = readFileSync(new URL('../testes/amostras/amostra-dinamica-botoes.xlsx', import.meta.url)).toString('base64');
  const { page: x } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro' }); x.setDefaultTimeout(6000);
  await x.evaluate((b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'Botoes.xlsx')); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, b2);
  await x.waitForTimeout(1500); if (!await x.locator('.pl-cv').count()) await x.locator('.janela .btn.primary').last().click(); await x.waitForSelector('.pl-cv'); await x.waitForTimeout(700); await x.getByText('Dinâmica 1', { exact: true }).last().click(); await x.waitForTimeout(700);
  if (FOTOS) await x.screenshot({ path: `${FOTOS}/do-excel.png` });
  const on = () => x.locator('[data-seg="Produto"] .seg-it.on').count(); diz('arquivo do Excel com segmentação de tabela dinâmica abre com os botões e o filtro dele', await on() === 2 && await x.locator('[data-seg="Data (mês)"] .seg-it.on').count() === 2, String(await on()));
  await x.locator('[data-seg="Produto"] button', { hasText: 'Acerola' }).first().click(); await x.waitForTimeout(500); diz('e tocar neles filtra', await on() === 1); await x.close();
});
diz('nenhum erro no console', !erros.length, erros.slice(0, 3).join(' | '));
console.log(`Botões da tabela dinâmica: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
