/* Vértice Docs v0.6.159 (0.7.8a): Exibir como no Word: Painel de Navegação (Títulos com recolher e arrastar, Páginas, pesquisa e
   Resultados), Régua (recuo da primeira linha, tabulação, margem), Linhas de Grade, Várias Páginas, Lado a Lado, Layout da Web,
   Rascunho, Foco e Modo de Leitura (telas com as setas, Sépia, Inverso, Largura da Coluna, Layout de Papel). Falha na v0.6.158.
   Dados inventados. Uso: node scripts/testar-exibir-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'exibir-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const exibir = async (cmd) => { await aba('Exibir'); await p.click(`.ribbon [data-cmd="${cmd}"]`); await espera(900); };
const pagina = () => p.$eval('.foot', (f) => Number((/Página (\d+)/.exec(f.textContent) || [])[1] || 0));
const ordem = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.textContent).filter((t) => t.length < 20));
const T = 'A recepção confere o lote, a temperatura e o lacre de cada carga antes de liberar a descarga para a câmara fria. ';
async function noParagrafo(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent === t || e.textContent.startsWith(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); return { x: q.left + 30, y: q.top + Math.min(q.height / 2, 9) }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await espera(150);
}
const pPrDe = (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.startsWith(t)); const v = el && el.pmViewDesc; return v && v.node ? v.node.attrs.pPr || '' : ''; }, t);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
const PARTES = [['Objetivo', 4], ['Escopo', 4], ['Procedimento', 9], ['Registros', 6], ['Anexos', 6]];
for (const [h, n] of PARTES) { await p.keyboard.type(h); await p.keyboard.press('Enter'); for (let i = 0; i < n; i++) { await p.keyboard.type(n === 9 && i === 4 ? 'O lacre rompido bloqueia o lote. ' + T : T.repeat(5)); await p.keyboard.press('Enter'); } }
await espera(500);
for (const [h] of PARTES) { await noParagrafo(h); await p.keyboard.press(h === 'Escopo' ? 'Control+Alt+2' : 'Control+Alt+1'); await espera(150); }
await espera(600);

await caso('a aba Exibir tem os grupos do Word: Modos de Exibição, Imersivo, Movimento de Página, Mostrar (Régua, Linhas de Grade, Painel de Navegação) e Zoom com Várias Páginas', async () => {
  await aba('Exibir');
  const cmds = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((x) => x.getAttribute('data-cmd'))), grupos = await p.$$eval('.ribbon .rb-g[aria-label]', (l) => l.map((x) => x.getAttribute('aria-label')));
  certo(['exibir.leitura', 'exibir.impressao', 'exibir.web', 'exibir.rascunho', 'exibir.foco', 'exibir.vertical', 'exibir.ladoALado', 'exibir.regua', 'exibir.grade', 'exibir.navegacao', 'exibir.variasPaginas', 'exibir.umaPagina', 'exibir.larguraPagina'].every((x) => cmds.includes(x)) && ['Modos de Exibição', 'Imersivo', 'Movimento de Página', 'Mostrar', 'Zoom'].every((g) => grupos.some((y) => y.includes(g))), JSON.stringify(grupos));
});

await caso('Painel de Navegação: os Títulos na árvore (Escopo dentro de Objetivo); clicar vai ao Título; a setinha recolhe', async () => {
  await exibir('exibir.navegacao'); await p.waitForSelector('[data-painel-navegacao]');
  const t = await p.$$eval('[data-nav-titulos] li[data-nav-titulo]', (l) => l.map((x) => x.getAttribute('data-nav-titulo') + ':' + x.textContent.trim()));
  await p.click('[data-nav-titulos] li:has-text("Anexos") .dc-nv-ir'); await espera(700);
  const pg = await pagina(), sel = await p.evaluate(() => getSelection().anchorNode && getSelection().anchorNode.textContent);
  await p.click('[data-nav-titulos] li:has-text("Objetivo") [data-nav-recolher]'); await espera(300);
  const depois = await p.$$eval('[data-nav-titulos] li[data-nav-titulo]', (l) => l.map((x) => x.textContent.trim()));
  await p.click('[data-nav-titulos] li:has-text("Objetivo") [data-nav-recolher]'); await espera(200);
  certo(t.join() === '1:Objetivo,2:Escopo,1:Procedimento,1:Registros,1:Anexos' && pg >= 3 && /Anexos/.test(sel || '') && !depois.includes('Escopo') && depois.length === 4, JSON.stringify({ t, pg, sel, depois }));
});

await caso('arrastar o Título Registros para cima de Objetivo leva junto o texto de baixo dele', async () => {
  await p.locator('[data-nav-titulos] li:has-text("Registros")').dragTo(p.locator('[data-nav-titulos] li:has-text("Objetivo")')); await espera(900);
  const o = await ordem(), nav2 = await p.$$eval('[data-nav-titulos] li[data-nav-titulo]', (l) => l.map((x) => x.textContent.trim()));
  certo(o[0] === 'Registros' && o.indexOf('Objetivo') > 0 && nav2[0] === 'Registros', JSON.stringify({ o, nav2 }));
  await p.keyboard.press('Control+z'); await espera(600);
});

await caso('pesquisar no painel: "lacre rompido" marca no texto e a aba Resultados mostra o trecho com o achado', async () => {
  await p.fill('[data-nav-busca]', 'lacre rompido'); await espera(900);
  const total = await p.textContent('[data-nav-total]'), marcados = await p.$$eval('.dc-texto .dc-achado', (l) => l.length), aba2 = await p.getAttribute('[data-nav-aba="resultados"]', 'aria-selected');
  const res = await p.$$eval('[data-nav-resultados] li', (l) => l.map((x) => x.innerText));
  await p.fill('[data-nav-busca]', ''); await espera(500);
  certo(/1 resultado/.test(total) && marcados >= 1 && aba2 === 'true' && res.length === 1 && /O lacre rompido bloqueia/.test(res[0]), JSON.stringify({ total, marcados, res }));
});

await caso('aba Páginas: uma miniatura por folha; clicar na 2ª leva o cursor para a página 2', async () => {
  await p.click('[data-nav-aba="paginas"]'); await espera(1200);
  const n = await p.$$eval('[data-nav-paginas] [data-nav-pagina]', (l) => l.length), folhas = await p.$$eval('.dc-folha', (l) => l.length);
  await p.click('[data-nav-paginas] [data-nav-pagina="2"]'); await espera(900);
  certo(n === folhas && n >= 4 && (await pagina()) === 2, JSON.stringify({ n, folhas, pg: await pagina() }));
  await p.click('[data-nav-aba="titulos"]');
});

await caso('o Painel fica aberto ao voltar (guardado no aparelho) e fecha pelo X', async () => {
  const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-exibir-doc') || '{}').nav);
  await p.click('[data-nav-fechar]'); await espera(400);
  certo(guardado === true && !(await p.$('[data-painel-navegacao]')), String(guardado));
});

await caso('Régua: marcadores do parágrafo; arrastar a Primeira Linha 1,25 cm para a direita grava w:firstLine', async () => {
  await exibir('exibir.regua'); await p.waitForSelector('[data-regua="h"]');
  await noParagrafo('A recepção confere'); await espera(500);
  const mk = await p.$eval('[data-marca="primeira"]', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const cm = await p.evaluate(() => { const f = document.querySelector('.dc-folha'); const r = f.getBoundingClientRect(); return (r.width / f.offsetWidth) * (4 / 3) * (72 / 2.54); });
  await p.mouse.move(mk.x, mk.y); await p.mouse.down(); await p.mouse.move(mk.x + cm * 0.6, mk.y, { steps: 3 }); await p.mouse.move(mk.x + cm * 1.25, mk.y, { steps: 3 }); await p.mouse.up(); await espera(800);
  const pPr = await pPrDe('A recepção confere'), vert = !!(await p.$('[data-regua="v"]'));
  certo(/<w:ind [^>]*w:firstLine="709"/.test(pPr) && vert, pPr.slice(0, 200));
});

await caso('Régua: clicar põe uma Tabulação Esquerda (o canto troca o tipo para Centralizada); arrastar para fora tira', async () => {
  await noParagrafo('A recepção confere'); await espera(300);
  await p.click('.dc-rg-canto'); const tipo = await p.getAttribute('.dc-rg-canto', 'data-regua-tipo');
  const r = await p.$eval('[data-regua="h"]', (e) => { const b = e.getBoundingClientRect(); const f = document.querySelector('.dc-folha'); const k = (b.width / f.offsetWidth) * (4 / 3); return { x: b.left, y: b.top + 10, k }; });
  const esqPx = await p.$eval('[data-marca="esquerdo"]', (e) => e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2);
  await p.mouse.click(esqPx + r.k * (72 / 2.54) * 5, r.y); await espera(800);
  const pPr = await pPrDe('A recepção confere'), marca = await p.$$eval('[data-marca="tab"]', (l) => l.map((x) => x.className));
  const t = await p.$eval('[data-marca="tab"]', (e) => { const q = e.getBoundingClientRect(); return { x: q.left + 3, y: q.top + 3 }; });
  await p.mouse.move(t.x, t.y); await p.mouse.down(); await p.mouse.move(t.x, t.y + 30, { steps: 3 }); await p.mouse.move(t.x, t.y + 60, { steps: 3 }); await p.mouse.up(); await espera(800);
  const pPr2 = await pPrDe('A recepção confere');
  await p.click('.dc-rg-canto'); await p.click('.dc-rg-canto'); await p.click('.dc-rg-canto');
  certo(tipo === 'center' && /<w:tab w:val="center" w:pos="2835"\/>/.test(pPr) && marca.some((c) => /center/.test(c)) && !/<w:tabs>/.test(pPr2), JSON.stringify({ tipo, pPr: (/<w:tabs>[\s\S]*?<\/w:tabs>/.exec(pPr) || [''])[0], pPr2: pPr2.slice(0, 160) }));
});

await caso('Linhas de Grade: as linhas aparecem em todas as folhas e saem ao desligar', async () => {
  await exibir('exibir.grade');
  const n = await p.$$eval('.dc-grade-folha', (l) => l.length), folhas = await p.$$eval('.dc-folha', (l) => l.length), fundo = await p.$eval('.dc-grade-folha', (e) => e.style.backgroundImage);
  const lig = await p.getAttribute('.ribbon [data-cmd="exibir.grade"]', 'aria-pressed').catch(() => null);
  await exibir('exibir.grade');
  certo(n === folhas && /repeating-linear-gradient/.test(fundo) && !(await p.$('.dc-grade-folha')), JSON.stringify({ n, folhas, lig }));
  await exibir('exibir.regua');
});

await caso('Várias Páginas: as folhas inteiras uma ao lado da outra; dois cliques na 3ª voltam ao Layout de Impressão na página 3', async () => {
  await exibir('exibir.variasPaginas'); await p.waitForSelector('[data-vista-paginas="varias"] .dc-vp-folha');
  const n = await p.$$eval('.dc-vp-folha', (l) => l.length), tops = await p.$$eval('.dc-vp-folha', (l) => l.slice(0, 2).map((x) => Math.round(x.getBoundingClientRect().top)));
  await p.dblclick('.dc-vp-folha[data-pagina="3"]'); await espera(1200);
  certo(n >= 4 && tops[0] === tops[1] && !(await p.$('[data-vista-paginas]')) && (await pagina()) === 3, JSON.stringify({ n, tops, pg: await pagina() }));
});

await caso('Lado a Lado: de duas em duas folhas; a seta passa para as páginas 3–4 e volta', async () => {
  await exibir('exibir.ladoALado'); await p.waitForSelector('[data-vista-paginas="lado"] .dc-vp-folha');
  const t1 = await p.textContent('.dc-vp-dica'); await p.click('[data-vp-seta="proxima"]'); await espera(500);
  const t2 = await p.textContent('.dc-vp-dica'); await p.click('[data-vp-seta="anterior"]'); await espera(400);
  const lado = await p.getAttribute('.ribbon [data-cmd="exibir.ladoALado"]', 'aria-pressed');
  await exibir('exibir.vertical');
  certo(/Páginas 1–2 de \d/.test(t1) && /Páginas 3–4 de \d/.test(t2) && lado === 'true' && !(await p.$('[data-vista-paginas]')), JSON.stringify({ t1, t2, lado }));
});

await caso('Layout da Web: sem as folhas e sem os vãos entre elas; Rascunho: a quebra vira linha pontilhada; Layout de Impressão volta', async () => {
  const gap = async () => p.$eval('.dc-texto .dc-vao', (e) => ({ d: getComputedStyle(e).display, h: e.getBoundingClientRect().height, b: getComputedStyle(e).borderTopStyle }));
  const antes = await gap();
  await exibir('exibir.web'); const web = await gap(), sombra = await p.$eval('.dc-folha', (f) => getComputedStyle(f).boxShadow), cab = await p.$eval('.dc-folha .dc-cab', (c) => getComputedStyle(c).display).catch(() => 'none');
  await exibir('exibir.rascunho'); const ras = await gap(), lit = await p.getAttribute('.ribbon [data-cmd="exibir.rascunho"]', 'aria-pressed');
  await exibir('exibir.impressao'); const volta = await gap();
  certo(antes.h > 20 && web.d === 'none' && sombra === 'none' && cab === 'none' && ras.h <= 2 && ras.b === 'dotted' && lit === 'true' && volta.h > 20, JSON.stringify({ antes, web, sombra, cab, ras, lit, volta }));
});

await caso('Foco: some com a faixa, o menu e a barra de status; Esc volta', async () => {
  await exibir('exibir.foco');
  const some = await p.evaluate(() => [document.querySelector('.ribbon'), document.querySelector('.foot')].map((x) => !x || getComputedStyle(x).display === 'none' || !x.offsetParent));
  const botao = !!(await p.$('[data-foco-sair]'));
  await p.keyboard.press('Escape'); await espera(500);
  const volta = await p.evaluate(() => !!document.querySelector('.ribbon') && !!document.querySelector('.ribbon').offsetParent);
  certo(some.every(Boolean) && botao && volta, JSON.stringify({ some, botao, volta }));
});

await caso('Modo de Leitura: tela cheia com o texto em colunas; a seta e o teclado passam de tela; Esc sai', async () => {
  await exibir('exibir.leitura'); await p.waitForSelector('[data-modo-leitura]'); await espera(700);
  const t1 = await p.textContent('[data-leitura-tela]'), cols = await p.$eval('[data-leitura-colunas]', (e) => getComputedStyle(e).columnWidth);
  await p.click('[data-leitura-seta="proxima"]'); await espera(300); const t2 = await p.textContent('[data-leitura-tela]');
  await p.keyboard.press('ArrowLeft'); await espera(300); const t3 = await p.textContent('[data-leitura-tela]');
  const semVao = await p.$$eval('[data-leitura-colunas] .dc-vao', (l) => l.length), editavel = await p.$$eval('[data-leitura-colunas] [contenteditable]', (l) => l.length);
  certo(/Tela 1 de [2-9]/.test(t1) && /Tela 2 de/.test(t2) && /Tela 1 de/.test(t3) && cols === '430px' && semVao === 0 && editavel === 0, JSON.stringify({ t1, t2, t3, cols, semVao, editavel }));
});

await caso('Modo de Leitura › Exibir: Largura Estreita (colunas mais estreitas), Sépia, Inverso e Layout de Papel (as folhas lado a lado); fica guardado', async () => {
  const antes = await p.$eval('[data-leitura-colunas]', (e) => getComputedStyle(e).columnWidth);
  await p.click('[data-leitura-menu]'); await p.click('[data-leitura="largura:estreita"]'); await espera(500);
  const dep = await p.$eval('[data-leitura-colunas]', (e) => getComputedStyle(e).columnWidth);
  await p.click('[data-leitura="cor:sepia"]'); const sepia = await p.$eval('[data-modo-leitura]', (e) => getComputedStyle(e).backgroundColor);
  await p.click('[data-leitura="cor:inverso"]'); const inv = await p.$eval('[data-modo-leitura]', (e) => getComputedStyle(e).backgroundColor);
  await p.click('[data-leitura="layout:papel"]'); await espera(800);
  const folhas = await p.$$eval('[data-leitura-papel] .dc-vp-folha', (l) => l.length), tela = await p.textContent('[data-leitura-tela]');
  const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-leitura-doc') || '{}'));
  await p.keyboard.press('Escape'); await espera(300); await p.keyboard.press('Escape'); await espera(500);
  const saiu = !(await p.$('[data-modo-leitura]'));
  await p.evaluate(() => localStorage.removeItem('vertice-leitura-doc'));
  certo(antes === '430px' && dep === '300px' && sepia === 'rgb(244, 236, 216)' && inv === 'rgb(22, 22, 22)' && folhas >= 4 && /Tela 1 de [2-9]/.test(tela) && guardado.cor === 'inverso' && guardado.layout === 'papel' && saiu, JSON.stringify({ antes, dep, sepia, inv, folhas, tela, guardado, saiu }));
});

await caso('no celular a Régua não aparece e o Painel de Navegação cabe na tela', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; localStorage.setItem('vertice-exibir-doc', JSON.stringify({ regua: true, nav: true })); });
  const q = await c.newPage(); await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto[contenteditable=true]'); await q.waitForTimeout(1200);
  const regua = !!(await q.$('[data-regua="h"]')), painel = await q.$eval('[data-painel-navegacao]', (e) => e.getBoundingClientRect().right).catch(() => 0), lateral = await q.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  await c.close();
  certo(!regua && painel > 0 && painel <= 390 && !lateral, JSON.stringify({ regua, painel, lateral }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await p.evaluate(() => localStorage.removeItem('vertice-exibir-doc'));
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
