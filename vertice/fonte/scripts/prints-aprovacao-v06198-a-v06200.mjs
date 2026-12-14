/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.10 (v0.6.198 a v0.6.200, PC igual ao Excel, parte 3). Dados inventados.
   As mesmas cenas no antes (v0.6.197) e no depois. Uso: node scripts/prints-aprovacao-v06198-a-v06200.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)); } };
const GRADE = { x: 0, y: 190, width: 760, height: 260 };

async function cenas(BASE, q) {
  const foto = async (p, nome, clip) => { await espera(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
  const abrir = async () => {
    const r = await abrirSemeado(nav, BASE, { w: 1366, h: 800 }); const p = r.page;
    await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
    const ir = async (x) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(x); await p.locator('.pl-nome').press('Enter'); await espera(250); };
    await ir('A1');
    for (const l of [['Lote', 'Peso (kg)', 'Caixas', 'Total'], ['L-01', '12,5', '4', '=B2*C2'], ['L-02', '9,8', '3', '=B3*C3'], ['L-03', '14', '5', '=B4*C4'], ['Soma', '=SOMA(B2:B4)', '=SOMA(C2:C4)', '=SOMA(D2:D4)']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }
    const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(350); };
    const b = (id) => p.locator(`.ribbon [data-cmd="${id}"]`).first();
    return { ...r, p, ir, aba, b };
  };
  await tentar('v198 ' + q, async () => {
    const { ctx, p, ir, aba, b } = await abrir();
    await foto(p, 'faixa-inicio', { x: 0, y: 50, width: 1366, height: 150 });
    await ir('B2:B4'); await p.keyboard.press('Control+c'); await ir('F2');
    if (q === 'depois') {
      await p.click('.ribbon [data-menu-faixa=colarPl]'); await espera(350); await foto(p, 'colar-lista', { x: 0, y: 50, width: 700, height: 420 });
      await p.click('.rb-lista [data-cmd="editar.colarEspecial"]'); await p.waitForSelector('.pl-jcolarEsp'); await foto(p, 'colar-especial');
      await p.click('[data-ce-colar=valores]'); await p.click('[data-ce-transpor]'); await p.click('[data-colar-ok]'); await espera(400); await ir('H9'); await foto(p, 'colar-transposto', GRADE);
      await ir('B3'); await p.click('.ribbon [data-menu-faixa=inserir]'); await espera(300); await foto(p, 'inserir-lista', { x: 600, y: 50, width: 766, height: 300 });
      await p.click('.rb-lista [data-cmd="planilha.inserirCelulas"]'); await p.waitForSelector('.pl-jdeslocar'); await foto(p, 'inserir-janela');
      await p.click('[data-deslocar=baixo]'); await p.click('[data-deslocar-ok]'); await espera(400); await ir('H9'); await foto(p, 'inserir-resultado', GRADE);
      await ir('C7'); const cv = await p.locator('.pl-cv').boundingBox(); await p.mouse.click(cv.x + 30 + 80 * 2 + 30, cv.y + 24 + 22 * 6 + 10, { button: 'right' }); await p.waitForSelector('.pl-menu'); await espera(300);
      await p.locator('.pl-menu button:has-text("Inserir")').first().hover(); await espera(400); await foto(p, 'menu-inserir'); await p.keyboard.press('Escape'); await p.keyboard.press('Escape');
    } else {
      await ir('B3'); await p.click('.ribbon [data-menu-faixa=inserir]'); await espera(300); await foto(p, 'inserir-lista', { x: 600, y: 50, width: 766, height: 300 }); await p.keyboard.press('Escape');
    }
    await ctx.close();
  });
  await tentar('v199 ' + q, async () => {
    const { ctx, p, ir, aba, b } = await abrir();
    await aba('Fórmulas'); await b('formula.mostrarFormulas').click(); await espera(450); await ir('A1'); await foto(p, 'mostrar-formulas', { x: 0, y: 190, width: 1366, height: 200 }); await b('formula.mostrarFormulas').click(); await espera(300);
    await ir('D3'); await b('formula.avaliar').click(); await p.waitForSelector('.pl-javaliar'); if (q === 'depois') { await p.click('[data-av-avaliar]'); await p.click('[data-av-avaliar]'); } await foto(p, 'avaliar'); await p.keyboard.press('Escape'); await espera(250);
    await aba('Exibir'); await b('exibir.zoom').click(); await p.waitForSelector('.janela'); await foto(p, 'zoom-janela'); await p.keyboard.press('Escape'); await espera(250);
    if (q === 'depois') {
      await b('exibir.zoom').click(); await p.locator('[data-zoom-pers]').fill('400'); await p.click('[data-zoom-ok]'); await espera(500); await foto(p, 'zoom-400');
      await b('exibir.zoom').click(); await p.locator('[data-zoom-pers]').fill('25'); await p.click('[data-zoom-ok]'); await espera(500); await foto(p, 'zoom-25');
    }
    await ctx.close();
  });
  await tentar('v200 ' + q, async () => {
    const { ctx, p, ir, aba, b } = await abrir();
    await p.locator('[data-vista=pagina]').click(); await espera(700); await foto(p, 'layout-pagina');
    await p.keyboard.press('Escape'); await espera(300); if (q === 'depois') { await p.locator('[data-vista=normal]').click(); await espera(300); }
    await ir('F3'); await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa=orientacaoPl]'); await espera(250); await p.click('.rb-lista [data-cmd="formatar.orientacao|90"]'); await espera(300);
    await ir('F3'); await p.keyboard.type('Temperatura'); await p.keyboard.press('Enter'); await espera(300); await ir('H9'); await foto(p, 'girado-digitar', GRADE);
    if (q === 'depois') {
      await ir('B2'); await aba('Revisão'); await b('editar.comentar').click(); await p.waitForSelector('[data-com-texto]'); await p.locator('[data-com-texto]').fill('Conferir na balança 2'); await p.locator('[data-com-salvar]').click(); await espera(300);
      await p.locator('.pl-aba-nova').click(); await espera(500); await ir('C4'); await aba('Revisão'); await b('editar.comentar').click(); await p.waitForSelector('[data-com-texto]'); await p.locator('[data-com-texto]').fill('Comentário na outra aba'); await p.locator('[data-com-salvar]').click(); await espera(300);
      await ir('A1'); await b('revisao.comentarioProximo').click(); await espera(400); await b('revisao.comentarioProximo').click(); await espera(700); await foto(p, 'comentario-outra-aba');
    }
    await ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
