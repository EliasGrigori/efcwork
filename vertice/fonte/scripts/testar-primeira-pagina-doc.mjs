/* Vértice Docs v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página, como no Word (W169, W167). Falha na v0.6.127
   (não havia). Confere a tela, o Imprimir, o Word salvo e o LibreOffice. Dados inventados. Uso: node scripts/testar-primeira-pagina-doc.mjs <endereço> */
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
const pasta = mkdtempSync(join(tmpdir(), 'primeira-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };







async function abrirNovo() {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Capa do relatório');
  for (const t of ['Folha dois.', 'Folha três.']) { await aba('Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await espera(250); await p.keyboard.type(t); }
  await espera(500);
}
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(500); };
const txt = (k, qual = 'dc-cab') => p.$eval(`.dc-folha[data-folha="${k}"] .${qual}`, (e) => e.innerText.replace(/​/g, '').trim());
const rotulo = () => p.$eval('.dc-cr-rotulo span', (e) => e.textContent).catch(() => '');
const papel = (k, onde) => p.evaluate(({ k, onde }) => { const el = document.querySelector(`.dc-folha[data-folha="${k}"]`); el.scrollIntoView({ block: onde === 'alto' ? 'start' : 'end' }); const f = el.getBoundingClientRect(); return { x: f.left + f.width / 2, y: onde === 'alto' ? f.top + 22 : f.bottom - 22 }; }, { k, onde });
const duplo = async (k, onde) => { const q = await papel(k, onde); await p.mouse.dblclick(q.x, q.y); await espera(500); };
const ligadoBtn = (id) => p.$eval(`.ribbon [data-cmd="${id}"]`, (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).catch(() => null);
await abrirNovo();

await caso('a aba Cabeçalho e Rodapé tem Opções › Primeira Página Diferente; Número de Página tem "Formatar Números de Página…"', async () => {
  await aba('Inserir'); await menuItem('cabecalhoDoc', 'inserir.cabecalho|branco');
  await p.keyboard.type('Relatório mensal'); await espera(200);
  const tem = await p.$('.ribbon [data-cmd="cabecalho.primeira"]');
  await p.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]'); const fmt = await p.$('.rb-lista [data-cmd="inserir.formatarNumeros"]'); await p.keyboard.press('Escape');
  await p.keyboard.press('Escape'); await espera(500);
  certo(tem && fmt, JSON.stringify({ tem: !!tem, fmt: !!fmt }));
});

await caso('QUANDO liga Primeira Página Diferente, O APP DEVE deixar a folha 1 sem o cabeçalho das outras (o botão fica ligado)', async () => {
  await duplo(2, 'alto');
  await p.click('.ribbon [data-cmd="cabecalho.primeira"]'); await espera(600);
  const lig = await ligadoBtn('cabecalho.primeira');
  await p.keyboard.press('Escape'); await espera(500);
  const c1 = await txt(1), c2 = await txt(2), c3 = await txt(3);
  certo(lig && c1 === '' && /Relatório mensal/.test(c2) && /Relatório mensal/.test(c3), JSON.stringify({ lig, c1, c2, c3 }));
});

await caso('duplo clique no alto da folha 1 abre o "Cabeçalho da Primeira Página"; o texto dele fica só na folha 1', async () => {
  await duplo(1, 'alto');
  const r = await rotulo();
  await p.keyboard.type('Capa · Fazenda Exemplo'); await p.keyboard.press('Escape'); await espera(500);
  const c1 = await txt(1), c2 = await txt(2);
  certo(/Primeira Página/.test(r) && /Capa · Fazenda Exemplo/.test(c1) && !/Capa/.test(c2) && /Relatório mensal/.test(c2), JSON.stringify({ r, c1, c2 }));
});

await caso('Número de Página no pé (da folha 2): as folhas 2 e 3 numeradas, a capa sem número (como no Word)', async () => {
  await duplo(2, 'pe');
  await aba('Cabeçalho e Rodapé'); await menuItem('numeroPaginaDoc', 'inserir.numeroPagina|pe-centro');
  await p.keyboard.press('Escape'); await espera(500);
  const r1 = await txt(1, 'dc-rod'), r2 = await txt(2, 'dc-rod'), r3 = await txt(3, 'dc-rod');
  certo(r1 === '' && r2 === '2' && r3 === '3', JSON.stringify({ r1, r2, r3 }));
});

await caso('Formatar Números de Página: i, ii, iii começando em 1: as folhas 2 e 3 ficam ii e iii', async () => {
  await aba('Inserir'); await menuItem('numeroPaginaDoc', 'inserir.formatarNumeros');
  await p.waitForSelector('[data-janela-numeros]');
  await p.click('[data-campo="fmt-lowerRoman"]'); await p.click('[data-campo="modo-comecar"]'); await p.fill('[data-campo="inicio"]', '1');
  await p.click('[data-janela-ok]'); await espera(700);
  const r2 = await txt(2, 'dc-rod'), r3 = await txt(3, 'dc-rod');
  certo(r2 === 'ii' && r3 === 'iii', JSON.stringify({ r2, r3 }));
});

await caso('Imprimir: a capa com o cabeçalho dela e sem número; a folha 2 com o das outras e "ii"', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const r = await p.evaluate(() => [...document.querySelectorAll('.dc-imprimir .dc-pg')].map((g) => [g.children[0], g.children[1]].map((e) => e.innerText.replace(/\u200b/g, '').replace(/\s+/g, ' ').trim()))); /* [cabeçalho, rodapé] de cada folha */
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(r.length === 3 && /Capa · Fazenda/.test(r[0][0]) && r[0][1] === '' && /Relatório mensal/.test(r[1][0]) && r[1][1] === 'ii' && r[2][1] === 'iii', JSON.stringify(r));
});

await caso('SE salvo como Word: titlePg, cabeçalho da primeira página e o padrão, pgNumType romano começando em 1; o LibreOffice numera igual', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `p${Date.now()}.docx`); await d.saveAs(arq);
  const r = py(`import sys,docx,re
d=docx.Document(sys.argv[1]); s=d.sections[0]; x=s._sectPr.xml
print(s.different_first_page_header_footer, ' '.join(p.text for p in s.first_page_header.paragraphs).strip(), ' '.join(p.text for p in s.header.paragraphs).strip(), bool(re.search(r'w:pgNumType w:fmt="lowerRoman" w:start="1"', x)))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq.replace(/\.docx$/, '.pdf'), pg = (n) => execFileSync('pdftotext', ['-f', String(n), '-l', String(n), pdf, '-']).toString();
  const p1 = pg(1), p2 = pg(2), p3 = pg(3);
  certo(r === 'True Capa · Fazenda Exemplo Relatório mensal True' && /Capa/.test(p1) && !/Relatório mensal/.test(p1) && /Relatório mensal/.test(p2) && /\bii\b/.test(p2) && /\biii\b/.test(p3), r + ' | ' + [p1, p2, p3].map((x) => x.replace(/\s+/g, ' ').trim()).join(' || '));
  return r;
});

await caso('desligar Primeira Página Diferente: a folha 1 volta a ter o cabeçalho das outras e o número "i"', async () => {
  await duplo(2, 'alto'); await p.click('.ribbon [data-cmd="cabecalho.primeira"]'); await espera(600); await p.keyboard.press('Escape'); await espera(500);
  const c1 = await txt(1), r1 = await txt(1, 'dc-rod');
  certo(/Relatório mensal/.test(c1) && r1 === 'i', JSON.stringify({ c1, r1 }));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Formatar Números de Página não abre nem muda nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const antes = await q.$eval('.dc-folha[data-folha="2"] .dc-rod', (e) => e.innerText.trim());
  try { await q.click('.tab:has-text("Inserir")', { timeout: 2000 }); await q.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]', { timeout: 2000 }); await q.click('.rb-lista [data-cmd="inserir.formatarNumeros"]', { timeout: 2000 }); } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const janela = await q.$('[data-janela-numeros]'), depois = await q.$eval('.dc-folha[data-folha="2"] .dc-rod', (e) => e.innerText.trim());
  await q.close();
  certo(!janela && antes === depois, JSON.stringify({ janela: !!janela, antes, depois }));
});

await caso('celular 390 px: a janela Formatar cabe na tela, com os botões de 44 px; Primeira Página Diferente na aba Cabeçalho e Rodapé', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  await q.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
  await q.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]'); await q.click('.rb-lista [data-cmd="inserir.numeroPagina|pe-direita"]'); await q.waitForTimeout(600);
  const prim = await q.$eval('.ribbon [data-cmd="cabecalho.primeira"]', (b) => Math.round(b.getBoundingClientRect().height)).catch(() => 0);
  await q.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]'); await q.click('.rb-lista [data-cmd="inserir.formatarNumeros"]'); await q.waitForSelector('[data-janela-numeros]');
  const j = await q.evaluate(() => { const r = document.querySelector('[data-janela-numeros]').closest('.janela, [role="dialog"]') || document.querySelector('[data-janela-numeros]'); const b = r.getBoundingClientRect(); return { l: Math.round(b.left), r: Math.round(b.right), h: [...document.querySelectorAll('[data-janela-numeros] .dc-seg button')].map((x) => Math.round(x.getBoundingClientRect().height)) }; });
  await c.close();
  certo(prim >= 44 && j.l >= 0 && j.r <= 390 && j.h.length === 7 && j.h.every((x) => x >= 44), JSON.stringify({ prim, j }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da Primeira Página Diferente e da numeração passaram.`);
process.exit(falhas ? 1 : 0);
