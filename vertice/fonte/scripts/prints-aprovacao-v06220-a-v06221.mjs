/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.18 (v0.6.220 e v0.6.221: Formatar ao lado e referências de tabela).
   Dados inventados. Uso: node scripts/prints-aprovacao-v06220-a-v06221.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true }); mkdirSync(PASTA + '/excel', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 200)); } };
async function cenas(BASE, q) {
  await tentar('v220 ' + q, async () => {
    const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce', acceptDownloads: true });
    await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(200); };
    const foto = async (n) => { await p.waitForTimeout(400); await p.screenshot({ path: `${PASTA}/fotos/${n}-${q}.png` }); feitas++; console.log('ok: ' + n + '-' + q); };
    await p.goto(BASE + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(600);
    await ir('A1'); for (const l of [['Lote', 'Peso', 'Brix'], ['L-01', '12', '9'], ['L-02', '8', '11'], ['L-03', '15', '10']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }
    await ir('A1:C4');
    const ins = async (cmd) => { await p.click('.tabs .tab:has-text("Inserir")'); await p.evaluate((c) => document.querySelector(`.ribbon [data-cmd="${c}"]`).click(), cmd); await p.waitForTimeout(800); };
    await ins('inserir.grafico'); await foto('ins-grafico');
    await p.click('[data-gr-tipo=velocimetro]'); await foto('ins-velocimetro');
    await p.click('[data-gr-tipo=colunas]'); await p.click('[data-gr-aplicar]'); await p.waitForSelector('.pl-obj-gr'); await p.waitForTimeout(400);
    await p.locator('.pl-obj-gr').first().dblclick(); await p.waitForSelector('[data-grafico-janela]'); await foto('formatar-grafico');
    if (q === 'depois') { await p.locator('.ge-lado .ge-s-estilos > .rg-cab').click({ position: { x: 20, y: 8 } }); await p.click('[data-ge-aba=series]'); await foto('formatar-recolhido'); }
    await p.click('[data-ge-cancelar]'); await p.waitForTimeout(300);
    await ir('F9'); await ins('inserir.formas'); await foto('ins-forma');
    await p.locator('[data-fm-texto]').fill('Lote aprovado'); await p.click('[data-fm-ok]'); await p.waitForTimeout(500);
    await p.locator('.pl-obj', { hasText: 'Lote aprovado' }).first().dblclick(); await p.waitForSelector('[data-forma-janela]'); await foto('formatar-forma');
    await ctx.close();
  });
  await tentar('v221 ' + q, async () => {
    const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
    await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await ctx.newPage(); p.setDefaultTimeout(30000);
    const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(250); };
    for (const [arq, digitar] of [['amostra-v0619.xlsx', true], ['amostra-v0639.xlsx', false], ['amostra-anonimizar.xlsx', false]]) {
      await p.goto(BASE + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
      await p.setInputFiles('[data-excel-arquivo]', join(AQUI, '../testes/amostras', arq)); await p.waitForSelector('[data-excel-abrir]');
      await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(1200);
      if (digitar) {
        await p.locator('.pl-abas, [class*=abas]').locator('text="Estoque"').first().click(); await p.waitForTimeout(500);
        await ir('F1'); await p.keyboard.type('=SOMA(Estoque[Valor])'); await p.keyboard.press('Enter');
        await ir('E3'); await p.keyboard.type('=Estoque[@Qtd]*2'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
      }
      await p.click('.tab:has-text("Arquivo")'); await p.waitForTimeout(200);
      const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
      await dl.saveAs(`${PASTA}/excel/${arq.replace('.xlsx', '')}-${q}.xlsx`); feitas++; console.log('ok: excel ' + arq + '-' + q);
    }
    await ctx.close();
  });
}
await cenas(DEPOIS, 'depois');
await cenas(ANTES, 'antes');
await nav.close();
console.log('fotos e arquivos: ' + feitas);
