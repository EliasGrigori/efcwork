/* v0.6.226 (0.8.23): Tabela dinâmica na tela, no PC. Dados inventados (testes/amostras/amostra-dinamica.xlsx: tabela Colheitas, 96 linhas).
   Uso: node scripts/_rodar.mjs testar-dinamica   (FOTOS=<pasta> guarda as telas) */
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
await passo('criar', async () => {
  await aba('Colheitas'); await ir('C20'); await cmd(); await p.waitForSelector('[data-din-painel]');
  diz('o botão cria a aba "Dinâmica" com o painel e a origem certa', /tabela Colheitas, 96 linhas/.test(await p.locator('[data-din-origem]').innerText())); await foto('vazia');
});
await passo('marcar', async () => {
  await campo('Talhão').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300);
  diz('texto vai para Linhas e número para Valores', (await chips('lin')).join() === 'Talhão' && (await chips('val')).join() === 'Peso (kg)');
  diz('os números saem na hora', await ler('A1') === 'Talhão' && await ler('B6') === '52950', await ler('B6'));
});
const arrastar = async (de, para, dy = 0) => { const a = await de.boundingBox(), b = await para.boundingBox(); await p.mouse.move(a.x + 40, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 60, a.y + a.height / 2 + 8, { steps: 3 }); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + dy, { steps: 6 }); await foto('arrastando'); await p.mouse.up(); await p.waitForTimeout(350); };
await passo('arrastar', async () => {
  await arrastar(campo('Produto'), z('col')); await arrastar(campo('Responsável'), z('fil'));
  diz('arrastar para Colunas e Filtros', (await chips('col')).join() === 'Produto' && (await chips('fil')).join() === 'Responsável');
  diz('resumo cruzado com os totais', await ler('A3') === 'Soma de Peso (kg)' && await ler('B5') === '3690' && await ler('E9') === '52950' && await ler('B1') === '(Tudo)', await ler('B5')); await ir('G2'); await foto('pronta');
});
await passo('painel', async () => { const m = await p.evaluate(() => { const a = document.querySelector('.din-painel'), b = a.getBoundingClientRect(), g = document.querySelector('.pl-area').getBoundingClientRect(); return { dentro: b.bottom <= g.bottom && b.top >= g.top, rola: a.scrollHeight > a.clientHeight + 1 }; }); diz('o painel cabe na tela sem rolar', m.dentro && !m.rola, JSON.stringify(m)); await p.setViewportSize({ width: 1366, height: 660 }); await p.waitForTimeout(400); await foto('baixa'); const b = await p.evaluate(() => { const a = document.querySelector('.din-painel'); return [a.scrollHeight, a.clientHeight]; }); diz('cabe também em tela baixa (1366 × 660)', b[0] <= b[1] + 1, b.join()); await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(300); });
await passo('digitar', async () => { await ir('B5'); await p.keyboard.type('9'); await p.waitForTimeout(200); diz('não deixa digitar em cima do resumo', !await p.locator('.pl-edcel').count() && await ler('B5') === '3690'); await ir('B5'); await p.keyboard.press('Delete'); await p.waitForTimeout(200); diz('Delete também não apaga', await ler('B5') === '3690'); });
await passo('filtro', async () => {
  await p.locator('[data-din-seta="fil0"]').click(); await foto('filtro'); await p.locator('[data-din-item="Ana"]').click(); await p.locator('[data-din-itens-ok]').click(); await p.waitForTimeout(300);
  const t = +await ler('E9'); diz('filtrar pela seta do resumo', t > 0 && t < 52950 && await ler('B1') === '(Vários itens)', String(t));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('Ctrl+Z desfaz o filtro', await ler('E9') === '52950');
});
await passo('contas', async () => {
  await z('val').locator('.din-chip-n').click(); await foto('menu'); await menu('Média'); diz('trocar Soma por Média', await ler('A3') === 'Média de Peso (kg)' && Math.abs(+(await ler('E9')).replace(',', '.') - 52950 / 96) < 0.01, await ler('E9'));
  await z('val').locator('.din-chip-n').click(); await menu('Soma');
  await z('lin').locator('.din-chip-n').click(); await menu('Maior valor primeiro'); diz('ordenar pelo maior valor', await ler('A5') === 'Talhão 2', await ler('A5')); await z('lin').locator('.din-chip-n').click(); await menu('De A a Z');
});
await passo('grupos', async () => {
  await arrastar(z('fil').locator('.din-chip'), z('lin'), 26); diz('dois campos em Linhas viram grupos', (await chips('lin')).join() === 'Talhão,Responsável' && await p.locator('[data-din-grupo]').count() === 4, (await chips('lin')).join()); await ir('G1'); await foto('grupos');
  const a4 = await ler('A4'); await p.locator('[data-din-grupo]').first().click(); await p.waitForTimeout(300); diz('fechar o grupo esconde os itens e mantém o total', a4 === 'Ana' && await ler('A4') === 'Talhão 2' && await ler('E3') === '11760', a4);
  await p.locator('[data-din-grupo]').first().click(); await p.waitForTimeout(300); diz('abrir de novo', await ler('A4') === 'Ana');
  await p.locator('[data-din-totais]').click(); await menu('Total geral ao lado'); diz('tirar o total ao lado', await ler('E2') === ''); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
  await z('lin').locator('.din-chip-x').nth(1).click(); await p.waitForTimeout(300); diz('tirar um campo pelo x', (await chips('lin')).join() === 'Talhão');
});
await passo('atualiza', async () => {
  await aba('Colheitas'); await ir('E2'); const antes = +await ler('E2'); await p.keyboard.type(String(antes + 1000)); await p.keyboard.press('Enter'); await aba('Dinâmica 1');
  diz('mudou a lista, o resumo se atualiza sozinho ao abrir a aba', await ler('E7') === '53950', await ler('E7'));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(400); const r = await ler('E7'); await aba('Colheitas'); diz('um Ctrl+Z desfaz as duas mudanças juntas', r === '52950' && +await ler('E2') === antes, r); await aba('Dinâmica 1');
});
await passo('cobrir', async () => {
  await ir('A10'); await p.keyboard.type('minha nota'); await p.keyboard.press('Enter'); await campo('Responsável').click(); await p.waitForTimeout(300);
  diz('avisa antes de cobrir o que a pessoa escreveu', /Trocar o que está embaixo/.test(await p.locator('.janela').innerText())); await p.locator('.janela .btn:has-text("Voltar")').click(); await p.waitForTimeout(300); { const n = await ler('A10'); diz('Cancelar deixa a nota', n === 'minha nota', JSON.stringify(n) + ' ' + JSON.stringify(await cx.inputValue()) + ' ' + JSON.stringify(await ler('A10'))); } await ir('A10'); await p.keyboard.press('Delete');
});
await passo('origem', async () => { await p.locator('[data-din-mudar]').click(); const i = p.locator('.janela input').last(); await i.fill('nada'); await sim(); const e = await p.locator('.janela').innerText(); await i.fill('Colheitas!A1:E11'); await sim(); await p.waitForTimeout(400); diz('mudar a origem confere o endereço', /Digite o nome/.test(e) && /10 linhas/.test(await p.locator('[data-din-origem]').innerText()), await p.locator('[data-din-origem]').innerText()); await p.keyboard.press('Escape'); if (!await p.locator('[data-din-painel]').count()) await p.locator('[data-din-abrir]').click(); await ir('G1'); await p.keyboard.press('Control+z'); await p.waitForTimeout(300); });
await passo('fechar', async () => { await p.locator('[data-din-fechar]').click(); diz('fechar o painel deixa o botão Campos', await p.locator('[data-din-abrir]').count() === 1 && !await p.locator('[data-din-painel]').count()); await cmd(); diz('Inserir › Tabela dinâmica reabre o painel', await p.locator('[data-din-painel]').count() === 1); });
await passo('excel', async () => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]); diz('salvar como Excel baixa direto, sem aviso de só valores', /xlsx$/.test(d.suggestedFilename())); /* v0.6.227: antes avisava que ia só com os valores */
  await z('val').locator('.din-chip-x').click(); await p.waitForTimeout(300); await p.locator('[data-cmd="arquivo.exportarExcel"]').first().click(); await p.waitForTimeout(500); const t = await p.locator('.janela').innerText(); diz('sem campo em Valores, avisa antes que vai só com os valores', /só com os valores/.test(t) && /Valores/.test(t), t); await p.locator('.janela .btn:has-text("Voltar")').click(); await p.waitForTimeout(300); await p.keyboard.press('Control+z'); await p.waitForTimeout(300); });
await passo('reabrir', async () => { await p.waitForTimeout(1500); await p.reload(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(900); if (!await p.locator('[data-din-painel], [data-din-abrir]').count()) await aba('Dinâmica 1'); diz('recarregar o app mantém a tabela dinâmica', (await chips('col')).join() === 'Produto' && await ler('E7') === '52950'); });
await passo('excluir', async () => { await p.locator('[data-din-excluir]').click(); await sim(); await p.waitForTimeout(500); diz('excluir tira a aba do resumo e deixa a lista', !await p.locator('.pl-rodape').getByText('Dinâmica 1', { exact: true }).nth(1).count() && await ler('A1') === 'Data'); });
await passo('fora', async () => { await ir('M40'); await cmd(); diz('fora de uma lista, só avisa', !await p.locator('[data-din-painel]').count()); });
diz('nenhum erro no console', !erros.filter((x) => !/serviceW|ERR_|Failed to load/.test(x)).length, erros.join(' | ').slice(0, 300));
await nav.close(); console.log(`testar-dinamica: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
