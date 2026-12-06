/* Vértice Docs v0.6.155 (0.7.7b): Parágrafo como no Word: a janela com as duas abas (Nível do tópico, Direção, Exceções), Tabulação
   (parada à direita com pontinhos, desenhada na folha), Bordas (inferior, externas juntando dois parágrafos, Linha Horizontal, janela
   Bordas e Sombreamento), Sombreamento, Classificar, Distribuído e Inserir › Letra Capitular (no texto, na margem, nenhuma); o .docx.
   Falha na v0.6.154. Uso: node scripts/testar-paragrafo-word-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'paragrafo-word-'));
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

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Nome do coletor\tData'); await p.keyboard.press('Enter');
await p.keyboard.type('Pera'); await p.keyboard.press('Enter'); await p.keyboard.type('Abacaxi'); await p.keyboard.press('Enter'); await p.keyboard.type('Manga'); await p.keyboard.press('Enter');
await p.keyboard.type('Caixa um da amostra.'); await p.keyboard.press('Enter'); await p.keyboard.type('Caixa dois da amostra.'); await p.keyboard.press('Enter');
await p.keyboard.type('Era uma vez um talhão de acerola orgânica que precisava de análise de solo, folha e água todo mês, com coleta registrada e cadeia de custódia preenchida para o laboratório, sem faltar nenhum dado da amostra.'); await p.keyboard.press('Enter');
await p.keyboard.type('Texto final.'); await espera(400);

await caso('Página Inicial tem Classificar, Sombreamento e Bordas; Inserir tem Letra Capitular; a janela Parágrafo tem as duas abas e Tabulação', async () => {
  await aba('Página Inicial'); const b = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa]', (l) => l.map((x) => x.getAttribute('data-cmd') || x.getAttribute('data-menu-faixa')));
  await aba('Inserir'); const i = await p.$$eval('.ribbon [data-menu-faixa]', (l) => l.map((x) => x.getAttribute('data-menu-faixa')));
  await aba('Página Inicial'); await noParagrafo('Pera'); await p.click('.ribbon .rb-lanca[data-cmd="formatar.paragrafo"]'); await p.waitForSelector('[data-janela-paragrafo]');
  const abas = await p.$$eval('[data-aba-paragrafo]', (l) => l.map((x) => x.textContent)); const tab = !!(await p.$('[data-paragrafo-tabs]'));
  await p.click('[data-aba-paragrafo="quebras"]'); const exc = !!(await p.$('[data-campo="semHifen"]')) && !!(await p.$('[data-campo="semNumLinha"]'));
  await p.keyboard.press('Escape'); await espera(200);
  certo(['formatar.classificarTexto', 'sombreamentoParDoc', 'bordasParDoc'].every((x) => b.includes(x)) && i.includes('capitularDoc') && abas.length === 2 && tab && exc, JSON.stringify({ abas, tab, exc }));
});

await caso('Tabulação: parada à direita em 12 cm com pontinhos; "Data" termina em 12 cm e os pontinhos aparecem', async () => {
  await noParagrafo('Nome do coletor'); await p.click('.ribbon .rb-lanca[data-cmd="formatar.paragrafo"]'); await p.waitForSelector('[data-janela-paragrafo]');
  await p.click('[data-paragrafo-tabs]'); await p.waitForSelector('[data-janela-tabs]');
  await p.fill('[data-campo="pos"]', '12'); await p.click('[data-campo="tipo"][data-valor="right"]'); await p.click('[data-campo="lider"][data-valor="dot"]'); await p.click('[data-tab="definir"]');
  await p.click('[data-janela-ok]'); await espera(900);
  const r = await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes('Nome do coletor')); const t = el.querySelector('.dc-tab'); const er = el.getBoundingClientRect(), esc = er.width / el.offsetWidth; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.includes('Data')) u = n; const g = document.createRange(); g.setStart(u, u.data.indexOf('Data') + 3); g.setEnd(u, u.data.indexOf('Data') + 4); return { fim: (g.getBoundingClientRect().right - er.left) / esc * 0.75, lider: t ? getComputedStyle(t).backgroundImage : '' }; });
  certo(Math.abs(r.fim - 12 * 72 / 2.54) < 4 && /radial-gradient/.test(r.lider), JSON.stringify(r));
});

await caso('Parágrafo: Nível do tópico 1 e Distribuído (Ctrl+Shift+J) no parágrafo longo', async () => {
  await noParagrafo('Era uma vez'); await p.keyboard.press('Control+Shift+j'); await espera(400);
  const c = await estiloP('Era uma vez', ['text-align-last']);
  await p.keyboard.press('Control+Shift+j'); await p.keyboard.press('Control+j'); await espera(200);
  await noParagrafo('Texto final'); await p.click('.ribbon .rb-lanca[data-cmd="formatar.paragrafo"]'); await p.waitForSelector('[data-janela-paragrafo]');
  await p.selectOption('[data-campo="nivelTopico"]', '0'); await p.click('[data-janela-ok]'); await espera(300);
  certo(c['text-align-last'] === 'justify', JSON.stringify(c));
});

await caso('Bordas: Borda Inferior em "Pera"; Bordas Externas nos dois "Caixa" viram uma caixa só', async () => {
  await noParagrafo('Pera'); await menu('bordasParDoc', 'paragrafo.borda|inferior');
  const a = await estiloP('Pera', ['border-bottom-style', 'border-top-style']);
  await escolherParagrafos('Caixa um', 'Caixa dois'); await menu('bordasParDoc', 'paragrafo.borda|externas'); await espera(500);
  const u = await estiloP('Caixa um', ['border-top-style', 'border-bottom-style', 'border-left-style']), d = await estiloP('Caixa dois', ['border-top-style', 'border-bottom-style', 'border-left-style']);
  certo(a['border-bottom-style'] === 'solid' && a['border-top-style'] === 'none' && u['border-top-style'] === 'solid' && u['border-bottom-style'] === 'none' && d['border-top-style'] === 'none' && d['border-bottom-style'] === 'solid' && u['border-left-style'] === 'solid' && d['border-left-style'] === 'solid', JSON.stringify({ a, u, d }));
});

await caso('Sombreamento cinza claro em "Manga"; janela Bordas e Sombreamento: caixa dupla azul de 1,5 pt em "Abacaxi"', async () => {
  await noParagrafo('Manga'); await menu('sombreamentoParDoc', 'paragrafo.sombreamento|D9D9D9');
  const s = await estiloP('Manga', ['background-color']);
  await noParagrafo('Abacaxi'); await menu('bordasParDoc', 'paragrafo.bordasSombreamento'); await p.waitForSelector('[data-janela-bordas]');
  await p.click('[data-campo="config"][data-valor="caixa"]'); await p.selectOption('[data-campo="val"]', 'double'); await p.selectOption('[data-campo="sz"]', '1.5'); await p.fill('[data-campo="cor"]', '#1f4e79');
  await p.click('[data-janela-ok]'); await espera(500);
  const b = await estiloP('Abacaxi', ['border-top-style', 'border-top-color', 'border-right-style']);
  certo(s['background-color'] === 'rgb(217, 217, 217)' && b['border-top-style'] === 'double' && b['border-right-style'] === 'double' && b['border-top-color'] === 'rgb(31, 78, 121)', JSON.stringify({ s, b }));
});

await caso('Classificar: Pera, Abacaxi, Manga ficam Abacaxi, Manga, Pera (o formato vai junto)', async () => {
  await escolherParagrafos('Pera', 'Manga'); await botao('formatar.classificarTexto'); await p.waitForSelector('[data-janela-classificar-texto]');
  await p.click('[data-janela-ok]'); await espera(500);
  const t = (await paras()).slice(1, 4), s = await estiloP('Manga', ['background-color']);
  certo(JSON.stringify(t) === '["Abacaxi","Manga","Pera"]' && s['background-color'] === 'rgb(217, 217, 217)', JSON.stringify({ t, s }));
});

await caso('Linha Horizontal: um parágrafo com a linha embaixo entra depois de "Texto final"', async () => {
  const antes = (await paras()).length; await noParagrafo('Texto final'); await menu('bordasParDoc', 'paragrafo.linhaHorizontal');
  const n = await p.$$eval('.dc-texto > .dc-p', (l) => { const i = l.findIndex((e) => e.textContent.includes('Texto final')); const x = l[i + 1]; return { total: l.length, borda: x ? getComputedStyle(x).borderBottomStyle : '' }; });
  certo(n.total === antes + 1 && n.borda === 'solid', JSON.stringify({ antes, n }));
});

await caso('Letra Capitular: o "E" fica grande, flutua e o texto contorna; Na Margem vai para fora; Nenhuma volta ao normal', async () => {
  await noParagrafo('Era uma vez'); await aba('Inserir'); await menu('capitularDoc', 'inserir.capitular|drop'); await espera(900);
  const c = await p.evaluate(() => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; const i = ps.findIndex((e) => e.textContent.startsWith('ra uma vez')); const cap = ps[i - 1]; const cs = getComputedStyle(cap), span = cap.querySelector('span') || cap; const r = ps[i].getBoundingClientRect(), ini = document.createRange(); const t = ps[i].firstChild.nodeType === 3 ? ps[i].firstChild : document.createTreeWalker(ps[i], 4).nextNode(); ini.setStart(t, 0); ini.setEnd(t, 1); return { letra: cap.textContent, float: cs.float, pt: parseFloat(getComputedStyle(span).fontSize) * 0.75, recuo: ini.getBoundingClientRect().left - r.left }; });
  await menu('capitularDoc', 'inserir.capitular|margin'); await espera(700);
  const m = await p.evaluate(() => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; const i = ps.findIndex((e) => e.textContent.startsWith('ra uma vez')); const cap = ps[i - 1], r = ps[i].getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(cap); return { fora: g.getBoundingClientRect().right <= r.left + 2 }; });
  await menu('capitularDoc', 'inserir.capitular|none'); await espera(600);
  const t = (await paras()).find((x) => x.startsWith('Era uma vez'));
  certo(c.letra === 'E' && c.float === 'left' && c.pt > 30 && c.recuo > 15 && m.fora && !!t, JSON.stringify({ c, m, t: !!t }));
});

let arq;
await caso('Salvar como Word: w:tabs, pBdr (bottom, a caixa dupla), shd, outlineLvl, jc e a letra capitular (framePr dropCap)', async () => {
  await noParagrafo('Era uma vez'); await menu('capitularDoc', 'inserir.capitular|drop'); await espera(500);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'paragrafo.docx'); await d.saveAs(arq);
  const x = xmlDe(arq, 'word/document.xml');
  const falta = [/<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="6803"\/><\/w:tabs>|<w:tab w:val="right" w:leader="dot" w:pos="680[34]"\/>/, /<w:bottom w:val="single" w:sz="4" w:space="1" w:color="auto"\/>/, /<w:top w:val="double" w:sz="12" w:space="1" w:color="1F4E79"\/>/, /<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"\/>/, /<w:outlineLvl w:val="0"\/>/, /<w:framePr w:dropCap="drop" w:lines="3"/].filter((r) => !r.test(x)).map(String);
  certo(!falta.length, JSON.stringify(falta));
});

await caso('o LibreOffice abre: o texto todo e a ordem classificada no PDF', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('Abacaxi' in t and t.index('Abacaxi') < t.index('Pera') and 'Texto final' in t and 'Nome do coletor' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
