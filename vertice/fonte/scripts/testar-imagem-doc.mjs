/* Vértice Docs v0.6.131 (0.7.3a): Inserir › Imagens e Formato da Imagem (Tamanho, alças, Texto Alternativo, Alterar e Redefinir),
   como no Word (W144, W439, W440, W443, W446). Falha na v0.6.130 (não havia). Confere a tela, o Imprimir, o Word salvo e o LibreOffice.
   Imagens inventadas. Uso: node scripts/testar-imagem-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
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
const pasta = mkdtempSync(join(tmpdir(), 'imagem-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const png = (nome, w, h, cor) => { const f = join(pasta, nome); py(`import sys
from PIL import Image, ImageDraw
w,h=int(sys.argv[2]),int(sys.argv[3]); im=Image.new('RGB',(w,h),sys.argv[4]); d=ImageDraw.Draw(im); d.rectangle((w//8,h//8,w*7//8,h*7//8),outline='white',width=max(2,w//60)); im.save(sys.argv[1])`, f, String(w), String(h), cor); return f; };
const jpgGrande = () => { const f = join(pasta, 'foto-grande.jpg'); py(`import sys,random
from PIL import Image
random.seed(3); im=Image.effect_noise((4000,3000),80).convert('RGB'); im.save(sys.argv[1],quality=95)`, f); return f; };
const IMG1 = png('grafico-teste.png', 600, 300, '#2e6e3c'), IMG2 = png('quadrado-teste.png', 300, 300, '#1f4e79');
const imgs = () => p.$$eval('.dc-texto img.dc-img', (is) => is.map((i) => [Math.round(parseFloat(i.style.width)), Math.round(parseFloat(i.style.height))]));
async function inserir(arq) {
  await aba('Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]);
  await fc.setFiles(arq); await espera(900);
}
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `i${Date.now()}.docx`); await d.saveAs(arq); return arq;
}
const largura = () => p.$eval('.ribbon [data-num="larguraImgDoc"] input', (i) => i.value).catch(() => '');
const temAbaFormato = () => p.$('.tab:has-text("Formato da Imagem")').then((x) => !!x);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Figura 1. Recepção de frutos.'); await p.keyboard.press('Enter');

await caso('a aba Inserir tem Ilustrações › Imagens', async () => {
  await aba('Inserir');
  certo(!!(await p.$('.ribbon [data-cmd="inserir.imagem"]')), 'sem o botão');
});

await caso('QUANDO insere uma imagem, O APP DEVE pô-la no lugar do cursor, cabendo na margem, selecionada e com a aba Formato da Imagem', async () => {
  await inserir(IMG1);
  const i = await imgs(), sel = await p.$('.dc-texto .dc-img-sel.sel'), aba2 = await temAbaFormato();
  const linha = await p.$eval('.dc-texto img.dc-img', (im) => im.closest('p, .dc-p') && im.closest('p, .dc-p').previousElementSibling ? im.closest('p, .dc-p').previousElementSibling.textContent : '');
  /* 600 px = 450 pt; a margem do A4 em branco tem 425,2 pt: fica 425 x 213 */
  certo(i.length === 1 && i[0][0] === 425 && i[0][1] === 213 && !!sel && aba2 && /Figura 1/.test(linha), JSON.stringify({ i, sel: !!sel, aba2, linha }));
});

await caso('Tamanho: Altura de 3 cm, e a largura acompanha (proporção travada, como no Word)', async () => {
  await aba('Formato da Imagem');
  const campo = p.locator('.ribbon [data-num="alturaImgDoc"] input');
  await campo.fill('3'); await campo.press('Enter'); await espera(500);
  const i = await imgs(), l = await largura();
  /* 3 cm = 85 pt de altura; largura 170 pt = 6 cm */
  certo(i[0][1] === 85 && i[0][0] === 170 && /^6([,.]0+)?$/.test(l), JSON.stringify({ i, l }));
});

await caso('arrastar a alça do canto muda o tamanho e guarda a proporção', async () => {
  await p.click('.dc-texto img.dc-img'); await espera(300);
  const h = await p.$eval('.dc-img-sel.sel .dc-alca[data-alca="se"]', (a) => { const r = a.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(h.x, h.y); await p.mouse.down(); await p.mouse.move(h.x + 80, h.y + 10, { steps: 6 }); await p.mouse.up(); await espera(500);
  const i = await imgs();
  certo(i[0][0] > 200 && Math.abs(i[0][0] / i[0][1] - 2) < 0.03, JSON.stringify(i));
});

await caso('Texto Alternativo: a janela grava a descrição', async () => {
  await p.click('.dc-texto img.dc-img'); await espera(300);
  await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.textoAlt"]'); await espera(400);
  await p.fill('[data-janela-alt] textarea', 'Gráfico de barras com a recepção de frutos por dia'); await p.click('[data-janela-ok]'); await espera(500);
  const t = await p.$eval('.dc-texto img.dc-img', (i) => i.alt);
  certo(/recepção de frutos/.test(t), t);
});

await caso('SE salvo como Word: uma imagem no texto, no tamanho da tela, com a descrição e o arquivo em word/media; o LibreOffice mostra a imagem', async () => {
  const arq = await salvarWord();
  const r = py(`import sys,docx,zipfile
d=docx.Document(sys.argv[1]); s=d.inline_shapes
z=zipfile.ZipFile(sys.argv[1]); x=z.read('word/document.xml').decode()
import re
print(len(s), round(s[0].width/12700), round(s[0].height/12700), 'descr="Gráfico de barras' in x, any(n.startswith('word/media/') for n in z.namelist()))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const lista = execFileSync('pdfimages', ['-list', arq.replace(/\.docx$/, '.pdf')]).toString().trim().split('\n').slice(2);
  const [, w, h] = r.split(' ').map(Number), i = await imgs();
  certo(r.startsWith('1 ') && Math.abs(w - i[0][0]) <= 1 && Math.abs(h - i[0][1]) <= 1 && / True True$/.test(r) && lista.length >= 1, r + ' | tela ' + JSON.stringify(i) + ' | pdf ' + lista.length);
  return r;
});

await caso('Alterar Imagem: troca a figura e mantém a largura (a altura segue a figura nova)', async () => {
  await p.click('.dc-texto img.dc-img'); await espera(300);
  const antes = (await imgs())[0];
  await aba('Formato da Imagem');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="imagemDoc.alterar"]')]);
  await fc.setFiles(IMG2); await espera(900);
  const i = (await imgs())[0], src = await p.$eval('.dc-texto img.dc-img', (im) => im.src.length);
  certo(i[0] === antes[0] && i[1] === antes[0] && src > 100, JSON.stringify({ antes, i }));
});

await caso('Redefinir Imagem e Tamanho: volta ao tamanho da figura (300 px = 225 pt)', async () => {
  await p.click('.dc-texto img.dc-img'); await espera(300);
  await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.redefinir"]'); await espera(800);
  const i = (await imgs())[0];
  certo(i[0] === 225 && i[1] === 225, JSON.stringify(i));
});

await caso('Imprimir: a imagem vai junto', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const n = await p.evaluate(() => document.querySelectorAll('.dc-imprimir img').length);
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(n === 1, String(n));
});

await caso('Delete apaga a imagem selecionada e Ctrl+Z traz de volta; sem imagem selecionada, a aba Formato some', async () => {
  await p.click('.dc-texto img.dc-img'); await espera(300);
  await p.keyboard.press('Delete'); await espera(500);
  const depois = (await imgs()).length, abaSem = await temAbaFormato();
  await p.keyboard.press('Control+z'); await espera(500);
  const volta = (await imgs()).length;
  certo(depois === 0 && !abaSem && volta === 1, JSON.stringify({ depois, abaSem, volta }));
});

await caso('foto grande (4000 x 3000) entra reduzida: o arquivo da imagem no Word fica com menos de 400 KB', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End');
  await inserir(jpgGrande());
  const arq = await salvarWord();
  const r = py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); print(max(i.file_size for i in z.infolist() if i.filename.startswith('word/media/')))`, arq);
  const i = await imgs();
  certo(Number(r) < 400 * 1024 && i.length === 2 && i[1][0] === 425, r + ' ' + JSON.stringify(i));
  return `${Math.round(Number(r) / 1024)} KB`;
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: clicar na imagem não dá alças nem a aba Formato', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto img.dc-img');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  await q.click('.dc-texto img.dc-img'); await q.waitForTimeout(400);
  const r = { alca: !!(await q.$('.dc-img-sel.sel .dc-alca')), aba: !!(await q.$('.tab:has-text("Formato da Imagem")')) };
  await q.close();
  certo(!r.alca && !r.aba, JSON.stringify(r));
});

await caso('celular 390 px: tocar na imagem seleciona, as alças têm 44 px de toque e os campos de Tamanho também', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  const [fc] = await Promise.all([q.waitForEvent('filechooser'), q.click('.ribbon [data-cmd="inserir.imagem"]')]);
  await fc.setFiles(IMG1); await q.waitForTimeout(900);
  await q.click('.dc-texto'); await q.waitForTimeout(200);
  await q.tap('.dc-texto img.dc-img'); await q.waitForTimeout(400);
  const alca = await q.$eval('.dc-img-sel.sel .dc-alca', (a) => { const r = a.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); }).catch(() => 0);
  await q.click('.tab:has-text("Formato da Imagem")').catch(() => {}); await q.waitForTimeout(300);
  const campo = await q.$eval('.ribbon [data-num="larguraImgDoc"] input', (i) => Math.round(i.getBoundingClientRect().height)).catch(() => 0);
  await c.close();
  certo(alca >= 44 && campo >= 44, JSON.stringify({ alca, campo }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências das Imagens passaram.`);
process.exit(falhas ? 1 : 0);
