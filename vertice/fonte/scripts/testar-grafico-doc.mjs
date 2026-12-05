/* Vértice Docs v0.6.136 (0.7.3f): Inserir › Gráfico e Ícones e a aba Design do Gráfico, como no Word (W147, W150, W455 a W459): a mini
   planilha com a prévia, o gráfico na folha, o Word salvo (chart, rels, tipos, a pasta do Excel dentro com os dados, python-docx,
   openpyxl e LibreOffice), Editar Dados, Alterar Tipo, Título, Legenda, Rótulos, reabrir; e os Ícones (busca, vários, SVG + PNG).
   Falha na v0.6.135 (não havia). Uso: node scripts/testar-grafico-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'grafico-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(1000); };
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `g${Date.now()}.docx`); await d.saveAs(arq); return arq;
}
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const escolherGrafico = async () => { const r = await p.$eval('.dc-texto .dc-grafico', (d) => { d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); await p.mouse.click(r.x, r.y); await espera(400); await aba('Design do Gráfico').catch(() => {}); await espera(200); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Relatório mensal da recepção'); await p.keyboard.press('Enter');

await caso('Inserir tem Ícones e Gráfico e a faixa cabe em 1366 px', async () => {
  await aba('Inserir');
  const g = !!(await p.$('.ribbon [data-cmd="inserir.grafico"]')), i = !!(await p.$('.ribbon [data-cmd="inserir.icone"]')), mais = !!(await p.$('.ribbon .rb-mais:visible, .ribbon [data-mais]:visible'));
  certo(g && i && !mais, JSON.stringify({ g, i, mais }));
});

await caso('Inserir › Gráfico: a mini planilha com a prévia; mudar um valor e o tipo muda a prévia; OK põe o gráfico na folha e abre a aba Design do Gráfico', async () => {
  await p.click('.ribbon [data-cmd="inserir.grafico"]'); await p.waitForSelector('[data-janela-grafico]'); await espera(400);
  const antes = await p.$eval('.dc-graf-svg', (d) => d.innerHTML.length);
  await p.fill('[data-cel="0:1"]', 'Recebido'); await p.fill('[data-cel="1:1"]', '12,5'); await p.fill('[data-cel="0:2"]', 'Bloqueado');
  await p.fill('[data-campo="titulo"]', 'Lotes por mês');
  await p.click('[data-tipo-graf="barras"]'); await espera(300);
  const depois = await p.$eval('.dc-graf-svg', (d) => d.innerHTML);
  await p.click('[data-janela-ok]'); await espera(1500);
  const n = await p.$$eval('.dc-texto .dc-grafico svg', (l) => l.length), abaG = !!(await p.$('.tab:has-text("Design do Gráfico")'));
  certo(antes > 500 && /Lotes por mês/.test(depois) && /Recebido/.test(depois) && n === 1 && abaG, JSON.stringify({ antes, n, abaG }));
});

let arq;
await caso('o Word salvo: o gráfico (chart1.xml) com o tipo, os rels, a pasta do Excel com os dados (openpyxl) e o python-docx abre', async () => {
  arq = await salvarWord();
  const doc = xmlDe(arq, 'word/document.xml'), ct = xmlDe(arq, '[Content_Types].xml'), rels = xmlDe(arq, 'word/_rels/document.xml.rels');
  const nome = (/Target="(charts\/chart\d+\.xml)"/.exec(rels) || [])[1];
  const ch = nome ? xmlDe(arq, 'word/' + nome) : '', chr = nome ? xmlDe(arq, 'word/charts/_rels/' + nome.split('/')[1] + '.rels') : '';
  const xl = (/Target="\.\.\/embeddings\/([^"]+)"/.exec(chr) || [])[1];
  const dados = xl ? py(`import sys,zipfile,io,openpyxl
z=zipfile.ZipFile(sys.argv[1]); w=openpyxl.load_workbook(io.BytesIO(z.read('word/embeddings/'+sys.argv[2]))); s=w.active
print(s['B1'].value, s['B2'].value, s['A2'].value, s.title)`, arq, xl) : '';
  const r = py(`import sys,docx
d=docx.Document(sys.argv[1]); print(len(d.paragraphs))`, arq);
  certo(/<c:chart [^>]*r:id="rIdGraf\d+"\/>/.test(doc) && /drawingml\.chart\+xml/.test(ct) && /Extension="xlsx"/.test(ct) && /<c:barChart><c:barDir val="bar"\/>/.test(ch) && /<c:externalData r:id="rId1">/.test(ch) && /Lotes por mês/.test(ch) && dados === 'Recebido 12.5 Categoria 1 Planilha1' && Number(r) >= 1, JSON.stringify({ nome, xl, dados, r }));
});

await caso('LibreOffice: o PDF do Word salvo desenha o gráfico com o título e as categorias', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq.replace(/\.docx$/, '.pdf');
  const t = py(`import sys,pdfplumber
pg=pdfplumber.open(sys.argv[1]).pages[0]; print(len(pg.rects)+len(pg.curves)+len(pg.lines)); print(pg.extract_text().replace(chr(10),' '))`, pdf).split('\n');
  certo(statSync(pdf).size > 1000 && Number(t[0]) >= 4 && /Lotes por mês/.test(t[1]) && /Categoria 1/.test(t[1]), JSON.stringify({ desenhos: t[0], texto: t[1].slice(0, 160) }));
});

const xmlGrafico = () => p.evaluate(() => document.querySelector('.dc-texto .dc-grafico').closest('[data-bruto]')?.getAttribute('data-bruto') || '');
await caso('Editar Dados: a mini planilha abre com os dados do gráfico; mudar um valor muda o gráfico', async () => {
  await escolherGrafico();
  await p.click('.ribbon [data-cmd="graficoDoc.editarDados"]'); await p.waitForSelector('[data-janela-grafico]'); await espera(300);
  const v = await p.$eval('[data-cel="1:1"]', (i) => i.value), tipo = await p.$eval('[data-janela-grafico] [data-tipo-graf][aria-checked="true"]', (b) => b.dataset.tipoGraf);
  const antes = await p.$eval('.dc-texto .dc-grafico', (d) => d.innerHTML);
  await p.fill('[data-cel="2:1"]', '40'); await p.click('[data-janela-ok]'); await espera(1500);
  const depois = await p.$eval('.dc-texto .dc-grafico', (d) => d.innerHTML);
  certo(v === '12,5' && tipo === 'barras' && antes !== depois && /40/.test(depois), JSON.stringify({ v, tipo }));
});

await caso('Alterar Tipo › Linha, Legenda › Direita, Título › Nenhum e Rótulos › Mostrar: o gráfico do Word muda', async () => {
  await escolherGrafico(); await menuItem('tipoGrafDoc', 'graficoDoc.tipo|linha');
  await escolherGrafico(); await menuItem('legendaGrafDoc', 'graficoDoc.legenda|dir');
  await escolherGrafico(); await menuItem('tituloGrafDoc', 'graficoDoc.titulo|nenhum');
  await escolherGrafico(); await menuItem('rotulosGrafDoc', 'graficoDoc.rotulos|sim');
  const a = await salvarWord(), rels = xmlDe(a, 'word/_rels/document.xml.rels'), nome = (/Target="(charts\/chart\d+\.xml)"/.exec(rels) || [])[1], ch = xmlDe(a, 'word/' + nome);
  const n = (rels.match(/charts\/chart\d+\.xml/g) || []).length;
  certo(/<c:lineChart>/.test(ch) && /<c:legendPos val="r"\/>/.test(ch) && !/Lotes por mês/.test(ch) && /<c:showVal val="1"\/>/.test(ch) && n === 1, JSON.stringify({ n, linha: /<c:lineChart>/.test(ch), leg: (/<c:legendPos[^>]*>/.exec(ch) || [''])[0] }));
  arq = a;
});

await caso('o gráfico escolhido tem as 8 alças e não a de girar (como no Word); puxar o canto redesenha no tamanho novo', async () => {
  await escolherGrafico();
  const n = await p.$$eval('.dc-texto .dc-sel-grafico.sel .dc-alca', (l) => l.filter((h) => getComputedStyle(h).display !== 'none').length);
  const gir = await p.$eval('.dc-texto .dc-sel-grafico .dc-girar', (h) => getComputedStyle(h).display).catch(() => 'none');
  const a = await p.$eval('.dc-texto .dc-sel-grafico [data-alca="se"]', (h) => { const q = h.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  const w0 = await p.$eval('.dc-texto .dc-grafico', (d) => d.getBoundingClientRect().width);
  await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move(a[0] - 120, a[1] - 60, { steps: 5 }); await p.mouse.up(); await espera(800);
  const [w1, sw] = await p.$eval('.dc-texto .dc-grafico', (d) => [d.getBoundingClientRect().width, d.querySelector('svg').getBoundingClientRect().width]);
  certo(n === 8 && gir === 'none' && w1 < w0 - 60 && Math.abs(sw - w1) <= 2, JSON.stringify({ n, gir, w0, w1, sw }));
});

await caso('Organizar vale para o gráfico: Quebra de Texto › Quadrado', async () => {
  await escolherGrafico(); await menuItem('quebraImgDoc', 'imagemDoc.quebra|quadrado');
  const q = await p.$eval('.dc-texto .dc-flut', (c) => c.getAttribute('data-quebra')).catch(() => '');
  certo(q === 'quadrado' && !!(await p.$('.dc-texto .dc-flut .dc-grafico svg')), q);
});

await caso('reabrir o Word salvo: o gráfico volta desenhado', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await p.waitForSelector('.dc-texto'); await espera(2000);
  const n = await p.$$eval('.dc-texto .dc-grafico svg', (l) => l.length);
  certo(n === 1, 'gráficos: ' + n);
});

await caso('Ícones: a busca acha "capacete"; escolher dois e Inserir põe as duas imagens de 2,54 cm, com a SVG e a PNG', async () => {
  await p.click('.dc-texto p >> nth=0'); await p.keyboard.press('End');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.icone"]'); await p.waitForSelector('[data-janela-icones]');
  await p.fill('[data-campo="busca"]', 'capacete'); await espera(200);
  const achou = await p.$$eval('[data-janela-icones] [data-icone]', (l) => l.map((b) => b.dataset.icone));
  await p.click('[data-icone="helmet"]'); await p.fill('[data-campo="busca"]', 'caminhao'); await espera(200); await p.click('[data-icone="truck"]');
  const rot = await p.$eval('[data-janela-ok]', (b) => b.textContent);
  await p.click('[data-janela-ok]'); await espera(1500);
  const imgs = await p.$$eval('.dc-texto img.dc-img', (l) => l.map((i) => i.style.width));
  const a = await salvarWord(), doc = xmlDe(a, 'word/document.xml'), ct = xmlDe(a, '[Content_Types].xml');
  certo(achou.includes('helmet') && /Inserir \(2\)/.test(rot) && imgs.length === 2 && imgs.every((w) => w === '72pt') && (doc.match(/<asvg:svgBlip /g) || []).length === 2 && /Extension="svg" ContentType="image\/svg\+xml"/.test(ct), JSON.stringify({ achou: achou.slice(0, 4), rot, imgs }));
});

await caso('celular 390 px: a mini planilha e os ícones com alvos de 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(12000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto'); await q.keyboard.type('Relatório.');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  await q.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = 0; });
  await q.click('.ribbon [data-cmd="inserir.grafico"]'); await q.waitForSelector('[data-janela-grafico]');
  const cel = await q.$eval('[data-cel="1:1"]', (i) => Math.round(i.getBoundingClientRect().height));
  await q.click('.janela button:has-text("Cancelar")');
  await q.click('.ribbon [data-cmd="inserir.icone"]'); await q.waitForSelector('[data-janela-icones]');
  const ic = await q.$eval('[data-janela-icones] [data-icone]', (b) => Math.round(b.getBoundingClientRect().height));
  await c.close();
  certo(cel >= 44 && ic >= 44, JSON.stringify({ cel, ic }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências do Gráfico e dos Ícones passaram.`);
process.exit(falhas ? 1 : 0);
