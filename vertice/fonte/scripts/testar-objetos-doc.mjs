/* Vértice Docs v0.6.135 (0.7.3e): Selecionar Objetos, Painel de Seleção, Alinhar e Agrupar, como no Word (W132, W229, W230, W231):
   Ctrl + clique escolhe várias, o laço escolhe várias, Alinhar (às formas, à margem), Distribuir, Agrupar e Desagrupar no mesmo lugar,
   o grupo no Word salvo (wpg:wgp, python-docx e LibreOffice), o Painel (nome, ocultar, mostrar todos) e a imagem atrás do texto.
   Falha na v0.6.134 (não havia). Uso: node scripts/testar-objetos-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'objetos-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(800); };
const caixa = (prst) => p.$eval(`.dc-texto .dc-forma[data-forma="${prst}"]`, (d) => { const r = d.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
async function desenhar(prst, x0, y0, x1, y1) {
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(700); await p.click(`[data-forma-gal="${prst}"]`); await espera(200);
  await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move(x1, y1, { steps: 4 }); await p.mouse.up(); await espera(700);
}
const clicar = async (prst, mod) => { const c = await caixa(prst); if (mod) await p.keyboard.down(mod); await p.mouse.click(c.cx, c.cy); if (mod) await p.keyboard.up(mod); await espera(350); };
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `o${Date.now()}.docx`); await d.saveAs(arq); return arq;
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
for (let i = 0; i < 6; i++) { await p.keyboard.type('Registro da inspeção do galpão: piso limpo, ralos tampados e lixeiras com tampa. '); await p.keyboard.press('Enter'); }
const F = await p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top }; });
await desenhar('rect', F.x + 120, F.y + 300, F.x + 200, F.y + 350);
await desenhar('ellipse', F.x + 260, F.y + 330, F.x + 330, F.y + 390);
await desenhar('triangle', F.x + 460, F.y + 280, F.x + 520, F.y + 340);

await caso('Página Inicial › Selecionar tem Selecionar Tudo, Selecionar Objetos e Painel de Seleção', async () => {
  await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await espera(250);
  const r = await p.$$eval('.rb-lista [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  await p.keyboard.press('Escape');
  certo(r.includes('editar.selecionarTudo') && r.includes('editar.selecionarObjetos') && r.includes('objetos.painel'), JSON.stringify(r));
});

await caso('Ctrl + clique escolhe várias formas (as três ficam marcadas)', async () => {
  await clicar('rect'); await clicar('ellipse', 'Control'); await clicar('triangle', 'Shift');
  const n = await p.$$eval('.dc-texto .dc-multi', (l) => l.length);
  certo(n === 3, 'marcadas: ' + n);
});

await caso('Alinhar Parte Superior (as escolhidas umas com as outras): os topos ficam iguais', async () => {
  await aba('Formato da Forma'); await menuItem('alinharObjDoc', 'objetos.alinhar|topo');
  const t = [await caixa('rect'), await caixa('ellipse'), await caixa('triangle')].map((c) => Math.round(c.t));
  certo(Math.max(...t) - Math.min(...t) <= 1, JSON.stringify(t));
});

await caso('Distribuir Horizontalmente: o espaço entre as três fica igual', async () => {
  await clicar('rect'); await clicar('ellipse', 'Control'); await clicar('triangle', 'Control');
  await aba('Formato da Forma'); await menuItem('alinharObjDoc', 'objetos.alinhar|distH');
  const [a, b, c] = [await caixa('rect'), await caixa('ellipse'), await caixa('triangle')];
  const v1 = b.l - a.r, v2 = c.l - b.r;
  certo(Math.abs(v1 - v2) <= 1.5, JSON.stringify({ v1, v2 }));
});

await caso('Agrupar: as três viram um grupo no mesmo lugar (wpg:wgp com as três dentro)', async () => {
  const antes = [await caixa('rect'), await caixa('ellipse'), await caixa('triangle')];
  await clicar('rect'); await clicar('ellipse', 'Control'); await clicar('triangle', 'Control');
  await aba('Formato da Forma'); await menuItem('agruparObjDoc', 'objetos.agrupar|agrupar');
  const g = await p.$$eval('.dc-texto .dc-forma[data-forma="grupo"]', (l) => l.length);
  const depois = [await caixa('rect'), await caixa('ellipse'), await caixa('triangle')];
  const mudou = antes.map((c, i) => Math.round(Math.hypot(c.cx - depois[i].cx, c.cy - depois[i].cy) * 10) / 10);
  const b = await p.$eval('.dc-texto .dc-img-sel.sel', (c) => c.closest('[data-bruto]').getAttribute('data-bruto')).catch(() => '');
  certo(g === 1 && mudou.every((d) => d <= 2) && (b.match(/<wps:wsp>/g) || []).length === 3 && /<wpg:wgp>/.test(b) && /Requires="wpg"/.test(b), JSON.stringify({ g, mudou }));
});

await caso('arrastar o grupo leva as três juntas', async () => {
  const a = await caixa('ellipse'), g = await p.$eval('.dc-texto .dc-forma[data-forma="grupo"]', (d) => { const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.click(g.x, g.y); await espera(300);
  await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x + 40, g.y + 30, { steps: 5 }); await p.mouse.up(); await espera(700);
  const d = await caixa('ellipse');
  certo(Math.abs(d.cx - a.cx - 40) <= 3 && Math.abs(d.cy - a.cy - 30) <= 3, JSON.stringify({ dx: d.cx - a.cx, dy: d.cy - a.cy }));
});

let arq;
await caso('o Word salvo: o grupo em mc:AlternateContent (wpg), o python-docx abre e o LibreOffice desenha as três', async () => {
  arq = await salvarWord();
  const x = py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode('utf8'))`, arq);
  const r = py(`import sys,docx
d=docx.Document(sys.argv[1]); print(len(d.paragraphs))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq.replace(/\.docx$/, '.pdf');
  const n = py(`import sys,pdfplumber
pg=pdfplumber.open(sys.argv[1]).pages[0]; print(len(pg.curves)+len(pg.rects)+len(pg.lines))`, pdf);
  certo(/<wpg:wgp><wpg:cNvGrpSpPr\/><wpg:grpSpPr><a:xfrm><a:off x="0" y="0"\/><a:ext [^>]*\/><a:chOff x="0" y="0"\/><a:chExt [^>]*\/><\/a:xfrm><\/wpg:grpSpPr><wps:wsp>/.test(x) && Number(r) >= 6 && statSync(pdf).size > 1000 && Number(n) >= 3, JSON.stringify({ r, desenhos: n }));
});

await caso('Desagrupar: as três voltam a ser formas soltas, no mesmo lugar', async () => {
  const antes = [await caixa('rect'), await caixa('ellipse')];
  const g = await p.$eval('.dc-texto .dc-forma[data-forma="grupo"]', (d) => { const r = d.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.click(g.x, g.y); await espera(300);
  await aba('Formato da Forma'); await menuItem('agruparObjDoc', 'objetos.agrupar|desagrupar');
  const n = await p.$$eval('.dc-texto .dc-forma', (l) => l.map((d) => d.dataset.forma));
  const depois = [await caixa('rect'), await caixa('ellipse')];
  const mudou = antes.map((c, i) => Math.round(Math.hypot(c.cx - depois[i].cx, c.cy - depois[i].cy)));
  certo(!n.includes('grupo') && n.length === 3 && mudou.every((d) => d <= 2), JSON.stringify({ n, mudou }));
});

await caso('Selecionar Objetos: o laço em volta de duas escolhe as duas; Esc sai do modo', async () => {
  await aba('Página Inicial'); await menuItem('selecionarDoc', 'editar.selecionarObjetos');
  const modo = !!(await p.$('.dc-papel.dc-sel-objetos'));
  const a = await caixa('rect'), b = await caixa('ellipse');
  await p.mouse.move(Math.min(a.l, b.l) - 10, Math.min(a.t, b.t) - 10); await p.mouse.down(); await p.mouse.move(Math.max(a.r, b.r) + 10, Math.max(a.b, b.b) + 10, { steps: 5 }); await p.mouse.up(); await espera(400);
  const n = await p.$$eval('.dc-texto .dc-multi', (l) => l.length);
  await p.keyboard.press('Escape'); await espera(200);
  const saiu = !(await p.$('.dc-papel.dc-sel-objetos'));
  certo(modo && n === 2 && saiu, JSON.stringify({ modo, n, saiu }));
});

await caso('Alinhar à Margem com uma só: Centralizar põe o centro dela no meio da margem', async () => {
  await clicar('triangle'); await aba('Formato da Forma');
  await menuItem('alinharObjDoc', 'objetos.alinhar|ref:margem'); await menuItem('alinharObjDoc', 'objetos.alinhar|centro');
  const t = await caixa('triangle'), fo = await p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { l: r.left, w: r.width }; });
  const k = fo.w / 595.3, meio = fo.l + (85.05 + 425.2 / 2) * k;
  certo(Math.abs(t.cx - meio) <= 2, JSON.stringify({ cx: t.cx, meio }));
});

await caso('Painel de Seleção: lista as três com nome; clicar escolhe; o olho oculta (hidden="1") e Mostrar Todos volta', async () => {
  await aba('Página Inicial'); await menuItem('selecionarDoc', 'objetos.painel');
  await p.waitForSelector('[data-painel-selecao] li'); await espera(400);
  const nomes = await p.$$eval('[data-painel-selecao] li', (l) => l.map((x) => x.getAttribute('data-ps-item')));
  await p.click('[data-painel-selecao] li >> nth=0 >> .dc-ps-nome'); await espera(300);
  const escolhida = await p.$$eval('.dc-texto .dc-img-sel.sel', (l) => l.length);
  await p.click('[data-painel-selecao] li >> nth=0 >> [data-ps-olho]'); await espera(1200);
  const visiveis = await p.$$eval('.dc-texto .dc-forma', (l) => l.length);
  await p.click('[data-painel-selecao] [data-ps="mostrar"]'); await espera(1200);
  const voltou = await p.$$eval('.dc-texto .dc-forma', (l) => l.length);
  certo(nomes.length === 3 && nomes.every((x) => /Forma \d+/.test(x)) && escolhida === 1 && visiveis === 2 && voltou === 3, JSON.stringify({ nomes, escolhida, visiveis, voltou }));
});

await caso('Painel de Seleção: duplo clique renomeia (wp:docPr name)', async () => {
  await p.dblclick('[data-painel-selecao] li >> nth=0 >> .dc-ps-nome'); await espera(200);
  await p.fill('[data-painel-selecao] input', 'Seta do fluxo'); await p.keyboard.press('Enter'); await espera(1300);
  const nomes = await p.$$eval('[data-painel-selecao] li', (l) => l.map((x) => x.getAttribute('data-ps-item')));
  await p.click('[data-painel-selecao] header button'); await espera(200);
  certo(nomes.includes('Seta do fluxo'), JSON.stringify(nomes));
});

await caso('Selecionar Objetos escolhe a imagem Atrás do Texto mesmo com letra por cima', async () => {
  await clicar('rect'); await aba('Formato da Forma'); await menuItem('quebraImgDoc', 'imagemDoc.quebra|atras');
  await aba('Página Inicial'); await menuItem('selecionarDoc', 'editar.selecionarObjetos');
  await p.click('.dc-texto'); await espera(200);
  await aba('Página Inicial'); await menuItem('selecionarDoc', 'editar.selecionarObjetos');
  const c = await caixa('rect'); await p.mouse.click(c.cx, c.cy); await espera(400);
  const ok2 = await p.$eval('.dc-texto .dc-img-sel.sel', (x) => !!x.querySelector('.dc-forma[data-forma="rect"]')).catch(() => false);
  await p.keyboard.press('Escape');
  certo(ok2, 'não escolheu');
});

await caso('reabrir o Word com o grupo: as formas de dentro aparecem', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await p.waitForSelector('.dc-texto'); await espera(1800);
  const r = await p.$$eval('.dc-texto .dc-forma[data-forma="grupo"] .dc-forma', (l) => l.map((d) => d.dataset.forma));
  certo(r.length === 3 && r.includes('ellipse'), JSON.stringify(r));
});

await caso('celular 390 px: o Painel de Seleção abre embaixo, com botões de 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(12000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto'); await q.keyboard.type('Inspeção do galpão.');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Página Inicial")');
  await q.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
  await q.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await q.click('.rb-lista [data-cmd="objetos.painel"]'); await q.waitForTimeout(600);
  const r = await q.$eval('[data-painel-selecao]', (x) => { const b = x.querySelector('button').getBoundingClientRect(), r2 = x.getBoundingClientRect(); return { h: Math.round(b.height), embaixo: Math.round(innerHeight - r2.bottom) }; }).catch(() => null);
  await c.close();
  certo(r && r.h >= 44 && r.embaixo <= 60, JSON.stringify(r)); /* logo acima da barra de status */
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências dos Objetos passaram.`);
process.exit(falhas ? 1 : 0);
