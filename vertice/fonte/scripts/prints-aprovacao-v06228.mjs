/* Vértice Docs — fotos da página de aprovação da etapa 0.8.25 (v0.6.228: Tabela dinâmica: botões de filtro, gráfico ligado e estilos). Dados inventados.
   Uso: ANTES=<dist da v0.6.227> node scripts/ferramentas/rodar-prints.mjs scripts/prints-aprovacao-v06228.mjs <pasta> <arquivo de teste com botões> */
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
  await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv');
  const calma = () => p.waitForFunction(() => !document.querySelector('.toast'), null, { timeout: 15000 }).catch(() => {}); await calma();
  const foto = async (x) => { await calma(); await p.waitForTimeout(400); await p.screenshot({ path: `${PASTA}/fotos/${x}.png` }); n++; };
  return { p, ctx, foto, calma, aba: async (t) => { await p.locator(`.pl-aba:has-text("${t}")`).first().click(); await p.waitForTimeout(700); },
    din: async (...cs) => { if (op.toque) await p.locator('button:has-text("Abas")').first().click(); await p.locator('.tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForSelector('[data-din-painel]'); for (const c of cs) await p.locator(`[data-din-campo="${c}"]`).click(); await p.waitForTimeout(300); },
    segs: async (...cs) => { await p.locator('[data-cmd="inserir.segmentacao"]').first().click(); await p.waitForTimeout(400); for (const c of cs) await p.locator(`[data-segi-col="${c}"]`).check(); }, ok: async () => { await p.locator('[data-segi-ok]').click(); await p.waitForTimeout(400); },
    toca: async (s, t) => { await p.locator(`[data-seg="${s}"] .seg-it`, { hasText: t }).first().click(); await p.waitForTimeout(500); } };
}
const passo = async (nome, f) => { try { await f(); } catch (e) { console.log('PROBLEMA ' + nome + ': ' + String(e.message).split('\n')[0]); } };
await passo('antes', async () => { const a = await abrir(ANTES, LISTA); await a.din('Talhão', 'Peso (kg)'); await a.foto('botoes-antes'); await a.ctx.close(); });
await passo('excel antes', async () => { const a = await abrir(ANTES, EXCEL); await a.aba('1 Botões'); await a.foto('excel-antes'); await a.ctx.close(); });
await passo('depois', async () => { const a = await abrir(DEPOIS, LISTA); await a.din('Talhão', 'Peso (kg)'); await a.segs('Data (mês)', 'Produto'); await a.foto('escolher'); await a.ok(); await a.toca('Produto', 'Acerola'); await a.foto('botoes-depois');
  await a.p.locator('[data-din-grafico]').click(); await a.p.waitForTimeout(500); await a.p.locator('.gr-jan .btn.primary').last().click(); await a.p.waitForTimeout(700); await a.foto('grafico-1'); await a.toca('Data (mês)', 'nov'); await a.foto('grafico-2');
  await a.p.locator('[data-din-estilo]').click(); await a.p.waitForTimeout(400); await a.p.locator('[data-din-est="forte-verde"]').click(); await a.p.locator('[data-din-est-fx]').check(); await a.foto('estilo-janela'); await a.p.locator('[data-din-est-ok]').click(); await a.p.waitForTimeout(400); await a.foto('estilo'); await a.ctx.close(); });
await passo('excel depois', async () => { const a = await abrir(DEPOIS, EXCEL); await a.aba('1 Botões'); await a.foto('excel-depois'); await a.ctx.close(); });
await passo('cel', async () => { const a = await abrir(DEPOIS, LISTA, { w: 390, h: 844, toque: true }); await a.din('Talhão', 'Peso (kg)'); await a.calma(); await a.p.locator('[data-zona="lin"] .din-chip-n').click(); await a.p.locator('.pl-menu-l button:has-text("Pôr botões de filtro")').click(); await a.p.waitForTimeout(500); await a.toca('Talhão', 'Talhão 2'); await a.foto('cel'); await a.ctx.close(); });
await nav.close(); console.log('fotos: ' + n);
