/* v0.6.234: Tabela dinâmica, parte 3: filtro de rótulo e de valor, faixas, itens agrupados e botões ligados a mais de uma tabela. PC e, com CEL=1, celular. Dados inventados (amostra-dinamica.xlsx).
   Uso: node scripts/_rodar.mjs testar-dinamica-3   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', CELULAR = { celular: true };
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const B64 = readFileSync(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url)).toString('base64');
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? CELULAR : {}) }); p.setDefaultTimeout(6000);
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
const num = async (e) => +(await ler(e)).replace(',', '.');
const abaIns = async (c) => { await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator(`[data-cmd="${c}"]`).first().click(); await p.waitForTimeout(500); };
const mais = async (n) => { await p.locator('[data-din-mais]').click(); await menu(n); }, tempo = (n) => p.locator(`[data-seg="${n}"]`), texto = (n) => tempo(n).locator('[data-lt-texto]').innerText();
const cab = (z0, n) => p.locator(`[data-zona="${z0}"] .din-chip-n`, { hasText: n }).first(), subm = async (z0, n, ...its) => { await painel(); await cab(z0, n).click(); await p.waitForTimeout(150); for (const t of its) await menu(t); };
const painel = async () => { if (await p.locator('[data-din-painel]').count()) return; await p.locator('[data-din-abrir]').click(); await p.waitForTimeout(300); }, fecha = async () => { if (CEL && await p.locator('[data-din-painel]').count()) { await p.locator('[data-din-painel] [aria-label="Fechar"]').first().click(); await p.waitForTimeout(200); } };
const rot = async (n, col = 'A', de = 2) => { await fecha(); const o = []; for (let l = de; l < de + n; l++) o.push(await ler(col + l)); return o.join('|'); }, cx2 = (n) => p.locator(`[data-din-f="${n}"]`);
const cabe = () => p.evaluate(() => { const j = document.querySelector('.janela'), r = j.getBoundingClientRect(), pq = [...j.querySelectorAll('button, input:not([type=checkbox]), select')].filter((x) => x.offsetWidth && x.getBoundingClientRect().height < (matchMedia('(pointer: coarse)').matches ? 43.5 : 29)).map((x) => (x.getAttribute('aria-label') || x.textContent || x.tagName).slice(0, 20) + ' ' + Math.round(x.getBoundingClientRect().height)); return { fora: r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || j.scrollWidth > j.clientWidth + 1, pq }; });
const janelaBoa = async (n) => { const q = await cabe(); diz(`${n}: a janela cabe na tela e os alvos têm o tamanho certo`, !q.fora && !q.pq.length, JSON.stringify(q)); };
await passo('criar', async () => { await aba('Colheitas'); await ir('C20'); await cmd(); await p.waitForSelector('[data-din-painel]'); await campo('Talhão').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300); diz('resumo pronto', (await rot(5)) === 'Talhão 1|Talhão 2|Talhão 3|Talhão 4|Total geral'); });
await passo('10 maiores', async () => {
  await painel(); await cab('lin', 'Talhão').click(); await p.waitForTimeout(150); await foto('menu-campo'); await menu('Filtrar por nome ou valor'); await foto('menu-filtros'); await menu('10 maiores'); await janelaBoa('10 maiores'); await foto('janela-10-maiores');
  await cx2('a').fill('abc'); await p.waitForTimeout(80); diz('texto no lugar do número: explica e não deixa gravar', /Digite um número/.test(await p.locator('[data-din-f-aviso]').innerText()) && await p.locator('[data-din-f-ok]').isDisabled());
  await cx2('a').fill('2'); await p.locator('[data-din-f-ok]').click(); await p.waitForTimeout(400); diz('ficam os 2 maiores e o total é só deles', (await rot(4)) === 'Talhão 1|Talhão 2|Total geral|' && (await num('B4')) === 30665, await rot(4)); await painel(); await foto('depois-10-maiores');
  diz('o campo no painel mostra o funil e diz o filtro', await z('lin').locator('.din-chip [data-ic="filtro"], .din-chip svg').count() > 0 && /2 maiores por Soma de Peso/.test(await p.locator('[data-din-painel]').evaluate((e) => e.innerHTML)));
  await p.keyboard.press('Escape'); await ir('A1'); await p.keyboard.press('Control+z'); await p.waitForTimeout(400); diz('Ctrl+Z volta', (await rot(5)).endsWith('Total geral'), await rot(5)); await p.keyboard.press('Control+y'); await p.waitForTimeout(400);
  await subm('lin', 'Talhão', 'Filtrar por nome ou valor', '10 maiores'); diz('abrir de novo mostra o que está valendo', await cx2('a').inputValue() === '2'); await p.locator('[data-din-f-limpar]').click(); await p.waitForTimeout(400); diz('a lixeira tira o filtro', (await rot(5)).endsWith('Talhão 4|Total geral'));
});
await passo('valor e nome', async () => {
  await subm('lin', 'Talhão', 'Filtrar por nome ou valor', 'Filtro de valor'); await cx2('op').selectOption('entre'); await cx2('a').fill('12.000'); await cx2('b').fill('11.000'); await p.waitForTimeout(80); diz('entre com o segundo menor: avisa', /segundo número/.test(await p.locator('[data-din-f-aviso]').innerText())); await cx2('b').fill('20000'); await janelaBoa('Filtro de valor'); await foto('janela-valor'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); diz('entre 12.000 e 20.000: só o Talhão 2', (await rot(2)) === 'Talhão 2|Total geral', await rot(3));
  await subm('lin', 'Talhão', 'Filtrar por nome ou valor', 'Filtro de rótulo'); await cx2('op').selectOption('termina'); await cx2('a').fill('3'); await janelaBoa('Filtro de rótulo'); await foto('janela-rotulo'); await p.locator('[data-din-f-ok]').click(); await p.waitForTimeout(400); diz('pelo nome troca o filtro de valor', (await rot(2)) === 'Talhão 3|Total geral', await rot(3));
  await subm('lin', 'Talhão', 'Filtrar por nome ou valor', 'Limpar o filtro'); await p.waitForTimeout(300); diz('limpar pelo menu', (await rot(5)).endsWith('Total geral'));
});
await passo('grupos', async () => {
  await subm('lin', 'Talhão', 'Agrupar os itens'); await p.locator('[data-din-ag-item="Talhão 1"]').check(); await p.locator('[data-din-ag-item="Talhão 2"]').check(); await p.locator('[data-din-ag-nome]').fill('Talhão 3'); await p.waitForTimeout(80); diz('nome igual ao de um item: avisa', await p.locator('[data-din-ag-juntar]').isDisabled()); await p.locator('[data-din-ag-nome]').fill('Baixada'); await p.locator('[data-din-ag-juntar]').click(); await janelaBoa('Agrupar os itens'); await foto('janela-agrupar'); await p.locator('[data-din-ag-ok]').click(); await p.waitForTimeout(400);
  const t = await rot(8); diz('o grupo entra em cima dos itens dele', /Baixada\|Talhão 1\|Talhão 2/.test(t.replace(/\s+/g, ' ')), t); await painel(); await foto('grupos');
  await subm('lin', 'Talhão', 'Mudar os grupos'); await p.locator('[data-din-ag-sem]').click(); await p.waitForTimeout(400); diz('a lixeira desfaz os grupos', (await rot(5)) === 'Talhão 1|Talhão 2|Talhão 3|Talhão 4|Total geral');
});
await passo('faixas', async () => {
  await painel(); await z('lin').locator('.din-chip-n').first().click(); await menu('Tirar'); await p.waitForTimeout(300); await painel(); if (CEL) { await campo('Peso (kg)').click(); await p.waitForTimeout(300); if (!(await chips('lin')).length) { await z('val').locator('.din-chip-n').first().click(); await menu('Passar para Linhas'); await p.waitForTimeout(300); } } else { await z('val').locator('.din-chip-n').first().click(); await menu('Passar para Linhas'); await p.waitForTimeout(300); }
  await painel(); if (!(await chips('val')).length) { await campo('Produto').click(); await p.waitForTimeout(200); await painel(); const q = p.locator('[data-zona] .din-chip-n', { hasText: 'Produto' }).first(); await q.click(); await menu('Passar para Valores'); await p.waitForTimeout(300); }
  await subm('lin', 'Peso', 'Agrupar em faixas'); diz('já vem com faixas redondas', await p.locator('[data-din-fx="de"]').inputValue() === '100' && await p.locator('[data-din-fx="por"]').inputValue() === '100'); await p.locator('[data-din-fx="por"]').fill('0'); await p.waitForTimeout(80); diz('tamanho zero: explica', /maior que zero/.test(await p.locator('[data-din-fx-aviso]').innerText())); await p.locator('[data-din-fx="por"]').fill('300'); await janelaBoa('Agrupar em faixas'); await foto('janela-faixas'); await p.locator('[data-din-fx-ok]').click(); await p.waitForTimeout(400);
  diz('três faixas, com 96 registros no total', (await rot(4)) === '100-399|400-699|700-1.000|Total geral' && (await num('B5')) === 96, await rot(4) + ' ' + await ler('B5')); await painel(); await foto('faixas');
  await subm('lin', 'Peso', 'Mudar as faixas'); await p.locator('[data-din-fx-sem]').click(); await p.waitForTimeout(400); diz('desagrupar volta os números', !/-/.test(await ler('A2'))); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
});
await passo('conexões', async () => {
  await painel(); await mais('Mais uma nesta aba'); await p.locator('[data-din-lugar-cel]').fill('A12'); await p.locator('[data-din-lugar-ok]').click(); await p.waitForTimeout(400); await painel(); await campo('Talhão').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300); await fecha();
  await ir('A13'); await abaIns('inserir.segmentacao'); const l = p.locator('.janela label', { hasText: 'Produto' }).first(); await l.click(); await p.locator('.janela .btn.primary').last().click(); await p.waitForTimeout(500);
  await bt('Produto', 'Acerola').click(); await p.waitForTimeout(400); const so = [await num('B5'), await num('B17')]; diz('sem ligação: filtra só a segunda', so[0] === 96 && so[1] === 16595, so.join());
  await p.locator('[data-seg="Produto"] .seg-cab').dblclick(); await p.waitForTimeout(400); diz('a janela mostra as duas tabelas em Conexões', await p.locator('[data-segc-lig]').count() === 2); await janelaBoa('Configurações dos botões'); await foto('janela-conexoes'); await p.locator('[data-segc-lig]:not(:checked)').check(); await p.locator('[data-segc-ok]').click(); await p.waitForTimeout(400);
  const du = [await num('B5'), await num('B17')]; diz('ligada: a primeira também fica com o filtro', du[0] < 96 && du[1] === 16595, du.join()); await foto('conexoes'); await p.locator('[data-seg="Produto"] [data-seg-limpar]').click(); await p.waitForTimeout(400); const li = [await num('B5'), await num('B17')]; diz('limpar limpa as duas de uma vez', li.join() === '96,52950', li.join()); await p.keyboard.press('Control+z'); await p.waitForTimeout(400); diz('e um Ctrl+Z volta as duas', (await num('B5')) === du[0] && (await num('B17')) === du[1]);
});
diz('sem erro no console', !erros.length, erros.slice(0, 3).join(' | '));
console.log(`testar-dinamica-3: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
