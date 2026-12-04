/* Vértice Docs v0.6.130 (0.7.2d): Marca d'água, como no Word (W207). Falha na v0.6.129 (não havia).
   Confere a tela, o Imprimir, o Word salvo, o LibreOffice e um .docx com a marca d'água do Word. Dados inventados.
   Uso: node scripts/testar-marca-dagua-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__imprimiu = 0; window.print = () => { globalThis.__imprimiu++; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'marca-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(600); };
const marcas = () => p.$$eval('.dc-folha', (fs) => fs.map((f) => { const m = f.querySelectorAll('.dc-marca'); return m.length === 1 ? { t: m[0].textContent, rot: m[0].style.transform, img: !!m[0].querySelector('img') } : m.length; }));
const txtCab = (k) => p.$eval(`.dc-folha[data-folha="${k}"] .dc-cab`, (e) => e.innerText.replace(/​/g, '').trim());
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `m${Date.now()}.docx`); await d.saveAs(arq); return arq;
}
/** o .docx no LibreOffice: quantos pontos escuros no meio de cada folha (onde só a marca d'água pode estar) */
function meioDasFolhas(arq) {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq.replace(/\.docx$/, '.pdf');
  execFileSync('pdftoppm', ['-r', '30', '-png', pdf, pdf.replace(/\.pdf$/, '')]);
  return py(`import sys,glob
from PIL import Image
r=[]
for f in sorted(glob.glob(sys.argv[1]+'-*.png')):
  im=Image.open(f).convert('L'); w,h=im.size
  c=im.crop((int(w*.2),int(h*.35),int(w*.8),int(h*.65)))
  r.append(sum(c.histogram()[:235]))
print(','.join(map(str,r)))`, pdf.replace(/\.pdf$/, '')).split(',').map(Number);
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Procedimento de amostragem.');
for (const t of ['Folha dois.', 'Folha três.']) { await aba('Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await espera(250); await p.keyboard.type(t); }
await espera(500);

await caso('a aba Design tem Marca D\'água com os textos de controle de qualidade, os do Word, Personalizada e Remover', async () => {
  await aba('Design'); await p.click('.ribbon [data-menu-faixa="marcaDaguaDoc"]'); await espera(300);
  const itens = await p.$$eval('.rb-lista [data-cmd]', (bs) => bs.map((b) => b.textContent.trim()));
  await p.keyboard.press('Escape');
  const quer = ['CÓPIA NÃO CONTROLADA', 'OBSOLETO', 'RASCUNHO', 'CONFIDENCIAL', 'MODELO', 'NÃO COPIAR', 'URGENTE', 'EXEMPLO'];
  certo(quer.every((q) => itens.some((i) => i.includes(q))) && itens.some((i) => /Personalizada/.test(i)) && itens.some((i) => /Remover Marca/.test(i)), JSON.stringify(itens));
});

await caso('QUANDO escolhe CÓPIA NÃO CONTROLADA, O APP DEVE pôr o texto em diagonal no meio de todas as folhas, atrás do texto', async () => {
  await aba('Design'); await menuItem('marcaDaguaDoc', 'design.marca|copia');
  const m = await marcas();
  const atras = await p.evaluate(() => { const r = document.querySelector('.dc-folha[data-folha="2"] .dc-marca').getBoundingClientRect(); const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !el || !el.closest('.dc-marca'); });
  certo(m.length === 3 && m.every((x) => x.t === 'CÓPIA NÃO CONTROLADA' && /rotate\(315deg\)|rotate\(-45deg\)/.test(x.rot)) && atras, JSON.stringify({ m, atras }));
});

await caso('trocar por OBSOLETO deixa uma marca só por folha', async () => {
  await aba('Design'); await menuItem('marcaDaguaDoc', 'design.marca|obsoleto');
  const m = await marcas();
  certo(m.length === 3 && m.every((x) => x.t === 'OBSOLETO'), JSON.stringify(m));
});

await caso('SE escreve no cabeçalho, ENTÃO a marca d\'água continua (e não aparece como texto no cabeçalho)', async () => {
  await aba('Inserir'); await menuItem('cabecalhoDoc', 'cabecalho.editar'); await p.keyboard.type('POP-007 · Revisão 3'); await p.keyboard.press('Escape'); await espera(500);
  const m = await marcas(), c = await txtCab(2);
  certo(m.every((x) => x.t === 'OBSOLETO') && c === 'POP-007 · Revisão 3', JSON.stringify({ m, c }));
});

await caso('Imprimir: cada folha com a marca d\'água', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const r = await p.evaluate(() => [...document.querySelectorAll('.dc-imprimir .dc-pg')].map((g) => (g.querySelector('.dc-marca') || {}).textContent || ''));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(r.length === 3 && r.every((x) => x === 'OBSOLETO'), JSON.stringify(r));
});

await caso('SE salvo como Word: a forma do Word no cabeçalho (PowerPlusWaterMarkObject, diagonal) e o LibreOffice desenha no meio das 3 folhas', async () => {
  const arq = await salvarWord();
  const r = py(`import sys,zipfile,re
z=zipfile.ZipFile(sys.argv[1]); h=[z.read(n).decode() for n in z.namelist() if re.match(r'word/header\\d+\\.xml$',n)]
x=''.join(h); print(len(re.findall('PowerPlusWaterMarkObject',x)), 'string="OBSOLETO"' in x, 'rotation:315' in x, 'xmlns:v=' in x)`, arq);
  const meio = meioDasFolhas(arq);
  certo(r === '1 True True True' && meio.length === 3 && meio.every((n) => n > 20), r + ' | ' + meio);
  return 'pontos no meio: ' + meio;
});

await caso('Personalizada: "USO INTERNO" na horizontal, vermelha e sem transparência', async () => {
  await aba('Design'); await menuItem('marcaDaguaDoc', 'design.marcaPersonalizada');
  await p.click('[data-janela-marca] [data-op="texto"]');
  await p.fill('[data-janela-marca] [data-campo="texto"]', 'USO INTERNO');
  await p.click('[data-janela-marca] [data-cor="#C00000"]');
  await p.click('[data-janela-marca] [data-campo="semi"]');
  await p.click('[data-janela-marca] [data-layout="horizontal"]');
  await p.click('[data-janela-ok]'); await espera(600);
  const m = await marcas(), cor = await p.$eval('.dc-folha .dc-marca text', (t) => [t.getAttribute('fill'), t.getAttribute('fill-opacity')]);
  certo(m.every((x) => x.t === 'USO INTERNO' && /rotate\(0deg\)/.test(x.rot)) && /c00000/i.test(cor[0]) && cor[1] === '1', JSON.stringify({ m, cor }));
});

await caso('Imagem: escolhida na janela, desbotada, em todas as folhas; no Word vai para word/media com a ligação nos rels do cabeçalho', async () => {
  const png = join(pasta, 'logo-teste.png');
  py(`import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(300,120),'white'); d=ImageDraw.Draw(im); d.rectangle((10,10,290,110),outline=(20,60,120),width=8); d.ellipse((30,25,100,95),fill=(20,60,120)); im.save(sys.argv[1])`, png);
  await aba('Design'); await menuItem('marcaDaguaDoc', 'design.marcaPersonalizada');
  await p.click('[data-janela-marca] [data-op="imagem"]');
  await p.setInputFiles('[data-janela-marca] input[type=file]', png); await espera(500);
  await p.click('[data-janela-ok]'); await espera(800);
  const m = await marcas(), filtro = await p.$eval('.dc-folha .dc-marca img', (i) => i.style.filter);
  const arq = await salvarWord();
  const r = py(`import sys,zipfile,re
z=zipfile.ZipFile(sys.argv[1]); ns=z.namelist(); ok=[]
for n in ns:
  if not re.match(r'word/header\\d+\\.xml$',n): continue
  x=z.read(n).decode(); m=re.search(r'<v:imagedata[^>]*r:id="([^"]+)"',x)
  if not m: continue
  rels=z.read(n.replace('word/','word/_rels/')+'.rels').decode(); t=re.search(r'Id="'+m.group(1)+r'"[^>]*Target="([^"]+)"',rels)
  ok.append(bool(t) and ('word/'+t.group(1)) in ns and 'WordPictureWatermark' in x and 'gain=' in x and 'PowerPlusWaterMarkObject' not in x)
print(len(ok), all(ok), any(n.startswith('word/media/marcaDagua') for n in ns))`, arq);
  certo(m.length === 3 && m.every((x) => x.img) && /contrast/.test(filtro) && r === '1 True True', JSON.stringify({ m, filtro, r }));
});

await caso('com a Primeira Página Diferente ligada, a capa também ganha a marca d\'água', async () => {
  await aba('Inserir'); await menuItem('cabecalhoDoc', 'cabecalho.editar'); await p.click('.ribbon [data-cmd="cabecalho.primeira"]'); await espera(600); await p.keyboard.press('Escape'); await espera(400);
  await aba('Design'); await menuItem('marcaDaguaDoc', 'design.marca|rascunho');
  const m = await marcas();
  certo(m.length === 3 && m.every((x) => x.t === 'RASCUNHO'), JSON.stringify(m));
});

await caso('Remover Marca D\'água: some de todas as folhas e do Word salvo; o cabeçalho escrito fica', async () => {
  await aba('Design'); await menuItem('marcaDaguaDoc', 'design.removerMarca');
  const m = await marcas(), c = await txtCab(2);
  const arq = await salvarWord();
  const r = py(`import sys,zipfile,re
z=zipfile.ZipFile(sys.argv[1]); x=''.join(z.read(n).decode() for n in z.namelist() if re.match(r'word/header\\d+\\.xml$',n))
print(bool(re.search('PowerPlusWaterMarkObject|WordPictureWatermark',x)))`, arq);
  certo(m.every((x) => x === 0) && c === 'POP-007 · Revisão 3' && r === 'False', JSON.stringify({ m, c, r }));
});

await caso('um .docx com a marca d\'água do Word abre com ela desenhada', async () => {
  const arq = join(pasta, 'do-word.docx');
  py(`import sys,docx
from docx.oxml import parse_xml
d=docx.Document(); d.add_paragraph('MODELO NÃO OFICIAL · SÓ PARA TESTE')
h=d.sections[0].header; par=h.paragraphs[0]
r=parse_xml('<w:r xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><w:rPr><w:noProof/></w:rPr><w:pict><v:shape id="PowerPlusWaterMarkObject357476642" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:527.85pt;height:131.95pt;rotation:315;z-index:-251657216;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" o:allowincell="f" fillcolor="silver" stroked="f"><v:fill opacity=".5"/><v:textpath style="font-family:&quot;Calibri&quot;;font-size:1pt" string="CONFIDENCIAL"/></v:shape></w:pict></w:r>')
par._p.append(r); d.save(sys.argv[1])`, arq);
  const q = await ctx.newPage(); q.setDefaultTimeout(20000);
  await q.goto(BASE + '#/docx'); await q.waitForSelector('[data-abrir-word]');
  await q.setInputFiles('[data-word-arquivo]', arq);
  await q.waitForSelector('.dc-texto .dc-p'); await q.waitForTimeout(1500);
  const m = await q.$$eval('.dc-folha .dc-marca', (ms) => ms.map((e) => [e.textContent, Math.round(parseFloat(e.style.width)), e.style.transform]));
  await q.close();
  certo(m.length === 1 && m[0][0] === 'CONFIDENCIAL' && m[0][1] === 528, JSON.stringify(m));
});

await caso('celular 390 px: a janela Marca D\'água Personalizada cabe na tela e o OK tem 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Design")');
  await q.click('.ribbon [data-menu-faixa="marcaDaguaDoc"]'); await q.click('.rb-lista [data-cmd="design.marcaPersonalizada"]'); await q.waitForTimeout(500);
  await q.click('[data-janela-marca] [data-op="texto"]'); await q.waitForTimeout(200);
  const r = await q.evaluate(() => { const j = document.querySelector('[data-janela-marca]').closest('.janela, [role=dialog]') || document.querySelector('[data-janela-marca]'); const b = j.getBoundingClientRect(), ok = document.querySelector('[data-janela-ok]').getBoundingClientRect(); return { esq: Math.round(b.left), dir: Math.round(b.right), ok: Math.round(ok.height), okVisivel: ok.bottom <= innerHeight }; });
  await c.close();
  certo(r.esq >= 0 && r.dir <= 390 && r.ok >= 44 && r.okVisivel, JSON.stringify(r));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da Marca d'água passaram.`);
process.exit(falhas ? 1 : 0);
