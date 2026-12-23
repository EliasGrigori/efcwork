/* Vértice Docs — telas de "antes" (v0.6.229) das páginas de aprovação da v0.6.231 a v0.6.233. As de "depois" saem dos próprios testes com FOTOS=<pasta>
   (testar-grok-v06230-doc e doc2, testar-excel3, testar-arquivos-fotos, testar-dinamica-2 e -cel). Dados inventados.
   Uso: DIST=<dist da v0.6.229> node scripts/_rodar.mjs prints-aprovacao-v06233 <pasta> */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const [BASE, PASTA] = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const am = (n) => readFileSync(new URL('../testes/amostras/' + n, import.meta.url)).toString('base64');
async function soltar(arq, nome) {
  const { page: p, ctx } = await abrirSemeado(nav, BASE, { reduzido: true, tema: 'claro' }); p.setDefaultTimeout(6000);
  await p.evaluate(([b, nome]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], nome)); for (const e of ['dragenter', 'dragover', 'drop']) document.querySelector('.wk-main').dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [am(arq), nome]);
  await p.waitForTimeout(1500); return { p, ctx };
}
const planilha = async (arq, nome) => { const a = await soltar(arq, nome); if (!await a.p.locator('.pl-cv').count()) await a.p.locator('.janela .btn.primary').last().click(); await a.p.waitForSelector('.pl-cv'); await a.p.waitForTimeout(700); await a.p.waitForFunction(() => !document.querySelector('.toast'), null, { timeout: 15000 }).catch(() => {}); return a; };
{ const { p, ctx } = await planilha('amostra-excel3.xlsx', 'Colheita.xlsx'); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.waitForTimeout(400); await p.screenshot({ path: `${PASTA}/mini-antes.png` }); await ctx.close(); }
{ const { p, ctx } = await soltar('amostra-antigos.xls', 'Pesagem.xls'); await p.screenshot({ path: `${PASTA}/xls-antes.png` }); await ctx.close(); }
{ const { p, ctx } = await planilha('amostra-dinamica.xlsx', 'Colheitas.xlsx'); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForSelector('[data-din-painel]'); for (const n of ['Talhão', 'Peso (kg)']) await p.locator(`[data-din-campo="${n}"]`).click(); await p.waitForTimeout(500); await p.screenshot({ path: `${PASTA}/din-antes.png` }); await ctx.close(); }
await nav.close(); console.log('fotos: 3');
