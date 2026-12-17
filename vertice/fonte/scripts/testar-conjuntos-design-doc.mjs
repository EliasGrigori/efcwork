/* Vértice Docs — v0.6.206 (etapa 0.8.12, R51/R52): Design › galeria de Conjuntos de Estilos com miniaturas (setas e Mais, com
   Redefinir para o Conjunto de Estilos Padrão e Salvar como um Novo Conjunto de Estilos…, que fica neste aparelho) e Correspondências
   › Visualizar Resultados com o número do registro entre as setas. Uso: node scripts/testar-conjuntos-design-doc.mjs <endereço>.
   Dados inventados. Na v0.6.203 falha. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await espera(400); };
const G = '[data-galeria=conjuntoEstilosDoc]';
const borda = () => p.evaluate(() => { const h = [...document.querySelectorAll('.dc-texto .dc-p')].find((x) => x.textContent.includes('Resultados da coleta')); return h ? getComputedStyle(h).borderBottomStyle : 'sem'; });
const abrirDoc = async () => {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600);
  await p.click('.dc-texto'); await p.keyboard.type('Resultados da coleta'); await aba('Página Inicial');
  await p.click('[data-galeria=estilosDoc] [data-gal-estilo="Título 1"]'); await espera(400);
  await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 4, acerola orgânica.'); await espera(300);
};
await abrirDoc();
await caso('Design: a galeria de Conjuntos de Estilos com 4 miniaturas, as setas e o Mais', async () => {
  await aba('Design');
  const n = await p.$$eval(`${G} .rb-gal-l .rb-gal-it`, (l) => l.filter((x) => x.offsetParent).map((x) => x.dataset.galConjunto));
  igual(n.join('|'), 'Padrão (Word 2013+)|Básico (Simples)|Linhas (Simples)|Centralizado');
  igual(await p.locator(`${G} .rb-gal-pag .rb-gal-t`).count(), 8, 'Título 1 e Título 2 em cada miniatura');
  await p.click(`${G} [data-gal-desce]`); await espera(300);
  igual((await p.$$eval(`${G} .rb-gal-l .rb-gal-it`, (l) => l.map((x) => x.dataset.galConjunto)))[0], 'Sombreado', 'próxima linha');
  await p.click(`${G} [data-gal-sobe]`); await espera(300);
});
await caso('Clicar em "Linhas (Simples)" põe a linha embaixo do Título 1; Redefinir volta ao padrão', async () => {
  igual(await borda(), 'none', 'antes');
  await p.click(`${G} [data-gal-conjunto="Linhas (Simples)"]`); await espera(700); igual(await borda(), 'solid');
  await p.click(`${G} [data-gal-mais]`); await p.waitForSelector('[data-gal-tudo]');
  igual(await p.locator('[data-gal-tudo] .rb-gal-it').count(), 8, 'os 8 do Word');
  await p.click('.rb-lista [data-cmd="design.redefinirConjunto"]'); await espera(700); igual(await borda(), 'none', 'depois de redefinir');
});
await caso('Salvar como um Novo Conjunto de Estilos: pede o nome e aparece em Personalizado, também depois de abrir de novo', async () => {
  await p.click(`${G} [data-gal-conjunto="Linhas (Simples)"]`); await espera(600);
  await p.click(`${G} [data-gal-mais]`); await p.click('.rb-lista [data-cmd="design.salvarConjunto"]');
  await p.waitForSelector('.janela.pergunta input'); await p.fill('.janela.pergunta input', 'Relatório da fazenda'); await p.keyboard.press('Enter'); await espera(500);
  await abrirDoc(); await aba('Design');
  await p.click(`${G} [data-gal-mais]`); await p.waitForSelector('[data-gal-pessoais]');
  igual(await p.$eval('[data-gal-pessoais] .rb-gal-it', (b) => b.dataset.galConjunto), 'Relatório da fazenda');
  await p.click('[data-gal-pessoais] .rb-gal-it'); await espera(700); igual(await borda(), 'solid', 'o conjunto salvo põe a linha');
});
await caso('Correspondências: o registro entre as setas e, embaixo, Localizar Destinatário e Verificar Erros', async () => {
  await aba('Correspondências');
  const f = await p.$$eval('.rb-g[aria-label="Visualizar Resultados"] .rb-fila', (fs) => fs.map((x) => [...x.children].map((c) => c.getAttribute('data-cmd') || (c.querySelector('[data-cx]') || c).getAttribute('data-cx') || c.className.split(' ')[0]).join(',')));
  igual(f.length, 3, 'três linhas: ' + f.join(' / '));
  certo(/mala\.primeiro,mala\.anterior,.*,mala\.proximo,mala\.ultimo/.test(f[0]), 'setas: ' + f[0]);
  certo(f[1].includes('mala.localizar') && f[2].includes('mala.verificar'), f.join(' / '));
  certo(Math.round(await p.locator('.ribbon').evaluate((x) => x.getBoundingClientRect().height)) <= 124, 'faixa (era 138 na v0.6.203)');
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
