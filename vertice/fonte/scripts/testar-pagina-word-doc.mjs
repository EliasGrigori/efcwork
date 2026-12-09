/* Vértice Docs v0.6.169 (0.8.1a): página e direção como no Word. Grade do documento, Direção da seção e da tabela, Reduzir uma
   Página, Design › Efeitos, Opções › Numerais e o que vem de um Word em chinês ou japonês (Guia Fonético, Circundar Caracteres,
   Combinar, Tipografia Asiática) aparecendo e voltando igual. Falha na v0.6.168.
   Uso: node scripts/testar-pagina-word-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => { window.__impresso = (document.querySelector('.dc-imprimir') || {}).textContent || ''; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'pagina-word-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode() if sys.argv[2] in z.namelist() else "")', arq, nome);
const folhas = () => p.evaluate(() => { const m = /Página \d+ de (\d+)/.exec(document.body.innerText); return m ? Number(m[1]) : 0; });
async function salvar() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `p${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrir(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2000); await p.waitForSelector('.dc-texto');
}
async function novo() { await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); }
const janelaPagina = async () => { await aba('Layout'); await p.click('.ribbon .rb-lanca[data-cmd="pagina.configurar"]'); await p.waitForSelector('[data-janela-pagina]'); await espera(200); };
/* um .docx do Word: o document.xml dado, com o tema e os estilos de um arquivo do Vértice */
function wordCom(base, corpo, nome) {
  const arq = join(pasta, nome); writeFileSync(join(pasta, 'corpo.xml'), corpo);
  py(`import sys,zipfile
a=zipfile.ZipFile(sys.argv[1]); b=zipfile.ZipFile(sys.argv[2],'w')
for n in a.namelist():
    b.writestr(n, open(sys.argv[3]).read() if n=='word/document.xml' else a.read(n))
b.close()`, base, arq, join(pasta, 'corpo.xml'));
  return arq;
}
const DOC = (body) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="wps"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr></w:body></w:document>`;

await novo();
for (let i = 1; i <= 6; i++) { await p.keyboard.type(`Parágrafo ${i} do relatório de inspeção.`); await p.keyboard.press('Enter'); }
await p.keyboard.press('Control+Home');
let BASE = '';

await caso('Configurar Página › Grade do documento: "só a grade de linhas" com 20 linhas por página deixa cada linha da altura da grade; o .docx guarda o w:docGrid', async () => {
  const antes = await p.$$eval('.dc-area .dc-texto > .dc-p', (l) => l[1].getBoundingClientRect().top - l[0].getBoundingClientRect().top);
  await janelaPagina();
  const cartao = !!(await p.$('[data-secao="grade"]'));
  await p.selectOption('[data-campo="gTipo"]', 'lines'); await espera(150);
  await p.fill('[data-campo="gLinhas"]', '20'); await p.click('[data-janela-ok]'); await espera(1200);
  const depois = await p.$$eval('.dc-area .dc-texto > .dc-p', (l) => l[1].getBoundingClientRect().top - l[0].getBoundingClientRect().top);
  BASE = await salvar();
  const g = (/<w:docGrid[^>]*\/>/.exec(xmlDe(BASE, 'word/document.xml')) || [''])[0];
  const pitch = Number((/w:linePitch="(\d+)"/.exec(g) || [])[1]);
  certo(cartao && /w:type="lines"/.test(g) && Math.abs(pitch - Math.floor((16838 - 2834) / 20)) <= 1 && Math.abs(depois / (4 / 3) - (pitch / 20 * 1.08 + 8)) < 2, /* o Normal tem linhas de 1,08 e 8 pt depois: 1,08 linha da grade + 8 pt */ JSON.stringify({ cartao, g, antes, depois }));
  await janelaPagina(); await p.selectOption('[data-campo="gTipo"]', 'nenhuma'); await p.click('[data-janela-ok]'); await espera(1000);
  return `linha de ${Math.round(antes)} para ${Math.round(depois)} px`;
});

await caso('Configurar Página › Direção da seção da direita para a esquerda: com duas colunas, a 1.ª coluna fica à direita; o .docx guarda o w:bidi', async () => {
  await aba('Layout'); await p.click('.ribbon [data-menu-faixa="colunasDoc"]'); await espera(300); await p.click('.rb-lista [data-cmd="pagina.colunas|duas"]'); await espera(1000);
  const ltr = await p.$eval('.dc-area .dc-texto > .dc-p', (e) => e.getBoundingClientRect().left);
  await janelaPagina(); await p.selectOption('[data-campo="bidi"]', 'rtl'); await p.click('[data-janela-ok]'); await espera(1200);
  const rtl = await p.$eval('.dc-area .dc-texto > .dc-p', (e) => e.getBoundingClientRect().left);
  const x = xmlDe(await salvar(), 'word/document.xml');
  certo(rtl - ltr > 150 && /<w:bidi\/>/.test(x) && /<w:cols w:num="2"/.test(x), JSON.stringify({ ltr, rtl }));
  await janelaPagina(); await p.selectOption('[data-campo="bidi"]', 'ltr'); await p.click('[data-janela-ok]'); await espera(600);
  await aba('Layout'); await p.click('.ribbon [data-menu-faixa="colunasDoc"]'); await espera(300); await p.click('.rb-lista [data-cmd="pagina.colunas|uma"]'); await espera(800);
});

await caso('Propriedades da Tabela › Direção da tabela da direita para a esquerda: a 1.ª coluna vai para a direita; o .docx guarda o w:bidiVisual; e volta', async () => {
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]');
  await p.click('[data-q="2x1"]'); await espera(800);
  if (!(await p.$('.dc-area .dc-texto table'))) throw new Error('não consegui pôr a tabela');
  await p.keyboard.type('Um'); await p.keyboard.press('Tab'); await p.keyboard.type('Dois'); await espera(300);
  const pos = () => p.$$eval('.dc-area .dc-texto table td', (l) => l.slice(0, 2).map((td) => Math.round(td.getBoundingClientRect().left)));
  const antes = await pos();
  await p.click('.tab:has-text("Layout da Tabela")'); await p.click('.ribbon [data-cmd="tabelaDoc.propriedades"]'); await espera(500);
  await p.click('[data-campo="direcao-rtl"]'); await p.click('[data-janela-ok]'); await espera(1000);
  const depois = await pos();
  const x = xmlDe(await salvar(), 'word/document.xml');
  await p.click('.dc-area .dc-texto table td'); await p.click('.tab:has-text("Layout da Tabela")'); await p.click('.ribbon [data-cmd="tabelaDoc.propriedades"]'); await espera(500);
  const marcado = await p.$eval('[data-campo="direcao-rtl"]', (b) => b.getAttribute('aria-checked'));
  await p.click('[data-campo="direcao-ltr"]'); await p.click('[data-janela-ok]'); await espera(900);
  const volta = await pos();
  certo(antes[0] < antes[1] && depois[0] > depois[1] && /<w:bidiVisual\/>/.test(x) && marcado === 'true' && volta[0] < volta[1], JSON.stringify({ antes, depois, volta, marcado }));
});

await caso('Layout › Margens tem Reduzir uma Página: duas folhas com 3 linhas na 2.ª viram uma; a letra fica meio ponto menor por vez; Ctrl+Z volta', async () => {
  await novo();
  let n = 1;
  for (let i = 0; i < 80 && (await folhas()) < 2; i++) { await p.keyboard.type(`Linha ${n++} do texto para encher a folha.`); await p.keyboard.press('Enter'); if (i % 10 === 9) await espera(300); }
  for (let i = 0; i < 2; i++) { await p.keyboard.type(`Linha ${n++} do texto para encher a folha.`); await p.keyboard.press('Enter'); }
  await espera(800);
  const antes = await folhas();
  await aba('Layout'); await p.click('.ribbon [data-menu-faixa="margensDoc"]'); await espera(300);
  const item = !!(await p.$('.rb-lista [data-cmd="pagina.reduzir"]'));
  await p.click('.rb-lista [data-cmd="pagina.reduzir"]'); await espera(500);
  await p.waitForFunction(() => /Pronto: de|Não deu para reduzir/.test(document.body.innerText), null, { timeout: 30000 });
  const depois = await folhas();
  const tamanho = await p.evaluate(() => getComputedStyle(document.querySelector('.dc-area .dc-texto > .dc-p span') || document.querySelector('.dc-area .dc-texto > .dc-p')).fontSize);
  await p.click('.dc-texto'); await p.keyboard.press('Control+z'); await espera(1500);
  const desfeito = await folhas();
  certo(item && antes === 2 && depois === 1 && desfeito === 2 && parseFloat(tamanho) < 14.6, JSON.stringify({ item, antes, depois, desfeito, tamanho }));
  return `${antes} para ${depois} folha, letra ${tamanho}`;
});

await caso('Reduzir uma Página num documento de uma folha só avisa e não muda nada', async () => {
  await novo(); await p.keyboard.type('Uma linha só.'); await espera(400);
  await aba('Layout'); await p.click('.ribbon [data-menu-faixa="margensDoc"]'); await espera(300); await p.click('.rb-lista [data-cmd="pagina.reduzir"]');
  await p.waitForFunction(() => /já tem uma página só/.test(document.body.innerText), null, { timeout: 10000 });
});

await caso('Design › Efeitos: 8 efeitos do Word; a forma do Word com o efeito 3 do tema ganha sombra (Sombra Extrema) e brilho (Brilho na Borda); o tema do .docx guarda', async () => {
  const forma = `<w:p><w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="1270000" cy="762000"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="1" name="Forma 1"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1270000" cy="762000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:schemeClr val="accent1"/></a:solidFill></wps:spPr><wps:style><a:lnRef idx="2"><a:schemeClr val="accent1"><a:shade val="50000"/></a:schemeClr></a:lnRef><a:fillRef idx="1"><a:schemeClr val="accent1"/></a:fillRef><a:effectRef idx="3"><a:schemeClr val="accent1"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></wps:style><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice></mc:AlternateContent></w:r></w:p>`;
  await abrir(wordCom(BASE, DOC(forma + '<w:p><w:r><w:t>Forma com o efeito do tema.</w:t></w:r></w:p>'), 'efeito.docx'));
  await aba('Design'); await espera(300);
  const larg = await p.$eval('.ribbon', (r) => [r.scrollWidth, r.clientWidth]);
  await p.click('.ribbon [data-menu-faixa="efeitosTemaDoc"]'); await espera(300);
  const itens = await p.$$eval('.rb-lista [data-cmd^="design.efeitos|"]', (l) => l.map((b) => b.getAttribute('data-cmd').split('|')[1]));
  await p.click('.rb-lista [data-cmd="design.efeitos|Sombra Extrema"]'); await espera(1000);
  const sombra = await p.$eval('.dc-area .dc-forma svg', (s) => s.style.filter);
  await p.click('.ribbon [data-menu-faixa="efeitosTemaDoc"]'); await espera(300); await p.click('.rb-lista [data-cmd="design.efeitos|Brilho na Borda"]'); await espera(1000);
  const brilho = await p.$eval('.dc-area .dc-forma svg', (s) => s.style.filter);
  const tema = xmlDe(await salvar(), 'word/theme/theme1.xml');
  certo(larg[0] <= larg[1] && itens.length === 8 && itens[0] === 'Office' && /drop-shadow\(rgba\([^)]*\) [1-9]/.test(sombra) && /drop-shadow\(rgba\([^)]*\) 0(pt|px) 0(pt|px)/.test(brilho) && /<a:fmtScheme name="Brilho na Borda">/.test(tema) && /<a:glow rad="101600">/.test(tema), JSON.stringify({ larg, itens, sombra, brilho, tema: (/<a:fmtScheme[^>]*>/.exec(tema) || [])[0] }));
});

await caso('Opções › Numerais Hindi: 123 aparece como ١٢٣ na tela e no papel; o .docx guarda 123; Contexto só perto de texto árabe; Árabe volta', async () => {
  await novo(); await p.keyboard.type('Lote 123 aprovado.'); await p.keyboard.press('Enter'); await p.keyboard.type('مرحبا 45'); await espera(400);
  const op = async (v) => { await p.click('[data-opcoes-faixa]'); await p.click('[data-faixa-temas-mais]'); await p.waitForSelector('[data-sec="tela"]'); if (!(await p.$('[data-sec="tela"].aberta'))) await p.click('[data-sec="tela"] .op-cab'); await p.click(`[data-op-numerais] button:has-text("${v}")`); await p.keyboard.press('Escape'); await espera(700); };
  await op('Hindi');
  const hindi = await p.$$eval('.dc-area .dc-num-hindi', (l) => l.map((x) => x.getAttribute('data-hindi')).join(''));
  await p.keyboard.press('Control+p'); await espera(1500);
  const papel = await p.evaluate(() => window.__impresso);
  const x = xmlDe(await salvar(), 'word/document.xml');
  await op('Contexto');
  const ctxo = await p.$$eval('.dc-area .dc-num-hindi', (l) => l.map((x) => x.getAttribute('data-hindi')).join(''));
  await op('Árabe');
  const fim = await p.$$eval('.dc-area .dc-num-hindi', (l) => l.length);
  certo(hindi === '١٢٣٤٥' && /١٢٣/.test(papel || '') && x.includes('Lote 123') && ctxo === '٤٥' && fim === 0, JSON.stringify({ hindi, papel: (papel || '').slice(0, 60), ctxo, fim }));
});

await caso('Word em japonês: o Guia Fonético aparece em cima, Circundar Caracteres com o círculo, Combinar junto; tudo (e a Tipografia Asiática) volta igual no .docx', async () => {
  const corpo = `<w:p><w:pPr><w:kinsoku w:val="0"/><w:wordWrap w:val="0"/><w:overflowPunct w:val="0"/><w:autoSpaceDE w:val="0"/><w:textAlignment w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">Teste </w:t></w:r><w:r><w:ruby><w:rubyPr><w:rubyAlign w:val="distributeSpace"/><w:hps w:val="10"/><w:hpsRaise w:val="18"/><w:hpsBaseText w:val="21"/><w:lid w:val="ja-JP"/></w:rubyPr><w:rt><w:r><w:t>かん</w:t></w:r></w:rt><w:rubyBase><w:r><w:t>漢</w:t></w:r></w:rubyBase></w:ruby></w:r><w:r><w:t xml:space="preserve"> e </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> eq \\o\\ac(○,字)</w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r><w:r><w:rPr><w:eastAsianLayout w:id="1" w:combine="1"/></w:rPr><w:t>AB</w:t></w:r></w:p>`;
  await abrir(wordCom(BASE, DOC(corpo), 'japones.docx'));
  const r = await p.evaluate(() => { const ru = document.querySelector('.dc-area .dc-ruby'), ci = document.querySelector('.dc-area .dc-circundar'); const ab = [...document.querySelectorAll('.dc-area .dc-texto span')].find((s) => s.textContent === 'AB'); return { base: ru && ru.firstChild.textContent, rt: ru && ru.querySelector('rt').textContent, rtCima: ru && ru.querySelector('rt').getBoundingClientRect().bottom <= ru.getBoundingClientRect().top + ru.getBoundingClientRect().height * 0.6, ci: ci && ci.textContent, ab: ab && getComputedStyle(ab).fontSize }; });
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type('.'); await espera(300);
  const x = xmlDe(await salvar(), 'word/document.xml');
  const volta = ['<w:kinsoku w:val="0"/>', '<w:wordWrap w:val="0"/>', '<w:overflowPunct w:val="0"/>', '<w:textAlignment w:val="center"/>', '<w:rt><w:r><w:t>かん</w:t></w:r></w:rt>', 'eq \\o\\ac(○,字)', 'w:combine="1"'].filter((k) => !x.includes(k));
  certo(r.base === '漢' && r.rt === 'かん' && r.rtCima && r.ci === '○字' && parseFloat(r.ab) < 10 && !volta.length, JSON.stringify({ r, volta }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
