/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.12 (v0.6.204 a v0.6.206, Documento igual ao Word, parte 2). Dados inventados.
   As mesmas cenas no antes (v0.6.203) e no depois. Uso: node scripts/prints-aprovacao-v06204-a-v06206.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)); } };

async function cenas(BASE, q) {
  const abrir = async (w, menu) => {
    const ctx = await nav.newContext({ viewport: { width: w, height: 860 }, reducedMotion: 'reduce' });
    if (menu) await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(700);
    await p.click('.dc-texto'); await p.keyboard.type('Relatório de inspeção do pomar'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 4, acerola orgânica.'); await p.waitForTimeout(300);
    const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await p.waitForTimeout(500); };
    const foto = async (nome, clip) => { await p.waitForTimeout(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
    const faixa = (nome) => foto(nome, { x: 0, y: 50, width: w, height: 160 });
    return { ctx, p, aba, foto, faixa };
  };
  await tentar('v204 ' + q, async () => {
    const a = await abrir(1600);
    for (const [t, n] of [['Inserir', 'inserir-1600'], ['Referências', 'referencias-1600'], ['Layout', 'layout-1600']]) { await a.aba(t); await a.faixa(n); }
    await a.ctx.close();
    const b = await abrir(1366, true);
    for (const [t, n] of [['Inserir', 'inserir-1366m'], ['Referências', 'referencias-1366m']]) { await b.aba(t); await b.faixa(n); }
    await b.ctx.close();
  });
  await tentar('v205 ' + q, async () => {
    const a = await abrir(1600);
    await a.aba('Revisão'); await a.faixa('revisao-1600');
    await a.aba('Exibir'); await a.faixa('exibir-1600');
    await a.p.click('.ribbon [data-cmd="exibir.regua"]'); await a.p.waitForTimeout(600); await a.p.mouse.move(5, 600); await a.foto('regua', { x: 0, y: 50, width: 1600, height: 330 });
    await a.ctx.close();
    const b = await abrir(1366, true); await b.aba('Exibir'); await b.faixa('exibir-1366m'); await b.ctx.close();
  });
  await tentar('v206 ' + q, async () => {
    const a = await abrir(1600);
    await a.aba('Design'); await a.faixa('design-1600');
    if (q === 'depois') {
      await a.p.click('[data-galeria=conjuntoEstilosDoc] [data-gal-conjunto="Linhas (Simples)"]'); await a.p.waitForTimeout(400);
      await a.p.click('.tabs .tab:has-text("Página Inicial")'); await a.p.waitForTimeout(300); await a.p.click('.dc-texto .dc-p'); await a.p.click('[data-galeria=estilosDoc] [data-gal-estilo="Título 1"]'); await a.p.waitForTimeout(500);
      await a.aba('Design'); await a.p.click('[data-galeria=conjuntoEstilosDoc] [data-gal-mais]'); await a.p.waitForTimeout(500); await a.foto('design-mais', { x: 180, y: 50, width: 900, height: 700 }); await a.p.keyboard.press('Escape');
      await a.p.click('[data-galeria=conjuntoEstilosDoc] [data-gal-mais]'); await a.p.click('.rb-lista [data-cmd="design.salvarConjunto"]'); await a.p.waitForSelector('.janela.pergunta'); await a.foto('design-salvar'); await a.p.keyboard.press('Escape');
    }
    await a.aba('Correspondências'); await a.faixa('correspondencias-1600');
    await a.ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
