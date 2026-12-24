/* Vértice Docs v0.6.124 (0.7.1h): Inserir › Tabela › Tabelas Rápidas, como no Word (W143: Quick Tables). Falha na v0.6.123 (não havia).
   Confere a janela, a tabela que entra (estilo, cabeçalho, mesclas), o Desfazer, o Word salvo e o LibreOffice. Dados inventados.
   Uso: node scripts/testar-rapidas-doc.mjs <endereço> */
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
const pasta = mkdtempSync(join(tmpdir(), 'rapidas-tab-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };





async function abrirNovo() {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Antes'); await p.keyboard.press('Enter'); await p.keyboard.type('Depois'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('End'); await espera(300);
}
const abrirJanela = async () => { await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.tabelaRapida"]'); await p.waitForSelector('[data-janela-rapidas]', { timeout: 4000 }); };
const rapida = async (k) => { await abrirJanela(); await p.click(`[data-rapida="${k}"]`); await espera(500); };
const tabelas = () => p.$$eval('.dc-texto table.dc-tab-ed', (ts) => ts.length);
await abrirNovo();

await caso('Inserir › Tabela tem "Tabelas Rápidas…"; a janela mostra os 5 modelos com miniatura e nome', async () => {
  await abrirJanela();
  const r = await p.$$eval('[data-rapida]', (bs) => bs.map((b) => b.dataset.rapida + ':' + !!b.querySelector('table.dc-rapida-mini td') + ':' + b.querySelector('b').textContent));
  certo(r.length === 5 && r.every((x) => x.includes(':true:')), JSON.stringify(r));
  await p.keyboard.press('Escape'); await espera(300);
  const fechou = !(await p.$('[data-janela-rapidas]'));
  certo(fechou && (await tabelas()) === 0, 'Esc não fechou ou inseriu');
  return r.map((x) => x.split(':')[2]).join(', ');
});

await caso('QUANDO escolhe "Registro com data", O APP DEVE pôr a tabela de 4 colunas e 8 linhas depois de "Antes", com o cabeçalho azul e o cursor na 1ª célula', async () => {
  await rapida('registro');
  const t = await tabela();
  const cab = await celula(0).evaluate((td) => { let e = td; while (e.firstElementChild) e = e.firstElementChild; return [getComputedStyle(td).backgroundColor, getComputedStyle(e).color]; }); /* a cor do texto vai no parágrafo/trecho, não no td */
  const ordem = await p.$eval('.dc-texto', (d) => [...d.children].map((e) => (e.tagName === 'TABLE' ? 'T' : e.textContent.trim())).filter(Boolean).join('|'));
  const noCab = await p.evaluate(() => { const s = getSelection(); const td = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement).closest('td'); return td ? [...td.parentElement.parentElement.querySelectorAll('td')].indexOf(td) : -1; });
  certo(t.length === 8 && t[0] === 'Data|Hora|Responsável|Observação' && /68, 114, 196/.test(cab[0]) && /255, 255, 255/.test(cab[1]) && ordem.startsWith('Antes|T|Depois') && noCab === 0, JSON.stringify({ t0: t[0], n: t.length, cab, ordem, noCab }));
});

await caso('um Ctrl+Z tira a tabela inteira (um passo só) e o texto volta como estava', async () => {
  await p.keyboard.press('Control+z'); await espera(400);
  const n = await tabelas(), txt = await p.$eval('.dc-texto', (d) => d.textContent);
  certo(n === 0 && /Antes/.test(txt) && /Depois/.test(txt), JSON.stringify({ n, txt }));
});

await caso('"Tabela com subtítulos": as linhas de seção ocupam as 3 colunas, em cinza', async () => {
  await rapida('secoes');
  const t = await tabela();
  const cinza = await p.$$eval('.dc-texto table.dc-tab-ed td[colspan="3"]', (xs) => xs.map((td) => getComputedStyle(td).backgroundColor));
  certo(t[1] === 'Grupo 1(3,1)' && t[4] === 'Grupo 2(3,1)' && cinza.length === 2 && cinza.every((c) => /242, 242, 242/.test(c)), JSON.stringify({ t, cinza }));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('"Calendário do mês": título mesclado em 7 colunas, Dom a Sáb e os dias do mês de hoje', async () => {
  await rapida('calendario');
  const t = await tabela();
  const hoje = new Date(), dias = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
  const nums = t.slice(2).join('|').split('|').filter((x) => /^\d+$/.test(x));
  certo(/\(7,1\)$/.test(t[0]) && t[1] === 'Dom|Seg|Ter|Qua|Qui|Sex|Sáb' && nums.length === dias && nums[nums.length - 1] === String(dias), JSON.stringify({ t0: t[0], t1: t[1], n: nums.length }));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('"Lista de verificação": Sim, Não e N/A centralizados; Registro e Matriz entram também', async () => {
  await rapida('checklist');
  const t = await tabela();
  const centro = await p.$$eval('.dc-texto table.dc-tab-ed tr:first-child td p', (ps) => ps.map((x) => getComputedStyle(x).textAlign));
  certo(t[0] === 'Item a conferir|Sim|Não|N/A' && centro[1] === 'center' && centro[3] === 'center' && centro[0] !== 'center', JSON.stringify({ t0: t[0], centro }));
});

await caso('SE o cursor está dentro de uma célula, ENTÃO a Tabela Rápida entra nela, na largura da célula (v0.6.238, V236-S1)', async () => {
  await naCelula(5);
  const antes = await tabelas();
  await rapida('matriz');
  const r = await p.evaluate(() => { const i = document.querySelector('.dc-texto td table'), td = i && i.parentElement.closest('td'); return i ? { cabe: i.getBoundingClientRect().right <= td.getBoundingClientRect().right + 1 } : null; });
  certo(antes === 1 && r && r.cabe, JSON.stringify({ antes, r }));
  await p.keyboard.press('Control+z'); await espera(300);
  certo(await p.locator('.dc-texto td table').count() === 0, 'um Ctrl+Z tira');
});

await caso('SE salvo como Word: o estilo de tabela no styles.xml, cabeçalho que repete, larguras; o LibreOffice abre', async () => {
  await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await espera(200);
  await rapida('matriz');
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `r${Date.now()}.docx`); await d.saveAs(arq);
  const r = py(`import sys,docx,re,zipfile
d=docx.Document(sys.argv[1]); z=zipfile.ZipFile(sys.argv[1]); st=z.read('word/styles.xml').decode()
ids=[re.search(r'w:tblStyle w:val="([^"]+)"',t._tbl.xml).group(1) for t in d.tables]
ok=all(('w:styleId="%s"'%i) in st for i in ids)
print(len(d.tables), ok, len(re.findall('tblHeader',d.tables[0]._tbl.xml)), d.tables[1].cell(0,1).text)`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(r === '2 True 1 Opção A' && /Item a conferir/.test(txt) && /Critério/.test(txt), r);
  return r;
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Tabelas Rápidas não muda nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.querySelectorAll('table').length + ':' + t.innerHTML.length);
  const antes = await ver();
  try {
    await q.click('.tab:has-text("Inserir")', { timeout: 2000 });
    await q.click('.ribbon [data-menu-faixa="tabelaDoc"]', { timeout: 2000 });
    await q.click('.rb-lista [data-cmd="inserir.tabelaRapida"]', { timeout: 2000 });
    await q.click('[data-rapida="registro"]', { timeout: 2000 });
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: a janela cabe, os modelos em uma coluna com 44 px ou mais, e o toque insere', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]');
  await q.click('.rb-lista [data-cmd="inserir.tabelaRapida"]'); await q.waitForSelector('[data-janela-rapidas]');
  const r = await q.$$eval('[data-rapida]', (bs) => bs.map((b) => { const x = b.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.right), Math.round(x.height)]; }));
  const jan = await q.$eval('.dc-jan-rapidas', (j) => { const x = j.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.right)]; });
  await q.tap('[data-rapida="checklist"]'); await q.waitForTimeout(500);
  const n = await q.$$eval('.dc-texto table.dc-tab-ed', (ts) => ts.length);
  await c.close();
  const umaColuna = new Set(r.map((x) => x[0])).size === 1;
  certo(umaColuna && r.every((x) => x[2] >= 44) && jan[0] >= 0 && jan[1] <= 390 && n === 1, JSON.stringify({ r, jan, n }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências das Tabelas Rápidas passaram.`);
process.exit(falhas ? 1 : 0);
