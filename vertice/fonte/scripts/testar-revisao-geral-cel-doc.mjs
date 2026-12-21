/* Vértice Docs v0.6.217 (0.8.16b, revisão geral do Documento: painéis e celular): no PC, os painéis (Estilos, Navegação, Comentários
   em Lista, Editor, Acessibilidade) com 34 px (R50); no celular, as janelas e os painéis com 44 px, e a janela Números de Linha
   sem rolar para o lado. Dados inventados. Falha na v0.6.215. Uso: node scripts/testar-revisao-geral-cel-doc.mjs <endereço ou pasta> */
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
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'revisao-geral-cel-'));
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

/* R50: o que se toca abaixo do mínimo (34 px no PC e 44 no celular; a linha da caixinha de marcar com 28 no PC) dentro de raiz */
const pequenos = (pg, sel, cel) => pg.evaluate(([sel, cel]) => {
  const l = [];
  for (const raiz of document.querySelectorAll(sel)) for (const el of raiz.querySelectorAll('button, [role=button], [role=tab], select, input:not([type=hidden]):not([type=file]), textarea')) {
    const r0 = el.getBoundingClientRect(); if (r0.width < 1 || r0.height < 1 || r0.bottom <= 0 || r0.top >= innerHeight || getComputedStyle(el).visibility === 'hidden') continue;
    let alvo = el; if (el.matches('input[type=checkbox], input[type=radio]')) { const lb = el.closest('label'); if (lb) alvo = lb; }
    const h = Math.round(alvo.getBoundingClientRect().height), min = cel ? 44 : alvo !== el ? 28 : 34;
    if (h < min) l.push(`${(el.getAttribute('aria-label') || el.textContent || el.getAttribute('data-campo') || el.tagName).trim().slice(0, 20)}=${h}`);
  }
  return l;
}, [sel, cel]);
const ex = (pg, id) => pg.evaluate((id) => { const b = document.querySelector(`.ribbon [data-cmd="${id}"]`); if (b) b.click(); return !!b; }, id);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Introdução'); await p.evaluate(() => document.querySelector('[data-cmd="formatar.estilo|t1"]')?.click()); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Texto do relatório de inspeção.'); await espera(300);

await caso('PC: os painéis Estilos, Navegação, Comentários em Lista, Editor e Acessibilidade sem nada abaixo de 34 px', async () => {
  const ruins = [];
  const painel = async (nome, abrir, sel) => { await abrir(); await espera(600); if (!(await p.$(sel))) { ruins.push(nome + ': não abriu'); return; } const l = await pequenos(p, sel, false); if (l.length) ruins.push(nome + ': ' + l.slice(0, 3).join(', ')); };
  await painel('Estilos', async () => { await aba('Página Inicial'); await p.click('.rb-g[aria-label="Estilos"] .rb-lanca'); }, '[data-painel-estilos]');
  await painel('Navegação', async () => { await aba('Exibir'); await ex(p, 'exibir.navegacao'); }, '[data-painel-navegacao]');
  await painel('Editor', async () => { await aba('Página Inicial'); await ex(p, 'revisao.editor'); }, '.dc-painel-rev:has(input[type=checkbox])');
  await painel('Acessibilidade', async () => { await aba('Revisão'); await ex(p, 'revisao.acessibilidade'); }, '[data-painel-acessibilidade]');
  await noParagrafo('Texto do relatório'); await p.keyboard.press('Shift+Home'); await aba('Revisão'); await ex(p, 'editar.comentar'); await espera(400); const n = await p.$('[data-com-nome]'); if (n) await n.fill('Bia Teste'); await p.click('[data-com-texto]'); await p.keyboard.type('Ok'); await p.keyboard.press('Control+Enter'); await espera(400);
  await painel('Comentários em Lista', async () => { await p.click('.ribbon [data-menu-faixa="mostrarComDoc"]'); await espera(200); await p.click('.rb-lista-it[data-cmd="revisao.comentariosVista|lista"]'); }, '[data-painel-comentarios-lista]');
  await p.click('.ribbon [data-menu-faixa="mostrarComDoc"]'); await espera(200); await p.click('.rb-lista-it[data-cmd="revisao.comentariosVista|contextual"]'); await espera(300);
  certo(!ruins.length, ruins.join(' | '));
});
await caso('PC: o X dos painéis com 34 px', async () => {
  await aba('Página Inicial'); await p.click('.rb-g[aria-label="Estilos"] .rb-lanca'); await espera(500);
  const h = await p.$$eval('.dc-painel-x', (l) => l.filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().height)));
  certo(h.length >= 1 && h.every((x) => x >= 34), h.join(','));
});
const cel = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
await cel.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.EFC_CEL_ABAS = true; });
const q = await cel.newPage(); q.setDefaultTimeout(15000); q.on('pageerror', (e) => erros.push(String(e)));
await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto[contenteditable=true]'); await q.waitForTimeout(800);
await q.click('.dc-texto'); await q.keyboard.type('Relatório do talhão 4'); await q.waitForTimeout(300);
const abaQ = async (n) => { await q.click(`.tabs .tab:has-text("${n}")`); await q.waitForTimeout(300); };
const janelaQ = async (a, cmd, menu) => { await abaQ(a); if (menu) { await q.click(`.ribbon [data-menu-faixa="${menu}"]`); await q.waitForTimeout(250); await q.click(`.rb-lista-it[data-cmd="${cmd}"]`); } else await q.evaluate((c) => document.querySelector(`.ribbon [data-cmd="${c}"]`).click(), cmd); await q.waitForTimeout(600); };
await caso('celular: Fonte, Personalizar a Faixa, SmartArt e Bordas da Página com tudo em 44 px', async () => {
  const ruins = [];
  for (const [a, c, m] of [['Página Inicial', 'formatar.janelaFonte'], ['Arquivo', 'ferramentas.personalizarFaixa'], ['Inserir', 'inserir.smartArt'], ['Design', 'design.bordasPagina']]) {
    try { await janelaQ(a, c, m); } catch (x) { ruins.push(c + ': ' + String(x.message).slice(0, 60)); continue; }
    if (!(await q.$('.janela'))) { ruins.push(c + ': não abriu'); continue; }
    const l = await pequenos(q, '.janela', true); if (l.length) ruins.push(c + ': ' + l.slice(0, 3).join(', '));
    for (let i = 0; i < 3 && (await q.$('.janela')); i++) { await q.keyboard.press('Escape'); await q.waitForTimeout(250); }
  }
  certo(!ruins.length, ruins.join(' | '));
});
await caso('celular: Números de Linha cabe na tela (sem rolar para o lado)', async () => {
  await janelaQ('Layout', 'pagina.opcoesNumerosLinha', 'numerosLinhaDoc');
  const r = await q.$eval('[data-janela-numeros-linha]', (c) => ({ sw: c.scrollWidth, cw: c.clientWidth }));
  await q.keyboard.press('Escape');
  certo(r.sw <= r.cw + 2, JSON.stringify(r));
});
await caso('celular: o painel Comentários (o nome e a caixa) e o painel Estilos com 44 px', async () => {
  await q.click('.dc-texto'); await q.keyboard.press('Shift+Home'); await abaQ('Revisão'); await q.evaluate(() => document.querySelector('.ribbon [data-cmd="editar.comentar"]').click()); await q.waitForTimeout(600);
  const a = await pequenos(q, '.dc-coms-cel', true);
  for (let i = 0; i < 2; i++) await q.keyboard.press('Escape');
  await abaQ('Página Inicial'); await q.evaluate(() => document.querySelector('.ribbon [data-cmd="estilos.painel"], .rb-g[aria-label="Estilos"] .rb-lanca')?.click()); await q.waitForTimeout(600);
  const b = (await q.$('[data-painel-estilos]')) ? await pequenos(q, '[data-painel-estilos]', true) : ['não abriu'];
  certo(!a.length && !b.length, JSON.stringify({ a: a.slice(0, 3), b: b.slice(0, 3) }));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
