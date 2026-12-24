/* Vértice Docs — v0.6.196 (etapa 0.8.9, R51): Fórmulas e Dados com os grupos e nomes do Excel 365.
   Fórmulas: Biblioteca de Funções, Nomes Definidos, Auditoria de Fórmulas (Rastrear Precedentes e Dependentes com setas
   na grade, Remover Setas, Mostrar Fórmulas com Ctrl+` (acento grave), Avaliar Fórmula) e Cálculo (Calcular Agora, F9).
   Dados: Classificar e Filtrar, Ferramentas de Dados (Validação de Dados com a lista), Estrutura de Tópicos.
   Uso: node scripts/testar-formulas-dados-excel.mjs <endereço>. Dados inventados. Na v0.6.194 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

const { page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
const escrever = async (r, t) => { await ir(r); await p.keyboard.type(t); await p.keyboard.press('Enter'); await espera(200); };
const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(300); };
const grupos = () => p.evaluate(() => [...document.querySelectorAll('.ribbon .rb-g')].map((g) => g.getAttribute('aria-label')).join('|'));
/* quantos pontos da grade têm o azul das setas (#2f6fd1) */
const azuis = () => p.evaluate(() => { const c = document.querySelector('.pl-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 47) < 14 && Math.abs(d[i + 1] - 111) < 14 && Math.abs(d[i + 2] - 209) < 14) n++; return n; });

await escrever('C3', '5'); await escrever('D3', '7'); await escrever('E3', '=C3+D3*2');

await caso('Fórmulas: os grupos do Excel 365 (Biblioteca de Funções, Nomes Definidos, Auditoria de Fórmulas, Cálculo) e o que é do Vértice no fim', async () => {
  await aba('Fórmulas');
  igual(await grupos(), 'Biblioteca de Funções|Nomes Definidos|Auditoria de Fórmulas|Cálculo|Do Vértice');
  for (const s of ['formula.inserir', 'formula.nomes', 'formula.nome', 'formula.rastrearPrecedentes', 'formula.rastrearDependentes', 'formula.removerSetas', 'formula.mostrarFormulas', 'formula.problemas', 'formula.avaliar', 'formula.calcularAgora']) certo(await p.locator(`.ribbon [data-cmd="${s}"]`).count() > 0, 'falta ' + s);
  igual(Math.round(await p.locator('.ribbon').evaluate((e) => e.getBoundingClientRect().height)), 110, 'altura da faixa');
});
await caso('Rastrear Precedentes desenha setas azuis na grade; Remover Setas apaga', async () => {
  await ir('E3'); const antes = await azuis();
  await p.locator('.ribbon [data-cmd="formula.rastrearPrecedentes"]').click(); await espera(400);
  const com = await azuis();
  certo(com > antes + 15, `azul antes ${antes}, com setas ${com}`);
  await p.locator('.ribbon [data-cmd="formula.removerSetas"]').click(); await espera(400);
  certo(await azuis() <= antes + 5, 'as setas ficaram');
});
await caso('Rastrear Dependentes: da C3 sai seta para a fórmula que a usa', async () => {
  await ir('C3'); const antes = await azuis();
  await p.locator('.ribbon [data-cmd="formula.rastrearDependentes"]').click(); await espera(400);
  certo(await azuis() > antes + 15, 'sem seta');
  await p.locator('.ribbon [data-cmd="formula.removerSetas"]').click(); await espera(300);
});
await caso('Mostrar Fórmulas liga pelo botão e desliga com Ctrl+` (acento grave)', async () => {
  const b = p.locator('.ribbon [data-cmd="formula.mostrarFormulas"]');
  await b.click(); await espera(300); igual(await b.getAttribute('aria-pressed'), 'true');
  await p.locator('.pl-cv').click({ position: { x: 300, y: 200 } }); await espera(250); await p.keyboard.press('Control+Backquote'); await espera(300);
  igual(await b.getAttribute('aria-pressed'), 'false');
});
await caso('Avaliar Fórmula mostra a conta com os valores no lugar dos endereços e o resultado', async () => {
  await ir('E3'); await p.locator('.ribbon [data-cmd="formula.avaliar"]').click(); await p.waitForSelector('[data-av-valores]');
  igual((await p.locator('[data-av-formula]').innerText()).replace(/\s/g, ''), '=C3+D3*2');
  igual((await p.locator('[data-av-valores]').innerText()).replace(/\s/g, ''), '=5+7*2');
  igual((await p.locator('[data-av-resultado]').innerText()).trim(), '19');
  await p.keyboard.press('Escape'); await espera(300);
});
await caso('Calcular Agora (botão e F9) recalcula sem erro', async () => {
  await p.locator('.ribbon [data-cmd="formula.calcularAgora"]').click(); await espera(300);
  await p.locator('.pl-cv').click({ position: { x: 300, y: 200 } }); await p.keyboard.press('F9'); await espera(300);
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await caso('Dados: os grupos do Excel 365 e Validação de Dados com Circular e Limpar na lista', async () => {
  await aba('Dados');
  igual(await grupos(), 'Classificar e Filtrar|Ferramentas de Dados|Previsão|Estrutura de Tópicos|Análise');
  igual(Math.round(await p.locator('.ribbon').evaluate((e) => e.getBoundingClientRect().height)), 110, 'altura da faixa');
  await p.locator('.ribbon [data-menu-faixa=validacaoPl]').click(); await espera(300);
  igual((await p.locator('.rb-lista .rb-lista-it').allInnerTexts()).map((t) => t.trim()).join('|'), 'Validação de Dados…|Circular Dados Inválidos|Limpar Círculos de Validação');
  await p.keyboard.press('Escape');
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
