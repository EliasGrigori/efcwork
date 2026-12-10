/* Vértice Docs — fotos das páginas de aprovação das v0.6.169 a v0.6.171 (etapa 0.8.1 "Fechar o Word").
   Uso: node scripts/prints-aprovacao-v06169-a-v06171.mjs <pasta do dist novo> <pasta do dist de antes (v0.6.168)> <pasta de saída> */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const [NOVO, ANTES, SAIDA] = process.argv.slice(2);
const AQUI = dirname(fileURLToPath(import.meta.url));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pasta = (v) => { const d = join(SAIDA, v, 'fotos'); mkdirSync(d, { recursive: true }); return d; };
const erros = [];
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
/* os mesmos Word de teste da suíte da v0.6.169 (forma com o efeito do tema e o Word em japonês) */
const SUITE = readFileSync(join(AQUI, 'testar-pagina-word-doc.mjs'), 'utf8');
const DOC = new Function('body', 'return `' + /const DOC = \(body\) => `([\s\S]*?)`;\n/.exec(SUITE)[1] + '`;');
const FORMA = /const forma = `([^`]*)`;/.exec(SUITE)[1], JAPONES = /const corpo = `([^`]*)`;/.exec(SUITE)[1];

async function abrir(dist, { largura = 1366, altura = 860, ctxExistente } = {}) {
  const srv = await servir(dist);
  const ctx = ctxExistente || await nav.newContext({ viewport: { width: largura, height: altura }, acceptDownloads: true });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  return { p, ctx, url: srv.url, fechar: async () => { await ctx.close(); srv.fechar(); } };
}
const foto = (p, v, nome, clip) => p.screenshot({ path: join(pasta(v), nome + '.png'), ...(clip ? { clip } : {}) });
const FAIXA = { x: 0, y: 0, width: 1366, height: 200 };
const espera = (p, ms) => p.waitForTimeout(ms);
const aba = (p, n) => p.click(`.tab:has-text("${n}")`);
const menu = async (p, m) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(p, 450); };
async function salvar(p, nome) {
  await aba(p, 'Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(SAIDA, nome + '.docx'); await d.saveAs(arq); return arq;
}
async function abrirWord(p, arq) {
  await aba(p, 'Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(p, 2200); await p.waitForSelector('.dc-texto');
}
function wordCom(base, corpo, nome) {
  const arq = join(SAIDA, nome); writeFileSync(join(SAIDA, 'corpo.xml'), corpo);
  py(`import sys,zipfile
a=zipfile.ZipFile(sys.argv[1]); b=zipfile.ZipFile(sys.argv[2],'w')
for n in a.namelist():
    b.writestr(n, open(sys.argv[3]).read() if n=='word/document.xml' else a.read(n))
b.close()`, base, arq, join(SAIDA, 'corpo.xml'));
  return arq;
}
const janelaPagina = async (p) => { await aba(p, 'Layout'); await p.click('.ribbon .rb-lanca[data-cmd="pagina.configurar"]'); await p.waitForSelector('[data-janela-pagina]'); await espera(p, 300); };
const escrever = async (p, n, txt) => { for (let i = 1; i <= n; i++) { await p.keyboard.type(txt(i)); await p.keyboard.press('Enter'); } };
const IMG = join(SAIDA, 'muda-teste.png');
mkdirSync(SAIDA, { recursive: true });
py(`import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(360,240),(236,238,240)); d=ImageDraw.Draw(im)
d.ellipse((110,40,250,200),fill=(46,125,50)); d.rectangle((165,150,195,225),fill=(93,64,55)); d.ellipse((160,95,200,135),fill=(250,250,250))
im.save(sys.argv[1])`, IMG);
async function comImagem(p) {
  await aba(p, 'Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(p, 1500);
  const r = await p.$eval('.dc-texto img.dc-img', (im) => { const q = im.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height - 8 }; });
  await p.mouse.click(r.x, r.y); await espera(p, 400); await aba(p, 'Formato da Imagem'); await espera(p, 400);
}

/* ---------- antes (v0.6.168 publicada) ---------- */
{
  const { p, fechar } = await abrir(ANTES);
  await escrever(p, 3, (i) => `Parágrafo ${i} do relatório de inspeção.`);
  await aba(p, 'Design'); await espera(p, 400); await foto(p, 'v0.6.169', 'antes-design', FAIXA);
  await aba(p, 'Layout'); await menu(p, 'margensDoc'); await foto(p, 'v0.6.169', 'antes-margens'); await p.keyboard.press('Escape');
  await janelaPagina(p); await foto(p, 'v0.6.169', 'antes-configurar'); await p.keyboard.press('Escape'); await espera(p, 300);
  await aba(p, 'Exibir'); await espera(p, 400); await foto(p, 'v0.6.170', 'antes-exibir', FAIXA);
  await aba(p, 'Arquivo'); await espera(p, 400); await foto(p, 'v0.6.170', 'antes-arquivo', FAIXA);
  await comImagem(p); await foto(p, 'v0.6.171', 'antes-formato-imagem', FAIXA);
  await fechar();
}

/* ---------- v0.6.169 ---------- */
{
  const { p, fechar } = await abrir(NOVO);
  await escrever(p, 3, (i) => `Parágrafo ${i} do relatório de inspeção.`);
  await aba(p, 'Design'); await espera(p, 400); await foto(p, 'v0.6.169', 'depois-design', FAIXA);
  await menu(p, 'efeitosTemaDoc'); await foto(p, 'v0.6.169', 'efeitos-lista'); await p.keyboard.press('Escape');
  await aba(p, 'Layout'); await menu(p, 'margensDoc'); await foto(p, 'v0.6.169', 'depois-margens'); await p.keyboard.press('Escape');
  await janelaPagina(p); await foto(p, 'v0.6.169', 'depois-configurar');
  await p.selectOption('[data-campo="gTipo"]', 'lines'); await espera(p, 150); await p.fill('[data-campo="gLinhas"]', '20'); await espera(p, 200);
  await p.$eval('[data-secao="grade"]', (e) => e.scrollIntoView({ block: 'center' })); await espera(p, 200);
  await foto(p, 'v0.6.169', 'grade-janela'); await p.click('[data-janela-ok]'); await espera(p, 1200);
  await foto(p, 'v0.6.169', 'grade-documento');
  const BASE = await salvar(p, 'base');
  await janelaPagina(p); await p.selectOption('[data-campo="gTipo"]', 'nenhuma'); await p.click('[data-janela-ok]'); await espera(p, 800);
  /* direção da seção com duas colunas */
  await aba(p, 'Layout'); await menu(p, 'colunasDoc'); await p.click('.rb-lista [data-cmd="pagina.colunas|duas"]'); await espera(p, 800);
  await p.keyboard.press('Control+End'); await escrever(p, 12, (i) => `Linha ${i} da coluna, escrita para encher.`);
  await janelaPagina(p); await p.selectOption('[data-campo="bidi"]', 'rtl'); await p.click('[data-janela-ok]'); await espera(p, 1200);
  await foto(p, 'v0.6.169', 'secao-rtl');
  await janelaPagina(p); await p.selectOption('[data-campo="bidi"]', 'ltr'); await p.click('[data-janela-ok]'); await espera(p, 600);
  await aba(p, 'Layout'); await menu(p, 'colunasDoc'); await p.click('.rb-lista [data-cmd="pagina.colunas|uma"]'); await espera(p, 800);
  /* tabela da direita para a esquerda */
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.click('[data-q="3x2"]'); await espera(p, 800);
  for (const t of ['Coluna 1', 'Coluna 2', 'Coluna 3', 'A', 'B', 'C']) { await p.keyboard.type(t); await p.keyboard.press('Tab'); }
  await p.click('.dc-area .dc-texto table td'); await p.click('.tab:has-text("Layout da Tabela")'); await p.click('.ribbon [data-cmd="tabelaDoc.propriedades"]'); await espera(p, 500);
  await p.click('[data-campo="direcao-rtl"]'); await espera(p, 200); await foto(p, 'v0.6.169', 'tabela-janela'); await p.click('[data-janela-ok]'); await espera(p, 1000);
  await p.$eval('.dc-area .dc-texto table', (t) => t.scrollIntoView({ block: 'center' })); await espera(p, 300); await foto(p, 'v0.6.169', 'tabela-rtl');
  /* reduzir uma página */
  await p.goto(p.url().split('#')[0] + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto');
  let n = 1; const folhas = () => p.evaluate(() => { const m = /Página \d+ de (\d+)/.exec(document.body.innerText); return m ? Number(m[1]) : 0; });
  for (let i = 0; i < 80 && (await folhas()) < 2; i++) { await p.keyboard.type(`Linha ${n++} do texto para encher a folha.`); await p.keyboard.press('Enter'); if (i % 10 === 9) await espera(p, 300); }
  for (let i = 0; i < 2; i++) { await p.keyboard.type(`Linha ${n++} do texto para encher a folha.`); await p.keyboard.press('Enter'); }
  await espera(p, 800); await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.ladoALado"]').catch(() => {}); await espera(p, 1000);
  await foto(p, 'v0.6.169', 'reduzir-antes');
  await aba(p, 'Layout'); await menu(p, 'margensDoc'); await p.click('.rb-lista [data-cmd="pagina.reduzir"]');
  await p.waitForFunction(() => /Pronto: de|Não deu para reduzir/.test(document.body.innerText), null, { timeout: 30000 }); await espera(p, 800);
  await foto(p, 'v0.6.169', 'reduzir-depois');
  await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.vertical"]').catch(() => {}); await espera(p, 500);
  /* efeitos numa forma do Word */
  await abrirWord(p, wordCom(BASE, DOC(FORMA + '<w:p><w:r><w:t>Forma com o efeito do tema.</w:t></w:r></w:p>'), 'efeito.docx'));
  await aba(p, 'Design'); await menu(p, 'efeitosTemaDoc'); await p.click('.rb-lista [data-cmd="design.efeitos|Sombra Extrema"]'); await espera(p, 1000);
  await foto(p, 'v0.6.169', 'efeito-sombra', { x: 212, y: 190, width: 1154, height: 420 });
  await menu(p, 'efeitosTemaDoc'); await p.click('.rb-lista [data-cmd="design.efeitos|Reflexo"]'); await espera(p, 1000);
  await foto(p, 'v0.6.169', 'efeito-reflexo', { x: 212, y: 190, width: 1154, height: 420 });
  /* numerais */
  await p.goto(p.url().split('#')[0] + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto');
  await p.keyboard.type('Lote 123 aprovado em 10/12/2026.'); await p.keyboard.press('Enter'); await p.keyboard.type('مرحبا 45'); await espera(p, 400);
  await p.click('[data-opcoes-faixa]'); await p.click('[data-faixa-temas-mais]'); await p.waitForSelector('[data-sec="tela"]');
  if (!(await p.$('[data-sec="tela"].aberta'))) await p.click('[data-sec="tela"] .op-cab');
  await p.$eval('[data-op-numerais]', (e) => e.scrollIntoView({ block: 'center' })); await p.click('[data-op-numerais] button:has-text("Hindi")'); await espera(p, 400);
  await foto(p, 'v0.6.169', 'numerais-opcoes'); await p.keyboard.press('Escape'); await espera(p, 700); await p.$eval('.dc-area', (a) => { a.scrollTop = 0; });
  await foto(p, 'v0.6.169', 'numerais-documento', { x: 212, y: 190, width: 1154, height: 300 });
  await p.click('[data-opcoes-faixa]'); await p.click('[data-faixa-temas-mais]'); await p.waitForSelector('[data-sec="tela"]'); if (!(await p.$('[data-sec="tela"].aberta'))) await p.click('[data-sec="tela"] .op-cab');
  await p.click('[data-op-numerais] button:has-text("Árabe")'); await p.keyboard.press('Escape'); await espera(p, 400);
  /* Word em japonês */
  await abrirWord(p, wordCom(BASE, DOC(JAPONES), 'japones.docx')); await espera(p, 600); await p.$eval('.dc-area', (a) => { a.scrollTop = 0; });
  await foto(p, 'v0.6.169', 'asiatico', { x: 212, y: 190, width: 1154, height: 300 });
  await fechar();
}

/* ---------- v0.6.170 ---------- */
{
  const { p, ctx, fechar } = await abrir(NOVO);
  await p.keyboard.type('Relatório de inspeção do packing house'); await p.keyboard.press('Enter');
  await escrever(p, 16, (i) => `Linha ${i}: a equipe conferiu a calibração dos equipamentos, anotou as leituras e assinou a ficha do dia.`);
  await p.click('.dc-texto'); await espera(p, 1200);
  await aba(p, 'Exibir'); await espera(p, 400); await foto(p, 'v0.6.170', 'depois-exibir', FAIXA);
  const [p2] = await Promise.all([ctx.waitForEvent('page'), p.click('.ribbon [data-cmd="exibir.novaJanela"]')]);
  await p2.setViewportSize({ width: 1366, height: 860 }); await p2.waitForSelector('.dc-texto'); await p2.waitForTimeout(1800);
  await p2.screenshot({ path: join(pasta('v0.6.170'), 'janela-2.png') });
  writeFileSync(join(pasta('v0.6.170'), 'titulos.txt'), `${await p.title()}\n${await p2.title()}\n`);
  await p.bringToFront(); await aba(p, 'Exibir'); await menu(p, 'alternarJanelasDoc'); await foto(p, 'v0.6.170', 'alternar'); await p.keyboard.press('Escape');
  await p.click('.ribbon [data-cmd="exibir.organizarTudo"]'); await espera(p, 1500); await foto(p, 'v0.6.170', 'organizar');
  await p2.close(); await espera(p, 600);
  await aba(p, 'Exibir'); await p.click('.ribbon [data-cmd="exibir.leituraAvancada"]'); await espera(p, 800); await foto(p, 'v0.6.170', 'leitura-aberta');
  await menu(p, 'corPaginaIA'); await foto(p, 'v0.6.170', 'leitura-cores'); await p.click('.rb-lista [data-cmd="leitura.cor|sepia"]'); await espera(p, 300);
  await menu(p, 'larguraColunaIA'); await p.click('.rb-lista [data-cmd="leitura.largura|estreita"]'); await espera(p, 300);
  await menu(p, 'focoLinhaIA'); await p.click('.rb-lista [data-cmd="leitura.foco|3"]'); await espera(p, 400);
  await p.mouse.move(683, 500); for (let i = 0; i < 4; i++) { await p.keyboard.press('ArrowDown'); await espera(p, 150); }
  await foto(p, 'v0.6.170', 'leitura-foco');
  await menu(p, 'focoLinhaIA'); await p.click('.rb-lista [data-cmd="leitura.foco|0"]'); await espera(p, 300);
  await p.click('.ribbon [data-cmd="leitura.espaco"]'); await p.click('.ribbon [data-cmd="leitura.silabas"]'); await espera(p, 700);
  await foto(p, 'v0.6.170', 'leitura-silabas');
  await menu(p, 'corPaginaIA'); await p.click('.rb-lista [data-cmd="leitura.cor|inverter"]'); await espera(p, 400); await foto(p, 'v0.6.170', 'leitura-inverter');
  await menu(p, 'corPaginaIA'); await p.click('.rb-lista [data-cmd="leitura.cor|"]'); await p.click('.ribbon [data-cmd="leitura.espaco"]'); await p.click('.ribbon [data-cmd="leitura.silabas"]');
  await menu(p, 'larguraColunaIA'); await p.click('.rb-lista [data-cmd="leitura.largura|moderada"]');
  await p.click('.ribbon [data-cmd="leitura.fechar"]'); await espera(p, 600);
  /* recuperar: reabre e mexe */
  const id = await p.evaluate(() => location.hash.replace('#/arq/', ''));
  await p.evaluate(() => { location.hash = '#/docx'; }); await espera(p, 800);
  await p.evaluate((x) => { location.hash = '#/arq/' + x; }, id); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(p, 800);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type('Mudança feita depois de reabrir.'); await espera(p, 1500);
  await aba(p, 'Arquivo'); await espera(p, 300); await foto(p, 'v0.6.170', 'depois-arquivo', FAIXA);
  await menu(p, 'gerenciarDoc'); await foto(p, 'v0.6.170', 'gerenciar'); await p.click('.rb-lista [data-cmd="arquivo.recuperarNaoSalvos"]');
  await p.waitForSelector('[data-copia]'); await espera(p, 400); await foto(p, 'v0.6.170', 'recuperar');
  await fechar();
}

/* ---------- v0.6.171 ---------- */
{
  const { p, fechar } = await abrir(NOVO);
  await p.keyboard.type('Foto da muda para o relatório.'); await p.keyboard.press('Enter');
  await comImagem(p); await foto(p, 'v0.6.171', 'depois-formato-imagem', FAIXA);
  await foto(p, 'v0.6.171', 'imagem-antes', { x: 212, y: 190, width: 1154, height: 480 });
  await p.click('.ribbon [data-cmd="imagemDoc.removerFundo"]'); await p.waitForSelector('[data-janela-fundo]'); await espera(p, 1200);
  await foto(p, 'v0.6.171', 'fundo-janela');
  const riscar = async (x0, y0, x1, y1) => { const r = await p.$eval('[data-fundo-tela]', (c) => { const q = c.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; }); await p.mouse.move(r.x + x0 * r.w, r.y + y0 * r.h); await p.mouse.down(); for (let k = 1; k <= 8; k++) await p.mouse.move(r.x + (x0 + ((x1 - x0) * k) / 8) * r.w, r.y + (y0 + ((y1 - y0) * k) / 8) * r.h); await p.mouse.up(); await espera(p, 500); };
  await p.click('[data-fundo-modo="remover"]'); await riscar(0.47, 0.47, 0.53, 0.47);
  await foto(p, 'v0.6.171', 'fundo-marca-remover');
  await p.keyboard.press('Control+z'); await espera(p, 400);
  await p.click('[data-fundo-manter]'); await espera(p, 1800);
  await p.click('.dc-texto .dc-p'); await espera(p, 300);
  await foto(p, 'v0.6.171', 'imagem-depois', { x: 212, y: 190, width: 1154, height: 480 });
  /* acumulador */
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  for (const t of ['Item A: conferir a balança do packing.', 'Item B fica onde está.', 'Item C: trocar o lacre da câmara fria.', 'Final da lista.']) { await p.keyboard.type(t); await p.keyboard.press('Enter'); }
  const linha = async (txt) => { const r = await p.$$eval('.dc-texto .dc-p', (l, t) => { const e = l.find((x) => x.textContent === t); e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.left + 2, y: q.top + q.height / 2 }; }, txt); await p.mouse.click(r.x, r.y); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); };
  await linha('Item A: conferir a balança do packing.'); await p.keyboard.press('Control+F3'); await espera(p, 400);
  await linha('Item C: trocar o lacre da câmara fria.'); await p.keyboard.press('Control+F3'); await espera(p, 500);
  await foto(p, 'v0.6.171', 'acumulador-juntou');
  await linha('Final da lista.'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+Shift+F3'); await espera(p, 600);
  await foto(p, 'v0.6.171', 'acumulador-colou');
  await fechar();
}

/* celular (390 px): a Leitura Avançada e a janela de recuperar */
{
  const { p, fechar } = await abrir(NOVO, { largura: 390, altura: 844 });
  await escrever(p, 6, (i) => `Linha ${i} do relatório para ler no celular.`);
  await p.click('.dc-texto'); await espera(p, 600);
  await p.click('button:has-text("Abas")'); await espera(p, 500); await aba(p, 'Exibir'); await espera(p, 400);
  await p.click('[data-cmd="exibir.leituraAvancada"]'); await espera(p, 800); await p.mouse.move(200, 700); await espera(p, 600);
  await foto(p, 'v0.6.170', 'celular');
  await fechar();
}
console.log(erros.length ? 'ERROS: ' + erros.slice(0, 5).join(' | ') : 'sem erros');
await nav.close();
