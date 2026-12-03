/* Prints da página de aprovação da v0.6.110 (0.7.0f), só com dados inventados.
   Uso: node scripts/prints-aprovacao-v06110.mjs <endereço antes (v0.6.109)> <endereço depois> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const POP = new URL('../testes/amostras/pop-teste-documento.docx', import.meta.url).pathname;
mkdirSync(PASTA, { recursive: true });
const nav = await chromium.launch({ executablePath: CHROME });
const imagens = {};
const foto = async (p, nome, alvo) => { const arq = `${PASTA}/${nome}.png`; await (alvo ? p.locator(alvo).first().screenshot({ path: arq }) : p.screenshot({ path: arq })); imagens[nome] = 'data:image/png;base64,' + readFileSync(arq).toString('base64'); };
async function abrir(base) {
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  await p.goto(base + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  await p.keyboard.type('Laudo de teste da cloração da água'); await p.keyboard.press('Enter');
  await p.keyboard.type('Primeira segunda terceira quarta'); await p.waitForTimeout(600);
  return p;
}
const sel = (p, t) => p.evaluate((x) => { const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let n; while ((n = w.nextNode())) { const i = n.data.indexOf(x); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + x.length); getSelection().removeAllRanges(); getSelection().addRange(r); return; } } }, t);

/* antes */
let p = await abrir(ANTES);
await p.click('.tab:has-text("Arquivo")'); await p.waitForTimeout(300);
await foto(p, 'antes-arquivo', '.topbar');
await p.context().close();

/* depois */
p = await abrir(DEPOIS);
await p.click('.tab:has-text("Arquivo")'); await p.waitForTimeout(300);
await foto(p, 'depois-arquivo', '.topbar');
await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
await p.fill('[data-campo=titulo]', 'Laudo de cloração (teste)'); await p.fill('[data-campo=autor]', 'Pessoa de Teste');
await p.waitForTimeout(200);
await foto(p, 'depois-info', '.janela');
await p.click('[data-janela-ok]'); await p.waitForTimeout(300);
await p.click('.dc-texto');
await sel(p, 'Primeira'); await p.keyboard.press('Control+n'); await p.waitForTimeout(100);
await sel(p, 'terceira'); await p.keyboard.press('F4'); await p.waitForTimeout(200);
await sel(p, 'quarta'); await p.keyboard.press('Control+y'); await p.waitForTimeout(200);
await foto(p, 'depois-repetir', '.dc-folha');
await p.click('.tab:has-text("Arquivo")');
const [escolha] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
await escolha.setFiles(POP);
await p.waitForFunction(() => document.querySelectorAll('.dc-folha').length === 4, null, { timeout: 20000 });
await p.click('.tab:has-text("Arquivo")'); await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]'); await p.waitForTimeout(200);
await foto(p, 'depois-info-pop', '.janela');
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
await p.click('.ribbon [data-cmd="arquivo.fechar"]'); await p.waitForSelector('[data-novo=docx]'); await p.waitForTimeout(400);
await foto(p, 'depois-fechar');
/* celular */
const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
const pc = await cel.newPage();
await pc.goto(DEPOIS + '#/docx'); await pc.click('[data-novo=docx]'); await pc.waitForSelector('.dc-texto');
await pc.evaluate(() => { const b = [...document.querySelectorAll('[data-cmd="arquivo.informacoes"]')][0]; if (b) b.click(); });
const temBotao = await pc.$('[data-janela-info]');
if (!temBotao) { await pc.keyboard.press('Alt+q').catch(() => {}); }
await pc.waitForTimeout(300);
if (!(await pc.$('[data-janela-info]'))) { await pc.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'q', altKey: true }))); await pc.waitForTimeout(300); const i = await pc.$('.paleta input, [data-paleta] input'); if (i) { await i.fill('informações'); await pc.keyboard.press('Enter'); } }
await pc.waitForSelector('[data-janela-info]'); await pc.waitForTimeout(300);
await foto(pc, 'celular-info');
writeFileSync(`${PASTA}/imagens.json`, JSON.stringify(imagens));
await nav.close();
console.log('prints:', Object.keys(imagens).join(', '));
