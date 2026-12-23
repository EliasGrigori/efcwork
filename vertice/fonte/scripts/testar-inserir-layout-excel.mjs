/* Vértice Docs — v0.6.195 (etapa 0.8.9, R51): Inserir e Layout da Página com os grupos e nomes do Excel 365.
   Inserir: Texto (Caixa de Texto, Cabeçalho e Rodapé, Linha de Assinatura) e Símbolos; Layout: Configurar Página,
   Dimensionar para Ajustar (Largura, Altura, Escala) e Opções de Planilha (Linhas de Grade e Títulos).
   Uso: node scripts/testar-inserir-layout-excel.mjs <endereço>. Dados inventados. Na v0.6.194 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

const { page: p } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
const cap = async (r) => { await ir(r); return ((await p.locator('.pl-cap').getAttribute('aria-label')) || '').replace(/^Célula [A-Z]+\d+: /, '').replace(/^vazia$/, ''); };
const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(300); };
const grupos = () => p.evaluate(() => [...document.querySelectorAll('.ribbon .rb-g')].map((g) => g.getAttribute('aria-label')).join('|'));

await caso('Inserir: os grupos do Excel 365 (Texto e Símbolos) e o que é do Vértice no fim', async () => {
  await aba('Inserir');
  igual(await grupos(), 'Tabelas|Ilustrações|Gráficos|Minigráficos|Filtros|Links|Comentários|Texto|Símbolos|Do Vértice');
  for (const s of ['[data-cmd="inserir.caixaTexto"]', '[data-cmd="impressao.cabecalho"]', '[data-cmd="inserir.assinatura"]', '[data-menu-faixa=simboloPl]']) certo(await p.locator('.ribbon ' + s).count() > 0, 'falta ' + s);
});
await caso('Caixa de Texto abre a janela da forma já como caixa de texto e põe na planilha', async () => {
  await ir('D4'); await p.locator('.ribbon [data-cmd="inserir.caixaTexto"]').click(); await p.waitForSelector('.janela'); await espera(300);
  igual(await p.locator('.janela [data-fm-des="textBox"]').getAttribute('aria-pressed'), 'true', 'desenho Caixa de texto');
  await p.locator('.janela .btn.primary').last().click(); await espera(400);
  certo(await p.locator('[data-obj-tipo=forma], .pl-obj-forma').count() > 0, 'a caixa entrou na planilha');
});
await caso('Símbolo: escolher na lista põe o símbolo na célula', async () => {
  await p.keyboard.press('Escape'); await ir('B2'); await p.keyboard.type('25'); await p.keyboard.press('Enter'); await ir('B2');
  await p.locator('.ribbon [data-menu-faixa=simboloPl]').click(); await espera(300);
  await p.locator('[data-simbolo="°"]').click(); await espera(200); await p.keyboard.press('Enter'); await espera(300);
  igual(await cap('B2'), '25°');
});
await caso('Layout da Página: os grupos do Excel 365 e a faixa da mesma altura', async () => {
  await aba('Layout da Página');
  igual(await grupos(), 'Configurar Página|Dimensionar para Ajustar|Opções de Planilha|Do Vértice');
  igual(Math.round(await p.locator('.ribbon').evaluate((e) => e.getBoundingClientRect().height)), 110, 'altura da faixa');
});
await caso('Dimensionar para Ajustar: Largura 1 página, depois Escala 80% volta a Largura para Automático', async () => {
  await p.locator('[data-cx=larguraPag]').click(); await espera(250); await p.locator('[data-valor="impressao.largura|1"]').click(); await espera(250);
  igual((await p.locator('[data-cx=larguraPag]').innerText()).trim(), 'Largura: 1 página');
  const campo = p.locator('.rb-g[aria-label="Dimensionar para Ajustar"] input').first();
  await campo.fill('80'); await campo.press('Enter'); await espera(300);
  igual((await p.locator('[data-cx=larguraPag]').innerText()).trim(), 'Largura: Automático');
  igual(await campo.inputValue(), '80');
});
await caso('Opções de Planilha: Exibir títulos desliga as letras e os números (a folha começa no canto)', async () => {
  const canto = () => p.evaluate(() => [...document.querySelector('.pl-cv').getContext('2d').getImageData(6, 6, 1, 1).data].slice(0, 3));
  const antes = await canto();
  await p.locator('.ribbon [data-cmd="exibir.titulos"]').click(); await espera(400);
  const depois = await canto();
  certo(antes[0] < 250 && depois[0] === 255, `canto ${antes} e depois ${depois}`);
  igual(await p.locator('.ribbon [data-cmd="exibir.titulos"]').getAttribute('aria-pressed'), 'false');
  await p.locator('.ribbon [data-cmd="exibir.titulos"]').click(); await espera(300);
});
await nav.close();
console.log(`Inserir e Layout como no Excel (v0.6.195): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
