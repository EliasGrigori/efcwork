/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.8 (v0.6.192 a v0.6.194, PC igual ao Excel). Dados inventados.
   As mesmas cenas no antes (v0.6.191) e no depois. Uso: node scripts/prints-aprovacao-v06192-a-v06194.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)); } };

async function cenas(BASE, q) {
  const foto = async (p, nome, clip) => { await espera(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
  const abrir = async (w, tema = 'claro') => {
    const r = await abrirSemeado(nav, BASE, { w, h: 800, tema });
    const p = r.page;
    await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
    const ir = async (x) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(x); await p.locator('.pl-nome').press('Enter'); await espera(300); };
    await ir('A1');
    for (const l of [['Lote', 'Peso (kg)', 'Data', 'Situação'], ['L-01', '12,5', '10/12/2026', 'Conforme'], ['L-02', '9,8', '11/12/2026', 'Conforme'], ['L-03', '14', '12/12/2026', 'Não conforme'], ['L-04', '11,2', '13/12/2026', 'Conforme']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }
    return { ...r, ir };
  };
  const cv = async (p) => p.locator('.pl-cv').boundingBox();

  await tentar('grade ' + q, async () => {
    const { ctx, page: p, ir } = await abrir(1366);
    await ir('B2:C4'); await foto(p, 'grade', { x: 0, y: 190, width: 720, height: 200 });
    await ir('D:D'); await foto(p, 'coluna-inteira', { x: 0, y: 190, width: 720, height: 200 });
    await ir('E3'); await p.keyboard.type('=B2*2'); await espera(200); await foto(p, 'fx-digitando', { x: 0, y: 190, width: 720, height: 90 }); await p.keyboard.press('Escape');
    for (let i = 0; i < 2; i++) { await p.locator('.pl-aba-nova').click(); await espera(250); }
    await p.locator('.pl-aba').first().click(); await espera(300); await ir('B2:B5');
    await foto(p, 'rodape', { x: 0, y: 715, width: 1366, height: 85 });
    if (q === 'depois') {
      await p.locator('[data-nome-lista]').click(); await espera(250); await foto(p, 'nome-lista', { x: 0, y: 190, width: 520, height: 160 }); await p.keyboard.press('Escape');
      await p.locator('[data-vista=quebra]').click(); await espera(600); await foto(p, 'quebra'); await p.locator('[data-vista=normal]').click(); await espera(300);
    }
    const c = await cv(p);
    await ir('B3'); await p.mouse.click(c.x + 150, c.y + 24 + 22 * 2 + 10, { button: 'right' }); await espera(500); await foto(p, 'menu-celula'); await p.keyboard.press('Escape'); await espera(200);
    await p.mouse.click(c.x + 30 + 80 * 2 + 40, c.y + 10, { button: 'right' }); await espera(500); await foto(p, 'menu-cabecalho'); await p.keyboard.press('Escape'); await espera(200);
    await p.locator('.pl-aba').first().click({ button: 'right' }); await espera(500); await foto(p, 'menu-aba'); await p.keyboard.press('Escape'); await espera(200);
    await foto(p, 'faixa-1366', { x: 0, y: 50, width: 1366, height: 150 });
    await ir('B2'); await p.keyboard.press('Control+1'); await p.waitForSelector('.janela'); await espera(300); await foto(p, 'formatar-celulas');
    if (q === 'depois') { await p.locator('[data-jf-aba=alinhamento]').click(); await espera(200); await foto(p, 'formatar-celulas-alinhamento'); }
    await p.keyboard.press('Escape'); await espera(200);
    if (q === 'depois') {
      await ir('A2'); await p.locator('.ribbon [data-menu-faixa=estilosCelula]').click(); await espera(300); await foto(p, 'estilos-celula'); await p.keyboard.press('Escape');
      await ir('F2'); await p.keyboard.type('Girado'); await p.keyboard.press('Enter'); await ir('F2'); await p.locator('.ribbon [data-menu-faixa=orientacaoPl]').click(); await espera(250); await p.locator('[data-cmd="formatar.orientacao|45"]').click(); await espera(200);
      await ir('A3'); await p.locator('.ribbon [data-cmd="formatar.aumentarRecuo"]').click(); await p.locator('.ribbon [data-cmd="formatar.aumentarRecuo"]').click();
      await ir('D4'); await p.locator('.ribbon [data-menu-faixa=estilosCelula]').click(); await espera(250); await p.locator('[data-cmd="formatar.estiloCelula|ruim"]').click();
      await ir('D2:D3'); await p.locator('.ribbon [data-menu-faixa=estilosCelula]').click(); await espera(250); await p.locator('[data-cmd="formatar.estiloCelula|bom"]').click();
      await ir('A1:D1'); await p.locator('.ribbon [data-menu-faixa=estilosCelula]').click(); await espera(250); await p.locator('[data-cmd="formatar.estiloCelula|titulo3"]').click();
      await ir('G8'); await foto(p, 'grade-estilos', { x: 0, y: 190, width: 720, height: 200 });
    }
    await ctx.close();
  });
  await tentar('1920 escuro ' + q, async () => {
    const { ctx, page: p, ir } = await abrir(1920, 'escuro');
    await ir('B2:C4'); await foto(p, 'pc1920-escuro');
    await ctx.close();
  });
}

await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
