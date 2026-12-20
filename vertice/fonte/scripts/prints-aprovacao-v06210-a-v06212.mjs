/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.14 (v0.6.210 a v0.6.212, Documento igual ao Word, parte 3). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06210-a-v06212.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 200)); } };
async function cenas(BASE, q) {
  const abrir = async (w = 1600, h = 900) => {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(700);
    await p.click('.dc-texto'); await p.keyboard.type('Inspeção do talhão 4'); await p.keyboard.press('Enter'); await p.keyboard.type('Lote 2026 com 1234 caixas conferidas.'); await p.keyboard.press('Enter'); await p.keyboard.type('Assinatura do responsável'); await p.waitForTimeout(300);
    const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await p.waitForTimeout(450); };
    const foto = async (nome, clip) => { await p.waitForTimeout(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
    const faixa = (nome) => foto(nome, { x: 0, y: 50, width: w, height: 160 });
    const arrastar = async (de, ate) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move((de.x + ate.x) / 2, (de.y + ate.y) / 2, { steps: 4 }); await p.mouse.move(ate.x, ate.y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500); };
    return { ctx, p, aba, foto, faixa, arrastar };
  };
  const janela = (p) => p.evaluate(() => { const j = document.querySelector('.janela'); if (!j) return null; const r = j.getBoundingClientRect(); return { x: Math.max(0, r.x - 8), y: Math.max(0, r.y - 8), width: Math.min(innerWidth - Math.max(0, r.x - 8), r.width + 16), height: Math.min(innerHeight - Math.max(0, r.y - 8), r.height + 16) }; });
  await tentar('v210 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await a.aba('Página Inicial'); await p.click('.rb-g[aria-label="Fonte"] .rb-lanca'); await p.waitForSelector('[data-janela-fonte]'); await p.waitForTimeout(500);
    await a.foto('fonte'); 
    await p.click('[data-aba-fonte="avancado"]').catch(() => p.click('.janela button:has-text("Avançado")')); await p.waitForTimeout(300); await a.foto('fonte-avancado');
    if (q === 'depois') {
      await p.click('[data-aba-fonte="fonte"]'); await p.click('[data-fonte-efeitos]'); await p.waitForSelector('[data-janela-efeitos-texto]'); await p.waitForTimeout(300); await a.foto('efeitos-texto');
    }
    await a.ctx.close();
  });
  await tentar('v211 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await a.aba('Página Inicial'); await p.click('.rb-g[aria-label="Parágrafo"] .rb-lanca'); await p.waitForSelector('[data-janela-paragrafo]'); await p.waitForTimeout(500);
    await a.foto('paragrafo');
    await p.click('[data-aba-paragrafo="quebras"]').catch(() => p.click('.janela button:has-text("Quebras de linha")')); await p.waitForTimeout(300); await a.foto('paragrafo-quebras');
    await a.ctx.close();
  });
  await tentar('v212 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await a.aba('Página Inicial'); await p.click('.rb-g[aria-label="Estilos"] .rb-lanca'); await p.waitForSelector('[data-painel-estilos]'); await p.waitForTimeout(700);
    await a.aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.navegacao"]'); await p.waitForSelector('[data-painel-navegacao]'); await p.waitForTimeout(600);
    await a.foto('paineis');
    const li = '[data-painel-estilos] li[data-estilo="Ttulo1"], [data-painel-estilos] li[data-estilo]:nth-child(3)';
    await p.hover(li); await p.waitForTimeout(250); await p.click(`${li} [data-estilo-menu]`).catch(() => p.click('[data-painel-estilos] [data-estilo-menu]'));
    await p.waitForTimeout(300); await a.foto('estilos-menu', { x: 1366 - 420, y: 190, width: 420, height: 578 });
    if (q === 'depois') {
      await p.keyboard.press('Escape'); await p.mouse.click(700, 500); await p.click('[data-estilos-opcoes]'); await p.waitForTimeout(300);
      await a.foto('estilos-opcoes', { x: 1366 - 420, y: 190, width: 420, height: 578 });
    }
    await a.ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
