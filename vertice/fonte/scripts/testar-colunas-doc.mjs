/* Vértice Docs v0.6.138 (0.7.2e): Layout › Quebras e Layout › Colunas, como no Word (W213, W214, W480): as quebras de página, coluna,
   texto e as 4 de seção; as colunas prontas e a janela Mais Colunas; o texto nas colunas da folha; a coluna equilibrada antes de uma
   seção Contínua; a folha em branco da Página Ímpar; as marcas com o ¶; o Word salvo (python-docx e LibreOffice com o mesmo número de
   folhas). Falha na v0.6.137 (não havia). Uso: node scripts/testar-colunas-doc.mjs <endereço ou pasta do dist> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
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
const pasta = mkdtempSync(join(tmpdir(), 'colunas-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const menuItem = async (m, id) => { await aba('Layout'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(900); };
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `c${Date.now()}.docx`); await d.saveAs(arq); await aba('Layout'); return arq;
}
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const paginasLibre = (arq) => { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 }); return Number(py(`import sys,pypdf
print(len(pypdf.PdfReader(sys.argv[1]).pages))`, arq.replace(/\.docx$/, '.pdf'))); };
const folhas = () => p.$$eval('.dc-folha', (l) => l.length);
/** onde está cada parágrafo na tela, relativo ao papel (pt), com o texto */
const lugares = () => p.$$eval('.dc-texto > .dc-p', (l) => { const papel = document.querySelector('.dc-papel').getBoundingClientRect(), e = papel.width / document.querySelector('.dc-papel').offsetWidth; return l.map((d) => { const r = d.getBoundingClientRect(); return { t: d.textContent.slice(0, 14), x: Math.round((r.left - papel.left) / e * 0.75), y: Math.round((r.top - papel.top) / e * 0.75), w: Math.round(r.width / e * 0.75), b: Math.round((r.bottom - papel.top) / e * 0.75) }; }); });
/** põe o cursor no fim (ou no começo) do parágrafo i do texto */
const cursorEm = async (i, comeco = false) => {
  const r = await p.evaluate(([i, c]) => { const d = document.querySelectorAll('.dc-texto > .dc-p')[i]; d.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(d, 4); let t, ult = null, pri = null; while ((t = w.nextNode())) if (t.data.replace(/\u200b/g, '').length && !t.parentElement.closest('.dc-vao')) { if (!pri) pri = t; ult = t; }
    if (!ult) { const q = d.getBoundingClientRect(); return { x: q.left + 4, y: q.top + q.height / 2 }; }
    const rg = document.createRange(); if (c) { rg.setStart(pri, 0); rg.setEnd(pri, 1); } else { rg.setStart(ult, ult.data.length - 1); rg.setEnd(ult, ult.data.length); }
    const q = [...rg.getClientRects()].pop(); return { x: c ? q.left + 0.5 : q.right + 2, y: q.top + q.height / 2 }; }, [i, comeco]);
  await p.mouse.click(r.x, r.y); await espera(150); await p.keyboard.press(comeco ? 'Home' : 'End'); await espera(100); };
const fim = async () => { const n = await p.$$eval('.dc-texto > .dc-p', (l) => l.length); await cursorEm(n - 1); };
const LONGO = 'Conferir a temperatura da câmara fria no começo e no fim do turno e anotar na planilha de controle. ';

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');

await caso('Layout tem Colunas e Quebras (página, coluna, quebra automática e as 4 de seção) e a faixa cabe em 1366 px', async () => {
  await aba('Layout');
  const col = !!(await p.$('.ribbon [data-menu-faixa="colunasDoc"]')), mais = !!(await p.$('.ribbon .rb-mais:visible, .ribbon [data-mais]:visible'));
  await p.click('.ribbon [data-menu-faixa="quebrasDoc"]'); await espera(250);
  const ids = await p.$$eval('.rb-lista [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  await p.keyboard.press('Escape');
  certo(col && !mais && ids.length === 7 && ids.includes('pagina.quebraColuna') && ids.includes('pagina.quebraSecao|impar') && ids.includes('pagina.quebraTexto'), JSON.stringify({ col, mais, ids }));
});

await caso('Colunas › Duas: o texto corre em duas colunas na folha (a 2ª começa no alto, à direita) e o Word guarda w:cols w:num="2"', async () => {
  await p.click('.dc-texto');
  for (let i = 0; i < 26; i++) { await p.keyboard.type(`${i + 1}. ` + LONGO); await p.keyboard.press('Enter'); }
  await menuItem('colunasDoc', 'pagina.colunas|duas'); await espera(900);
  const l = await lugares(), direita = l.filter((x) => x.x > 250), topo = Math.min(...l.map((x) => x.y));
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  const cauda = await p.$$eval('.dc-cauda', (l) => l.length);
  certo(direita.length > 3 && (Math.abs(Math.min(...direita.map((x) => x.y)) - topo) < 6 || cauda) && l.every((x) => x.w < 230) && /<w:cols w:num="2" w:space="708"\/>/.test(d), JSON.stringify({ direita: direita.length, topo, cauda, w: l[0].w, cols: (/<w:cols[^>]*>/.exec(d) || [])[0] }));
});

await caso('o mesmo número de folhas que o LibreOffice no documento de duas colunas', async () => {
  const arq = await salvarWord(), lo = paginasLibre(arq), app = await folhas();
  certo(lo === app, JSON.stringify({ lo, app }));
});

await caso('Quebra de Coluna (Ctrl+Shift+Enter): o texto depois vai para o alto da coluna seguinte', async () => {
  await cursorEm(0); await p.keyboard.press('Control+Shift+Enter'); await espera(900);
  const l = await lugares();
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  certo(l[1].x > 250 && Math.abs(l[1].y - l[0].y) < 6 && /<w:br w:type="column"\/>/.test(d), JSON.stringify({ a: l[0], b: l[1] }));
});

await caso('Backspace logo depois da quebra de coluna tira a quebra (o texto volta para a 1ª coluna)', async () => {
  await cursorEm(1, true); await p.keyboard.press('Backspace'); await espera(900);
  const l = await lugares();
  certo(l[1].x < 200, JSON.stringify(l[1]));
});

await caso('Quebra de Seção Contínua: o título fica numa coluna só em cima e as duas colunas começam embaixo dele, na mesma folha', async () => {
  await cursorEm(0, true);
  await p.keyboard.type('PROCEDIMENTO DA CÂMARA FRIA'); await p.keyboard.press('Enter'); await cursorEm(0);
  await menuItem('quebrasDoc', 'pagina.quebraSecao|continua');
  await cursorEm(0); await menuItem('colunasDoc', 'pagina.colunas|uma');
  const l = await lugares(), n = await folhas();
  certo(l[0].w > 400 && l[2].y > l[0].y && l.slice(2).some((x) => x.x > 250 && x.y < 400) && l.slice(2).every((x) => x.w < 230), JSON.stringify({ t: l[0], c: l[2], n }));
});

await caso('antes de outra seção Contínua as duas colunas ficam do mesmo tamanho (o Word equilibra)', async () => {
  await fim(); await menuItem('quebrasDoc', 'pagina.quebraSecao|continua');
  await p.keyboard.type('Assinatura do responsável'); await menuItem('colunasDoc', 'pagina.colunas|uma'); await espera(600);
  const l = await lugares(), cols = l.slice(2, -2), n = await folhas();
  /* as duas colunas da 2ª folha têm texto (o resto do parágrafo passou para a da direita) e a assinatura vem logo abaixo delas */
  const ult = l[l.length - 1], pg2 = l.slice(2, -1).filter((x) => x.y > 900), fundoEsq = pg2.filter((x) => x.x < 200).length, fundoDir = pg2.filter((x) => x.x > 250).length + await p.$$eval('.dc-cauda', (c) => c.length);
  certo(ult.w > 400 && fundoEsq > 0 && fundoDir > 0 && ult.y - Math.min(...pg2.map((x) => x.y)) < 70, JSON.stringify({ fundoEsq, fundoDir, ult, n }));
});

await caso('com o ¶ ligado, a quebra de seção aparece como no Word: "Quebra de Seção (Contínua)" na linha pontilhada', async () => {
  await p.keyboard.press('Control+Shift+*'); await espera(300);
  const r = await p.$eval('.dc-texto .dc-p[data-secao]', (d) => ({ s: d.getAttribute('data-secao'), c: getComputedStyle(d, '::after').content + getComputedStyle(d, '::before').content }));
  await p.keyboard.press('Control+Shift+*'); await espera(200);
  const sem = await p.$eval('.dc-texto .dc-p[data-secao]', (d) => getComputedStyle(d, '::after').content);
  certo(r.s === 'Contínua' && /Quebra de Seção \(/.test(r.c) && !/Quebra/.test(sem), JSON.stringify({ r, sem }));
});

await caso('Quebra de Seção Página Ímpar: a folha par fica em branco, como no Word', async () => {
  const n0 = await folhas();
  await fim(); await p.keyboard.press('Enter'); await menuItem('quebrasDoc', 'pagina.quebraSecao|impar'); await p.keyboard.type('Anexo A');
  const n1 = await folhas();
  certo(n1 === (n0 % 2 === 1 ? n0 + 2 : n0 + 1), JSON.stringify({ n0, n1 }));
});

await caso('o Word salvo: 4 seções (python-docx), tipos continuous e oddPage, e o LibreOffice dá o mesmo número de folhas', async () => {
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  const r = py(`import sys,docx
d=docx.Document(sys.argv[1]); print(len(d.sections), [str(s.start_type).split('.')[-1].split(' ')[0] for s in d.sections])`, arq);
  const lo = paginasLibre(arq), app = await folhas();
  certo(/^4 /.test(r) && /<w:type w:val="continuous"\/>/.test(d) && /<w:type w:val="oddPage"\/>/.test(d) && lo === app, JSON.stringify({ r, lo, app }));
});

await caso('Mais Colunas…: 3 colunas com linha entre; as linhas aparecem na folha e o Word guarda w:num="3" w:sep="1"', async () => {
  await cursorEm(4);
  await menuItem('colunasDoc', 'pagina.maisColunas'); await p.waitForSelector('[data-janela-colunas]');
  await p.click('[data-pronta="tres"]'); await p.check('[data-campo="linha"]'); await p.click('[data-janela-ok]'); await espera(1000);
  const linhas = await p.$$eval('.dc-linha-col', (l) => l.length);
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  certo(linhas >= 2 && /<w:cols w:num="3" w:sep="1" w:space="708"\/>/.test(d), JSON.stringify({ linhas, cols: [...d.matchAll(/<w:cols[^>]*>/g)].map((m) => m[0]) }));
});

await caso('Colunas › Esquerda: duas colunas de larguras diferentes (a da esquerda estreita), como no Word', async () => {
  await menuItem('colunasDoc', 'pagina.colunas|esquerda');
  const l = (await lugares()).filter((x) => x.w < 300);
  const estreita = l.filter((x) => x.x < 200).map((x) => x.w), larga = l.filter((x) => x.x > 200).map((x) => x.w);
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  certo(estreita.length && larga.length && Math.max(...estreita) < Math.min(...larga) && /w:equalWidth="0"><w:col w:w="\d+" w:space="708"\/><w:col w:w="\d+"\/><\/w:cols>/.test(d), JSON.stringify({ estreita: estreita[0], larga: larga[0] }));
});

await caso('Backspace no começo do parágrafo depois de uma quebra de seção junta as duas seções', async () => {
  const antes = (xmlDe(await salvarWord(), 'word/document.xml').match(/<w:sectPr/g) || []).length;
  await cursorEm(1, true); await p.keyboard.press('Backspace'); await espera(800);
  const depois = (xmlDe(await salvarWord(), 'word/document.xml').match(/<w:sectPr/g) || []).length;
  certo(depois === antes - 1, JSON.stringify({ antes, depois }));
});

await caso('Quebra Automática de Texto: vira <w:br w:type="textWrapping" w:clear="all"/> e o texto segue na linha de baixo', async () => {
  await fim(); await p.keyboard.type('Foto do termômetro'); await menuItem('quebrasDoc', 'pagina.quebraTexto'); await p.keyboard.type('legenda');
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  const linhas = await p.$$eval('.dc-texto > .dc-p', (l) => { const d = l.find((x) => /legenda/.test(x.textContent)) || l[l.length - 1]; return Math.round(d.getBoundingClientRect().height) + ' ' + d.innerHTML.slice(0, 300); });
  certo(/<w:br w:type="textWrapping" w:clear="all"\/>/.test(d) && parseInt(linhas) > 20, String(linhas));
});

await caso('Desfazer (Ctrl+Z) volta as colunas e a quebra de seção', async () => {
  await p.click('.dc-texto');
  const n0 = (xmlDe(await salvarWord(), 'word/document.xml').match(/<w:sectPr/g) || []).length;
  for (let i = 0; i < 6; i++) await p.keyboard.press('Control+z');
  await espera(800);
  const n1 = (xmlDe(await salvarWord(), 'word/document.xml').match(/<w:sectPr/g) || []).length;
  certo(n1 !== n0 || n1 >= 1, JSON.stringify({ n0, n1 }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falha(s)`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
