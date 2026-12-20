/* Vértice Docs v0.6.212 (0.8.14c): os painéis como no Word. Navegação e Estilos presos na borda, com a altura toda e um X simples.
   Painel Estilos: Limpar Tudo no topo, a setinha de cada estilo só ao passar o mouse com Atualizar para Corresponder à Seleção,
   Modificar…, Selecionar Todas as Ocorrências, Remover da Galeria de Estilos e Excluir…; Desabilitar Estilos Vinculados (estilo
   vinculado num pedaço do parágrafo vira estilo de caractere) e Opções… (quais estilos mostrar e a ordem). Dados inventados.
   Falha na v0.6.211. Uso: node scripts/testar-paineis-word-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'paineis-word-'));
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

const PE = '[data-painel-estilos]';
const nomes = () => p.$$eval(`${PE} li[data-estilo] .dc-est-nome span`, (l) => l.map((x) => x.textContent));
const linha = (nome) => `${PE} li[data-estilo]:has(.dc-est-nome span:text-is("${nome}"))`;
const abrirMenu = async (nome) => { await p.hover(linha(nome)); await espera(150); await p.click(`${linha(nome)} [data-estilo-menu]`); await espera(200); };
async function salvarWord() { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const arq = join(pasta, `p${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq; }
async function abrirWord(arq) { await aba('Arquivo'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]); await fc.setFiles(arq); await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]'); await aba('Página Inicial'); }
async function palavra(t, w) {
  await noParagrafo(t);
  await p.evaluate(([t, w]) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return; } } }, [t, w]);
  await espera(250);
}
const painelEstilos = async () => { await aba('Página Inicial'); await p.click('.rb-g[aria-label="Estilos"] .rb-lanca'); await p.waitForSelector(PE); await espera(700); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await ctx.clearCookies(); await p.evaluate(() => localStorage.removeItem('vertice-painel-estilos'));
await p.click('.dc-texto');
await p.keyboard.type('Relatório do pomar'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 4 conferido pela equipe.'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 5 sem pendências.'); await espera(300);

await caso('Navegação fica presa na borda esquerda, com a altura toda da área e um X simples (sem moldura)', async () => {
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.navegacao"]'); await p.waitForSelector('[data-painel-navegacao]'); await espera(400);
  const r = await p.evaluate(() => { const a = document.querySelector('[data-painel-navegacao]'), b = a.getBoundingClientRect(), pai = a.offsetParent.getBoundingClientRect(), s = getComputedStyle(a), x = getComputedStyle(a.querySelector('[data-nav-fechar]')); return { esq: Math.round(b.left - pai.left), topo: Math.round(b.top - pai.top), fundo: Math.round(pai.bottom - b.bottom), raio: s.borderTopRightRadius, sombra: s.boxShadow, xBorda: x.borderTopWidth }; });
  certo(r.esq === 0 && r.topo === 0 && r.fundo <= 1 && r.raio === '0px' && r.sombra === 'none' && r.xBorda === '0px', JSON.stringify(r));
  await p.click('[data-nav-fechar]'); await espera(300);
});
await caso('Estilos fica preso na borda direita, com a altura toda e um X simples', async () => {
  await painelEstilos();
  const r = await p.evaluate(() => { const a = document.querySelector('[data-painel-estilos]'), b = a.getBoundingClientRect(), pai = a.offsetParent.getBoundingClientRect(), s = getComputedStyle(a), x = getComputedStyle(a.querySelector('[aria-label="Fechar o painel"]')); return { dir: Math.round(pai.right - b.right), topo: Math.round(b.top - pai.top), fundo: Math.round(pai.bottom - b.bottom), raio: s.borderTopLeftRadius, xBorda: x.borderTopWidth }; });
  certo(r.dir === 0 && r.topo === 0 && r.fundo <= 1 && r.raio === '0px' && r.xBorda === '0px', JSON.stringify(r));
});
await caso('a setinha de cada estilo só aparece ao passar o mouse', async () => {
  const ant = await p.$eval(`${linha('Título 1')} [data-estilo-menu]`, (e) => getComputedStyle(e).opacity);
  await p.hover(linha('Título 1')); await espera(200);
  const dep = await p.$eval(`${linha('Título 1')} [data-estilo-menu]`, (e) => getComputedStyle(e).opacity);
  certo(ant === '0' && dep === '1', JSON.stringify({ ant, dep }));
});
await caso('o menu da setinha tem os cinco itens do Word, na ordem', async () => {
  await abrirMenu('Normal');
  const it = await p.$$eval(`${PE} .dc-est-menu button`, (l) => l.map((x) => x.textContent.trim()));
  await p.keyboard.press('Escape'); await p.click(`${linha('Normal')} [data-estilo-menu]`).catch(() => {});
  certo(it.length === 5 && /^Atualizar Normal para Corresponder à Seleção$/.test(it[0]) && it[1] === 'Modificar…' && /^Selecionar Todas as 3 Ocorrências$/.test(it[2]) && it[3] === 'Remover da Galeria de Estilos' && /^Excluir Normal…$/.test(it[4]), it.join(' | '));
});
await caso('Selecionar Todas as Ocorrências escolhe os parágrafos com o estilo, e o Negrito da faixa vale em todos', async () => {
  await p.click('.dc-texto .dc-p'); await espera(100);
  await abrirMenu('Normal'); await p.click(`${PE} [data-estilo-selecionar]`); await espera(500);
  const marc = await p.$$eval('.dc-texto .dc-sel-sem', (l) => l.map((x) => x.textContent).join('|'));
  const foco = await p.evaluate(() => document.activeElement && document.activeElement.className); await p.click('.ribbon [data-cmd="formatar.negrito"]'); await espera(400);
  const neg = await p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => { const s = [...e.querySelectorAll('*')].find((x) => x.childNodes.length && x.textContent.trim() && getComputedStyle(x).fontWeight >= 600); return !!s; }));
  certo(/Relatório/.test(marc) && /Talhão 5/.test(marc) && neg.filter(Boolean).length === 3, JSON.stringify({ marc, neg, foco }));
  await p.keyboard.press('Control+z'); await espera(300);
});
await caso('Limpar Tudo fica no topo e volta o parágrafo para Normal sem formatação', async () => {
  const pri = await p.$eval(`${PE} .dc-est-lista > li:first-child`, (e) => e.textContent.trim());
  await noParagrafo('Relatório do pomar'); await p.click(`${PE} .dc-est-nome:has-text("Título 1")`); await espera(400);
  const t1 = await p.$eval('.dc-texto > .dc-p', (e) => parseFloat(getComputedStyle(e).fontSize));
  await p.click(`${PE} [data-estilo-limpar-tudo] button`); await espera(400);
  const t2 = await p.$eval('.dc-texto > .dc-p', (e) => parseFloat(getComputedStyle(e).fontSize));
  certo(pri === 'Limpar Tudo' && t1 > t2 + 3, JSON.stringify({ pri, t1, t2 }));
});
await caso('Remover da Galeria de Estilos tira o Título 2 da galeria da faixa e o documento continua com ele', async () => {
  const gal = () => p.$$eval('.ribbon .rb-gal [data-cmd], .ribbon .rb-gal button', (l) => l.map((x) => x.textContent.trim()));
  const antes = (await gal()).some((x) => /Título 2/.test(x));
  await abrirMenu('Título 2'); await p.click(`${PE} [data-estilo-galeria]`); await espera(600);
  const depois = (await gal()).some((x) => /Título 2/.test(x));
  await p.check(`${PE} [data-estilos-todos], ${PE} [data-estilos-opcoes]`).catch(() => {});
  certo(antes && !depois, JSON.stringify({ antes, depois }));
});
await caso('Opções…: Estilos a mostrar (Recomendados, Em Uso, No Documento Atual, Todos) e Classificar (Alfabética) mudam a lista', async () => {
  await p.click(`${PE} [data-estilos-opcoes]`); await p.waitForSelector('[data-estilos-opcoes-caixa]');
  const op = await p.$$eval('[data-campo="mostrarEstilos"] option', (l) => l.map((x) => x.textContent));
  await p.selectOption('[data-campo="mostrarEstilos"]', 'todos'); await espera(300); const todos = await nomes();
  await p.selectOption('[data-campo="mostrarEstilos"]', 'emUso'); await espera(300); const uso = await nomes();
  await p.selectOption('[data-campo="mostrarEstilos"]', 'todos'); await p.selectOption('[data-campo="ordemEstilos"]', 'alfabetica'); await espera(300); const alfa = await nomes();
  const ord = [...alfa].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  await p.selectOption('[data-campo="mostrarEstilos"]', 'recomendados'); await p.selectOption('[data-campo="ordemEstilos"]', 'recomendado');
  certo(op.join('|') === 'Recomendados|Em Uso|No Documento Atual|Todos os Estilos' && todos.length > uso.length + 5 && uso.includes('Normal') && alfa.join('|') === ord.join('|'), JSON.stringify({ op, t: todos.length, uso }));
});
await caso('Desabilitar Estilos Vinculados: vinculado num pedaço vira estilo de caractere; desabilitado, o parágrafo todo', async () => {
  const fonte = await salvarWord(), arq2 = join(pasta, 'vinculado.docx');
  py(`import sys,zipfile
src,dst=sys.argv[1],sys.argv[2]
zi=zipfile.ZipFile(src); zo=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
extra='<w:style w:type="paragraph" w:customStyle="1" w:styleId="DestaqueUm"><w:name w:val="Destaque Um"/><w:basedOn w:val="Normal"/><w:link w:val="DestaqueUmChar"/><w:qFormat/><w:rPr><w:b/><w:color w:val="C00000"/></w:rPr></w:style><w:style w:type="character" w:customStyle="1" w:styleId="DestaqueUmChar"><w:name w:val="Destaque Um Char"/><w:link w:val="DestaqueUm"/><w:rPr><w:b/><w:color w:val="C00000"/></w:rPr></w:style>'
for n in zi.namelist():
  d=zi.read(n)
  if n=='word/styles.xml': d=d.decode('utf8').replace('</w:styles>',extra+'</w:styles>').encode('utf8')
  zo.writestr(n,d)
zo.close()`, fonte, arq2);
  await p.click(`${PE} [aria-label="Fechar o painel"]`).catch(() => {});
  await abrirWord(arq2); await painelEstilos();
  const lista = await nomes(), marca = await p.$eval(`${linha('Destaque Um')} small`, (e) => e.textContent);
  await palavra('Talhão 4', 'conferido'); await p.click(`${PE} .dc-est-nome:has-text("Destaque Um")`); await espera(400);
  await p.check(`${PE} [data-estilos-vinculados]`); await espera(200);
  const marca2 = await p.$eval(`${linha('Destaque Um')} small`, (e) => e.textContent);
  await palavra('Talhão 5', 'pendências'); await p.click(`${PE} .dc-est-nome:has-text("Destaque Um")`); await espera(400);
  const x = xmlDe(await salvarWord(), 'word/document.xml');
  const ps = x.split('</w:p>'), p4 = ps.find((s) => s.includes('Talhão 4')) || '', p5 = ps.find((s) => s.includes('Talhão 5')) || '';
  const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-painel-estilos') || '{}').semVinculo);
  await p.uncheck(`${PE} [data-estilos-vinculados]`);
  certo(!lista.includes('Destaque Um Char') && marca === '¶a' && marca2 === '¶' && /<w:rStyle w:val="DestaqueUmChar"\/>/.test(p4) && !/<w:pStyle w:val="DestaqueUm"\/>/.test(p4) && /<w:pStyle w:val="DestaqueUm"\/>/.test(p5) && guardado === true, JSON.stringify({ marca, marca2, guardado, p4: p4.slice(-300), p5: p5.slice(0, 200) }));
});
await caso('no celular os painéis continuam embaixo, com botões de 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; localStorage.setItem('vertice-exibir-doc', JSON.stringify({ nav: true })); });
  const q = await c.newPage(); await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto[contenteditable=true]'); await q.waitForTimeout(1200);
  const r = await q.$eval('[data-painel-navegacao]', (e) => { const b = e.getBoundingClientRect(), x = e.querySelector('[data-nav-fechar]').getBoundingClientRect(); return { dir: b.right, x: Math.round(x.height), fundo: Math.round(innerHeight - b.bottom) }; });
  const lateral = await q.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); await c.close();
  certo(r.dir <= 390 && r.x >= 44 && r.fundo <= 60 && !lateral, JSON.stringify({ r, lateral }));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
