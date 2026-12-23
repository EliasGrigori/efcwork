/* v0.6.233: Tabela dinâmica, parte 2: campo calculado, mais de uma na mesma aba e linha do tempo. PC e, com CEL=1, celular. Dados inventados (amostra-dinamica.xlsx).
   Uso: node scripts/_rodar.mjs testar-dinamica-2   (FOTOS=<pasta> guarda as telas) */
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
await passo('criar', async () => { await aba('Colheitas'); await ir('C20'); await cmd(); await p.waitForSelector('[data-din-painel]'); await campo('Talhão').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300); diz('resumo pronto', await total() === 52950); });
await passo('conta', async () => {
  await p.locator('[data-din-mais]').click(); await foto('menu-mais'); await menu('Campo calculado'); await p.locator('[data-din-conta-nome]').fill('Caixas'); diz('sem a conta, OK fica apagado', await p.locator('[data-din-conta-ok]').isDisabled());
  await p.locator('[data-din-conta-campo="Peso (kg)"]').click(); await p.keyboard.type(' / 20'); await p.waitForTimeout(150); diz('a janela mostra o resultado no total', /2\.647,50/.test(await p.locator('[data-din-conta-aviso]').innerText()), await p.locator('[data-din-conta-aviso]').innerText()); await foto('janela-conta');
  await p.locator('[data-din-conta-f]').fill("= 'Peso (kg)' / Caixinha"); await p.waitForTimeout(100); diz('campo que não existe: diz qual e não deixa gravar', /Caixinha/.test(await p.locator('[data-din-conta-aviso]').innerText()) && await p.locator('[data-din-conta-ok]').isDisabled()); await foto('janela-conta-erro');
  await p.locator('[data-din-conta-f]').fill("= 'Peso (kg)' / 20"); await p.locator('[data-din-conta-f]').press('Enter'); await p.waitForTimeout(400);
  diz('o campo entra em Valores e na lista de campos', (await chips('val')).join() === 'Peso (kg),Caixas' && await campo('Caixas').count() === 1, (await chips('val')).join()); await foto('conta');
  const a = (await num('B2')), b = (await num('C2')); diz('cada linha é a soma dividida por 20', Math.abs(b - a / 20) < 1e-6 && Math.abs((await num('C6')) - 2647.5) < 1e-6, [a, b].join());
  await p.locator('[data-din-conta="Caixas"]').click(); await p.waitForTimeout(200); await p.locator('[data-din-conta-f]').fill("'Peso (kg)' / 10"); await p.locator('[data-din-conta-ok]').click(); await p.waitForTimeout(300); diz('mudar a conta pelo fx refaz o resumo', Math.abs((await num('C6')) - 5295) < 1e-6, await ler('C6'));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('Ctrl+Z volta a conta de antes', Math.abs((await num('C6')) - 2647.5) < 1e-6);
  await z('val').locator('.din-chip-n').nth(1).click(); const it = await p.locator('.pl-menu-l button').allInnerTexts(); diz('no menu dele: mudar a conta, e nada de Média nem Linhas', it.some((x) => /Mudar a conta/.test(x)) && !it.some((x) => /Média|Passar para/.test(x)), it.join('|')); await p.keyboard.press('Escape');
});
await passo('mais uma', async () => {
  await mais('Mais uma nesta aba'); await foto('janela-mais-uma'); const cel0 = await p.locator('[data-din-lugar-cel]').inputValue(); await p.locator('[data-din-lugar-cel]').fill('B3'); await p.locator('[data-din-lugar-ok]').click(); diz('não deixa começar em cima da outra', /já é de outra/.test(await p.locator('[data-din-lugar-aviso]').innerText()));
  await p.locator('[data-din-lugar-cel]').fill('A10'); await p.locator('[data-din-lugar-ok]').click(); await p.waitForTimeout(400); diz('o painel passa para a nova, vazia', (await chips('lin')).length === 0 && await p.locator('.din-vazia').count() === 1, cel0); await foto('nova-vazia');
  await campo('Produto').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300); diz('a segunda fica pronta embaixo da primeira', await ler('A10') === 'Produto' && (await num('B14')) === 52950 && await total() === 52950, await ler('B14'));
  await ir('A2'); const l1 = (await chips('lin')).join(); await ir('A11'); const l2 = (await chips('lin')).join(); diz('o painel acompanha a célula escolhida', l1 === 'Talhão' && l2 === 'Produto', l1 + ' ' + l2); await foto('duas');
  await ir('A2'); await campo('Data').click(); await p.waitForTimeout(400); const t = await p.locator('.aviso, .toast, .avisos').allInnerTexts().catch(() => []); const cl = (await chips('lin')).join(); diz('crescer por cima da outra: avisa e não mexe', cl === 'Talhão' && await ler('A10') === 'Produto' && /passaria por cima/.test(t.join()), t.join('|').slice(0, 120));
  await ir('A11'); await mais('Mudar de lugar'); await p.locator('[data-din-lugar-cel]').fill('E1'); await foto('janela-lugar'); await p.locator('[data-din-lugar-ok]').click(); await p.waitForTimeout(400); diz('mudar de lugar leva o resumo inteiro', await ler('E1') === 'Produto' && await ler('A10') === '' && (await num('F5')) === 52950, await ler('E1'));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('Ctrl+Z traz de volta', await ler('A10') === 'Produto' && await ler('E1') === '');
});
await passo('tempo', async () => {
  await ir('A11'); await abaIns('inserir.linhaTempo'); await p.waitForTimeout(300); diz('Inserir › Linha do Tempo põe a caixa ao lado', await tempo('Data').count() === 1 && await texto('Data') === 'Todos os períodos', String(await tempo('Data').count())); await foto('tempo');
  const ps = tempo('Data').locator('[data-lt-p]'); await ps.nth(1).click(); await p.waitForTimeout(400); const nov = (await num('B14')); diz('clicar num mês filtra a segunda, e só ela', nov > 0 && nov < 52950 && await total() === 52950 && await texto('Data') === 'nov 2026', nov + ' ' + await texto('Data')); await foto('tempo-mes');
  const a = await ps.nth(1).boundingBox(), b = await ps.nth(2).boundingBox(); await p.mouse.move(a.x + 8, a.y + 6); await p.mouse.down(); await p.mouse.move(b.x + 10, b.y + 6, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(400); const dois = (await num('B14')); diz('arrastar pega dois meses', dois > nov && await texto('Data') === 'nov a dez 2026', dois + ' ' + await texto('Data'));
  const h = await tempo('Data').locator('[data-lt-ponta="ini"]').boundingBox(), c0 = await ps.nth(0).boundingBox(); await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await p.mouse.down(); await p.mouse.move(c0.x + 6, c0.y + 6, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(400); diz('puxar a ponta estica o período', await texto('Data') === 'out a dez 2026' || await texto('Data') === 'T4 2026', await texto('Data'));
  await tempo('Data').locator('[data-lt-passo]').selectOption('dia'); await p.waitForTimeout(400); await foto('tempo-dias'); await tempo('Data').locator('[data-lt-p]').nth(2).click(); await p.waitForTimeout(400); diz('por dia também', /^\d\d\/\d\d\/2026$/.test(await texto('Data')), await texto('Data')); await foto('tempo-dia');
  await tempo('Data').locator('[data-seg-limpar]').click(); await p.waitForTimeout(400); diz('limpar volta tudo', (await num('B14')) === 52950 && await texto('Data') === 'Todos os períodos');
  await tempo('Data').locator('[data-lt-passo]').selectOption('tri'); await tempo('Data').locator('.seg-cab').dblclick(); await p.waitForTimeout(400); await foto('tempo-config'); diz('configurações: título, sem botões', await p.locator('[data-segc-titulo]').count() === 1 && await p.locator('[data-segc-cols]').count() === 0); await p.keyboard.press('Escape');
});
await passo('grafico', async () => {
  await ir('A11'); await p.locator('[data-din-grafico]').click(); await p.waitForTimeout(400); await p.locator('.gr-jan .btn.primary').last().click(); await p.waitForTimeout(600); const t = await p.evaluate(() => [...document.querySelectorAll('.pl-obj svg text')].map((x) => x.textContent)); diz('gráfico da segunda usa os números dela', t.some((x) => /Acerola/.test(x)) && !t.some((x) => /Talhão/.test(x)), t.join('|').slice(0, 160)); await foto('tudo');
});
await passo('celular ou excel', async () => {
  await p.keyboard.press('Escape'); await ir('A11'); if (!await p.locator('[data-din-painel]').count()) await p.locator('[data-din-abrir]').click();
  await p.locator('[data-din-excluir]').click(); await p.waitForTimeout(300); await sim(); await p.waitForTimeout(400); diz('excluir a segunda deixa a primeira e a aba', await ler('A10') === '' && await total() === 52950 && await tempo('Data').count() === 0); await p.keyboard.press('Control+z'); await p.waitForTimeout(400); diz('e volta com Ctrl+Z', await ler('A10') === 'Produto');
});
diz('sem erro no console', !erros.length, erros.slice(0, 3).join(' | '));
console.log(`testar-dinamica-2: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
