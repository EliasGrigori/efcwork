/* Vértice Docs v0.6.210 (0.8.14a): a janela Fonte como a do Word. As três listas (Fonte, Estilo da fonte, Tamanho) com caixa em cima,
   Efeitos em duas colunas, Visualização, Definir como Padrão, Efeitos de Texto… numa janela própria e os Recursos OpenType na aba
   Avançado, gravados no .docx (w14). Cabe sem rolar em 1366x768. Dados inventados. Falha na v0.6.209.
   Uso: node scripts/testar-fonte-word-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'fonte-word-'));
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

const janelaFonte = async () => { await aba('Página Inicial'); await p.click('.rb-g[aria-label="Fonte"] .rb-lanca'); await p.waitForSelector('[data-janela-fonte]'); await espera(300); };
const ok_ = () => p.click('[data-janela-fonte] ~ * [data-janela-ok], .janela:has([data-janela-fonte]) [data-janela-ok]');

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Laudo da amostra de acerola'); await p.keyboard.press('Enter'); await p.keyboard.type('Lote 2026 com 1234 caixas'); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await espera(300);

await caso('as três listas do Word: Fonte, Estilo da fonte e Tamanho, cada uma com a caixa em cima', async () => {
  await janelaFonte();
  const r = await p.evaluate(() => ['fonte', 'estilo', 'pt'].map((k) => ({ k, campo: !!document.querySelector(`[data-janela-fonte] input[data-campo="${k}"]`), itens: document.querySelectorAll(`[data-lista="${k}"] [data-item]`).length })));
  const est = await p.$$eval('[data-lista="estilo"] [data-item]', (l) => l.map((x) => x.textContent));
  certo(r.every((x) => x.campo && x.itens >= 4) && est.join('|') === 'Normal|Itálico|Negrito|Negrito Itálico', JSON.stringify({ r, est }));
});
await caso('clicar Negrito Itálico e 14 na lista muda a caixa e a Visualização', async () => {
  await p.click('[data-lista="estilo"] [data-item="negritoItalico"]'); await p.click('[data-lista="pt"] [data-item="14"]'); await espera(200);
  const c = await p.$eval('[data-fonte-previa]', (e) => { const x = e.querySelector('span') || e; const s = getComputedStyle(x); return { w: s.fontWeight, i: s.fontStyle }; });
  const v = await p.$eval('input[data-campo="estilo"]', (e) => e.value), pt = await p.$eval('input[data-campo="pt"]', (e) => e.value);
  certo(v === 'Negrito Itálico' && pt === '14' && Number(c.w) >= 600 && c.i === 'italic', JSON.stringify({ v, pt, c }));
});
await caso('Efeitos em duas colunas e os botões Definir como Padrão e Efeitos de Texto… no rodapé', async () => {
  const col = await p.evaluate(() => { const a = document.querySelector('[data-janela-fonte] [data-campo="tachado"]').getBoundingClientRect(), b = document.querySelector('[data-janela-fonte] [data-campo="versalete"]').getBoundingClientRect(); return { mesmaLinha: Math.abs(a.top - b.top) < 6, direita: b.left > a.left + 60 }; });
  const bot = await p.$$eval('[data-fonte-padrao], [data-fonte-efeitos]', (l) => l.map((x) => x.textContent.trim()));
  certo(col.mesmaLinha && col.direita && bot.join('|') === 'Definir como Padrão|Efeitos de Texto…', JSON.stringify({ col, bot }));
});
await caso('Efeitos de Texto… abre a janela própria (Contorno, Sombra, Relevo, Baixo-relevo, Ênfase) e volta para a Fonte', async () => {
  await p.click('[data-fonte-efeitos]'); await p.waitForSelector('[data-janela-efeitos-texto]');
  const campos = await p.$$eval('[data-janela-efeitos-texto] [data-campo]', (l) => l.map((x) => x.getAttribute('data-campo')));
  await p.check('[data-janela-efeitos-texto] [data-campo="sombra"]'); await p.click('[data-efeitos-ok]'); await espera(300);
  const fonte = !!(await p.$('[data-janela-fonte]')), efeitos = !!(await p.$('[data-janela-efeitos-texto]'));
  certo(['contorno', 'relevo', 'sombra', 'baixoRelevo', 'enfase'].every((k) => campos.includes(k)) && fonte && !efeitos, JSON.stringify({ campos, fonte, efeitos }));
});
await caso('em 1366x768 a janela Fonte cabe na tela sem rolar (as duas abas)', async () => {
  await p.setViewportSize({ width: 1366, height: 768 }); await espera(400);
  const m = async () => p.evaluate(() => { const j = document.querySelector('.janela:has([data-janela-fonte])') || document.querySelector('[data-janela-fonte]').closest('.janela, [role=dialog]'); const r = j.getBoundingClientRect(); const c = j.querySelector('.janela-c'); return { topo: r.top, fim: r.bottom, rola: c ? c.scrollHeight > c.clientHeight + 2 : false }; });
  const a = await m(); await p.click('[data-aba-fonte="avancado"]'); await espera(200); const b = await m(); await p.click('[data-aba-fonte="fonte"]');
  await p.setViewportSize({ width: 1366, height: 900 });
  certo(a.topo >= 0 && a.fim <= 768 && !a.rola && b.fim <= 768 && !b.rola, JSON.stringify({ a, b }));
});
await caso('Avançado tem os Recursos OpenType (Ligaduras, Espaçamento e Formas de número, Conjuntos estilísticos, Alternativas Contextuais)', async () => {
  await p.click('[data-aba-fonte="avancado"]'); await espera(200);
  const cs = await p.$$eval('[data-opentype] [data-campo]', (l) => l.map((x) => x.getAttribute('data-campo')));
  certo(['lig', 'numEsp', 'numForma', 'conjEst', 'altCtx'].every((k) => cs.includes(k)), cs.join(','));
});
await caso('escolher Ligaduras Todas, números Tabulares e Estilo Antigo, conjunto 2 e OK muda o texto da folha', async () => {
  await p.selectOption('[data-campo="lig"]', 'all'); await p.selectOption('[data-campo="numEsp"]', 'tabular'); await p.selectOption('[data-campo="numForma"]', 'oldStyle');
  await p.selectOption('[data-campo="conjEst"]', '2'); await p.check('[data-campo="altCtx"]');
  await p.click('.janela:has([data-janela-fonte]) [data-janela-ok]'); await espera(500);
  const s = await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes('Lote 2026')); const sp = [...el.querySelectorAll('span')].find((x) => x.textContent.includes('1234')) || el; const c = getComputedStyle(sp); return { lig: c.fontVariantLigatures, num: c.fontVariantNumeric, ff: c.fontFeatureSettings }; });
  certo(/tabular-nums/.test(s.num) && /oldstyle-nums/.test(s.num) && /ss02/.test(s.ff), JSON.stringify(s));
});
let arq;
await caso('Salvar como Word grava w14:ligatures, w14:numForm, w14:numSpacing, w14:stylisticSets e w14:cntxtAlts', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'fonte.docx'); await d.saveAs(arq);
  const x = xmlDe(arq, 'word/document.xml');
  const falta = [/<w14:ligatures\b[^>]*w14:val="all"/, /<w14:numForm\b[^>]*w14:val="oldStyle"/, /<w14:numSpacing\b[^>]*w14:val="tabular"/, /<w14:stylisticSets[^>]*>[\s\S]*?w14:id="2"/, /<w14:cntxtAlts/].filter((r) => !r.test(x)).map(String);
  certo(!falta.length, JSON.stringify(falta));
});
await caso('Definir como Padrão pede confirmação e põe a fonte no estilo Normal', async () => {
  await aba('Página Inicial'); await p.click('.dc-texto .dc-p'); await janelaFonte();
  await p.fill('input[data-campo="fonte"]', 'Cambria'); await p.click('[data-fonte-padrao]'); await p.waitForSelector('[data-fonte-confirmar]'); await p.click('[data-fonte-padrao-ok]'); await espera(600);
  const f = await p.evaluate(() => getComputedStyle([...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes('Laudo'))).fontFamily);
  certo(/Cambria/i.test(f), f);
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
