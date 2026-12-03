/* Vértice Docs v0.6.117 (0.7.1c): Design da Tabela do Documento, como no Word (W357, W358, W362, W363).
   Falha na v0.6.116 (a aba não existia). Depois "Salvar como Word": python-docx lê o estilo e o sombreamento; o LibreOffice mostra.
   Dados inventados. Uso: node scripts/testar-design-tabela-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const FORM = join(dirname(fileURLToPath(import.meta.url)), '../testes/amostras/doc-formulario-tabelas-teste.docx');
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'layout-tab-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Design da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id, a = 'Design da Tabela') => { await aba(a); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };

async function abrirNovo() {
  await p.goto(BASE + '#/docx');
  await p.click('[data-novo=docx]');
  await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  await p.keyboard.type('Registro de cloro'); await p.keyboard.press('Enter'); await espera(300);
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(400);
  for (const [i, t] of ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'].entries()) { await p.keyboard.type(t); if (i < 8) await p.keyboard.press('Tab'); }
  await espera(400);
}
await abrirNovo();


const corDe = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k).evaluate((td) => { const s = getComputedStyle(td); const pe = td.querySelector('p'); const sp = pe && getComputedStyle(pe); return { fundo: s.backgroundColor, borda: s.borderTopStyle + ' ' + s.borderTopColor, texto: sp && sp.color, peso: sp && sp.fontWeight }; });
const AZUL = 'rgb(68, 114, 196)', TIRA = 'rgb(217, 226, 243)';
const estilo = async (k) => { await aba('Design da Tabela'); await p.click('.ribbon [data-menu-faixa="estilosTabDoc"]'); await p.click(`[data-estilo-tab="${k}"]`); await espera(400); };

await caso('a aba "Design da Tabela" aparece com o cursor na tabela, junto com o Layout da Tabela', async () => {
  await naCelula(4);
  const r = await p.$$eval('.tab', (t) => t.map((x) => x.textContent));
  certo(r.includes('Design da Tabela') && r.includes('Layout da Tabela'), JSON.stringify(r));
});

await caso('Estilos de Tabela › Grade 4 azul: cabeçalho azul com texto branco em negrito e linhas em tiras', async () => {
  await naCelula(4); await estilo('grade4azul');
  const cab = await corDe(0), l1 = await corDe(3), l2 = await corDe(6);
  certo(cab.fundo === AZUL && cab.texto === 'rgb(255, 255, 255)' && Number(cab.peso) >= 700, 'cabeçalho ' + JSON.stringify(cab));
  certo(l1.fundo === TIRA && l2.fundo !== TIRA, 'tiras ' + JSON.stringify([l1.fundo, l2.fundo]));
});

await caso('Opções de Estilo: desligar Linha de Cabeçalho tira o azul da 1ª linha; desligar Linhas em Tiras tira as tiras', async () => {
  await cmd('tabelaDoc.cabecalho');
  const cab = await corDe(0);
  const lig = await p.$eval('.ribbon [data-cmd="tabelaDoc.cabecalho"]', (b) => b.getAttribute('aria-pressed'));
  await cmd('tabelaDoc.cabecalho');
  await cmd('tabelaDoc.tirasLinhas');
  const tira = await corDe(3);
  await cmd('tabelaDoc.tirasLinhas');
  certo(cab.fundo !== AZUL && lig === 'false', JSON.stringify({ cab, lig }));
  certo(tira.fundo !== TIRA, 'tira ' + tira.fundo);
  certo((await corDe(0)).fundo === AZUL, 'religar volta o azul');
});

await caso('Sombreamento: a célula escolhida fica amarela-clara (o resto do estilo fica)', async () => {
  await naCelula(4); await aba('Design da Tabela'); await p.click('.ribbon [data-menu-faixa="sombreamentoDoc"]'); await p.click('[data-cor-sombra="FFF2CC"]'); await espera(300); /* v0.6.118: a paleta virou quadradinhos */
  const c = await corDe(4), cab = await corDe(0);
  certo(c.fundo === 'rgb(255, 242, 204)' && cab.fundo === AZUL, JSON.stringify({ c, cab }));
});

await caso('Bordas: Selecionar Tabela › Sem Borda tira todas; Todas as Bordas põe de volta', async () => {
  await naCelula(4); await menu('selecionarTabDoc', 'tabelaDoc.selecionar|tabela', 'Layout da Tabela');
  await menu('bordasTabDoc', 'tabelaDoc.bordas|nenhuma');
  const sem = await p.$$eval('.dc-texto table.dc-tab-ed td', (x) => x.filter((td) => getComputedStyle(td).borderTopStyle !== 'none' || getComputedStyle(td).borderLeftStyle !== 'none').length);
  await naCelula(4); await menu('selecionarTabDoc', 'tabelaDoc.selecionar|tabela', 'Layout da Tabela');
  await menu('bordasTabDoc', 'tabelaDoc.bordas|todas');
  const com = await p.$$eval('.dc-texto table.dc-tab-ed td', (x) => x.filter((td) => getComputedStyle(td).borderBottomStyle === 'solid').length);
  certo(sem === 0 && com === 9, JSON.stringify({ sem, com }));
});

await caso('Bordas Externas só na célula do meio: só ela ganha a borda de fora, as vizinhas não mudam', async () => {
  await naCelula(4); await menu('bordasTabDoc', 'tabelaDoc.bordas|nenhuma');
  await naCelula(4); await menu('bordasTabDoc', 'tabelaDoc.bordas|externas');
  const c = await p.locator('.dc-texto table.dc-tab-ed td').nth(4).evaluate((td) => { const s = getComputedStyle(td); return [s.borderTopStyle, s.borderLeftStyle, s.borderBottomStyle, s.borderRightStyle].join(','); });
  certo(c === 'solid,solid,solid,solid', c);
});

await caso('SE salvo como Word: o estilo (pelo nome do Word), o tblLook e o sombreamento vão no .docx; o LibreOffice mostra o cabeçalho azul', async () => {
  await espera(500);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `e${Date.now()}.docx`); await d.saveAs(arq);
  const r = JSON.parse(py('import sys,json,docx;d=docx.Document(sys.argv[1]);t=d.tables[0];x=t._tbl.xml;print(json.dumps({"estilo":t.style.name if t.style else None,"look":"w:tblLook" in x,"shd":"FFF2CC" in x,"txt":[c.text for c in t.rows[0].cells]}))', arq));
  certo(r.estilo === 'Grid Table 4 Accent 1' && r.look && r.shd && r.txt[0] === 'A1', JSON.stringify(r));
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '1', '-l', '1', arq.replace(/\.docx$/, '.pdf'), join(pasta, 'lo')]);
  const azul = py('import sys;from PIL import Image;im=Image.open(sys.argv[1]).convert("RGB");import numpy as np;a=np.asarray(im).astype(int);print(int(((abs(a[:,:,0]-68)<20)&(abs(a[:,:,1]-114)<20)&(abs(a[:,:,2]-196)<20)).sum()))', join(pasta, 'lo-1.png'));
  if (process.env.PRINT_LO) execFileSync('cp', [join(pasta, 'lo-1.png'), process.env.PRINT_LO]);
  certo(Number(azul) > 200, 'pontos azuis no LibreOffice: ' + azul);
  return `estilo ${r.estilo}; azul no LibreOffice: ${azul} pontos`;
});

await caso('Ctrl+Z volta o estilo (um passo por comando)', async () => {
  await abrirNovo(); await naCelula(4); await estilo('grade4verde');
  const verde = (await corDe(0)).fundo;
  await p.keyboard.press('Control+z'); await espera(300);
  const depois = (await corDe(0)).fundo;
  certo(verde === 'rgb(112, 173, 71)' && depois !== verde, JSON.stringify({ verde, depois }));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: o Design da Tabela não muda nada', async () => {
  await naCelula(4); await estilo('grade5azul'); await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto table.dc-tab-ed', (t) => t.outerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(1).click({ timeout: 3000 });
    await q.click('.tab:has-text("Design da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.cabecalho"]', { timeout: 2000 });
  } catch { /* barrado antes */ }
  await q.waitForTimeout(400);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: a aba Design da Tabela abre, a galeria cabe na tela com miniaturas de 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="3x3"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Design da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Design da Tabela")'); await q.waitForTimeout(300);
  await q.click('.ribbon [data-menu-faixa="estilosTabDoc"]'); await q.waitForSelector('[data-galeria-estilos]');
  const g = await q.evaluate(() => { const l = document.querySelector('.rb-lista').getBoundingClientRect(), b = document.querySelector('[data-estilo-tab]').getBoundingClientRect(); return { dentro: l.left >= 0 && l.right <= innerWidth + 1, alt: Math.round(b.height) }; });
  if (process.env.PRINT_CEL) await q.screenshot({ path: process.env.PRINT_CEL });
  await q.click('[data-estilo-tab="grade4azul"]'); await q.waitForTimeout(400);
  const f = await q.$eval('.dc-texto table.dc-tab-ed td', (td) => getComputedStyle(td).backgroundColor);
  await c.close();
  certo(g.dentro && g.alt >= 44 && f === AZUL, JSON.stringify({ g, f }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências do Design da Tabela passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
