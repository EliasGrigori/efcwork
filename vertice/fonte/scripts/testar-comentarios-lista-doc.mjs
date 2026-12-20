/* Vértice Docs v0.6.213 (0.8.15a): Revisão › Mostrar Comentários com Contextual e Lista, como no Word (a Lista é um painel preso
   na borda direita, com Novo, Anterior, Próximo e Mostrar resolvidos; fica neste aparelho) e Exibir › Modo Escuro › Alternar Modos
   (só no tema escuro; a folha fica escura só na tela, o arquivo não muda). Dados inventados. Falha na v0.6.212.
   Uso: node scripts/testar-comentarios-lista-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'comentarios-lista-'));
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

async function salvarWord() { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const arq = join(pasta, `d${Date.now()}.docx`); await d.saveAs(arq); return arq; }
async function abrirWord(arq) { await aba('Arquivo'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]); await fc.setFiles(arq); await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]'); }
const comentar = async (t, texto) => { await noParagrafo(t); await p.keyboard.press('Shift+Home'); await aba('Revisão'); await p.click('.ribbon [data-cmd="editar.comentar"]'); await espera(400); const nome = await p.$('[data-com-nome]'); if (nome) await nome.fill('Bia Teste'); await p.click('[data-com-texto]'); await p.keyboard.type(texto); await p.keyboard.press('Control+Enter'); await espera(500); };
const LISTA = '[data-painel-comentarios-lista]';
const vista = async (v) => { await aba('Revisão'); await p.click('.ribbon [data-menu-faixa="mostrarComDoc"]'); await espera(200); await p.click(`.rb-lista-it[data-cmd="revisao.comentariosVista|${v}"]`); await espera(600); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.evaluate(() => localStorage.removeItem('vertice-comentarios-vista'));
await p.click('.dc-texto');
await p.keyboard.type('Relatório da coleta do talhão 4'); await p.keyboard.press('Enter'); await p.keyboard.type('Amostra de folha enviada ao laboratório'); await p.keyboard.press('Enter'); await p.keyboard.type('Resultado esperado em sete dias'); await espera(300);
await comentar('Amostra de folha', 'Conferir o lacre.');
await comentar('Resultado esperado', 'Avisar a equipe.');

await caso('Mostrar Comentários tem a setinha com Contextual e Lista (Contextual marcado)', async () => {
  await aba('Revisão');
  const dir = !!(await p.$('.ribbon [data-cmd="revisao.mostrarComentarios"]'));
  await p.click('.ribbon [data-menu-faixa="mostrarComDoc"]'); await espera(200);
  const it = await p.$$eval('.rb-lista-it', (l) => l.map((x) => [x.textContent.trim(), x.getAttribute('aria-checked')]));
  await p.keyboard.press('Escape');
  certo(dir && it.length === 2 && it[0][0].startsWith('Contextual') && it[0][1] === 'true' && it[1][0].startsWith('Lista'), JSON.stringify({ dir, it }));
});
await caso('Lista: um painel preso na borda direita com os dois comentários na ordem do texto, e os balões somem', async () => {
  await vista('lista');
  const r = await p.evaluate((L) => { const a = document.querySelector(L), b = a.getBoundingClientRect(), pai = a.offsetParent.getBoundingClientRect(); return { dir: Math.round(pai.right - b.right), topo: Math.round(b.top - pai.top), textos: [...a.querySelectorAll('.dc-bal-txt')].map((x) => x.textContent), baloes: document.querySelectorAll('.dc-coms .dc-bal').length }; }, LISTA);
  certo(r.dir === 0 && r.topo === 0 && r.textos.join('|') === 'Conferir o lacre.|Avisar a equipe.' && r.baloes === 0, JSON.stringify(r));
});
await caso('clicar num comentário da Lista acende o trecho comentado no texto', async () => {
  await p.click(`${LISTA} .dc-bal:has-text("Avisar a equipe") .dc-bal-txt`); await espera(400);
  const at = await p.$$eval('.dc-texto .dc-com-ativo', (l) => l.map((x) => x.textContent).join(''));
  certo(/Resultado esperado/.test(at), at);
});
await caso('Novo no painel comenta o trecho escolhido; Resolver e "Mostrar resolvidos" escondem o resolvido', async () => {
  await noParagrafo('Relatório da coleta'); await p.keyboard.press('Shift+Home');
  await p.click(`${LISTA} [data-coms-novo]`); await espera(400); await p.keyboard.type('Incluir a data.'); await p.keyboard.press('Control+Enter'); await espera(500);
  const n1 = await p.$$eval(`${LISTA} .dc-bal-txt`, (l) => l.map((x) => x.textContent));
  await p.click(`${LISTA} .dc-bal:has-text("Conferir o lacre")`); await espera(200); await p.click(`${LISTA} .dc-bal:has-text("Conferir o lacre") [data-com-resolver]`); await espera(500);
  await p.uncheck(`${LISTA} [data-coms-resolvidos]`); await espera(300);
  const n2 = await p.$$eval(`${LISTA} .dc-bal-txt`, (l) => l.map((x) => x.textContent));
  await p.check(`${LISTA} [data-coms-resolvidos]`);
  certo(n1[0] === 'Incluir a data.' && n1.length === 3 && n2.length === 2 && !n2.includes('Conferir o lacre.'), JSON.stringify({ n1, n2 }));
});
await caso('o X fecha o painel; Mostrar Comentários abre de novo a Lista; a escolha continua ao abrir outro documento', async () => {
  await p.click(`${LISTA} [data-coms-fechar]`); await espera(400); const fechado = !(await p.$(LISTA));
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.mostrarComentarios"]'); await espera(500); const aberto = !!(await p.$(LISTA));
  const guardado = await p.evaluate(() => localStorage.getItem('vertice-comentarios-vista'));
  certo(fechado && aberto && guardado === 'lista', JSON.stringify({ fechado, aberto, guardado }));
});
await caso('Contextual volta os balões na margem e tira o painel', async () => {
  await vista('contextual');
  const r = { painel: !!(await p.$(LISTA)), baloes: (await p.$$('.dc-coms .dc-bal')).length };
  certo(!r.painel && r.baloes === 3, JSON.stringify(r));
});
await caso('Alternar Modos: no tema claro o grupo Modo Escuro fica escondido; no tema escuro aparece e escurece só a folha', async () => {
  await aba('Exibir');
  const claro = await p.$eval('.rb-g[aria-label="Modo Escuro"]', (g) => getComputedStyle(g).display);
  await p.click('[data-tema-botao]'); await espera(500); await aba('Exibir');
  const esc = await p.$eval('.rb-g[aria-label="Modo Escuro"]', (g) => getComputedStyle(g).display);
  await p.click('.ribbon [data-cmd="exibir.alternarModos"]'); await espera(400);
  const f = await p.evaluate(() => ({ cls: !!document.querySelector('.dc-area.folha-escura'), filtro: getComputedStyle(document.querySelector('.dc-papel')).filter, ligado: document.querySelector('.ribbon [data-cmd="exibir.alternarModos"]').getAttribute('aria-pressed') }));
  certo(claro === 'none' && esc !== 'none' && f.cls && /invert/.test(f.filtro) && f.ligado === 'true', JSON.stringify({ claro, esc, f }));
});
await caso('o arquivo Word não muda com a folha escura (sem w:background)', async () => {
  const x = xmlDe(await salvarWord(), 'word/document.xml');
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.alternarModos"]'); await espera(300);
  const volta = !(await p.$('.dc-area.folha-escura'));
  await p.click('[data-tema-botao]'); await espera(400);
  certo(!/<w:background\b/.test(x) && volta, JSON.stringify({ bg: /<w:background\b/.test(x), volta }));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
