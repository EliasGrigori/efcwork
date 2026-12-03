/* Vértice Docs v0.6.120 (D-93): a Cadeia de Custódia do Elias (cópia com dados inventados, marca "MODELO NÃO OFICIAL") abre
   em 1 folha, como no Word e no LibreOffice. Falha na v0.6.119: ia para 2 folhas, porque o texto em pé (Direção do Texto) não
   quebrava na altura da linha e esticava as linhas, o texto de 7 e 8 pt pegava a altura de linha da letra de 10 pt do estilo e
   "Identificação do Projeto:" quebrava por um fio; a lista da Preservação contava de 10 a 18 e o logotipo do cabeçalho não aparecia.
   Precisa do LibreOffice e do pdfinfo. Uso: node scripts/testar-cadeia-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const ARQ = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
const saida = mkdtempSync(tmpdir() + '/cadeia-doc-');
const nav = await chromium.launch({ executablePath: CHROME });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const erros = [];
async function abrir(largura, extra = {}) {
  const ctx = await nav.newContext({ viewport: { width: largura, height: 1000 }, reducedMotion: 'reduce', ...extra });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__imprimiu = 0; window.print = () => { globalThis.__imprimiu++; }; });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  await p.setInputFiles('[data-word-arquivo]', ARQ);
  await p.waitForSelector('.dc-texto .dc-p'); await p.waitForTimeout(1800);
  return { p, ctx };
}
const { p, ctx } = await abrir(1366);
const lo = (() => { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', saida, ARQ], { stdio: 'ignore' }); return Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [saida + '/doc-cadeia-texto-em-pe-teste.pdf']).toString())[1]); })();

await caso('abre em 1 folha, como no LibreOffice (e no Word)', async () => {
  const n = await p.$$eval('.dc-folha', (f) => f.length), st = await p.textContent('[data-dc-status]');
  certo(n === 1 && lo === 1 && /de 1\b/.test(st), JSON.stringify({ n, lo, st: st.slice(0, 60) }));
});

/* a escala da folha na tela (px por pt) */
const k = () => p.$eval('.dc-folha', (f) => f.getBoundingClientRect().width / 841.89);
const celulaDe = (txt) => p.evaluate((t) => { const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let n; while ((n = w.nextNode())) if (n.data.trim() === t) { const td = n.parentElement.closest('td'); const r = td.getBoundingClientRect(), pr = n.parentElement.closest('p,.dc-p').getBoundingClientRect(); return { h: r.height, w: r.width, pw: pr.width, ph: pr.height, wm: getComputedStyle(td).writingMode }; } return null; }, txt);

await caso('texto em pé quebra na altura da linha: "Preservação da amostra" em 2 colunas de letras, e o cabeçalho da tabela fica abaixo de 80 pt (na v0.6.119, 114 pt)', async () => {
  const e = await k(), c = await celulaDe('Preservação da amostra');
  const alturaPt = c.h / e, colunas = Math.round(c.pw / e / 10.35);
  certo(c.wm !== 'horizontal-tb' && alturaPt < 80 && colunas === 2, JSON.stringify({ alturaPt, colunas, ...c }));
  return `${alturaPt.toFixed(1)} pt, ${colunas} colunas de letras`;
});

await caso('"Informações Tipo Amostra" (em pé) não estica o quadro: a altura dele é a das listas do lado', async () => {
  const e = await k(), c = await celulaDe('Informações Tipo Amostra');
  certo(c && c.h / e < 80, JSON.stringify({ pt: c && c.h / e }));
  return (c.h / e).toFixed(1) + ' pt';
});

await caso('texto de 7 pt numa linha de 7 pt (não a de 10 pt do estilo) e "Identificação do Projeto:" numa linha só', async () => {
  const e = await k(), a = await celulaDe('Água Superficial'), b = await celulaDe('Identificação do Projeto:');
  certo(a.ph / e < 9 && b.ph / e < 12, JSON.stringify({ lista: a.ph / e, ident: b.ph / e }));
});

await caso('a lista da Preservação conta de 1 a 9, como no Word (antes ia de 10 a 18)', async () => {
  const ns = await p.$$eval('.dc-texto [data-marcador]', (xs) => xs.map((x) => x.getAttribute('data-marcador') || x.textContent.trim()));
  certo(ns.join(',') === '1.,2.,3.,4.,5.,6.,7.,8.,9.', ns.join(','));
});

await caso('o logotipo do cabeçalho aparece (a imagem vem dos rels do cabeçalho)', async () => {
  const r = await p.$$eval('.dc-cab img', (xs) => xs.map((x) => (x.src || '').slice(0, 15) + ' ' + x.naturalWidth));
  certo(r.length >= 1 && r.every((x) => /^data:image/.test(x) && !/ 0$/.test(x)), JSON.stringify(r));
});

await caso('Imprimir (PDF do Chrome): 1 página', async () => {
  await p.click('.tab:has-text("Arquivo")'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await p.waitForTimeout(500);
  const arq = saida + '/imp.pdf'; writeFileSync(arq, await p.pdf({ preferCSSPageSize: true, printBackground: true }));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  const n = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [arq]).toString())[1]);
  certo(n === 1, 'páginas: ' + n);
});

await caso('celular 390 px: também 1 folha', async () => {
  const c = await abrir(390, { hasTouch: true, isMobile: true });
  const n = await c.p.$$eval('.dc-folha', (f) => f.length);
  await c.ctx.close();
  certo(n === 1, 'folhas: ' + n);
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await ctx.close();
console.log(`\n${ok} de ${ok + falhas} conferências da Cadeia de Custódia passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
