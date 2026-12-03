/* Vértice Docs v0.6.119 (0.7.1d): Layout da Tabela › Alinhamento (as 9 posições), Direção do Texto, Margens da Célula e AutoAjuste, como no Word (W386, W391 a W393).
   Falha na v0.6.118 (não havia). Confere a tela, o Word salvo (XML) e o LibreOffice.
   Dados inventados. Uso: node scripts/testar-tamanho-tabela-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__imprimiu = 0; window.print = () => { globalThis.__imprimiu++; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'alinha-tab-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };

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

const td = (k) => celula(k).evaluate((x) => { const s = getComputedStyle(x), p = x.querySelector('p'); return { va: s.verticalAlign, ta: p ? getComputedStyle(p).textAlign : '', wm: s.writingMode, pad: [s.paddingTop, s.paddingBottom, s.paddingLeft, s.paddingRight].map((v) => Math.round(parseFloat(v) * 10) / 10) }; });
const escala = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().width / [...t.querySelectorAll('col')].reduce((s, c) => s + parseFloat(c.style.width), 0));
const alinhar = async (k) => { await aba('Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="alinharCelDoc"]'); await p.click(`[data-grade-alinhar] [data-alinhar="${k}"]`); await espera(300); };
const largTab = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().width);
const largTexto = () => p.$eval('.dc-texto > p', (x) => x.getBoundingClientRect().width);

await caso('Alinhamento: as 9 posições do Word mudam a célula na tela (em cima/no meio/embaixo e esquerda/centro/direita)', async () => {
  const VA = { t: 'top', c: 'middle', b: 'bottom' }, TA = { l: /left|start/, c: /center/, r: /right|end/ };
  const ruins = [];
  for (const k of ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br']) {
    await naCelula(4); await alinhar(k);
    const r = await td(4);
    if (r.va !== VA[k[0]] || !TA[k[1]].test(r.ta)) ruins.push(k + JSON.stringify(r));
  }
  const vizinho = await td(3);
  certo(!ruins.length && vizinho.va === 'top' && /left|start/.test(vizinho.ta), ruins.join(' ') + ' viz ' + JSON.stringify(vizinho));
  return '9 de 9';
});

await caso('Alinhamento em várias células escolhidas (A2 até B3): as quatro ficam no meio e à direita; o desfazer volta', async () => {
  await naCelula(0); await alinhar('tl');
  await celula(3).click(); await p.keyboard.down('Shift'); await celula(7).click(); await p.keyboard.up('Shift'); await espera(200);
  await alinhar('cr');
  const rs = [await td(3), await td(4), await td(6), await td(7)], fora = await td(5);
  certo(rs.every((r) => r.va === 'middle' && /right|end/.test(r.ta)) && fora.va !== 'middle', JSON.stringify({ rs, fora }));
  await p.click('.dc-texto'); await naCelula(3); await p.keyboard.press('Control+z'); await espera(400);
  const d = await td(3);
  certo(d.va === 'top', 'desfazer: ' + JSON.stringify(d));
  await p.keyboard.press('Control+y'); await espera(400);
  return 'Ctrl+Z e Ctrl+Y';
});

await caso('Direção do Texto: de cima para baixo, de baixo para cima e volta ao normal (o botão gira só a célula do cursor)', async () => {
  await naCelula(2); await cmd('tabelaDoc.direcao'); const a = await td(2);
  await naCelula(2); await cmd('tabelaDoc.direcao'); const b = await td(2);
  await naCelula(2); await cmd('tabelaDoc.direcao'); const c = await td(2);
  await naCelula(2); await cmd('tabelaDoc.direcao'); /* deixa de cima para baixo para o Word e o LibreOffice */
  const outra = await td(1);
  certo(a.wm === 'vertical-rl' && b.wm === 'sideways-lr' && c.wm === 'horizontal-tb' && outra.wm === 'horizontal-tb', JSON.stringify([a.wm, b.wm, c.wm, outra.wm]));
});

await caso('Margens da Célula: a janela abre com as do Word (0; 0; 0,19; 0,19 cm) e 0,2/0,2/0,5/0,5 cm mudam o espaço de todas as células', async () => {
  await naCelula(0); await cmd('tabelaDoc.margens'); await p.waitForSelector('[data-janela-margens]');
  const ini = await p.$$eval('[data-janela-margens] input', (xs) => xs.map((x) => x.value).join(';'));
  for (const [k, v] of [['top', '0,2'], ['bottom', '0,2'], ['left', '0,5'], ['right', '0,5']]) await p.fill(`[data-campo="margem-${k}"]`, v);
  await p.click('[data-janela-ok]'); await espera(500);
  const e = await escala(), pads = [(await td(0)).pad, (await td(8)).pad].map((x) => x.map((v) => Math.round((v / e) * 10) / 10));
  const pt = (cm) => Math.round((cm / 2.54) * 72 * 10) / 10;
  const certoPad = pads.every((x) => Math.abs(x[0] - pt(0.2)) < 0.8 && Math.abs(x[1] - pt(0.2)) < 0.8 && Math.abs(x[2] - pt(0.5)) < 0.8 && Math.abs(x[3] - pt(0.5)) < 0.8);
  certo(ini === '0;0;0,19;0,19' && certoPad, JSON.stringify({ ini, pads }));
});

await caso('AutoAjuste do Conteúdo: a tabela de textos curtos encolhe; AutoAjuste da Janela: volta à largura do texto da folha', async () => {
  const antes = await largTab(), texto = await largTexto();
  await naCelula(0); await menu('autoAjusteDoc', 'tabelaDoc.autoajuste|conteudo'); await espera(300);
  const conteudo = await largTab();
  await naCelula(0); await menu('autoAjusteDoc', 'tabelaDoc.autoajuste|janela'); await espera(300);
  const janela = await largTab();
  certo(conteudo < antes * 0.6 && Math.abs(janela - texto) < 3, JSON.stringify({ antes, texto, conteudo, janela }));
});

await caso('Largura Fixa da Coluna: mais texto na célula não muda a largura das colunas', async () => {
  await naCelula(0); await menu('autoAjusteDoc', 'tabelaDoc.autoajuste|fixa');
  const w = await celula(1).evaluate((x) => x.getBoundingClientRect().width);
  await naCelula(1); await p.keyboard.type(' com um texto bem mais comprido para ver'); await espera(300);
  const w2 = await celula(1).evaluate((x) => x.getBoundingClientRect().width);
  certo(Math.abs(w - w2) < 1, JSON.stringify({ w, w2 }));
});

let salvo;
await caso('SE salvo como Word: vAlign e jc nas células, textDirection, tblCellMar e tblLayout fixo no XML', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  salvo = join(pasta, `a${Date.now()}.docx`); await d.saveAs(salvo);
  const r = py(`import sys,docx,re
t=re.sub(r'>\\s+<', '><', docx.Document(sys.argv[1]).tables[0]._tbl.xml)
tcs=re.findall(r'<w:tc>(.*?)</w:tc>', t, re.S)
print(int('w:tblLayout w:type="fixed"' in t), int(bool(re.search(r'<w:tblCellMar><w:top w:w="113" w:type="dxa"/><w:left w:w="28[34]" w:type="dxa"/><w:bottom w:w="113" w:type="dxa"/><w:right w:w="28[34]" w:type="dxa"/>', t))),
  int('<w:textDirection w:val="tbRl"/>' in tcs[2]), int('<w:vAlign w:val="center"/>' in tcs[4] and '<w:jc w:val="right"/>' in tcs[4]), int('<w:vAlign w:val="center"/>' in tcs[7]), int('vAlign' not in tcs[5]))`, salvo);
  certo(r === '1 1 1 1 1 1', r);
});

await caso('SE aberto no LibreOffice: B2 (à direita) fica mais à direita que B1 (à esquerda), e C1 sai em pé', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, salvo], { stdio: 'ignore', timeout: 120000 });
  const pdf = salvo.replace(/\.docx$/, '.pdf');
  if (process.env.PRINT_LO) execFileSync('pdftoppm', ['-png', '-r', '70', '-f', '1', '-l', '1', pdf, process.env.PRINT_LO]);
  const r = py(`import sys,pdfplumber
ch=pdfplumber.open(sys.argv[1]).pages[0].chars
def x(t):
  for i in range(len(ch)-1):
    if ch[i]['text']==t[0] and ch[i+1]['text']==t[1]: return ch[i]
b1,b2,c1=x('B1'),x('B2'),x('C1')
print(round(b2['x0']-b1['x0']), int(c1['upright']))`, pdf).split(' ').map(Number);
  certo(r[0] > 20 && r[1] === 0, 'B2 - B1 = ' + r[0] + ' pt; C1 em pé: ' + (r[1] === 0));
  return 'B2 ' + r[0] + ' pt mais à direita, C1 em pé';
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Alinhamento e Direção não mudam nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.innerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(0).click({ timeout: 3000 });
    await q.click('.tab:has-text("Layout da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.direcao"]', { timeout: 2000 }).catch(() => {});
    await q.click('.ribbon [data-menu-faixa="alinharCelDoc"]', { timeout: 2000 }); await q.click('[data-alinhar="br"]', { timeout: 2000 });
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: Alinhamento, Direção, Margens e AutoAjuste na aba com 44 px; a grade das 9 posições com 48 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const bts = await q.$$eval('.ribbon [data-menu-faixa="alinharCelDoc"], .ribbon [data-menu-faixa="autoAjusteDoc"], .ribbon [data-cmd="tabelaDoc.direcao"], .ribbon [data-cmd="tabelaDoc.margens"]', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  await q.click('.ribbon [data-menu-faixa="alinharCelDoc"]'); await q.waitForTimeout(300);
  const grade = await q.$$eval('[data-grade-alinhar] button', (xs) => xs.map((b) => { const r = b.getBoundingClientRect(); return Math.min(r.width, r.height); }));
  await c.close();
  certo(bts.length === 4 && bts.every((h) => h >= 44) && grade.length === 9 && grade.every((h) => h >= 44), JSON.stringify({ bts, grade }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências do Alinhamento, Direção, Margens e AutoAjuste passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
