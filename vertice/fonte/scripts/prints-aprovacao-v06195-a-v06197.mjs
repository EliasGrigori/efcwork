/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.9 (v0.6.195 a v0.6.197, PC igual ao Excel, parte 2). Dados inventados.
   As mesmas cenas no antes (v0.6.194) e no depois. Uso: node scripts/prints-aprovacao-v06195-a-v06197.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)); } };
const FAIXA = { x: 0, y: 50, width: 1366, height: 150 };
const TELA = { x: 0, y: 50, width: 1366, height: 520 };

async function cenas(BASE, q) {
  const foto = async (p, nome, clip) => { await espera(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
  const r = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
  const p = r.page;
  await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
  const ir = async (x) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(x); await p.locator('.pl-nome').press('Enter'); await espera(300); };
  const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(350); };
  const b = (id) => p.locator(`.ribbon [data-cmd="${id}"]`).first();
  await ir('A1');
  for (const l of [['Lote', 'Peso (kg)', 'Caixas', 'Total'], ['L-01', '12,5', '4', '=B2*C2'], ['L-02', '9,8', '3', '=B3*C3'], ['L-03', '14', '5', '=B4*C4'], ['Soma', '=SOMA(B2:B4)', '=SOMA(C2:C4)', '=SOMA(D2:D4)']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }

  for (const [n, k] of [['Inserir', 'inserir'], ['Layout da Página', 'layout'], ['Fórmulas', 'formulas'], ['Dados', 'dados'], ['Revisão', 'revisao'], ['Exibir', 'exibir']]) await tentar(k, async () => { await aba(n); await foto(p, 'faixa-' + k, FAIXA); });

  await tentar('girado ' + q, async () => {
    await ir('F3'); await p.keyboard.type('Temperatura'); await p.keyboard.press('Enter'); await ir('F3'); await aba('Página Inicial');
    await p.locator('.ribbon [data-menu-faixa=orientacaoPl]').click(); await espera(250); await p.locator('[data-cmd="formatar.orientacao|90"]').click(); await espera(300);
    await ir('H9'); await foto(p, 'girado', { x: 0, y: 190, width: 760, height: 260 });
    await p.locator('.pl-cv').click({ position: { x: 900, y: 450 } }); await p.keyboard.press('Control+z'); await espera(300);
  });
  if (q === 'depois') {
    await tentar('inserir', async () => {
      await aba('Inserir'); await ir('B7'); await p.locator('.ribbon [data-menu-faixa=simboloPl]').click(); await espera(350); await foto(p, 'simbolo', TELA); await p.keyboard.press('Escape'); await espera(200);
      await b('inserir.caixaTexto').click(); await p.waitForSelector('.janela'); await espera(300); await foto(p, 'caixa-texto'); await p.keyboard.press('Escape'); await espera(250);
    });
    await tentar('layout', async () => {
      await aba('Layout da Página'); await p.locator('[data-cx=larguraPag]').click(); await espera(300); await foto(p, 'largura-lista', TELA); await p.keyboard.press('Escape'); await espera(200);
      await b('exibir.titulos').click(); await espera(400); await foto(p, 'sem-titulos', { x: 0, y: 50, width: 900, height: 330 }); await b('exibir.titulos').click(); await espera(300);
    });
    await tentar('formulas', async () => {
      await aba('Fórmulas'); await ir('D5'); await b('formula.rastrearPrecedentes').click(); await espera(300);
      await ir('B2'); await b('formula.rastrearDependentes').click(); await espera(300); await ir('H9');
      await foto(p, 'setas', { x: 0, y: 50, width: 900, height: 330 }); await b('formula.removerSetas').click(); await espera(200);
      await b('formula.mostrarFormulas').click(); await espera(400); await foto(p, 'mostrar-formulas', { x: 0, y: 50, width: 900, height: 330 }); await b('formula.mostrarFormulas').click(); await espera(300);
      await ir('D3'); await b('formula.avaliar').click(); await p.waitForSelector('[data-av-valores]'); await foto(p, 'avaliar'); await p.keyboard.press('Escape'); await espera(250);
      await aba('Dados'); await p.locator('[data-menu-faixa=validacaoPl]').click(); await espera(300); await foto(p, 'validacao-lista', TELA); await p.keyboard.press('Escape'); await espera(200);
    });
    await tentar('revisao', async () => {
      await ir('B3'); await aba('Revisão'); await b('editar.comentar').click(); await p.waitForSelector('[data-com-texto]'); await p.locator('[data-com-texto]').fill('Conferir o peso na balança 2'); await p.locator('[data-com-salvar]').click(); await espera(300);
      await ir('A1'); await b('revisao.comentarioProximo').click(); await espera(500); await foto(p, 'proximo-comentario', { x: 0, y: 50, width: 900, height: 330 });
      await b('revisao.estatisticas').click(); await p.waitForSelector('.pl-jestat'); await foto(p, 'estatisticas'); await p.keyboard.press('Escape'); await espera(250);
    });
    await tentar('exibir', async () => {
      await aba('Exibir'); await ir('A1:D5'); await b('exibir.zoomSelecao').click(); await espera(600); await foto(p, 'zoom-selecao'); await b('exibir.zoom100').click(); await espera(300);
      await b('exibir.vistaQuebra').click(); await espera(600); await foto(p, 'vista-quebra'); await b('exibir.vistaNormal').click(); await espera(300);
    });
  }
  await r.ctx.close();
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
