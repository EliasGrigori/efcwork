/* v0.6.232: Arquivos e fotos, na tela: abrir .xls e .ods, Salvar como CSV e foto na célula (com ida e volta do Excel e impressão).
   Dados inventados (testes/amostras/amostra-antigos.*). Falha na v0.6.229.
   Uso: node scripts/_rodar.mjs testar-arquivos-fotos   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { execFileSync } from 'node:child_process';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, pasta = mkdtempSync(join(tmpdir(), 'arqfoto-'));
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
const cores = async (cel) => { await ir(cel); return p.evaluate(() => { const cv = document.querySelector('.pl-cv'), x = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, o = {}; for (let i = 0; i < x.length; i += 4) { const h = '#' + [x[i], x[i + 1], x[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join(''); o[h] = (o[h] || 0) + 1; } return Object.fromEntries(Object.entries(o).filter(([k]) => ['#c81e1e', '#1e1ec8'].includes(k))); }); };

const am = (n) => readFileSync(new URL('../testes/amostras/' + n, import.meta.url));
/* solta o arquivo e para no relatório */
const soltar = async (buf, nome) => {
  await p.goto(BASE + '#/'); await p.reload(); await p.waitForSelector('.wk-main'); await p.waitForTimeout(500);
  await p.evaluate(([b, nome]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], nome)); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [buf.toString('base64'), nome]); await p.waitForTimeout(1500);
};
for (const ext of ['xls', 'ods']) await passo('.' + ext, async () => {
  await soltar(am('amostra-antigos.' + ext), 'Pesagem.' + ext); const t = await p.locator('.janela-excel').innerText(); diz(`.${ext}: soltar no app abre o relatório`, /sai como \.xlsx/.test(t) && /Abrir "Pesagem"/.test(t), t.slice(0, 200)); await foto('relatorio-' + ext);
  await p.locator('[data-excel-abrir]').click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(800); diz(`.${ext}: fórmulas de verdade, com o nome em português`, await ler('C6') === '=SOMA(C2:C5)' && /^=SE\(C6/.test(await ler('D7')), await ler('C6')); await ir('A1'); await foto('planilha-' + ext);
  await ir('C2'); await p.keyboard.type('220,5'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); const f = await salvar(ext + '.xlsx'); const v = execFileSync('python3', ['-c', 'import sys,openpyxl\nw=openpyxl.load_workbook(sys.argv[1],data_only=True); print(w["Pesagem 1"]["C6"].value, len(w.sheetnames))', f], { encoding: 'utf8' }).trim(); diz(`.${ext}: mudar um número recalcula e salva como .xlsx`, v === '360.75 3', v);
});
await passo('escolher pela janela', async () => { await p.goto(BASE + '#/'); await p.waitForTimeout(500); await p.evaluate(() => document.querySelector('[data-abrir-excel]')?.click()); if (!await p.locator('.janela-excel').count()) await cmd('Arquivo', 'arquivo.abrir').catch(() => {}); await p.waitForTimeout(300); if (await p.locator('[data-excel-arquivo]').count()) { const a = await p.locator('[data-excel-arquivo]').getAttribute('accept'); diz('a janela Abrir aceita .xls e .ods', /\.xls,/.test(a) && /\.ods/.test(a), a); await p.locator('[data-excel-arquivo]').setInputFiles({ name: 'sistema.xls', mimeType: 'application/vnd.ms-excel', buffer: Buffer.from('<html><table><tr><td>1</td></tr></table></html>') }); await p.waitForSelector('.erro-excel'); diz('o falso .xls (página da web) explica o que fazer', /página da web/.test(await p.locator('.erro-excel').innerText())); } else diz('a janela Abrir aceita .xls e .ods', false, 'não achei a janela'); await p.keyboard.press('Escape'); });
await passo('csv', async () => {
  await abrir(am('amostra-antigos.xlsx'), 'Pesagem.xlsx'); await cmd('Arquivo', 'arquivo.exportarCsv'); await foto('csv'); diz('a prévia mostra como vai ficar', /Data;Produto;Peso \(kg\)/.test(await p.locator('[data-csvs-previa]').innerText()));
  const baixa = async () => { const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-csvs-ok]').click()]); const f = join(pasta, 'x.csv'); await d.saveAs(f); return [d.suggestedFilename(), readFileSync(f)]; };
  const [n1, b1] = await baixa(), t1 = b1.toString('utf8'); diz('baixa com o nome da aba, em UTF-8 com a marca que o Excel precisa', n1 === 'Pesagem - Pesagem 1.csv' && b1[0] === 0xef && b1[1] === 0xbb, n1); diz('como aparece: preço com R$ e texto com aspas', /01\/03\/2026;Mamão;120,5;R\$ 2,35;283,18;VERDADEIRO;07:30/.test(t1) && /"Alta; ""boa"""/.test(t1), t1.slice(0, 200));
  await cmd('Arquivo', 'arquivo.exportarCsv'); await p.locator('[data-csvs-puro]').check(); await p.locator('[data-csvs-aba]').selectOption({ label: 'Aba dois' }); const [n2, b2] = await baixa(); diz('outra aba, números puros', n2 === 'Pesagem - Aba dois.csv' && /^\ufeffTaxa;0,15;/.test(b2.toString('utf8')), n2 + b2.toString('utf8').slice(0, 60));
});
const FOTO1 = join(pasta, 'mamao.png'); execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nImage.new("RGB",(1600,1200),(200,30,30)).save(sys.argv[1])\nImage.new("RGB",(300,600),(30,30,200)).save(sys.argv[2])', FOTO1, join(pasta, 'IMG_2026.png')]);
const porFoto = async (arq) => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), cmd('Inserir', 'inserir.foto')]); await fc.setFiles(arq); await p.waitForTimeout(900); };
await passo('foto', async () => {
  await aba('Escondida').catch(() => {}); await aba('Aba dois'); await ir('H3'); await porFoto(FOTO1); let c = await cores('A1'); diz('a foto aparece na célula e a linha cresce', c['#c81e1e'] > 3000, JSON.stringify(c)); await foto('foto');
  await ir('H3'); await p.keyboard.press('F2'); await p.waitForSelector('.pl-jfoto'); diz('F2 (ou dois cliques) abre a foto grande', await p.locator('[data-foto-desc]').inputValue() === 'mamao'); await foto('foto-grande'); await p.locator('[data-foto-desc]').fill('Mamão com mancha'); await p.locator('[data-foto-ok]').click(); await p.waitForTimeout(300);
  await ir('H3'); await p.keyboard.press('Control+c'); await ir('H12'); await p.keyboard.press('Control+v'); await p.waitForTimeout(500); await ir('H14'); await porFoto(join(pasta, 'IMG_2026.png')); c = await cores('A1'); diz('copiar e colar leva a foto; outra foto na célula de baixo', c['#1e1ec8'] > 800, JSON.stringify(c));
  await ir('H14'); await p.keyboard.press('Delete'); await p.waitForTimeout(300); diz('Delete tira a foto', !(await cores('A1'))['#1e1ec8']); await p.keyboard.press('Control+z'); await p.waitForTimeout(400); diz('Ctrl+Z traz de volta', (await cores('A1'))['#1e1ec8'] > 800);
  await ir('H12'); await p.keyboard.type('texto'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); diz('escrever na célula troca a foto pelo texto', await ler('H12') === 'texto');
  const f = await salvar('foto.xlsx'), s = xml(f, 'xl/worksheets/sheet2.xml'); diz('vai para o Excel como imagem na célula', /<c r="H3"[^>]* t="e" vm="1"><v>#VALUE!<\/v><\/c>/.test(s) && /<c r="H14"[^>]* vm="2"/.test(s) && /Mamão com mancha/.test(xml(f, 'xl/richData/rdrichvalue.xml')));
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, f], { stdio: 'ignore', timeout: 90000 }); diz('o LibreOffice abre o arquivo', existsSync(join(pasta, 'foto.pdf')));
  await abrir(readFileSync(f), 'Volta.xlsx'); await aba('Aba dois'); await p.waitForTimeout(400); c = await cores('A1'); diz('o arquivo salvo abre com as fotos', c['#c81e1e'] > 3000 && c['#1e1ec8'] > 800, JSON.stringify(c));
  await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.locator('[data-cmd="arquivo.imprimir"]').first().click(); await p.waitForTimeout(1500); diz('a foto sai na impressão e no PDF', await p.locator('.janela svg image').count() >= 1); await foto('foto-imprimir'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await ir('H3'); await p.keyboard.press('F2'); await p.locator('[data-foto-excluir]').click(); await p.waitForTimeout(300); diz('a lixeira tira a foto', !(await cores('A1'))['#c81e1e']);
});
diz('nenhum erro no console', !erros.filter((x) => !/serviceW|ERR_|Failed to load/.test(x)).length, erros.join(' | ').slice(0, 300));
await nav.close(); console.log(`testar-arquivos-fotos: ${ok} ok, ${ruim} falha(s) (${pasta})`); process.exit(ruim ? 1 : 0);
