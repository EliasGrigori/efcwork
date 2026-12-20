/* Vértice Docs v0.6.211 (0.8.14b): a janela Parágrafo como a do Word. Visualização nas duas abas, "Em" sempre ao lado do Especial
   (apagado sem Especial), Recolhido por padrão ao lado do Nível do tópico, Opções de caixa de texto (Ajuste apertado), Definir como
   Padrão (vai para o estilo Normal) e cabe sem rolar em 1366x768. Grava w15:collapsed e w:textboxTightWrap. Dados inventados.
   Falha na v0.6.210. Uso: node scripts/testar-paragrafo-janela-word-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'paragrafo-janela-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta, .ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(500); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.innerText.replace(/​/g, '').replace(/\n+$/, '')));
const estiloP = (texto, props) => p.evaluate(([t, props]) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; const c = getComputedStyle(el); return Object.fromEntries(props.map((k) => [k, c.getPropertyValue(k)])); }, [texto, props]);
async function noParagrafo(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, Math.max(0, u.data.length - 1)); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function escolherParagrafos(a, b) {
  await p.evaluate(([a, b]) => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; const x = ps.find((e) => e.textContent.includes(a)), y = ps.find((e) => e.textContent.includes(b)); const g = document.createRange(); g.setStart(x.firstChild.nodeType === 3 ? x.firstChild : x, 0); const tw = document.createTreeWalker(y, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) u = n; g.setEnd(u, u.data.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); document.querySelector('.dc-texto').focus(); }, [a, b]);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(200);
}

const janelaPar = async () => { await aba('Página Inicial'); await p.click('.rb-g[aria-label="Parágrafo"] .rb-lanca'); await p.waitForSelector('[data-janela-paragrafo]'); await espera(300); };
const okPar = async () => { await p.click('.janela:has([data-janela-paragrafo]) [data-janela-ok]'); await espera(500); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Resultado da inspeção'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 4 conferido pela equipe de qualidade.'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 5 sem pendências.'); await espera(300);

await caso('a Visualização aparece nas duas abas (Recuos e espaçamento; Quebras de linha e de página)', async () => {
  await noParagrafo('Resultado da inspeção'); await janelaPar();
  const a = await p.locator('[data-previa-paragrafo]').count(); await p.click('[data-aba-paragrafo="quebras"]'); await espera(200);
  const b = await p.locator('[data-previa-paragrafo]').count(); await p.click('[data-aba-paragrafo="recuos"]'); await espera(200);
  certo(a === 1 && b === 1, JSON.stringify({ a, b }));
});
await caso('a Visualização acompanha o Alinhamento (Centralizado põe a linha do parágrafo no meio)', async () => {
  await p.selectOption('[data-janela-paragrafo] [data-campo="alin"]', 'center'); await espera(200);
  const r = await p.evaluate(() => { const l = document.querySelector('[data-previa-paragrafo] [data-pp-linha="4"]'), c = l.parentElement.getBoundingClientRect(), b = l.getBoundingClientRect(); return { esq: b.left - c.left, dir: c.right - b.right }; });
  await p.selectOption('[data-janela-paragrafo] [data-campo="alin"]', 'left');
  certo(Math.abs(r.esq - r.dir) < 6 && r.esq > 10, JSON.stringify(r));
});
await caso('"Em" fica sempre ao lado do Especial: apagado com (nenhum), ligado com Primeira linha', async () => {
  const a = await p.$eval('[data-janela-paragrafo] [data-campo="por"]', (e) => e.disabled);
  await p.selectOption('[data-janela-paragrafo] [data-campo="especial"]', 'primeira'); await espera(150);
  const b = await p.$eval('[data-janela-paragrafo] [data-campo="por"]', (e) => e.disabled);
  const lado = await p.evaluate(() => { const x = document.querySelector('[data-janela-paragrafo] [data-campo="especial"]').getBoundingClientRect(), y = document.querySelector('[data-janela-paragrafo] [data-campo="por"]').getBoundingClientRect(); return Math.abs(x.top - y.top) < 30 && y.left > x.left; });
  await p.selectOption('[data-janela-paragrafo] [data-campo="especial"]', 'nenhum');
  certo(a === true && b === false && lado, JSON.stringify({ a, b, lado }));
});
await caso('Recolhido por padrão: apagado no Corpo de Texto, ligado com Nível 1', async () => {
  const a = await p.$eval('[data-campo="recolhido"]', (e) => e.disabled);
  await p.selectOption('[data-janela-paragrafo] [data-campo="nivelTopico"]', '0'); await espera(150);
  const b = await p.$eval('[data-campo="recolhido"]', (e) => e.disabled);
  await p.check('[data-campo="recolhido"]');
  certo(a === true && b === false, JSON.stringify({ a, b }));
});
await caso('Opções de caixa de texto: Ajuste apertado com Nenhum, Todas, Primeira e última linhas', async () => {
  await p.click('[data-aba-paragrafo="quebras"]'); await espera(200);
  const o = await p.$$eval('[data-janela-paragrafo] [data-campo="ajusteApertado"] option', (l) => l.map((x) => x.value));
  await p.selectOption('[data-janela-paragrafo] [data-campo="ajusteApertado"]', 'allLines');
  certo(o.includes('') && o.includes('allLines') && o.includes('firstAndLastLine'), o.join(','));
});
await caso('em 1366x768 a janela Parágrafo cabe sem rolar (as duas abas)', async () => {
  await p.setViewportSize({ width: 1366, height: 768 }); await espera(400);
  const m = () => p.evaluate(() => { const j = document.querySelector('.janela:has([data-janela-paragrafo])'), r = j.getBoundingClientRect(), c = j.querySelector('.janela-c'); return { topo: r.top, fim: r.bottom, rola: c ? c.scrollHeight > c.clientHeight + 2 : false }; });
  const a = await m(); await p.click('[data-aba-paragrafo="recuos"]'); await espera(200); const b = await m();
  await p.setViewportSize({ width: 1366, height: 900 });
  certo(a.topo >= 0 && a.fim <= 768 && !a.rola && b.fim <= 768 && !b.rola, JSON.stringify({ a, b }));
});
await caso('OK: o título ganha nível 1 e Salvar como Word grava w15:collapsed e w:textboxTightWrap', async () => {
  await okPar(); await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, 'paragrafo.docx'); await d.saveAs(arq);
  const x = xmlDe(arq, 'word/document.xml');
  const falta = [/<w:outlineLvl w:val="0"\/>/, /<w15:collapsed\b/, /<w:textboxTightWrap w:val="allLines"\/>/].filter((r) => !r.test(x)).map(String);
  certo(!falta.length, JSON.stringify(falta));
});
await caso('Definir como Padrão pergunta antes e muda o estilo Normal (todos os parágrafos Normais ganham o recuo)', async () => {
  await noParagrafo('Talhão 4'); await janelaPar();
  await p.fill('[data-janela-paragrafo] [data-campo="esq"]', '2'); await p.click('[data-paragrafo-padrao]'); await p.waitForSelector('[data-paragrafo-padrao-ok]'); await p.click('[data-paragrafo-padrao-ok]'); await espera(700);
  const r = await p.evaluate(() => [...document.querySelectorAll('.dc-texto > .dc-p')].map((e) => [e.textContent.slice(0, 9), parseFloat(getComputedStyle(e).marginLeft) + parseFloat(getComputedStyle(e).paddingLeft)]));
  const t4 = r.find((x) => x[0].startsWith('Talhão 4'))[1], t5 = r.find((x) => x[0].startsWith('Talhão 5'))[1];
  certo(t4 > 40 && Math.abs(t4 - t5) < 2, JSON.stringify(r));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
