/* v0.6.227 (0.8.24): Tabela dinâmica: datas, % do total, ver as linhas e ida e volta com o Excel, na tela. Dados inventados (testes/amostras/amostra-dinamica.xlsx: tabela Colheitas, 96 linhas).
   Uso: node scripts/_rodar.mjs testar-dinamica-excel   (FOTOS=<pasta> guarda as telas) */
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
const abrir = async (b64, nome) => {
  await p.goto(BASE + '#/'); await p.reload(); await p.waitForSelector('.wk-main'); await p.waitForTimeout(500);
  await p.evaluate(([b, nome]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], nome)); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [b64, nome]);
  await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(800);
};
await abrir(B64, 'Colheitas.xlsx');
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(120); };
const ler = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).trim(); };
const aba = async (n) => { await p.getByText(n, { exact: true }).last().click(); await p.waitForTimeout(500); };
const sim = () => p.locator('.janela .btn.perigo, .janela .btn.primary').last().click();
const menu = async (n) => { await p.locator('.pl-menu-l button', { hasText: n }).last().click(); await p.waitForTimeout(300); };
const cmd = async () => { await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForTimeout(700); };
const campo = (n) => p.locator(`[data-din-campo="${n}"]`), z = (n) => p.locator(`[data-zona="${n}"]`), chips = (n) => z(n).locator('.din-chip').evaluateAll((l) => l.map((x) => x.dataset.dinChip));
const arrastar = async (de, para, dy = 0) => { const a = await de.boundingBox(), b = await para.boundingBox(); await p.mouse.move(a.x + 40, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 60, a.y + a.height / 2 + 8, { steps: 3 }); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2 + dy, { steps: 6 }); await foto('arrastando'); await p.mouse.up(); await p.waitForTimeout(350); };
const salvar = async () => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]); const f = await d.path(); if (FOTOS) await d.saveAs(`${FOTOS}/saida.xlsx`); return readFileSync(f); };
await passo('datas', async () => {
  await cmd(); await p.waitForSelector('[data-din-painel]'); await campo('Data').click(); await campo('Peso (kg)').click(); await p.waitForTimeout(300);
  diz('a data entra por mês', (await chips('lin')).join() === 'Data (mês)' && await ler('A2') === 'out' && await ler('B5') === '52950', (await chips('lin')).join());
  await z('lin').locator('.din-chip-n').click(); await menu('Agrupar a data'); await foto('agrupar'); await p.locator('[data-din-grupo-data="ano"]').click(); await p.locator('[data-din-grupo-data="tri"]').click(); await p.locator('[data-din-grupos-ok]').click(); await p.waitForTimeout(300);
  diz('agrupar por ano, trimestre e mês', (await chips('lin')).join() === 'Data (ano),Data (trimestre),Data (mês)' && await ler('A3') === 'Trim4', (await chips('lin')).join()); await ir('G1'); await foto('datas'); { const m = await p.evaluate(() => { const a = document.querySelector('.din-painel'), l = a.querySelector('.din-campos'), q = a.querySelector('[data-zona=lin] .din-chips'); return [a, l, q].map((x) => x.scrollHeight - x.clientHeight); }); diz('com três campos numa área, o painel ainda cabe sem rolar', m.every((x) => x <= 1), m.join()); }
  await z('lin').locator('.din-chip-n').first().click(); await menu('Agrupar a data'); await p.locator('[data-din-grupo-data="dia"]').click(); await p.locator('[data-din-grupos-ok]').click(); await p.waitForTimeout(300); diz('por dia tira os outros grupos', (await chips('lin')).join() === 'Data'); await p.keyboard.press('Control+z'); await p.waitForTimeout(300); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
});
await passo('porcento', async () => {
  await arrastar(campo('Produto'), z('col')); await arrastar(campo('Peso (kg)'), z('val'), 20); await z('val').locator('.din-chip-n').nth(1).click(); await menu('Mostrar em % do total'); await foto('porcento-menu'); await menu('% do total geral'); await p.waitForTimeout(300);
  diz('% do total ao lado da soma', await ler('C3') === 'Soma de Peso (kg) (% do total)' && Math.abs(+(await ler('I7')).replace(',', '.').replace('%', '') - 1) < 100, await ler('C3')); await ir('K1'); await foto('porcento');
  await z('val').locator('.din-chip-n').nth(1).click(); await menu('Média'); await z('val').locator('.din-chip-n').nth(1).click(); diz('% fica desligado na Média', await p.locator('.pl-menu-l button:has-text("Mostrar em %")').isDisabled()); await p.keyboard.press('Escape'); await z('val').locator('.din-chip-x').nth(1).click(); await p.waitForTimeout(300);
});
await passo('linhas', async () => {
  await ir('B3'); const g = await p.locator('.pl-cv').boundingBox(); /* B3: a terceira linha, a segunda coluna */
  const v = +await ler('B3'); await p.mouse.dblclick(g.x + 250, g.y + 22 + 22 * 2 + 11); await p.waitForTimeout(700);
  diz('dois cliques num número abrem as linhas dele numa aba nova', await p.locator('.pl-aba:has-text("Detalhe 1")').count() === 1 && await ler('A1') === 'Data', String(v)); await foto('linhas');
  await ir('E2'); let s = 0; for (let l = 2; l < 60; l++) { const t = await ler('E' + l); if (!t) break; s += +t; } diz('a soma das linhas é o número clicado', s === v, `${s} ${v}`); await aba('Dinâmica 1');
  await ir('B3'); await p.mouse.click(g.x + 250, g.y + 22 + 22 * 2 + 11, { button: 'right' }); await p.waitForTimeout(200); diz('o menu da célula também tem', await p.locator('.pl-menu-l button:has-text("Mostrar as linhas deste número")').count() === 1); await p.keyboard.press('Escape');
  await ir('B3'); await p.keyboard.press('F2'); await p.waitForTimeout(200); diz('F2 não abre a célula do resumo', !await p.locator('.pl-edcel').count());
});
let salvo;
await passo('ida', async () => { salvo = await salvar(); diz('salva com a tabela dinâmica dentro', salvo.includes('xl/pivotTables/pivotTable1.xml')); });
await passo('volta', async () => {
  await abrir(salvo.toString('base64'), 'Volta.xlsx'); await aba('Dinâmica 1'); await p.waitForSelector('[data-din-painel], [data-din-abrir]'); diz('o arquivo salvo abre com o painel e os mesmos campos', (await chips('lin')).join() === 'Data (mês)' && (await chips('col')).join() === 'Produto' && await ler('E6') === '52950', (await chips('lin')).join()); await foto('volta');
  await campo('Talhão').click(); await p.waitForTimeout(400); diz('dá para mudar direto, sem pergunta', !await p.locator('.janela').count() && (await chips('lin')).join() === 'Data (mês),Talhão');
  const b = await salvar(); diz('salvar de novo leva uma tabela dinâmica só', (b.toString('latin1').match(/xl\/pivotTables\/pivotTable\d+\.xml/g) || []).filter((x, i, l) => l.indexOf(x) === i).length === 1);
});
await passo('desenho do Excel', async () => {
  const { lerZip, criarZip } = await import('../src/planilha/xlsx/zip.js'); const zp = lerZip(new Uint8Array(salvo)), l = []; for (const n of zp.nomes) { let t = await zp.texto(n); if (/pivotTable1\.xml$/.test(n)) t = t.replace('sortType="ascending"', ''); if (/sheet2\.xml$/.test(n)) t = t.replace(/<v>16595<\/v>/, '<v>16596</v>'); l.push({ nome: n, dados: t }); }
  await abrir(Buffer.from(await criarZip(l)).toString('base64'), 'Excel.xlsx'); await aba('Dinâmica 1'); diz('com desenho ou número diferente, fica como veio e o painel avisa', /Veio do Excel/.test(await p.locator('[data-din-painel]').innerText())); await foto('veio');
  await campo('Talhão').click(); await p.waitForTimeout(300); diz('antes de refazer, pergunta', /Refazer no formato do Vértice/.test(await p.locator('.janela').innerText())); await foto('refazer'); await sim(); await p.waitForTimeout(400); diz('refaz e passa a ser daqui', (await chips('lin')).join() === 'Data (mês),Talhão' && !/Veio do Excel/.test(await p.locator('[data-din-painel]').innerText()));
});
await passo('guardada', async () => { const b = readFileSync(new URL('../testes/amostras/amostra-dinamica-guardada.xlsx', import.meta.url)).toString('base64'); await abrir(b, 'Guardada.xlsx'); await aba('Dinâmica 1'); await ir('A3'); await cmd(); diz('a que não dá para mudar explica o motivo', /não dá para mudar aqui: .*calculado/.test(await p.locator('.toasts').innerText()), await p.locator('.toasts').innerText()); });
diz('nenhum erro no console', !erros.filter((x) => !/serviceW|ERR_|Failed to load/.test(x)).length, erros.join(' | ').slice(0, 300));
await nav.close(); console.log(`testar-dinamica-excel: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
