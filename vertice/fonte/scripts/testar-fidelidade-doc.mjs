/* Vértice Docs v0.6.109: os documentos do Elias abrem como no Word (cópias com dados inventados, marca "MODELO NÃO OFICIAL").
   Falha na v0.6.108: o formulário abria em 4 folhas (o LibreOffice dá 1), as linhas das células ficavam umas por cima das
   outras, a tabela passava da borda, as caixinhas não apareciam, a contagem dava "0 palavras", o "Tel" da etiqueta saía
   com letra pequena e os rótulos de algumas caixinhas saíam miúdos (o rPr da marca ¶ ia para o texto).
   Precisa do LibreOffice e do pdfinfo. Uso: node scripts/testar-fidelidade-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const amostra = (n) => new URL('../testes/amostras/' + n, import.meta.url).pathname;
const saida = mkdtempSync(tmpdir() + '/fidelidade-doc-');
const paginasLo = (arq) => {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', saida, arq], { stdio: 'ignore' });
  return Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [saida + '/' + arq.split('/').pop().replace(/\.docx$/, '.pdf')]).toString())[1]);
};
const nav = await chromium.launch({ executablePath: CHROME });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };

async function abrir(arq, largura = 1366) {
  const ctx = await nav.newContext({ viewport: { width: largura, height: 1000 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  const erros = [];
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  await p.setInputFiles('[data-word-arquivo]', arq);
  await p.waitForSelector('.dc-texto .dc-p'); await p.waitForTimeout(1500);
  return { p, ctx, erros };
}
const folhas = (p) => p.$$eval('.dc-folha', (f) => f.length);
const palavras = async (p) => Number((/(\d+)\s+palavra/.exec(await p.textContent('[data-dc-status]')) || [])[1] || 0);
/* tamanho da letra de um trecho de texto achado em qualquer lugar do documento (também dentro das tabelas) */
const tamanhoDe = (p, txt) => p.evaluate((t) => {
  const w = document.createTreeWalker(document.querySelector('[data-documento]') || document.body, 4); let n;
  while ((n = w.nextNode())) if (n.data.includes(t)) return parseFloat(getComputedStyle(n.parentElement).fontSize);
  return null;
}, txt);

/* linhas de texto das células: a caixa das letras de uma linha não pode entrar na linha de baixo (é o "uma por cima da outra") */
const sobreposicao = (p) => p.$$eval('.dc-texto td', (tds) => {
  let pior = 0;
  for (const td of tds) {
    const caixas = [];
    const w = document.createTreeWalker(td, 4); let n;
    while ((n = w.nextNode())) { if (!n.data.trim() || /sub|super/.test(getComputedStyle(n.parentElement).verticalAlign)) continue; /* índice (Cl₂) desce de propósito */ const r = document.createRange(); r.selectNodeContents(n); for (const c of r.getClientRects()) if (c.height > 0) caixas.push(c); }
    const linhas = [];
    for (const c of caixas.sort((a, b) => a.top - b.top)) { const l = linhas.find((x) => Math.abs(x.meio - (c.top + c.bottom) / 2) < 3); if (l) { l.top = Math.min(l.top, c.top); l.bottom = Math.max(l.bottom, c.bottom); } else linhas.push({ meio: (c.top + c.bottom) / 2, top: c.top, bottom: c.bottom }); }
    linhas.sort((a, b) => a.top - b.top);
    for (let i = 1; i < linhas.length; i++) pior = Math.max(pior, linhas[i - 1].bottom - linhas[i].top);
  }
  return pior;
});
const tabelasFora = (p) => p.evaluate(() => {
  const fs = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect());
  const ts = [...document.querySelectorAll('.dc-texto table')].map((t) => t.getBoundingClientRect());
  return { n: ts.length, fora: ts.filter((t) => { const f = fs.find((x) => t.top >= x.top - 1 && t.top <= x.bottom) || fs[0]; return t.left < f.left - 1 || t.right > f.right + 1; }).length };
});

console.log('\ndoc-etiqueta-teste.docx (etiqueta de endereço em tabela, letra 17)');
{
  const arq = amostra('doc-etiqueta-teste.docx'), nLo = paginasLo(arq);
  const { p, ctx, erros } = await abrir(arq);
  await caso('mesmo número de folhas que o LibreOffice', async () => { const n = await folhas(p); certo(n === nLo, `${n} e ${nLo}`); return n + ' folha(s)'; });
  await caso('conta as palavras de dentro da tabela (não fica em 0)', async () => { const n = await palavras(p); certo(n >= 40, String(n)); return n + ' palavras'; });
  await caso('a borda direita da tabela da etiqueta fica onde o LibreOffice põe (0,920 da largura da folha)', async () => {
    const r = await p.evaluate(() => { const f = document.querySelector('.dc-folha').getBoundingClientRect(); return [...document.querySelectorAll('.dc-texto table')].map((t) => (t.getBoundingClientRect().right - f.left) / f.width); });
    const limite = 0.920 + 0.01; /* medido no PDF do LibreOffice desta amostra */
    certo(r.length && r.every((x) => x <= limite), r.map((x) => x.toFixed(3)).join(', ') + ' > ' + limite.toFixed(3)); return 'borda direita em ' + Math.max(...r).toFixed(3) + ' da folha';
  });
  await caso('as linhas da etiqueta (letra 17) não ficam umas por cima das outras', async () => { const s2 = await sobreposicao(p); certo(s2 <= 2, `uma linha entra ${s2.toFixed(1)} px na de baixo`); return 'maior encontro ' + Math.max(0, s2).toFixed(1) + ' px'; });
  await caso('"Tel" depois da quebra de linha tem a mesma letra do resto do endereço', async () => {
    const a = await tamanhoDe(p, 'Tel'), b = await tamanhoDe(p, 'Cidade Teste - UF');
    certo(a && b && Math.abs(a - b) < 0.5, `${a} e ${b}`); return Math.round(a) + ' px';
  });
  await caso('nenhum erro no console', async () => { certo(!erros.length, erros.join(' | ')); });
  await ctx.close();
}

console.log('\ndoc-formulario-tabelas-teste.docx (formulário com tabelas, caixinhas e desenhos)');
{
  const arq = amostra('doc-formulario-tabelas-teste.docx'), nLo = paginasLo(arq);
  const { p, ctx, erros } = await abrir(arq);
  await caso('mesmo número de folhas que o LibreOffice (antes eram 4)', async () => { const n = await folhas(p); certo(n === nLo, `${n} e ${nLo}`); return n + ' folha(s)'; });
  await caso('conta as palavras de dentro das tabelas', async () => { const n = await palavras(p); certo(n >= 120, String(n)); return n + ' palavras'; });
  await caso('as linhas de cada célula não ficam umas por cima das outras', async () => { const s2 = await sobreposicao(p); certo(s2 <= 2, `uma linha entra ${s2.toFixed(1)} px na de baixo`); return 'maior encontro ' + Math.max(0, s2).toFixed(1) + ' px'; });
  await caso('as tabelas ficam dentro da folha', async () => {
    const r = await tabelasFora(p);
    certo(r.n > 0 && !r.fora, `${r.fora} de ${r.n} passaram da borda`); return r.n + ' tabelas';
  });
  await caso('as caixinhas de marcar aparecem (☐)', async () => {
    const n = await p.$eval('.dc-texto', (t) => (t.textContent.match(/☐|☒/g) || []).length);
    certo(n >= 12, String(n)); return n + ' caixinhas';
  });
  await caso('rótulo de caixinha com rPr só na marca ¶ fica do tamanho dos outros', async () => {
    const a = await tamanhoDe(p, 'Água Tratada - Superficial'), b = await tamanhoDe(p, 'Água Bruta - Superficial');
    certo(a && b && Math.abs(a - b) < 0.5, `${a} e ${b}`); return Math.round(a) + ' px';
  });
  await caso('a marca de modelo de teste está no documento', async () => {
    certo((await p.textContent('[data-documento]')).includes('MODELO NÃO OFICIAL'), 'sem a marca');
  });
  await caso('nenhum erro no console', async () => { certo(!erros.length, erros.join(' | ')); });
  await ctx.close();
}

console.log('\ncelular (390 px)');
for (const nome of ['doc-etiqueta-teste.docx', 'doc-formulario-tabelas-teste.docx']) {
  const { p, ctx, erros } = await abrir(amostra(nome), 390);
  await caso(`celular, ${nome}: 1 folha, tabelas dentro da folha, linhas sem encontro, sem rolagem para o lado`, async () => {
    const n = await folhas(p), lado = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const t = await tabelasFora(p), s2 = await sobreposicao(p);
    certo(n === 1 && lado <= 1 && !t.fora && s2 <= 2, JSON.stringify({ folhas: n, sobraLado: lado, tabelasFora: t.fora, encontro: Math.round(s2) })); return n + ' folha';
  });
  await caso(`celular, ${nome}: nenhum erro no console`, async () => { certo(!erros.length, erros.join(' | ')); });
  await ctx.close();
}
await nav.close();
console.log(`\nfidelidade dos documentos: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
