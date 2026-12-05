/* Vértice Docs v0.6.146 (0.7.5c): Revisão › Revisão de Texto e Idioma, como no Word (W135, W281 a W283, W288, W518, W519):
   Ortografia e Gramática (o corretor do navegador ao digitar, liga e desliga) com o painel Editor (sugestões com Corrigir e
   Ignorar), AutoCorreção ao digitar e a janela dela, Dicionário de Sinônimos (lista do VERO), Contar Palavras, Definir Idioma
   (w:lang e w:noProof no Word salvo) e o Editor na Página Inicial. Falha na v0.6.145. Uso: node scripts/testar-ortografia-doc.mjs <endereço ou pasta> */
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
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'ortografia-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const texto = () => p.$eval('.dc-texto', (e) => e.innerText.replace(/​/g, '').replace(/\s+/g, ' ').trim());
async function posDe(w) {
  return p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const q = g.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, x2: q.right }; } } return null; }, w);
}
async function fimDoTexto() { const ps = await p.$$('.dc-texto .dc-p'); const u = ps[ps.length - 1]; const b = await u.boundingBox(); await p.mouse.click(b.x + b.width - 2, b.y + b.height / 2); await p.keyboard.press('End'); }

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('O laudo foi  feito feito pela equipe');
await p.keyboard.press('Enter'); await p.keyboard.type('Resultado rápido da amostra'); await espera(500);

await caso('a Revisão tem Revisão de Texto (Ortografia e Gramática, Dicionário de Sinônimos, Contar Palavras) e Idioma; a Página Inicial tem o Editor', async () => {
  await aba('Página Inicial'); const ed = !!(await p.$('.ribbon [data-cmd="revisao.editor"]'));
  await aba('Revisão');
  const tem = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa]', (l) => l.map((b) => b.getAttribute('data-cmd') || b.getAttribute('data-menu-faixa')));
  const quer = ['revisao.ortografia', 'revisao.sinonimos', 'revisao.contarPalavras', 'idiomaDoc'];
  certo(ed && quer.every((q) => tem.includes(q)), JSON.stringify({ ed, falta: quer.filter((q) => !tem.includes(q)) }));
});

await caso('Ortografia e Gramática abre o Editor; desligar "Verificar ortografia enquanto digita" tira o corretor do navegador (spellcheck) e ligar volta', async () => {
  await botao('revisao.ortografia'); await p.waitForSelector('[data-painel-editor]');
  const a = await p.$eval('.dc-texto', (e) => e.getAttribute('spellcheck'));
  await p.click('[data-ed-ortografia]'); await espera(300);
  const b = await p.$eval('.dc-texto', (e) => e.getAttribute('spellcheck'));
  await p.click('[data-ed-ortografia]'); await espera(300);
  const c = await p.$eval('.dc-texto', (e) => e.getAttribute('spellcheck'));
  certo(a === 'true' && b === 'false' && c === 'true', JSON.stringify({ a, b, c }));
});

await caso('o Editor mostra as sugestões (espaço a mais, palavra repetida); Corrigir troca no texto e Ignorar tira da lista', async () => {
  const itens = await p.$$eval('[data-ed-item]', (l) => l.map((x) => x.getAttribute('data-ed-item')));
  await p.click('[data-ed-item="repetida"] [data-ed-corrigir]'); await espera(400);
  const t1 = await texto();
  const n1 = (await p.$$('[data-ed-item]')).length;
  await p.click('[data-ed-item="espacoDuplo"] [data-ed-ignorar]'); await espera(300);
  const n2 = (await p.$$('[data-ed-item]')).length;
  certo(itens.includes('espacoDuplo') && itens.includes('repetida') && /foi {2}feito pela/.test(t1.replace(/ {2}/g, '  ')) === false && /feito pela equipe/.test(t1) && !/feito feito/.test(t1) && n2 === n1 - 1, JSON.stringify({ itens, t1, n1, n2 }));
  await p.click('[data-painel-editor] [aria-label="Fechar o painel"]');
});

await caso('AutoCorreção ao digitar: "nao" vira "não", "(c)" vira "©" e a frase nova começa com maiúscula', async () => {
  await fimDoTexto(); await p.keyboard.type('. nao confere (c) ok'); await espera(400);
  const t = await texto();
  certo(/amostra\. Não confere © ok/.test(t), t);
});

await caso('a janela AutoCorreção: desligar "Substituir" para de trocar; uma troca nova (qq por qualquer) funciona', async () => {
  await p.click('.ribbon [data-menu-faixa="idiomaDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.autocorrecao"]'); await p.waitForSelector('[data-janela-auto]');
  await p.fill('[data-janela-auto] [data-campo="de"]', 'qq'); await p.fill('[data-janela-auto] [data-campo="por"]', 'qualquer'); await p.click('[data-auto-juntar]');
  await p.click('[data-janela-ok]'); await espera(300);
  await fimDoTexto(); await p.keyboard.type(' qq um'); await espera(300);
  const t1 = await texto();
  await p.click('.ribbon [data-menu-faixa="idiomaDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.autocorrecao"]'); await p.waitForSelector('[data-janela-auto]');
  await p.click('[data-janela-auto] [data-campo="trocar"]'); await p.click('[data-janela-ok]'); await espera(300);
  await fimDoTexto(); await p.keyboard.type(' nao'); await p.keyboard.type(' '); await espera(300);
  const t2 = await texto();
  certo(/qualquer um/.test(t1) && /ok qualquer um nao$/.test(t2), JSON.stringify({ t1, t2 }));
});

await caso('Dicionário de Sinônimos: com o cursor em "rápido", mostra os sentidos (com "veloz"); clicar troca a palavra; a lupa procura outra', async () => {
  const r = await posDe('rápido'); await p.mouse.click(r.x, r.y); await espera(200);
  await botao('revisao.sinonimos'); await p.waitForSelector('[data-sin-lista]', { timeout: 20000 });
  const campo = await p.$eval('[data-sin-campo]', (e) => e.value), n = (await p.$$('[data-sin-sentido]')).length;
  await p.click('[data-sin-palavra="veloz"]'); await espera(400);
  const t = await texto();
  await p.click('[data-sin-palavra="ligeiro"] + .dc-sin-ver').catch(() => null); await espera(300);
  const campo2 = await p.$eval('[data-sin-campo]', (e) => e.value);
  certo(campo === 'rápido' && n >= 1 && /Resultado veloz da amostra/.test(t) && campo2 === 'ligeiro', JSON.stringify({ campo, n, t: t.slice(0, 80), campo2 }));
  await p.click('[data-painel-sinonimos] [aria-label="Fechar o painel"]');
});

await caso('Contar Palavras: as palavras batem com a barra de baixo; com texto escolhido, conta só ele', async () => {
  await botao('revisao.contarPalavras'); await p.waitForSelector('[data-janela-contar]');
  const pal = await p.$eval('[data-contar="Palavras"] td', (e) => e.textContent), barra = await p.$eval('.status, footer, [data-status]', (e) => e.textContent).catch(() => '');
  await p.click('[data-janela-ok]');
  const r = await posDe('laudo'); await p.mouse.dblclick(r.x, r.y); await espera(200);
  await botao('revisao.contarPalavras'); await p.waitForSelector('[data-janela-contar]');
  const sel = await p.$eval('[data-contar="Palavras"] td', (e) => e.textContent); await p.click('[data-janela-ok]');
  const m = /(\d+)\s*palavras/.exec(barra);
  certo(m && pal === m[1] && sel === '1', JSON.stringify({ pal, barra: m && m[1], sel }));
});

await caso('Definir Idioma: o trecho escolhido em Inglês e "não verificar" fica com lang e spellcheck="false"; no Word vai w:lang e w:noProof', async () => {
  const r = await posDe('equipe'); await p.mouse.dblclick(r.x, r.y); await espera(200);
  await p.click('.ribbon [data-menu-faixa="idiomaDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.idioma"]'); await p.waitForSelector('[data-janela-idioma]');
  await p.selectOption('[data-janela-idioma] [data-campo="lang"]', 'en-US'); await p.check('[data-janela-idioma] [data-campo="noProof"]'); await p.click('[data-janela-ok]'); await espera(400);
  const at = await p.evaluate(() => { const s = [...document.querySelectorAll('.dc-texto span[lang]')].find((x) => /equipe/.test(x.textContent)); return s ? [s.getAttribute('lang'), s.getAttribute('spellcheck')] : null; });
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, 'idioma.docx'); await d.saveAs(arq); await aba('Revisão');
  const x = py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode('utf8'))`, arq);
  certo(at && at[0] === 'en-US' && at[1] === 'false' && /<w:noProof\/><w:lang w:val="en-US"\/>|<w:lang w:val="en-US"\/>[\s\S]{0,40}<w:noProof\/>|<w:noProof\/>[\s\S]{0,40}<w:lang w:val="en-US"\/>/.test(x), JSON.stringify({ at, trecho: (x.match(/<w:r><w:rPr>[^]*?equipe/) || [''])[0].slice(-200) }));
});

await caso('no celular (390 px), o Editor fica num painel embaixo', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage();
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto'); await q.keyboard.type('teste  com espaço'); await q.waitForTimeout(400);
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Revisão")'); await q.waitForTimeout(300);
  await q.click('.ribbon [data-cmd="revisao.ortografia"]');
  await q.waitForSelector('[data-painel-editor]');
  const r = await (await q.$('[data-painel-editor]')).boundingBox();
  await q.screenshot({ path: join(pasta, 'cel.png') });
  await c.close();
  certo(r.y + r.height > 700 && r.width > 340, JSON.stringify(r));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
