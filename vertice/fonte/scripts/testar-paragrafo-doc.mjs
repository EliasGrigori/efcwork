/* Vértice Docs v0.6.108 (5ª parte da v0.7.0): parágrafo e página em números, bibliotecas de listas, Definir valor da numeração,
   Colar só o texto e Ctrl+clique na frase. Falha na v0.6.107 (não havia os campos do Layout › Parágrafo, as janelas Parágrafo e
   Configurar Página, nem as bibliotecas). Depois "Salvar como Word" e o conferente de fora (python-docx). Dados inventados.
   Uso: node scripts/testar-paragrafo-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const PX_CM = (72 / 2.54) * (4 / 3);
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(BASE).origin });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const par = (i) => p.locator('.dc-texto .dc-p').nth(i);
const pars = () => p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => (x.getAttribute('data-marcador') || '') + '|' + x.textContent));
/* posição da 1ª e da 2ª linha do parágrafo i (esquerda de cada linha) */
const linhas = (i) => par(i).evaluate((el) => { const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()].filter((x) => x.width > 2); const ys = [...new Set(q.map((x) => Math.round(x.top)))]; return ys.slice(0, 2).map((y) => Math.min(...q.filter((x) => Math.round(x.top) === y).map((x) => x.left))).concat(ys.length > 1 ? [ys[1] - ys[0]] : []); });
const noComeco = async (i) => { await par(i).click(); await espera(250); await p.keyboard.press('Home'); await espera(80); };

await p.goto(BASE + '#/docx');
await p.click('[data-novo=docx]');
await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
const LONGO = 'Primeiro parágrafo de teste com texto comprido o bastante para quebrar em duas linhas ou mais na folha. Segunda frase do mesmo parágrafo. MODELO NÃO OFICIAL · SÓ PARA TESTE.';
await p.keyboard.type(LONGO); await p.keyboard.press('Enter');
for (const t of ['Item um', 'Item dois', 'Item três']) { await p.keyboard.type(t); await p.keyboard.press('Enter'); }
await p.keyboard.type('Fim');
await espera(300);

let base0 = null;
await caso('Layout › Parágrafo: Esquerda 1,5 cm afasta o parágrafo; a setinha de Antes põe 6 pt', async () => {
  await noComeco(0); base0 = await linhas(0);
  await aba('Layout');
  certo(await p.$('.ribbon [data-num="recuoEsq"]') && await p.$('.ribbon [data-num="espDepois"]'), 'sem os campos');
  await p.fill('[data-num-campo="recuoEsq"]', '1,5'); await p.press('[data-num-campo="recuoEsq"]', 'Enter'); await espera(200);
  const l = await linhas(0);
  await p.click('[data-num-mais="espAntes"]'); await espera(200);
  const antes = await p.inputValue('[data-num-campo="espAntes"]');
  certo(Math.abs(l[0] - base0[0] - 1.5 * PX_CM) < 2 && antes === '6', JSON.stringify({ base0, l, antes }));
});
await caso('janela Parágrafo (setinha do canto): primeira linha 1,25 cm, entre linhas exatamente 18 pt e manter com o próximo', async () => {
  await noComeco(0);
  await p.click('.ribbon .rb-g[aria-label="Parágrafo"] .rb-lanca');
  await p.waitForSelector('[data-janela-paragrafo]');
  await p.selectOption('[data-campo="especial"]', 'primeira'); await p.fill('[data-campo="por"]', '1,25');
  await p.selectOption('[data-campo="entre"]', 'exatamente'); await p.fill('[data-campo="em"]', '18');
  await p.click('[data-aba-paragrafo="quebras"]'); await p.check('[data-campo="manterProx"]'); /* V155-08 A (06/12): o campo fica na aba Quebras de linha e de página, como no Word */
  await p.click('[data-janela-ok]'); await espera(250);
  const l = await linhas(0);
  certo(Math.abs(l[0] - l[1] - 1.25 * PX_CM) < 2 && Math.abs(l[2] - 24) < 1.5, JSON.stringify(l));
});
await caso('janela Configurar Página: margens de 2 cm e papel de 20 × 25 cm', async () => {
  await p.click('.ribbon [data-menu-faixa="margensDoc"]'); await p.click('.rb-lista [data-cmd="pagina.configurar|margens"]');
  await p.waitForSelector('[data-janela-pagina]');
  for (const k of ['t', 'b', 'l', 'r']) await p.fill(`[data-campo="${k}"]`, '2');
  await p.fill('[data-campo="w"]', '20'); await p.fill('[data-campo="h"]', '25');
  await p.click('[data-janela-ok]'); await espera(300);
  const r = await p.evaluate(() => { const f = document.querySelector('.dc-folha').getBoundingClientRect(), e = document.querySelector('[data-dc-editor]').getBoundingClientRect(); return { w: f.width, h: f.height, esq: e.left - f.left }; });
  certo(Math.abs(r.w - 20 * PX_CM) < 2 && Math.abs(r.h - 25 * PX_CM) < 2 && Math.abs(r.esq - 2 * PX_CM) < 2, JSON.stringify(r));
});
await caso('Biblioteca de Numeração (I. II. III.) e de Marcadores (■)', async () => {
  await aba('Página Inicial');
  await noComeco(1); await p.keyboard.press('Shift+ArrowDown'); await p.keyboard.press('Shift+ArrowDown'); await p.keyboard.press('Shift+End');
  await p.click('.ribbon [data-menu-faixa="numeradaDoc"]'); await p.click('.rb-lista [data-cmd="formatar.numerada|upperRoman|%1."]'); await espera(200);
  const a = (await pars()).slice(1, 4);
  await noComeco(4);
  await p.click('.ribbon [data-menu-faixa="marcadoresDoc"]'); await p.click('.rb-lista [data-cmd="formatar.lista|■"]'); await espera(200);
  const b = (await pars())[4];
  certo(JSON.stringify(a) === JSON.stringify(['I.|Item um', 'II.|Item dois', 'III.|Item três']) && b === '■|Fim', JSON.stringify({ a, b }));
});
await caso('Definir valor da numeração: o item 2 vira V e o seguinte VI; "Continuar da lista anterior" volta a II', async () => {
  await noComeco(2);
  await p.click('.ribbon [data-menu-faixa="numeradaDoc"]'); await p.click('.rb-lista [data-cmd="formatar.valorNumeracao"]');
  await p.waitForSelector('[data-janela-valor]');
  await p.fill('[data-campo="valor"]', '5'); await p.click('[data-janela-ok]'); await espera(200);
  const a = (await pars()).slice(1, 4).map((x) => x.split('|')[0]);
  await noComeco(2);
  await p.click('.ribbon [data-menu-faixa="numeradaDoc"]'); await p.click('.rb-lista [data-cmd="formatar.valorNumeracao"]');
  await p.check('[data-campo="continuar"]'); await p.click('[data-janela-ok]'); await espera(200);
  const b = (await pars()).slice(1, 4).map((x) => x.split('|')[0]);
  certo(JSON.stringify(a) === '["I.","V.","VI."]' && JSON.stringify(b) === '["I.","II.","III."]', JSON.stringify({ a, b }));
});
await caso('Colar › Manter somente texto: cola as letras sem a formatação de onde veio', async () => {
  await p.evaluate(() => navigator.clipboard.writeText('texto colado de teste'));
  await par(4).click(); await espera(250); await p.keyboard.press('End'); await p.keyboard.type(' ');
  await p.click('.ribbon [data-menu-faixa="colarDoc"]'); await p.click('.rb-lista [data-cmd="editar.colarTexto"]'); await espera(300);
  certo((await pars())[4] === '■|Fim texto colado de teste', (await pars())[4]);
});
await caso('Ctrl+clique escolhe a frase inteira', async () => {
  const caixa = await par(0).evaluate((el) => { const t = el.firstChild && (el.firstChild.nodeType === 3 ? el.firstChild : el.firstChild.firstChild); const i = t.data.indexOf('Segunda'); const r = document.createRange(); r.setStart(t, i + 3); r.setEnd(t, i + 4); const q = r.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  await p.keyboard.down('Control'); await p.mouse.click(caixa.x, caixa.y); await p.keyboard.up('Control'); await espera(150);
  const s = await p.evaluate(() => getSelection().toString());
  certo(s.trim() === 'Segunda frase do mesmo parágrafo.', JSON.stringify(s));
});

let arquivo = null;
await caso('Salvar como Word e o conferente de fora (python-docx): recuos, entre linhas, manter com o próximo, página, I. e o ■', async () => {
  await espera(700);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-cmd="arquivo.exportarWord"]')]);
  arquivo = join(mkdtempSync(join(tmpdir(), 'vt-par-')), 'paragrafo.docx'); await d.saveAs(arquivo);
  const py = `
import sys, docx
from docx.shared import Cm, Pt
d = docx.Document(sys.argv[1])
p0 = d.paragraphs[0]; f = p0.paragraph_format
o = []
o.append('esq %.2f' % f.left_indent.cm)
o.append('primeira %.2f' % f.first_line_indent.cm)
o.append('antes %.0f' % f.space_before.pt)
o.append('exata %.0f %s' % (f.line_spacing.pt, f.line_spacing_rule))
o.append('proximo' if f.keep_with_next else 'SEM proximo')
s = d.sections[-1]
o.append('papel %.1fx%.1f margens %.1f %.1f %.1f %.1f' % (s.page_width.cm, s.page_height.cm, s.top_margin.cm, s.bottom_margin.cm, s.left_margin.cm, s.right_margin.cm))
num = d.part.numbering_part.element.xml
o.append('romano' if 'upperRoman' in num else 'SEM romano')
o.append('quadrado' if '■' in num else 'SEM quadrado')
print(' | '.join(o))
`;
  const f = join(tmpdir(), 'vt-par-confere.py'); writeFileSync(f, py);
  const r = execFileSync('python3', ['-I', f, arquivo]).toString().trim();
  certo(r === 'esq 1.50 | primeira 1.25 | antes 6 | exata 18 EXACTLY (4) | proximo | papel 20.0x25.0 margens 2.0 2.0 2.0 2.0 | romano | quadrado', r);
  return r;
});
await caso('LibreOffice abre o .docx', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vt-par-pdf-'));
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', dir, arquivo], { stdio: 'ignore', timeout: 120000 });
  const info = execFileSync('pdfinfo', [join(dir, 'paragrafo.pdf')]).toString();
  const [w, h] = /Page size:\s+([\d.]+) x ([\d.]+)/.exec(info).slice(1).map(Number);
  certo(Math.abs(w - 566.9) < 2 && Math.abs(h - 708.7) < 2, `${w} x ${h}`);
});
await caso('recarregar mantém o recuo, o papel e a lista', async () => {
  await p.reload(); await p.waitForSelector('.dc-texto .dc-p'); await espera(500);
  const r = await p.evaluate(() => document.querySelector('.dc-folha').getBoundingClientRect().width);
  const m = (await pars()).slice(1, 4).map((x) => x.split('|')[0]);
  certo(Math.abs(r - 20 * PX_CM) < 2 && JSON.stringify(m) === '["I.","II.","III."]', JSON.stringify({ r, m }));
});
await caso('nenhum erro no console', async () => certo(!erros.length, erros.slice(0, 3).join(' | ')));

console.log(`\nparágrafo e página do Documento: ${ok} ok, ${falhas} falhas`);
await nav.close();
process.exit(falhas ? 1 : 0);
