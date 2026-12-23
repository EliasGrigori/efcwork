/* Vértice Docs — fotos da página de aprovação da etapa 0.8.24 (v0.6.227: Tabela dinâmica: Excel, datas, % e linhas). Dados inventados.
   Uso: ANTES=<dist da v0.6.226> node scripts/ferramentas/rodar-prints.mjs scripts/prints-aprovacao-v06227.mjs <pasta> <arquivo salvo com tabela dinâmica> */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA, SALVO] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const LISTA = readFileSync(new URL('../testes/amostras/amostra-dinamica.xlsx', import.meta.url)).toString('base64'), EXCEL = readFileSync(SALVO).toString('base64'); let n = 0;
async function abrir(BASE, b64, op = {}) {
  const { page: p, ctx } = await abrirSemeado(nav, BASE, { reduzido: true, escala: 1.5, tema: 'claro', ...op }); p.setDefaultTimeout(6000);
  await p.evaluate((b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], 'Colheitas.xlsx')); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, b64);
  await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(6500);
  const foto = async (x) => { await p.waitForTimeout(450); await p.screenshot({ path: `${PASTA}/fotos/${x}.png` }); n++; };
  return { p, ctx, foto, aba: async (t) => { await p.locator(`.pl-aba:has-text("${t}")`).first().click(); await p.waitForTimeout(700); }, din: async () => { if (op.toque) await p.locator('button:has-text("Abas")').first().click(); await p.locator('.tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForSelector('[data-din-painel]'); await p.waitForTimeout(400); }, campo: async (x) => { await p.locator(`[data-din-campo="${x}"]`).click(); await p.waitForTimeout(250); }, chip: (z, i = 0) => p.locator(`[data-zona="${z}"] .din-chip-n`).nth(i).click(), menu: async (t) => { await p.locator('.pl-menu-l button', { hasText: t }).last().click(); await p.waitForTimeout(300); }, salvar: async () => { await p.locator('.tab:has-text("Arquivo")').first().click(); await p.locator('[data-cmd="arquivo.exportarExcel"]').first().click(); await p.waitForTimeout(1500); } };
}
for (const [B, q] of [[ANTES, 'antes'], [DEPOIS, 'depois']]) {
  { const a = await abrir(B, EXCEL); await a.aba('2 Cruzada'); await a.foto('volta-' + q); await a.ctx.close(); }
  { const a = await abrir(B, LISTA); await a.din(); await a.campo('Data'); await a.campo('Peso (kg)'); await a.foto('datas-' + q); await a.salvar(); await a.foto('salvar-' + q); await a.ctx.close(); }
}
{ const a = await abrir(DEPOIS, LISTA); await a.din(); await a.campo('Data'); await a.campo('Peso (kg)'); await a.chip('lin'); await a.menu('Agrupar a data'); await a.foto('agrupar'); await a.p.keyboard.press('Escape'); await a.ctx.close(); }
{ const a = await abrir(DEPOIS, EXCEL); await a.aba('5 Porcentagem'); await a.chip('val', 1); await a.menu('Mostrar em % do total'); await a.foto('porcento'); await a.p.keyboard.press('Escape'); await a.aba('1 Simples'); const g = await a.p.locator('.pl-cv').boundingBox(); await a.p.mouse.dblclick(g.x + 230, g.y + 22 + 20 + 14); await a.p.waitForTimeout(700); await a.foto('linhas'); await a.ctx.close(); }
{ const a = await abrir(DEPOIS, LISTA, { w: 390, h: 844, toque: true }); await a.din(); await a.campo('Data'); await a.campo('Peso (kg)'); await a.chip('lin'); await a.foto('cel'); await a.ctx.close(); }
await nav.close(); console.log('fotos: ' + n);
