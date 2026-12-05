/* Vértice Docs v0.6.137 (S1 e S2 da v0.6.133 e da v0.6.135): o modo Cortar e o laço do Selecionar Objetos (com Alinhar, Agrupar e o
   Painel) não baixam ao abrir um Documento; baixam no primeiro uso e funcionam. Ctrl + clique continua respondendo na hora.
   Falha na v0.6.136 (iam junto com a parte do Documento). Uso: node scripts/testar-carga-objetos-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const baixados = new Map();
p.on('response', async (r) => { if (/\/assets\/[^/]+\.js$/.test(r.url())) { try { baixados.set(r.url(), await r.text()); } catch { /* */ } } });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'carga-'));
const IMG = join(pasta, 'foto-teste.png');
execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(240,180),'#2e6e3c'); ImageDraw.Draw(im).ellipse((80,60,160,120),fill='yellow'); im.save(sys.argv[1])`, IMG]);
/* as marcas de cada parte: o fundo clarinho do Cortar e o laço do Selecionar Objetos */
const tem = (marca) => [...baixados.values()].some((t) => t.includes(marca));
const CORTE = 'dc-corte-fundo', LACO = 'dc-laco';

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(800);
await p.click('.dc-texto'); for (let i = 0; i < 4; i++) { await p.keyboard.type('Registro da inspeção do galpão, com a foto do ralo tampado. '); await p.keyboard.press('Enter'); }

await caso('ao abrir o Documento, o Cortar e o laço não baixam', async () => {
  certo(baixados.size > 0, 'nada baixado?');
  certo(!tem(CORTE) && !tem(LACO), JSON.stringify({ corte: tem(CORTE), laco: tem(LACO) }));
});

await caso('Cortar: baixa no primeiro clique e as 8 alças pretas aparecem; Enter grava o corte', async () => {
  await aba('Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]);
  await fc.setFiles(IMG); await espera(900);
  const r = await p.$eval('.dc-texto img.dc-img', (i) => { const q = i.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await p.mouse.click(...r); await espera(300); await aba('Formato da Imagem');
  await p.click('.ribbon [data-cmd="imagemDoc.cortar"]'); await p.waitForSelector('.dc-texto .dc-corte-alca'); await espera(200);
  const n = await p.$$eval('.dc-texto .dc-corte-alca', (l) => l.length);
  const h = await p.$eval('.dc-texto .dc-corte-alca[data-corte="e"]', (a) => { const q = a.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await p.mouse.move(...h); await p.mouse.down(); await p.mouse.move(h[0] - 40, h[1], { steps: 4 }); await p.mouse.up(); await p.keyboard.press('Enter'); await espera(600);
  const b = await p.$eval('.dc-texto [data-bruto]', (d) => d.getAttribute('data-bruto'));
  certo(tem(CORTE) && n === 8 && /<a:srcRect [^>]*r="\d+"/.test(b), JSON.stringify({ baixou: tem(CORTE), n, srcRect: (/<a:srcRect[^>]*>/.exec(b) || [''])[0] }));
});

await caso('Ctrl + clique escolhe duas formas na hora, ainda sem o laço baixado', async () => {
  await p.keyboard.press('Escape');
  const F = await p.$eval('.dc-folha', (f) => { const q = f.getBoundingClientRect(); return { x: q.left, y: q.top }; });
  for (const [prst, x0, y0] of [['rect', 140, 420], ['ellipse', 300, 430]]) {
    await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(600); await p.click(`[data-forma-gal="${prst}"]`); await espera(200);
    await p.mouse.move(F.x + x0, F.y + y0); await p.mouse.down(); await p.mouse.move(F.x + x0 + 80, F.y + y0 + 50, { steps: 4 }); await p.mouse.up(); await espera(600);
  }
  const c = async (prst) => p.$eval(`.dc-texto .dc-forma[data-forma="${prst}"]`, (d) => { const q = d.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await p.mouse.click(...(await c('rect'))); await espera(250);
  await p.keyboard.down('Control'); await p.mouse.click(...(await c('ellipse'))); await p.keyboard.up('Control'); await espera(250);
  const n = await p.$$eval('.dc-texto .dc-multi', (l) => l.length);
  certo(n === 2 && !tem(LACO), JSON.stringify({ n, laco: tem(LACO) }));
});

await caso('Selecionar Objetos: acende na hora, baixa o laço, e o laço escolhe as duas', async () => {
  await p.mouse.click(5, 300); await aba('Página Inicial');
  await p.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await espera(200); await p.click('.rb-lista [data-cmd="editar.selecionarObjetos"]');
  const aceso = await p.evaluate(() => !!document.querySelector('.dc-sel-objetos')); await espera(500);
  const a = await p.$eval('.dc-texto .dc-forma[data-forma="rect"]', (d) => d.getBoundingClientRect().toJSON()), b = await p.$eval('.dc-texto .dc-forma[data-forma="ellipse"]', (d) => d.getBoundingClientRect().toJSON());
  await p.mouse.move(a.left - 12, Math.min(a.top, b.top) - 12); await p.mouse.down(); await p.mouse.move(b.right + 12, Math.max(a.bottom, b.bottom) + 12, { steps: 5 }); await p.mouse.up(); await espera(400);
  const n = await p.$$eval('.dc-texto .dc-multi', (l) => l.length);
  await p.keyboard.press('Escape');
  certo(aceso && tem(LACO) && n === 2, JSON.stringify({ aceso, laco: tem(LACO), n }));
});

await caso('Alinhar e Agrupar continuam funcionando pelo arquivo do uso', async () => {
  const c = async (prst) => p.$eval(`.dc-texto .dc-forma[data-forma="${prst}"]`, (d) => { const q = d.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  await p.mouse.click(...(await c('rect'))); await espera(200); await p.keyboard.down('Control'); await p.mouse.click(...(await c('ellipse'))); await p.keyboard.up('Control'); await espera(250);
  await aba('Formato da Forma'); await p.click('.ribbon [data-menu-faixa="alinharObjDoc"]'); await espera(200); await p.click('.rb-lista [data-cmd="objetos.alinhar|topo"]'); await espera(700);
  const t = await p.$$eval('.dc-texto .dc-forma', (l) => l.map((d) => Math.round(d.getBoundingClientRect().top)));
  await p.mouse.click(...(await c('rect'))); await espera(200); await p.keyboard.down('Control'); await p.mouse.click(...(await c('ellipse'))); await p.keyboard.up('Control'); await espera(250);
  await aba('Formato da Forma'); await p.click('.ribbon [data-menu-faixa="agruparObjDoc"]'); await espera(200); await p.click('.rb-lista [data-cmd="objetos.agrupar|agrupar"]'); await espera(700);
  const g = await p.$$eval('.dc-texto .dc-forma[data-forma="grupo"]', (l) => l.length);
  certo(Math.max(...t) - Math.min(...t) <= 1 && g === 1, JSON.stringify({ t, g }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da carga do Cortar e dos Objetos passaram.`);
process.exit(falhas ? 1 : 0);
