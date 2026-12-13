/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.7 (v0.6.189 a v0.6.191, Faxina dos com defeito). Dados inventados.
   As mesmas cenas no antes (v0.6.188) e no depois. Uso: node scripts/prints-aprovacao-v06189-a-v06191.mjs <endereço depois> <endereço antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)); } };

async function cenas(BASE, q) {
  const foto = async (p, nome, clip) => { await espera(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
  const abrir = async (op) => {
    const r = await abrirSemeado(nav, BASE, op);
    if (op.toque) { await r.ctx.addInitScript(() => { globalThis.EFC_CEL_ABAS = true; }); await r.page.reload(); await espera(800); }
    return r;
  };
  const em = (p) => ({
    ir: async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(900); },
    cel: async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); },
    aba: async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(250); },
  });
  const validacao = async (p, f) => { await f.cel('B2:B8'); await f.aba('Dados'); await p.locator('[data-cmd="dados.validacao"]').first().click(); await p.waitForSelector('[data-validacao]'); await p.locator('[data-val-itens]').fill('Conforme\nNão conforme\nNão se aplica'); await espera(200); };
  const imagem = async (p, f) => {
    const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 240; c.height = 120; const x = c.getContext('2d'); x.fillStyle = '#1f6f8b'; x.fillRect(0, 0, 240, 120); x.fillStyle = '#f2c94c'; x.beginPath(); x.arc(60, 60, 40, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.fillRect(130, 30, 90, 60); x.fillStyle = '#1f6f8b'; x.font = 'bold 20px sans-serif'; x.fillText('LOTE 7', 140, 68); return c.toDataURL('image/png').split(',')[1]; });
    const arq = join(mkdtempSync(join(tmpdir(), 'efc-img-')), 'logo-inventado.png'); writeFileSync(arq, Buffer.from(png, 'base64'));
    await f.cel('C3'); await f.aba('Inserir'); await p.locator('[data-arq-imagem]').setInputFiles(arq); await p.waitForSelector('[data-obj-tipo=imagem]'); await espera(500);
    await p.locator('[data-obj-tipo=imagem]').first().dblclick(); await espera(500);
  };

  /* PC 1366 */
  await tentar('pc ' + q, async () => {
    const { ctx, page: p } = await abrir({ w: 1366, h: 800 }); const f = em(p);
    await f.ir('arq/dsem0002'); await p.waitForSelector('.wk-main'); await espera(600);
    await foto(p, 'pc-planilha-rodape', { x: 0, y: 690, width: 1366, height: 110 });
    await validacao(p, f); await foto(p, 'pc-validacao');
    await p.keyboard.press('Escape'); await espera(200); await p.keyboard.press('Escape'); await espera(200);
    await imagem(p, f); await foto(p, 'pc-imagem-janela');
    if (q === 'depois') {
      await p.locator('[data-im-corte=r]').fill('35'); await p.locator('[data-im-girar="90"]').click(); await p.locator('[data-im-moldura="2.25"]').click(); await p.locator('[data-im-cor="#1f4e79"]').click(); await espera(200);
      await foto(p, 'pc-imagem-janela-mudada');
      await p.locator('[data-im-ok]').click(); await espera(500); await f.cel('H20'); await espera(300);
      await foto(p, 'pc-imagem-grade', { x: 0, y: 150, width: 760, height: 420 });
    }
    await f.ir('arq/dsem0021'); await p.waitForSelector('.qd-area'); await espera(600);
    await foto(p, 'pc-quadro-rodape', { x: 0, y: 690, width: 1366, height: 110 });
    await f.ir('arq/dsem0017'); await p.waitForSelector('.wk-main'); await espera(900);
    await foto(p, 'pc-doc-faixa', { x: 0, y: 80, width: 520, height: 120 });
    await ctx.close();
  });
  /* PC 1920 e tema escuro: a janela da imagem */
  await tentar('pc1920 ' + q, async () => {
    const { ctx, page: p } = await abrir({ w: 1920, h: 1080, tema: 'escuro' }); const f = em(p);
    await f.ir('arq/dsem0002'); await p.waitForSelector('.wk-main'); await espera(600);
    await imagem(p, f); await foto(p, 'pc1920-escuro-imagem');
    await ctx.close();
  });
  /* celular */
  await tentar('cel ' + q, async () => {
    const { ctx, page: p } = await abrir({ w: 390, h: 844, toque: true }); const f = em(p);
    await f.ir('arq/dsem0002'); await p.waitForSelector('.wk-main'); await espera(600);
    await foto(p, 'cel-planilha', { x: 0, y: 0, width: 390, height: 330 });
    await validacao(p, f); await foto(p, 'cel-validacao');
    await p.locator('[data-val-aplicar]').click(); await espera(300);
    await f.cel('B3'); await espera(200);
    await p.locator('[data-lista-seta]').tap().catch(() => {}); await espera(500);
    await foto(p, 'cel-lista', { x: 0, y: 180, width: 390, height: 360 });
    await p.keyboard.press('Escape'); await espera(200);
    await imagem(p, f); await foto(p, 'cel-imagem');
    await ctx.close();
  });
}

await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
