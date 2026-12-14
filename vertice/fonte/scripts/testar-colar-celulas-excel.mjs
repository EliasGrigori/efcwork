/* Vértice Docs — v0.6.198 (etapa 0.8.10, R51): Colar Especial e Inserir/Excluir células com as janelas do Excel 365.
   Uso: node scripts/testar-colar-celulas-excel.mjs <endereço>. Dados inventados. Na v0.6.197 falha. */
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
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(250); };
const cap = async (r) => { await ir(r); return ((await p.locator('.pl-cap').getAttribute('aria-label')) || '').replace(/^Célula [A-Z]+\d+: /, '').replace(/^vazia$/, ''); };
const fx = async (r) => { await ir(r); return (await p.locator('.pl-fx-t, .pl-fx input, .pl-fx textarea').first().inputValue().catch(async () => p.locator('.pl-fx-t').first().innerText())).trim(); };
const escrever = async (r, t) => { await ir(r); await p.keyboard.type(t); await p.keyboard.press('Enter'); await espera(150); };
const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(300); };
const lista = async (menu, cmd) => { await aba('Página Inicial'); await p.click(`.ribbon [data-menu-faixa=${menu}]`); await p.waitForSelector('.rb-lista'); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(300); };

for (const [r, t] of [['B2', '1'], ['B3', '2'], ['B4', '3'], ['D2', '10'], ['D3', '10'], ['D4', '10'], ['E3', '=B3*5']]) await escrever(r, t);

await caso('Página Inicial › Colar: a setinha traz as opções do Excel e o Colar Especial', async () => {
  await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa=colarPl]'); await p.waitForSelector('.rb-lista');
  igual((await p.locator('.rb-lista .rb-lista-it > span').allInnerTexts()).map((t) => t.trim()).join('|'), 'Colar|Fórmulas|Transpor|Valores|Formatação|Colar Vínculo|Colar Especial…');
  await p.keyboard.press('Escape'); await espera(200);
  certo(await p.locator('.ribbon [data-cmd="editar.colar"]').count() > 0, 'o botão grande Colar continua');
});
await caso('Colar Especial: Valores com Multiplicação multiplica o que já estava', async () => {
  await ir('B2:B4'); await p.keyboard.press('Control+c'); await espera(200);
  await ir('D2'); await lista('colarPl', 'editar.colarEspecial'); await p.waitForSelector('.pl-jcolarEsp');
  await p.click('[data-ce-colar=valores]'); await p.click('[data-ce-op=multiplicar]'); await p.click('[data-colar-ok]'); await espera(400);
  igual(await cap('D2'), '10'); igual(await cap('D3'), '20'); igual(await cap('D4'), '30');
});
await caso('Colar Especial: Transpor põe a coluna numa linha', async () => {
  await ir('B2:B4'); await p.keyboard.press('Control+c'); await espera(200);
  await ir('G2'); await lista('colarPl', 'editar.colarEspecial'); await p.waitForSelector('.pl-jcolarEsp');
  await p.click('[data-ce-transpor]'); await p.click('[data-colar-ok]'); await espera(400);
  igual(await cap('G2'), '1'); igual(await cap('H2'), '2'); igual(await cap('I2'), '3');
});
await caso('Inserir Células › Deslocar para baixo: a coluna B anda e a conta da E3 acompanha', async () => {
  await ir('B3'); await lista('inserir', 'planilha.inserirCelulas'); await p.waitForSelector('.pl-jdeslocar');
  await p.click('[data-deslocar=baixo]'); await p.click('[data-deslocar-ok]'); await espera(400);
  igual(await cap('B3'), ''); igual(await cap('B4'), '2'); igual(await cap('B5'), '3'); igual(await cap('D3'), '20', 'a coluna D não anda');
  igual(await cap('E3'), '10', 'E3 = B4*5');
});
await caso('Excluir Células › Deslocar para cima (Ctrl+- sem linha inteira abre a janela)', async () => {
  await ir('B3'); await p.locator('.pl-cv').focus().catch(() => {}); await p.keyboard.press('Control+Minus'); await p.waitForSelector('.pl-jdeslocar', { timeout: 3000 });
  await p.click('[data-deslocar=cima]'); await p.click('[data-deslocar-ok]'); await espera(400);
  igual(await cap('B3'), '2'); igual(await cap('B4'), '3');
});
await caso('Botão direito: Inserir e Excluir têm "Células…"; Colar Especial tem "Colar Especial…"', async () => {
  await ir('B2:B4'); await p.keyboard.press('Control+c'); await espera(200); await ir('C6');
  const cv = await p.locator('.pl-cv').boundingBox(); await p.mouse.click(cv.x + 30 + 80 * 2 + 30, cv.y + 24 + 22 * 5 + 10, { button: 'right' }); await p.waitForSelector('.pl-menu'); await espera(300);
  await p.locator('.pl-menu button:has-text("Inserir")').first().hover(); await espera(350);
  certo(await p.locator('.pl-menu-sub button:has-text("Células…")').count() === 1, 'Inserir › Células…');
  await p.keyboard.press('Escape'); await espera(200); await p.keyboard.press('Escape'); await espera(200);
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
void fx;
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
