/* v0.6.231: Excel, parte 3, na tela: Minigráficos, Preenchimento Relâmpago (Ctrl+E), Consolidar e Janela de Inspeção, com ida e volta do
   arquivo do Excel (openpyxl e LibreOffice conferem). Dados inventados (testes/amostras/amostra-excel3.xlsx). Falha na v0.6.229.
   Uso: node scripts/_rodar.mjs testar-excel3   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { execFileSync } from 'node:child_process';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, pasta = mkdtempSync(join(tmpdir(), 'excel3-'));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro' }); p.setDefaultTimeout(6000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); await p.screenshot({ path: join(pasta, n.replace(/\W/g, '-') + '.png') }).catch(() => {}); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); } };
const abrir = async (buf, nome) => {
  await p.goto(BASE + '#/'); await p.reload(); await p.waitForSelector('.wk-main'); await p.waitForTimeout(500);
  await p.evaluate(([b, nome]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], nome)); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [buf.toString('base64'), nome]);
  await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(800);
};
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(150); };
const ler = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).trim(); };
const aba = async (n) => { await p.locator('.pl-aba', { hasText: n }).first().click(); await p.waitForTimeout(500); };
const cmd = async (guia, id) => { await p.locator(`.tabs .tab:has-text("${guia}")`).first().click(); await p.waitForTimeout(150); await p.locator(`.ribbon [data-cmd="${id}"]`).first().click(); await p.waitForTimeout(500); };
const salvar = async (n) => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]); const f = join(pasta, n); await d.saveAs(f); await p.locator('.tabs .tab:has-text("Página Inicial")').first().click(); return f; };
const xml = (f, nome) => execFileSync('python3', ['-c', 'import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read(sys.argv[2]).decode())', f, nome], { encoding: 'utf8', maxBuffer: 1e8 });
/* cores da grade desenhada no canvas: { cor: quantos pontos } */
const cores = async (cel) => { await ir(cel); return p.evaluate(() => { const cv = document.querySelector('.pl-cv'), x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, o = {}; for (let i = 0; i < x.length; i += 4) { const h = '#' + [x[i], x[i + 1], x[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join(''); o[h] = (o[h] || 0) + 1; } return Object.fromEntries(Object.entries(o).filter(([k]) => ['#112233', '#ff0000', '#376092', '#d00000'].includes(k))); }); };
await abrir(readFileSync(new URL('../testes/amostras/amostra-excel3.xlsx', import.meta.url)), 'Colheita.xlsx');

await passo('mini do Excel', async () => {
  const c1 = await cores('F2'); diz('o minigráfico de coluna feito no Excel aparece, com o ponto alto na cor dele', c1 && c1['#112233'] > 20 && c1['#ff0000'] > 5, JSON.stringify(c1).slice(0, 200));
  await cmd('Inserir', 'mini.coluna'); diz('na célula que já tem, abre para mudar (lixeira no canto)', await p.locator('.pl-jmini [data-mini-excluir]').count() === 1 && /2 juntos/.test(await p.locator('.pl-jmini').innerText())); await foto('mini-mudar');
  await p.locator('[data-mini-tipo="linha"]').click(); await p.locator('[data-mini-op="ult"]').check(); await p.locator('[data-mini-ok]').click(); await p.waitForTimeout(300);
  const f = await salvar('m1.xlsx'), x = xml(f, 'xl/worksheets/sheet1.xml'); diz('mudar o tipo muda os dois do grupo e vai para o Excel', /<x14:sparklineGroup displayEmptyCellsAs="gap" high="1" last="1">/.test(x) && /Janeiro!B2:E2<\/xm:f><xm:sqref>F2</.test(x) && /Fevereiro!B2:E2<\/xm:f><xm:sqref>F4</.test(x), (x.match(/<x14:sparklineGroup\b[^>]*>/g) || []).join(' '));
  await ir('F2'); await cmd('Inserir', 'mini.linha'); await p.locator('[data-mini-excluir]').click(); await p.waitForTimeout(300); const c2 = await cores('F3'); diz('a lixeira tira os dois', !c2['#112233'], JSON.stringify(c2)); await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('Ctrl+Z traz de volta', (await cores('F3'))['#112233'] > 5);
});
await passo('mini novo', async () => {
  await aba('Fevereiro'); await ir('B2:E4'); await cmd('Inserir', 'mini.coluna');
  diz('com os números escolhidos, os dados e o lugar já vêm prontos', await p.locator('[data-mini-dados]').inputValue() === 'B2:E4' && await p.locator('[data-mini-onde]').inputValue() === 'F2:F4', await p.locator('[data-mini-dados]').inputValue()); await foto('mini-criar');
  await p.locator('[data-mini-onde]').fill('F2:F9'); await p.locator('[data-mini-ok]').click(); diz('lugar que não combina explica', /precisa ser 8/.test(await p.locator('.pl-jmini .rg-erro').innerText()));
  await p.locator('[data-mini-onde]').fill('F2:F4'); await p.locator('[data-mini-op="alto"]').check(); await p.locator('[data-mini-ok]').click(); await p.waitForTimeout(400); const c = await cores('F4'); diz('três minigráficos de uma vez', c['#376092'] > 20 && c['#d00000'] > 5, JSON.stringify(c).slice(0, 200)); await ir('A1'); await foto('mini-pronto');
  await ir('F2'); await p.keyboard.press('Control+c'); await ir('H3'); await p.keyboard.press('Control+v'); await p.waitForTimeout(400); await cmd('Inserir', 'mini.coluna'); diz('copiar e colar leva os dados junto (como fórmula)', await p.locator('[data-mini-dados]').inputValue() === 'D3:G3'); await p.keyboard.press('Escape');
  await ir('H3'); await cmd('Página Inicial', 'planilha.limparConteudo').catch(async () => { await p.locator('.ribbon [data-menu-faixa="limpar"]').click(); await p.waitForTimeout(200); await p.locator('.rb-lista [data-cmd="mini.limpar"]').click(); }); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  await ir('A3'); await p.locator('.tabs .tab:has-text("Página Inicial")').first().click(); await p.locator('.ribbon [data-menu-faixa="inserir"]').click(); await p.waitForTimeout(250); await p.locator('.rb-lista [data-cmd="planilha.inserirLinha"]').click(); await p.waitForTimeout(400);
  await ir('F5'); await cmd('Inserir', 'mini.coluna'); const t = await p.locator('.pl-jmini').innerText(); diz('inserir uma linha empurra o lugar e os dados', /F2 a F5/.test(t), t.slice(0, 80)); await p.keyboard.press('Escape'); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
});
await passo('relâmpago', async () => {
  await aba('Nomes'); await ir('C2'); await p.keyboard.type('Ana'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+e'); await p.waitForTimeout(500);
  diz('Ctrl+E: o primeiro nome de cada um', await ler('C3') === 'Bruno' && await ler('C5') === 'Davi', await ler('C3')); await foto('relampago');
  await ir('D2'); await p.keyboard.type('104'); await p.keyboard.press('Enter'); await ir('D3'); await cmd('Dados', 'dados.relampago'); diz('o número do código vira número de verdade (botão da faixa)', await ler('D3') === '98' && await ler('D4') === '7', await ler('D3'));
  await ir('G9'); await p.keyboard.press('Control+e'); await p.waitForTimeout(300); diz('longe da lista, explica o que fazer', /exemplo/.test(await p.locator('.toasts').innerText()));
  await ir('D2'); const x = xml(await salvar('m2.xlsx'), 'xl/worksheets/sheet3.xml'); diz('no Excel os códigos saem como número', /<c r="D3"[^>]*><v>98<\/v>/.test(x), (/<c r="D3".{0,60}/.exec(x) || [''])[0]);
});
await passo('consolidar', async () => {
  await aba('Resumo'); await ir('B2'); await cmd('Dados', 'dados.consolidar'); diz('sugere as listas das abas', await p.locator('[data-cons-sug]').count() >= 2); await p.locator('[data-cons-sug]', { hasText: 'Janeiro' }).click(); await p.locator('[data-cons-sug]', { hasText: 'Fevereiro' }).click(); await foto('consolidar');
  await p.locator('[data-cons-ok]').click(); await p.waitForTimeout(500); diz('soma pelos rótulos, mesmo em outra ordem', await ler('B3') === 'Mamão' && await ler('C3') === '250' && await ler('B4') === 'Acerola' && await ler('F4') === '119' && await ler('B6') === 'Banana' && await ler('C2') === 'S1', [await ler('C3'), await ler('F4')].join()); await foto('consolidado');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); await ir('B2'); await cmd('Dados', 'dados.consolidar'); await p.locator('[data-cons-fn]').selectOption('media'); await p.locator('[data-cons-nova]').fill('Janeiro!A1:E4'); await p.locator('[data-cons-add]').click(); await p.locator('[data-cons-nova]').fill('Fevereiro!A1:E4'); await p.locator('[data-cons-vinculo]').check(); await p.locator('[data-cons-ok]').click(); await p.waitForTimeout(500);
  diz('com vínculo: fórmula de verdade', /^=MÉDIA\(Janeiro!B2;Fevereiro!B3\)$/.test(await ler('C3')), await ler('C3'));
  await ir('B2'); await cmd('Dados', 'dados.consolidar'); await p.locator('[data-cons-nova]').fill('Janeiro!A1:E4'); await p.locator('[data-cons-ok]').click(); await p.waitForTimeout(400); diz('antes de cobrir células preenchidas, pergunta', /Substituir o que está ali/.test(await p.locator('.janela').innerText())); await p.keyboard.press('Escape');
});
let arq;
await passo('inspeção', async () => {
  await aba('Janeiro'); await ir('C2'); await cmd('Fórmulas', 'formula.inspecao'); await p.locator('[data-insp-add]').click(); await aba('Resumo'); await ir('C3'); await p.locator('[data-insp-add]').click(); await p.waitForTimeout(200);
  diz('as duas células à vista, de abas diferentes', await p.locator('[data-insp-it]').count() === 2 && /135/.test(await p.locator('[data-insp-it="C2"]').innerText()) && /=MÉDIA\(/.test(await p.locator('[data-insp-it="C3"]').innerText())); await foto('inspecao');
  await aba('Janeiro'); await ir('B2'); await p.keyboard.type('200'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); diz('mudou o número, o valor da outra aba muda na hora', await p.locator('[data-insp-it="C3"] [data-insp-valor]').innerText() === '165', await p.locator('[data-insp-it="C3"]').innerText());
  await p.locator('[data-insp-it="C3"] .pl-insp-ir').click(); await p.waitForTimeout(400); diz('clicar leva até a célula', await cx.inputValue() === 'C3' && await p.locator('.pl-aba.on, .pl-aba[aria-selected=true]').first().innerText().then((t) => /Resumo/.test(t)));
  arq = await salvar('m3.xlsx'); diz('vai para o Excel (cellWatches)', /<cellWatches><cellWatch r="C2"\/><\/cellWatches>/.test(xml(arq, 'xl/worksheets/sheet1.xml')));
  await p.locator('[data-insp-tirar="C2"]').click(); await p.waitForTimeout(200); diz('o x tira da lista', await p.locator('[data-insp-it]').count() === 1); await p.locator('.pl-insp [aria-label^="Fechar"]').click(); diz('fecha', !await p.locator('.pl-insp').count());
});
await passo('ida e volta', async () => {
  await abrir(readFileSync(arq), 'Volta.xlsx'); await aba('Fevereiro'); const c = await cores('F4'); diz('o arquivo salvo abre com os minigráficos', c['#376092'] > 20, JSON.stringify(c).slice(0, 150)); await cmd('Fórmulas', 'formula.inspecao'); diz('e com as células da inspeção', await p.locator('[data-insp-it]').count() === 2); await p.locator('.pl-insp [aria-label^="Fechar"]').click();
  const v = execFileSync('python3', ['-c', 'import sys,openpyxl\nw=openpyxl.load_workbook(sys.argv[1]); print(w["Resumo"]["C3"].value, w["Nomes"]["C3"].value)', arq], { encoding: 'utf8' }).trim(); diz('openpyxl abre e lê', /AVERAGE\(Janeiro!B2,Fevereiro!B3\) Bruno/.test(v), v);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 90000 }); diz('o LibreOffice abre o arquivo', existsSync(join(pasta, 'm3.pdf')));
});
await passo('impressão', async () => {
  await aba('Fevereiro'); await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.locator('[data-cmd="arquivo.imprimir"]').first().click(); await p.waitForTimeout(1200); const s = await p.evaluate(() => [...document.querySelectorAll('.janela svg')].reduce((n, e) => n + e.querySelectorAll('rect[fill="#376092"], rect[fill="#d00000"]').length, 0)); diz('o minigráfico sai na impressão e no PDF', s >= 12, String(s)); await foto('imprimir'); await p.keyboard.press('Escape');
});
diz('nenhum erro no console', !erros.filter((x) => !/serviceW|ERR_|Failed to load/.test(x)).length, erros.join(' | ').slice(0, 300));
void writeFileSync; await nav.close(); console.log(`testar-excel3: ${ok} ok, ${ruim} falha(s) (${pasta})`); process.exit(ruim ? 1 : 0);
