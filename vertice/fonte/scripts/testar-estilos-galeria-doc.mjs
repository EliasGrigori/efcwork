/* Vértice Docs — v0.6.202 (etapa 0.8.11, R52): a galeria de Estilos do Documento na faixa, como no Word 365 (estilos desenhados,
   o de agora marcado, setas, Mais com Criar um Estilo, Limpar Formatação e Aplicar Estilos; com a faixa apertada vira o botão Estilos).
   Uso: node scripts/testar-estilos-galeria-doc.mjs <endereço>. Dados inventados. Na v0.6.200 falha. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
async function abrir(w) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 860 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(600);
  await p.click('.dc-texto'); await p.keyboard.type('Relatório de inspeção do pomar'); await p.waitForTimeout(400);
  return { ctx, p, erros };
}
const { ctx, p, erros } = await abrir(1600);
const nomes = () => p.$$eval('[data-galeria=estilosDoc] .rb-gal-l .rb-gal-it', (b) => b.filter((x) => x.offsetParent).map((x) => x.dataset.galEstilo));
const marcado = () => p.$eval('[data-galeria=estilosDoc] .rb-gal-l .rb-gal-it[aria-pressed=true]', (b) => b.dataset.galEstilo).catch(() => null);

await caso('Galeria na faixa: os estilos desenhados do Word, o Normal marcado, faixa com 110 px', async () => {
  igual((await nomes()).join('|'), 'Normal|Sem Espaçamento|Título 1|Título 2'); igual(await marcado(), 'Normal');
  igual(Math.round(await p.locator('.ribbon').evaluate((e) => e.getBoundingClientRect().height)), 110);
  const t1 = await p.$eval('[data-gal-estilo="Título 1"] .rb-gal-am', (e) => getComputedStyle(e).fontSize); igual(t1, '15px', 'Título 1 desenhado maior');
});
await caso('Clicar em Título 1 aplica e marca o estilo', async () => {
  await p.click('[data-galeria=estilosDoc] [data-gal-estilo="Título 1"]'); await p.waitForTimeout(400); igual(await marcado(), 'Título 1');
});
await caso('Setas: a próxima linha de estilos e a volta', async () => {
  await p.click('[data-gal-desce]'); await p.waitForTimeout(200); igual((await nomes())[0], 'Título 3');
  await p.click('[data-gal-sobe]'); await p.waitForTimeout(200); igual((await nomes())[0], 'Normal');
});
await caso('Mais: a galeria inteira e Criar um Estilo, Limpar Formatação, Aplicar Estilos', async () => {
  await p.click('[data-gal-mais]'); await p.waitForSelector('[data-gal-tudo]');
  igual(await p.locator('[data-gal-tudo] .rb-gal-it').count(), 17);
  const fim = await p.$$eval('.rb-lista > .rb-lista-it > span', (s) => s.map((x) => x.textContent.trim())); igual(fim.join('|'), 'Criar um Estilo…|Limpar Formatação|Aplicar Estilos…');
  await p.click('[data-gal-tudo] [data-gal-estilo="Normal"]'); await p.waitForTimeout(400); igual(await marcado(), 'Normal');
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await ctx.close();
const b = await abrir(1366);
/* v0.6.204 (aprovado pelo Elias em 17/12): como no Word, os grupos encolhem um por vez; em 1366 com o menu a galeria fica com 2 amostras
   (quem encolhe primeiro é o Edição) e só vira o botão Estilos quando a faixa aperta mais */
await caso('Faixa apertada (1366 com o menu aberto): a galeria fica com 2 amostras e o Edição encolhe; mais apertada vira o botão Estilos, que abre a galeria inteira', async () => {
  igual(await b.p.$$eval('[data-galeria=estilosDoc] .rb-gal-l .rb-gal-it', (l) => l.filter((x) => x.offsetParent).length), 2, 'amostras');
  certo(!(await b.p.locator('[data-gal-botao]').isVisible()), 'sem o botão Estilos'); certo(await b.p.locator('.rb-g[aria-label="Edição"][data-curto]').count() === 1, 'Edição encolhido');
  igual(await b.p.locator('.rb-mais-area').count(), 0, 'nada no Mais');
  await b.p.setViewportSize({ width: 1200, height: 860 }); await b.p.waitForTimeout(700);
  certo(await b.p.locator('[data-gal-botao]').isVisible(), 'botão Estilos');
  await b.p.click('[data-gal-botao]'); await b.p.waitForSelector('[data-gal-tudo]'); igual(await b.p.locator('[data-gal-tudo] .rb-gal-it').count(), 17);
  await b.p.keyboard.press('Escape');
});
await b.ctx.close();
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
