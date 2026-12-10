/* Vértice Docs v0.6.171 (0.8.1c): Formato da Imagem › Remover Plano de Fundo (janela com o rosa do que sai, Marcar Áreas para
   Manter e para Remover, Ctrl+Z, Descartar e Manter Alterações, Redefinir Imagem volta) e o acumulador do Word
   (Ctrl+F3 recorta e junta, Ctrl+Shift+F3 cola tudo). Falha na v0.6.170.
   Uso: node scripts/testar-fundo-acumulador-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'fundo-acumulador-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const IMG = join(pasta, 'muda-teste.png');
/* "foto de produto": fundo cinza claro, uma muda verde com um rótulo branco no meio */
py(`import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(360,240),(236,238,240)); d=ImageDraw.Draw(im)
d.ellipse((110,40,250,200),fill=(46,125,50)); d.rectangle((165,150,195,225),fill=(93,64,55)); d.ellipse((160,95,200,135),fill=(250,250,250))
im.save(sys.argv[1])`, IMG);
const bruto = () => p.$eval('.dc-texto .dc-img-sel.sel', (c) => { const n = c.closest('[data-bruto]'); return n ? n.getAttribute('data-bruto') : ''; }).catch(() => '');
const alfa = () => p.$eval('.dc-texto img.dc-img', (im) => { const c = document.createElement('canvas'); c.width = 36; c.height = 24; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 36, 24); const d = g.getImageData(0, 0, 36, 24).data; const a = (x, y) => d[(y * 36 + x) * 4 + 3]; return { canto: a(1, 1), muda: a(13, 7), rotulo: a(18, 11) }; });
async function escolherImagem() { const r = await p.$eval('.dc-texto img.dc-img', (im) => { const q = im.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height - 8 }; }); await p.mouse.click(r.x, r.y); await espera(400); }
const parte = () => p.$eval('[data-fundo-parte]', (e) => Number(e.getAttribute('data-fundo-parte')));
async function riscar(x0, y0, x1, y1) {
  const r = await p.$eval('[data-fundo-tela]', (c) => { const q = c.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
  await p.mouse.move(r.x + x0 * r.w, r.y + y0 * r.h); await p.mouse.down();
  for (let k = 1; k <= 6; k++) await p.mouse.move(r.x + (x0 + ((x1 - x0) * k) / 6) * r.w, r.y + (y0 + ((y1 - y0) * k) / 6) * r.h);
  await p.mouse.up(); await espera(400);
}
const abrirJanela = async () => { await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.removerFundo"]'); await p.waitForSelector('[data-janela-fundo]'); await p.waitForFunction(() => /Sai \d+%/.test((document.querySelector('[data-fundo-parte]') || {}).textContent || '')); };

await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Foto da muda para o relatório.'); await p.keyboard.press('Enter');
await aba('Inserir');
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(1500);

await caso('Formato da Imagem › Ajustar começa com Remover Plano de Fundo, como no Word; a aba cabe em 1366 px', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await espera(300);
  const primeiro = await p.$eval('.ribbon .rb-g', (g) => (g.querySelector('[data-cmd], [data-menu-faixa]') || {}).getAttribute('data-cmd'));
  const [sw, cw] = await p.$eval('.ribbon', (r) => [r.scrollWidth + (document.querySelector('.rb-mais-area') ? 9999 : 0), r.clientWidth]) /* nada escondido em Mais */;
  certo(primeiro === 'imagemDoc.removerFundo' && sw <= cw + 1, JSON.stringify({ primeiro, sw, cw }));
  return `largura ${sw} de ${cw}`;
});

let antes = '';
await caso('a janela abre com a figura e o rosa no que vai sair (o fundo cinza); Descartar Todas as Alterações não muda a figura', async () => {
  antes = await bruto();
  await abrirJanela();
  const pt = await parte();
  const visual = await p.evaluate(() => { const j = document.querySelector('[data-janela-fundo]').closest('[role=dialog]'); const c = document.querySelector('[data-fundo-tela]'), g = c.getContext('2d'); const px = (x, y) => [...g.getImageData(Math.round(x * c.width), Math.round(y * c.height), 1, 1).data]; return { canto: getComputedStyle(j).borderTopLeftRadius, token: getComputedStyle(document.documentElement).getPropertyValue('--r-jan').trim(), cantoTela: px(0.03, 0.05), muda: px(0.36, 0.3), modos: [...document.querySelectorAll('[data-fundo-modo]')].map((b) => b.textContent.trim()) }; });
  const rosa = visual.cantoTela[0] > visual.cantoTela[1] + 40 && visual.cantoTela[2] > visual.cantoTela[1] + 40;
  await p.click('[data-fundo-descartar]'); await espera(500);
  const depois = await bruto(), a = await alfa();
  certo(pt >= 55 && pt <= 80 && rosa && visual.muda[1] > visual.muda[0] && visual.canto === visual.token && visual.modos.join('|') === 'Marcar Áreas para Manter|Marcar Áreas para Remover' && depois === antes && a.canto === 255 && !(await p.$('[data-janela-fundo]')), JSON.stringify({ pt, visual, iguais: depois === antes, a }));
  return `sai ${pt}% da figura`;
});

await caso('Marcar Áreas para Remover tira o rótulo branco; Ctrl+Z desfaz a marca; Marcar Áreas para Manter devolve; Esc fecha sem mudar', async () => {
  await abrirJanela();
  const p0 = await parte();
  await p.click('[data-fundo-modo="remover"]'); await riscar(0.48, 0.47, 0.52, 0.47);
  const p1 = await parte(), marcas1 = await p.$eval('[data-fundo-parte]', (e) => e.textContent);
  await p.keyboard.press('Control+z'); await espera(400);
  const p2 = await parte();
  await p.click('[data-fundo-modo="remover"]'); await riscar(0.48, 0.47, 0.52, 0.47);
  await p.click('[data-fundo-modo="manter"]'); await riscar(0.48, 0.47, 0.52, 0.47);
  const p3 = await parte(), manterOn = await p.$eval('[data-fundo-modo="manter"]', (b) => b.getAttribute('aria-pressed'));
  await p.keyboard.press('Escape'); await espera(400);
  const fechou = !(await p.$('[data-janela-fundo]')), igual = (await bruto()) === antes;
  certo(p1 > p0 && /1 marca/.test(marcas1) && p2 === p0 && p3 < p1 && manterOn === 'true' && fechou && igual, JSON.stringify({ p0, p1, p2, p3, marcas1, manterOn, fechou, igual }));
  return `${p0}% · com a marca ${p1}% · Ctrl+Z ${p2}% · manter ${p3}%`;
});

await caso('Manter Alterações: a figura fica sem o fundo (transparente), com a original guardada; o .docx leva o PNG novo', async () => {
  await abrirJanela();
  await p.click('[data-fundo-manter]'); await espera(1800);
  const a = await alfa(), b = await bruto();
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, 'sem-fundo.docx'); await d.saveAs(arq);
  const r = JSON.parse(py(`import sys,zipfile,re,io,json
from PIL import Image
z=zipfile.ZipFile(sys.argv[1]); doc=z.read('word/document.xml').decode(); rels=z.read('word/_rels/document.xml.rels').decode()
emb=re.search(r'<a:blip\\b[^>]*r:embed="([^"]+)"',doc).group(1); alvo=re.search(r'Id="'+emb+r'"[^>]*Target="([^"]+)"',rels) or re.search(r'Target="([^"]+)"[^>]*Id="'+emb+'"',rels)
nome='word/'+alvo.group(1).lstrip('/').replace('word/','')
im=Image.open(io.BytesIO(z.read(nome))).convert('RGBA'); w,h=im.size
print(json.dumps({'nome':nome,'canto':im.getpixel((3,3))[3],'meio':im.getpixel((w*36//100,h*30//100))[3],'orig':'vtx:original' in doc and 'efeito="semFundo"' in doc,'midias':len([n for n in z.namelist() if n.startswith('word/media/')])}))`, arq));
  await aba('Formato da Imagem');
  certo(a.canto === 0 && a.muda >= 250 && a.rotulo >= 250 && /efeito="semFundo"/.test(b) && r.nome.endsWith('.png') && r.canto === 0 && r.meio === 255 && r.orig && r.midias === 2, JSON.stringify({ a, r }));
  return `${r.nome} transparente no canto; ${r.midias} figuras no arquivo (a nova e a original)`;
});

await caso('Redefinir Imagem volta a figura original (com o fundo)', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.redefinir"]'); await espera(1500);
  const a = await alfa(), b = await bruto();
  certo(a.canto === 255 && !/semFundo/.test(b), JSON.stringify({ a, tem: /semFundo/.test(b) }));
});

const textos = () => p.$$eval('.dc-texto .dc-p', (l) => l.map((e) => e.textContent));
await caso('Ctrl+F3 recorta para o acumulador e junta dois pedaços; Ctrl+Shift+F3 cola os dois no fim, cada um no seu parágrafo, e esvazia', async () => {
  await p.click('.dc-texto .dc-p'); await p.keyboard.press('Control+End');
  await p.keyboard.press('Enter'); await p.keyboard.type('Item A do relatório'); await p.keyboard.press('Enter'); await p.keyboard.type('Item B fica'); await p.keyboard.press('Enter'); await p.keyboard.type('Item C do relatório'); await p.keyboard.press('Enter'); await p.keyboard.type('Final.');
  const linha = async (txt) => { const r = await p.$$eval('.dc-texto .dc-p', (l, t) => { const e = l.find((x) => x.textContent === t); const q = e.getBoundingClientRect(); return { x: q.left + 2, y: q.top + q.height / 2 }; }, txt); await p.mouse.click(r.x, r.y); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); };
  await linha('Item A do relatório'); await p.keyboard.press('Control+F3'); await espera(400);
  const aviso1 = await p.evaluate(() => (/Recortado para o acumulador[^\n]*/.exec(document.body.innerText) || [''])[0]);
  await linha('Item C do relatório'); await p.keyboard.press('Control+F3'); await espera(400);
  const aviso2 = await p.evaluate(() => (/Juntado ao acumulador \(2 pedaços\)/.exec(document.body.innerText) || [''])[0]);
  const meio = await textos();
  await p.keyboard.press('Control+End'); await p.keyboard.press('Control+Shift+F3'); await espera(500);
  const fim = await textos();
  await p.keyboard.press('Control+Shift+F3'); await espera(400);
  const vazio = await p.evaluate(() => /O acumulador está vazio/.test(document.body.innerText));
  const i = fim.indexOf('Final.Item A do relatório');
  certo(aviso1 && aviso2 && !meio.some((t) => /Item [AC]/.test(t)) && meio.includes('Item B fica') && i >= 0 && fim[i + 1] === 'Item C do relatório' && vazio, JSON.stringify({ aviso1, aviso2, meio, fim: fim.slice(-4), vazio }));
  return fim.slice(-3).join(' / ');
});

await caso('Ctrl+Z desfaz a colagem do acumulador', async () => {
  await p.keyboard.press('Control+z'); await espera(400);
  const t = await textos();
  certo(!t.some((x) => /Item [AC]/.test(x)), JSON.stringify(t.slice(-3)));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
