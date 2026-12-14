/* Vértice Docs v0.6.105 (2ª parte da v0.7.0): a formatação do Documento, no navegador e no .docx.
   Falha na v0.6.104 (o Documento só tinha a aba Arquivo). Faixa do Word (Página Inicial, Inserir, Layout, Exibir), atalhos do Word
   em português, listas de vários níveis, Título 1, quebra de página, paisagem, margens, zoom; depois "Salvar como Word" e a
   conferência de fora (python-docx e LibreOffice). Dados inventados. Uso: node scripts/testar-formatacao-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const cmd = (id) => p.click(`.ribbon [data-cmd="${id}"]`);
const menu = async (chave, item) => { if (chave === 'estilosDoc') { await p.click((await p.locator('[data-gal-mais]').isVisible()) ? '[data-gal-mais]' : '[data-gal-botao]'); await p.waitForSelector('[data-gal-tudo]'); } else await p.click(`.ribbon [data-menu-faixa="${chave}"]`); await p.click(`.rb-lista [data-cmd="${item}"]`); }; /* v0.6.202 (aprovado pelo Elias em 14/12, R52): o estilo é escolhido pela galeria de Estilos (Mais ou o botão Estilos, com a faixa apertada) */
const pars = () => p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => ({ t: x.textContent, m: x.getAttribute('data-marcador') || '', css: getComputedStyle(x).fontSize + '|' + getComputedStyle(x).textAlign + '|' + getComputedStyle(x).color })));
const selecionar = async (i) => { await p.evaluate((k) => { const el = document.querySelectorAll('.dc-texto .dc-p')[k]; const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, i); await espera(60); };
const fimDo = async (i) => { await p.locator('.dc-texto .dc-p').nth(i).click(); await p.keyboard.press('End'); };

await p.goto(BASE + '#/docx');
await p.click('[data-novo=docx]');
await p.waitForSelector('.dc-texto[contenteditable=true]');

await caso('a faixa do Documento tem as abas do Word (Página Inicial, Inserir, Layout, Exibir)', async () => {
  const abas = await p.$$eval('.tab', (t) => t.map((x) => x.textContent.trim()));
  for (const a of ['Página Inicial', 'Inserir', 'Layout', 'Exibir']) certo(abas.includes(a), 'faltou ' + a + ': ' + abas.join(', '));
  await aba('Página Inicial');
  for (const id of ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', 'formatar.lista', 'formatar.justificar']) certo(await p.$(`.ribbon [data-cmd="${id}"]`), 'sem botão ' + id);
  certo(await p.$('.ribbon [data-cx=fonteDoc]') && await p.$('.ribbon [data-cx=tamanhoDoc]'), 'sem caixas de fonte e tamanho');
  const futuros = await p.$$eval('.ribbon .futuro', (b) => b.map((x) => x.dataset.cmd));
  certo(!futuros.length, 'botões que ainda não funcionam na faixa: ' + futuros.join(', '));
});

await caso('negrito pelo botão: o texto escolhido fica em negrito e o botão acende', async () => {
  await p.click('.dc-texto'); await p.keyboard.type('Procedimento de calibração da balança');
  await selecionar(0);
  await cmd('formatar.negrito');
  const peso = await p.$eval('.dc-texto .dc-p span[data-rpr]', (s) => getComputedStyle(s).fontWeight);
  certo(peso === '700', 'peso ' + peso);
  certo(await p.getAttribute('.ribbon [data-cmd="formatar.negrito"]', 'aria-pressed') === 'true', 'botão apagado');
});
await caso('atalhos do Word em português: Ctrl+I itálico, Ctrl+S sublinhado, Ctrl+E centraliza', async () => {
  await selecionar(0);
  await p.keyboard.press('Control+i'); await p.keyboard.press('Control+s'); await p.keyboard.press('Control+e');
  const r = await p.$eval('.dc-texto .dc-p span[data-rpr]', (s) => [getComputedStyle(s).fontStyle, getComputedStyle(s).textDecorationLine, getComputedStyle(s.closest('.dc-p')).textAlign].join('|'));
  certo(r === 'italic|underline|center', r);
  certo(await p.getAttribute('.ribbon [data-cmd="formatar.centro"]', 'aria-pressed') === 'true', 'Centralizar apagado');
});
await caso('caixa Tamanho da fonte: 16 muda o texto escolhido e a caixa mostra 16', async () => {
  await selecionar(0);
  await p.click('.ribbon [data-cx=tamanhoDoc]'); await p.click('.rb-lista [data-valor="formatar.tamanhoDoc|16"]');
  await espera(80);
  const fs = await p.$eval('.dc-texto .dc-p span[data-rpr]', (s) => getComputedStyle(s).fontSize);
  certo(fs === Math.round(16 * 4 / 3 * 100) / 100 + 'px' || Math.abs(parseFloat(fs) - 16 * 4 / 3) < 0.1, fs);
  const cx = (await p.textContent('.ribbon [data-cx=tamanhoDoc]')).trim();
  certo(cx.startsWith('16'), 'caixa mostra ' + cx);
});
await caso('Estilos › Título 1: o parágrafo vira título (maior e azul) e o estilo entra no arquivo', async () => {
  await fimDo(0); await p.keyboard.press('Enter'); await p.keyboard.type('Objetivo');
  await menu('estilosDoc', 'formatar.estilo|t1');
  const t = (await pars())[1];
  certo(t.css.startsWith('21.3') && /rgb\(47, 84, 150\)/.test(t.css), JSON.stringify(t));
});
await caso('Numeração e Tab: 1. 2. e o subitem a. (Enter num item vazio sai da lista)', async () => {
  await p.keyboard.press('Enter');
  await menu('estilosDoc', 'formatar.estilo|normal');
  await p.click('.ribbon [data-cmd="formatar.numerada"]');
  await p.keyboard.type('Ligar a balança'); await p.keyboard.press('Enter');
  await p.keyboard.type('Conferir o nível'); await p.keyboard.press('Enter');
  await p.keyboard.press('Tab'); await p.keyboard.type('bolha no centro'); await p.keyboard.press('Enter');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.type('Pesar o padrão'); await p.keyboard.press('Enter');
  await p.keyboard.press('Enter'); await p.keyboard.type('Fim da lista');
  await espera(100);
  const ms = (await pars()).slice(2).map((x) => x.m + x.t);
  certo(JSON.stringify(ms) === JSON.stringify(['1.Ligar a balança', '2.Conferir o nível', 'a.Bolha no centro', '3.Pesar o padrão', 'Fim da lista']), JSON.stringify(ms));
});
await caso('Lista de vários níveis: 1. / 1.1. / 1.2. / 2.', async () => {
  await p.keyboard.press('Enter');
  await p.click('.ribbon [data-cmd="formatar.listaNiveis"]');
  await p.keyboard.type('Materiais'); await p.keyboard.press('Enter'); await p.keyboard.press('Tab');
  await p.keyboard.type('Balança'); await p.keyboard.press('Enter'); await p.keyboard.type('Peso padrão'); await p.keyboard.press('Enter');
  await p.keyboard.press('Shift+Tab'); await p.keyboard.type('Registro');
  await espera(100);
  const ms = (await pars()).slice(-4).map((x) => x.m + ' ' + x.t);
  certo(JSON.stringify(ms) === JSON.stringify(['1. Materiais', '1.1. Balança', '1.2. Peso padrão', '2. Registro']), JSON.stringify(ms));
});
await caso('Marcadores: o item ganha o • e Backspace no começo tira da lista', async () => {
  await p.keyboard.press('Enter');
  await p.click('.ribbon [data-cmd="formatar.lista"]'); /* o item novo da lista de níveis passa para marcadores */
  await p.keyboard.type('Item com marcador');
  let u = (await pars()).at(-1);
  certo(u.m === '•', JSON.stringify(u));
  await p.keyboard.press('Home'); await p.keyboard.press('Backspace');
  u = (await pars()).at(-1);
  certo(u.m === '' && u.t === 'Item com marcador', JSON.stringify(u));
});
await caso('Ctrl+Enter: quebra de página; o texto seguinte começa no alto da folha 2', async () => {
  const antes = await p.$$eval('.dc-folha', (f) => f.length);
  await p.keyboard.press('End'); await p.keyboard.press('Control+Enter'); await p.keyboard.type('Página dois');
  await espera(200);
  const r = await p.evaluate(() => {
    const f = [...document.querySelectorAll('.dc-folha')].map((x) => x.getBoundingClientRect());
    const ul = [...document.querySelectorAll('.dc-texto .dc-p')].at(-1).getBoundingClientRect();
    return { n: f.length, dentro2: f[1] ? ul.top >= f[1].top && ul.top < f[1].top + 140 : false };
  });
  certo(antes === 1 && r.n === 2 && r.dentro2, JSON.stringify({ antes, ...r }));
  await p.keyboard.press('Home'); await p.keyboard.press('Backspace'); await espera(200);
  certo(await p.$$eval('.dc-folha', (f) => f.length) === 1, 'Backspace não tirou a quebra');
  await p.keyboard.press('Control+Enter'); await espera(200);
});
await caso('Layout › Orientação › Paisagem: a folha deita; Margens › Estreita: o texto chega a 1,27 cm', async () => {
  await aba('Layout');
  await menu('orientacaoDoc', 'pagina.orientacao|paisagem'); await espera(250);
  const f = await p.$eval('.dc-folha', (x) => { const r = x.getBoundingClientRect(); return [r.width, r.height]; });
  certo(f[0] > f[1], 'folha ' + f);
  await menu('margensDoc', 'pagina.margens|estreita'); await espera(250);
  const d = await p.evaluate(() => document.querySelector('[data-dc-editor]').getBoundingClientRect().left - document.querySelector('.dc-folha').getBoundingClientRect().left);
  certo(Math.abs(d - 36 * 4 / 3) < 1.5, 'margem ' + d);
});
await caso('Exibir › Zoom 50%: a folha fica com metade do tamanho; 100% volta', async () => {
  await aba('Exibir');
  const l0 = await p.$eval('.dc-folha', (x) => x.getBoundingClientRect().width);
  await menu('zoomDoc', 'exibir.zoom|50'); await espera(150);
  const l1 = await p.$eval('.dc-folha', (x) => x.getBoundingClientRect().width);
  await cmd('exibir.zoom100'); await espera(150);
  const l2 = await p.$eval('.dc-folha', (x) => x.getBoundingClientRect().width);
  certo(Math.abs(l1 - l0 / 2) < 2 && Math.abs(l2 - l0) < 2, [l0, l1, l2].join(' '));
});
await caso('guardado no aparelho: recarregar mantém negrito, título, lista e paisagem', async () => {
  await espera(900);
  await p.reload(); await p.waitForSelector('.dc-texto .dc-p span[data-rpr]');
  await espera(300);
  const ps = await pars();
  const f = await p.$eval('.dc-folha', (x) => { const r = x.getBoundingClientRect(); return r.width > r.height; });
  certo(ps[1].css.startsWith('21.3') && ps[2].m === '1.' && f, JSON.stringify([ps[1], ps[2], f]));
});

let arquivo = null;
await caso('Salvar como Word baixa o .docx', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-cmd="arquivo.exportarWord"]')]);
  arquivo = join(mkdtempSync(join(tmpdir(), 'vt-doc-')), 'formatado.docx');
  await d.saveAs(arquivo);
  return readFileSync(arquivo).length + ' bytes';
});
await caso('conferente de fora (python-docx): negrito, itálico, 16 pt, Título 1, listas, quebra e paisagem', async () => {
  certo(arquivo, 'sem arquivo');
  const py = `
import sys, docx
from docx.shared import Pt
d = docx.Document(sys.argv[1])
ps = d.paragraphs
r = ps[0].runs[0]
out = []
out.append('negrito' if r.bold else 'SEM negrito')
out.append('italico' if r.italic else 'SEM italico')
out.append('16pt' if r.font.size == Pt(16) else 'tamanho %s' % r.font.size)
out.append('centro' if ps[0].alignment == 1 else 'alin %s' % ps[0].alignment)
out.append('titulo1' if ps[1].style.name.lower() in ('heading 1','título 1') else 'estilo %s' % ps[1].style.name)
nums = [p for p in ps if p._p.pPr is not None and p._p.pPr.numPr is not None]
out.append('listas %d' % len(nums))
out.append('quebra' if any('w:br' in r._r.xml and 'type="page"' in r._r.xml for p in ps for r in p.runs) else 'SEM quebra')
s = d.sections[-1]
out.append('paisagem' if s.page_width > s.page_height else 'retrato')
out.append('margem %.2f' % s.left_margin.cm)
print(' '.join(out))
`;
  const f = join(tmpdir(), 'vt-confere.py'); writeFileSync(f, py);
  const r = execFileSync('python3', ['-I', f, arquivo]).toString().trim();
  certo(r === 'negrito italico 16pt centro titulo1 listas 8 quebra paisagem margem 1.27', r);
  return r;
});
await caso('LibreOffice abre o .docx e dá o mesmo número de páginas da tela', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vt-pdf-'));
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', dir, arquivo], { stdio: 'ignore', timeout: 120000 });
  const info = execFileSync('pdfinfo', [join(dir, 'formatado.pdf')]).toString();
  const n = Number(/Pages:\s+(\d+)/.exec(info)[1]);
  await p.goto(BASE + '#/docx'); /* volta só para contar as folhas do mesmo arquivo */
  await p.goBack(); await p.waitForSelector('.dc-texto .dc-p'); await espera(300);
  const tela = await p.$$eval('.dc-folha', (f) => f.length);
  certo(n === tela, `LibreOffice ${n}, tela ${tela}`);
  return n + ' páginas';
});
await caso('nenhum erro no console', async () => certo(!erros.length, erros.slice(0, 3).join(' | ')));

console.log(`\nformatação do Documento: ${ok} ok, ${falhas} falhas`);
await nav.close();
process.exit(falhas ? 1 : 0);
