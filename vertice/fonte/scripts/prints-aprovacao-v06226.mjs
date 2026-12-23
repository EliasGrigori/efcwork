/* Vértice Docs — fotos da página de aprovação da etapa 0.8.23 (v0.6.226: Tabela dinâmica). Dados inventados.
   Uso: node scripts/ferramentas/rodar-prints.mjs scripts/prints-aprovacao-v06226.mjs <pasta> (ANTES = dist da v0.6.225) */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const B64 = readFileSync(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url)).toString('base64'); let n = 0;
async function abrir(BASE, op) {
  const { page: p, ctx } = await abrirSemeado(nav, BASE, { reduzido: true, escala: 1.5, tema: 'claro', ...op }); p.setDefaultTimeout(6000);
  await p.evaluate((b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'Colheitas.xlsx')); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, B64);
  await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click();
  await p.waitForSelector('.pl-cv'); await p.waitForTimeout(7000); /* o aviso "veio do Excel" some */
  if (op.toque) await p.locator('button:has-text("Abas")').first().click(); await p.locator('.tabs .tab:has-text("Inserir"), .tab:has-text("Inserir")').first().click();
  const foto = async (x) => { await p.waitForTimeout(450); await p.screenshot({ path: `${PASTA}/fotos/${x}.png` }); n++; };
  return { p, ctx, foto, din: () => p.locator('[data-cmd="dados.dinamica"]').first().click(), campo: (x) => p.locator(`[data-din-campo="${x}"]`).click(), chip: (z, i = 0) => p.locator(`[data-zona="${z}"] .din-chip-n`).nth(i).click(), menu: (t) => p.locator('.pl-menu-l button', { hasText: t }).last().click(), limpo: () => p.waitForTimeout(6500) };
}
{ const a = await abrir(ANTES, {}); await a.din(); await a.foto('criar-antes'); await a.ctx.close(); }
{ const a = await abrir(DEPOIS, {}), { p } = a; await a.din(); await p.waitForSelector('[data-din-painel]'); await a.foto('criar-depois');
  for (const x of ['Talhão', 'Peso (kg)', 'Produto', 'Responsável']) await a.campo(x); await a.chip('lin', 1); await a.menu('Passar para Colunas'); await p.waitForTimeout(300); await a.chip('lin', 1); await a.menu('Passar para Filtros'); await p.waitForTimeout(300); await a.foto('pronta');
  await a.chip('val'); await a.foto('contas'); await p.keyboard.press('Escape'); await p.locator('[data-din-seta="fil0"]').click(); await a.foto('filtro'); await p.keyboard.press('Escape');
  await a.chip('fil'); await a.menu('Passar para Linhas'); await p.waitForTimeout(300); await p.locator('[data-din-grupo]').nth(1).click(); await a.foto('grupos');
  await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.locator('[data-cmd="arquivo.exportarExcel"]').first().click(); await a.foto('excel'); await a.ctx.close(); }
{ const a = await abrir(DEPOIS, { w: 390, h: 844, toque: true }); await a.din(); await a.p.waitForSelector('[data-din-painel]'); for (const x of ['Talhão', 'Peso (kg)', 'Produto']) await a.campo(x); await a.chip('lin', 1); await a.menu('Passar para Colunas'); await a.foto('cel-painel'); await a.p.locator('[data-din-fechar]').click(); await a.foto('cel-resumo'); await a.ctx.close(); }
await nav.close(); console.log('fotos: ' + n);
