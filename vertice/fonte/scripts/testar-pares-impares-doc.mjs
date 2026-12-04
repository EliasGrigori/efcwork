/* Vértice Docs v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes, como no Word (W170). Falha na v0.6.128 (não havia).
   Confere a tela, o Imprimir, o Word salvo e o LibreOffice. Dados inventados. Uso: node scripts/testar-pares-impares-doc.mjs <endereço> */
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
const pasta = mkdtempSync(join(tmpdir(), 'pares-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };








async function abrirNovo() {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Folha um.');
  for (const t of ['Folha dois.', 'Folha três.', 'Folha quatro.']) { await aba('Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await espera(250); await p.keyboard.type(t); }
  await espera(500);
  await aba('Inserir'); await menuItem('cabecalhoDoc', 'inserir.cabecalho|branco'); await p.keyboard.type('Relatório mensal'); await p.keyboard.press('Escape'); await espera(400);
  await aba('Inserir'); await menuItem('numeroPaginaDoc', 'inserir.numeroPagina|pe-direita'); await p.keyboard.press('Escape'); await espera(400);
}
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(500); };
const txt = (k, qual = 'dc-cab') => p.$eval(`.dc-folha[data-folha="${k}"] .${qual}`, (e) => e.innerText.replace(/​/g, '').trim());
const rotulo = () => p.$eval('.dc-cr-rotulo span', (e) => e.textContent).catch(() => '');
const papel = (k, onde) => p.evaluate(({ k, onde }) => { const el = document.querySelector(`.dc-folha[data-folha="${k}"]`); el.scrollIntoView({ block: onde === 'alto' ? 'start' : 'end' }); const f = el.getBoundingClientRect(); return { x: f.left + f.width / 2, y: onde === 'alto' ? f.top + 22 : f.bottom - 22 }; }, { k, onde });
const duplo = async (k, onde) => { const q = await papel(k, onde); await p.mouse.dblclick(q.x, q.y); await espera(500); };
const ligadoBtn = (id) => p.$eval(`.ribbon [data-cmd="${id}"]`, (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on')).catch(() => null);
const alinha = (k) => p.$eval(`.dc-folha[data-folha="${k}"] .dc-rod .dc-p`, (e) => getComputedStyle(e).textAlign).catch(() => '');
await abrirNovo();

await caso('a aba Cabeçalho e Rodapé tem Opções › Páginas Pares e Ímpares Diferentes', async () => {
  await duplo(1, 'alto');
  const tem = await p.$('.ribbon [data-cmd="cabecalho.paresImpares"]');
  certo(!!tem, 'sem o botão');
});

await caso('QUANDO liga Pares e Ímpares, O APP DEVE deixar as folhas pares sem o cabeçalho das ímpares, e a etiqueta diz "Página Ímpar"', async () => {
  await p.click('.ribbon [data-cmd="cabecalho.paresImpares"]'); await espera(600);
  const lig = await ligadoBtn('cabecalho.paresImpares'), r = await rotulo();
  await p.keyboard.press('Escape'); await espera(400);
  const c = [await txt(1), await txt(2), await txt(3), await txt(4)];
  certo(lig && /Página Ímpar/.test(r) && /Relatório/.test(c[0]) && c[1] === '' && /Relatório/.test(c[2]) && c[3] === '', JSON.stringify({ lig, r, c }));
});

await caso('o cabeçalho de página par: escrito na folha 2, aparece na 2 e na 4', async () => {
  await duplo(2, 'alto');
  const r = await rotulo();
  await p.keyboard.type('Fazenda Exemplo'); await p.keyboard.press('Escape'); await espera(500);
  const c = [await txt(1), await txt(2), await txt(3), await txt(4)];
  certo(/Página Par/.test(r) && /Relatório/.test(c[0]) && /Fazenda Exemplo/.test(c[1]) && /Relatório/.test(c[2]) && /Fazenda Exemplo/.test(c[3]), JSON.stringify({ r, c }));
});

await caso('número no pé à esquerda nas pares e à direita nas ímpares (como no frente e verso)', async () => {
  await duplo(2, 'pe');
  await aba('Cabeçalho e Rodapé'); await menuItem('numeroPaginaDoc', 'inserir.numeroPagina|pe-esquerda'); await p.keyboard.press('Escape'); await espera(500);
  const r = [await txt(1, 'dc-rod'), await txt(2, 'dc-rod'), await txt(3, 'dc-rod'), await txt(4, 'dc-rod')], a = [await alinha(1), await alinha(2)];
  certo(r.join(',') === '1,2,3,4' && a[0] === 'right' && a[1] !== 'right', JSON.stringify({ r, a }));
});

await caso('Imprimir: cada folha com o seu cabeçalho e o seu número', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const r = await p.evaluate(() => [...document.querySelectorAll('.dc-imprimir .dc-pg')].map((g) => [g.children[0], g.children[1]].map((e) => e.innerText.replace(/​/g, '').trim()).join('|')));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(r.length === 4 && r[0] === 'Relatório mensal|1' && r[1] === 'Fazenda Exemplo|2' && r[2] === 'Relatório mensal|3' && r[3] === 'Fazenda Exemplo|4', JSON.stringify(r));
});

await caso('SE salvo como Word: evenAndOddHeaders no settings, cabeçalho e rodapé das pares; o LibreOffice mostra cada um na sua folha', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `i${Date.now()}.docx`); await d.saveAs(arq);
  const r = py(`import sys,docx
d=docx.Document(sys.argv[1]); s=d.sections[0]
print(d.settings.odd_and_even_pages_header_footer, ' '.join(p.text for p in s.even_page_header.paragraphs).strip(), ' '.join(p.text for p in s.header.paragraphs).strip())`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq.replace(/\.docx$/, '.pdf'), pg = (n) => execFileSync('pdftotext', ['-f', String(n), '-l', String(n), pdf, '-']).toString().replace(/\s+/g, ' ');
  const [p1, p2, p3, p4] = [1, 2, 3, 4].map(pg);
  certo(r === 'True Fazenda Exemplo Relatório mensal' && /Relatório/.test(p1) && /Fazenda Exemplo/.test(p2) && !/Relatório/.test(p2) && /Relatório/.test(p3) && /Fazenda Exemplo/.test(p4), r + ' | ' + [p1, p2, p3, p4].join(' || '));
  return r;
});

await caso('com a Primeira Página Diferente também: a capa fica com a dela; a 3 continua ímpar', async () => {
  await duplo(3, 'alto'); await p.click('.ribbon [data-cmd="cabecalho.primeira"]'); await espera(600); await p.keyboard.press('Escape'); await espera(400);
  const c = [await txt(1), await txt(2), await txt(3)];
  certo(c[0] === '' && /Fazenda Exemplo/.test(c[1]) && /Relatório/.test(c[2]), JSON.stringify(c));
  await duplo(3, 'alto'); await p.click('.ribbon [data-cmd="cabecalho.primeira"]'); await espera(600); await p.keyboard.press('Escape'); await espera(400);
});

await caso('desligar Pares e Ímpares: as folhas pares voltam ao cabeçalho de todas', async () => {
  await duplo(1, 'alto'); await p.click('.ribbon [data-cmd="cabecalho.paresImpares"]'); await espera(600); await p.keyboard.press('Escape'); await espera(400);
  const c = [await txt(2), await txt(4)];
  certo(c.every((x) => /Relatório/.test(x)), JSON.stringify(c));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: o duplo clique no alto não abre nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const f = await q.evaluate(() => { const el = document.querySelector('.dc-folha[data-folha="2"]'); el.scrollIntoView({ block: 'start' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 16 }; });
  await q.mouse.dblclick(f.x, f.y); await q.waitForTimeout(400);
  const abriu = await q.$('.dc-cr-edicao, .ribbon [data-cmd="cabecalho.paresImpares"]');
  await q.close();
  certo(!abriu, 'abriu só para ler');
});

await caso('celular 390 px: Pares e Ímpares na aba Cabeçalho e Rodapé com 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  await q.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
  await q.click('.ribbon [data-menu-faixa="cabecalhoDoc"]'); await q.click('.rb-lista [data-cmd="inserir.cabecalho|branco"]'); await q.waitForTimeout(600);
  const h = await q.$eval('.ribbon [data-cmd="cabecalho.paresImpares"]', (b) => Math.round(b.getBoundingClientRect().height)).catch(() => 0);
  await c.close();
  certo(h >= 44, String(h));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências das Páginas Pares e Ímpares passaram.`);
process.exit(falhas ? 1 : 0);
