/* Vértice Docs v0.6.236: recolher Títulos na folha, como no Word (setinha, menu, folhas e impressão, Localizar, Word). Dados inventados (amostra-titulos.docx).
   Uso: node scripts/_rodar.mjs testar-recolher-titulos   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const CEL = process.env.CEL === '1', ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ctx = await nav.newContext({ viewport: CEL ? { width: 390, height: 844 } : { width: 1366, height: 900 }, hasTouch: CEL, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
let p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
const ouvir = (pg) => { pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::/.test(m.text())) erros.push(m.text()); }); };
ouvir(p);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'grok-v06230-'));
const SO = (process.env.SO || '').split(',').filter(Boolean);
const foto = async (nome) => { if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nome.split(' ')[0]}-${ok + falhas}.png` }).catch(() => {}); }; /* FOTOS=<pasta> guarda a tela no fim de cada caso */
const caso = async (nome, f) => { if (SO.length && !SO.some((x) => nome.startsWith(x))) return; try { const i = await f(); ok++; await foto(nome); console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await foto(nome); await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode() if sys.argv[2] in z.namelist() else "")', arq, nome);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(400); };
async function novo() { await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); }
async function salvar() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrir(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2200); await p.waitForSelector('.dc-texto');
}

const pilula = () => p.evaluate(() => (document.querySelector('.sb-doc, .statusbar, .status') || document.body).textContent.match(/P[áa]gina (\d+) de (\d+)/)?.slice(1, 3).join('/'));
const AM = new URL('../testes/amostras/amostra-titulos.docx', import.meta.url).pathname;
const vis = () => p.evaluate(() => [...document.querySelectorAll('.dc-area .dc-texto > *')].filter((e) => e.offsetHeight && !e.classList.contains('dc-vao')).map((e) => e.textContent.slice(0, 14)));
const seta = async (t) => { const h = p.locator('.dc-area .dc-texto > .dc-tit', { hasText: t }).first(); await h.scrollIntoViewIfNeeded(); await h.hover(); await h.locator('.dc-tit-seta').click(); await espera(500); };
const xmlDoc = async () => xmlDe(await salvar(), 'word/document.xml');
const folhas = async () => Number((await pilula()).split('/')[1]);
const naFolha = () => p.evaluate(() => { const f = [...document.querySelectorAll('.dc-area .dc-texto > *')].filter((e) => e.offsetHeight && !e.classList.contains('dc-vao')), papel = [...document.querySelectorAll('.dc-papel, .dc-folha-fundo, .dc-pagina')].map((e) => e.getBoundingClientRect()); return { n: papel.length, ruins: papel.length ? f.filter((e) => { const b = e.getBoundingClientRect(), y = b.bottom; return !papel.some((q) => y > q.top && y <= q.bottom + 1); }).length : -1 }; });
await novo(); await abrir(AM);
let cheio = 0;
await caso('1 abre com o "Recolhido por padrão" já recolhido; os outros abertos', async () => { const v = await vis(); certo(v.includes('Anexos') && !v.some((x) => /^Anexo \d/.test(x)) && v.some((x) => /^Aprovação 1/.test(x)) && v.some((x) => /^Coleta 1/.test(x)), v.join('|')); cheio = await folhas(); return `${cheio} folhas`; });
await caso('2 a setinha aparece ao passar o mouse e recolhe até o próximo título do mesmo nível, com a tabela junto', async () => {
  const h = p.locator('.dc-area .dc-texto > .dc-tit', { hasText: 'Procedimento' }).first(); await h.hover(); await espera(300); certo(Number(await h.locator('.dc-tit-seta').evaluate((e) => getComputedStyle(e).opacity)) > 0.9, 'setinha invisível'); await foto('mouse');
  await seta('Procedimento'); const v = await vis(); certo(!v.some((x) => /^(Procedimento \d|Coleta|Ponto|Entrega)/.test(x)) && v.includes('Procedimento') && v.includes('Anexos'), v.join('|')); const n = await folhas(); certo(n < cheio, `folhas ${cheio} -> ${n}`); return `de ${cheio} para ${n} folhas`; });
await caso('3 a impressão sai como na tela (o texto escondido não sai) e avisa', async () => {
  await p.evaluate(() => { window.print = () => { window.__imp = document.querySelector('.dc-imprimir').textContent; }; }); await aba('Arquivo'); await p.locator('.ribbon [data-cmd="arquivo.imprimir"]').first().click(); await espera(900); await p.locator('.janela .btn.primary').last().click({ timeout: 1500 }).catch(() => {}); await espera(900);
  const t = await p.evaluate(() => window.__imp || ''); certo(t && !/Coleta 1/.test(t) && /Aprovação 1/.test(t), t.slice(0, 200) || 'não imprimiu'); const a = await p.evaluate(() => [...document.querySelectorAll('.toast')].map((e) => e.textContent).join('|')); certo(/títulos recolhidos/.test(a), 'sem o aviso: ' + a); await p.evaluate(() => dispatchEvent(new Event('afterprint'))); await p.keyboard.press('Escape'); await aba('Página Inicial'); });
await caso('4 salvar como Word leva tudo (nada se perde) e só o "por padrão" vai marcado', async () => { const x = await xmlDoc(); certo(/Coleta 5\./.test(x) && /Entrega 6\./.test(x) && /Anexo 5\./.test(x) && (x.match(/<w15:collapsed/g) || []).length === 1, String((x.match(/<w15:collapsed/g) || []).length)); });
await caso('5 Localizar um trecho escondido abre os títulos dele', async () => {
  await p.locator('.dc-area .dc-texto > *').first().click(); await p.keyboard.press('Control+l'); await espera(500); let c = p.locator('.dc-busca input, [data-busca-doc] input, .dc-nav input[type=search], input[placeholder*="ocalizar"], input[placeholder*="esquisar"]').first(); await c.fill('Coleta 3'); await espera(700); await c.press('Enter'); await espera(700);
  const v = await vis(); certo(v.some((x) => /^Coleta 3/.test(x)), v.join('|')); await p.keyboard.press('Escape'); });
await caso('6 botão direito num título: Recolher Todos e Expandir Todos', async () => {
  const menuT = async (n) => { await p.locator('.dc-area .dc-texto > .dc-tit', { hasText: 'Objetivo' }).first().scrollIntoViewIfNeeded(); await p.locator('.dc-area .dc-texto > .dc-tit', { hasText: 'Objetivo' }).first().click({ button: 'right', position: { x: 30, y: 8 } }); await espera(400); await p.locator('.pl-menu button', { hasText: 'Expandir/Recolher' }).first().click(); await espera(300); await foto('menu'); await p.locator('.pl-menu button', { hasText: n }).last().click(); await espera(500); };
  await menuT('Recolher Todos'); let v = await vis(); certo(v.join() === 'Objetivo,Procedimento,Anexos,Aprovação', v.join('|')); certo(await folhas() === 1, 'folhas ' + await folhas()); await foto('todos'); await menuT('Expandir Todos'); v = await vis(); certo(v.length > 25 && v.some((x) => /^Anexo 5/.test(x)), String(v.length)); });
await caso('7 com o cursor no texto que some, ele vai para o título; escrever no título não abre nem estraga', async () => {
  await p.locator('.dc-area .dc-texto > *', { hasText: /^Coleta 2\./ }).first().click(); await seta('Procedimento'); await p.keyboard.type(' novo'); await espera(400); const v = await vis(); certo(v.includes('Procedimento n') && !v.some((x) => /^Coleta/.test(x)), v.join('|')); await p.keyboard.press('Control+z'); await espera(300); });
await caso('8 Enter no fim do título recolhido: o texto novo aparece (o título abre)', async () => { await p.locator('.dc-area .dc-texto > .dc-tit', { hasText: 'Procedimento' }).first().click(); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Linha nova'); await espera(400); const v = await vis(); certo(v.includes('Linha nova') && v.some((x) => /^Coleta 1/.test(x)), v.join('|')); await p.keyboard.press('Control+z'); await p.keyboard.press('Control+z'); await espera(300); });
await caso('9 na janela Parágrafo, marcar "Recolhido por padrão" recolhe na hora e grava', async () => { await p.locator('.dc-area .dc-texto > .dc-tit', { hasText: 'Objetivo' }).first().click(); await p.click('.ribbon [data-cmd="formatar.paragrafo"]').catch(() => p.keyboard.press('Alt+p')); await espera(600); await p.locator('.janela [data-campo="recolhido"]').check(); await p.locator('.janela .btn.primary').last().click(); await espera(600); const v = await vis(); certo(!v.some((x) => /^Objetivo 1/.test(x)), v.join('|')); const x = await xmlDoc(); certo((x.match(/<w15:collapsed/g) || []).length === 2, 'marcas ' + (x.match(/<w15:collapsed/g) || []).length); });
await caso('sem erro na página', async () => certo(!erros.length, erros.join(' | ')));
console.log(`testar-recolher-titulos: ${ok} ok, ${falhas} falha(s)`); await nav.close(); srv.fechar(); process.exit(falhas ? 1 : 0);
