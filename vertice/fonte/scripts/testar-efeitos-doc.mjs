/* Vértice Docs v0.6.158 (0.7.7e): Formato da Imagem › Efeitos Artísticos (os 22 do Word, miniaturas, trocar e Redefinir com a
   original guardada) e Formato da Forma › Gradiente (galeria e Mais Gradientes) e Efeitos de Forma (Sombra, Brilho, Bisel); o .docx
   e o LibreOffice. Falha na v0.6.157. Dados inventados. Uso: node scripts/testar-efeitos-doc.mjs <endereço ou pasta> */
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
p.on('pageerror', (e) => { erros.push(String(e)); if (process.env.PILHA) console.log('PILHA', e.stack.slice(0, 900)); }); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'efeitos-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const IMG = join(pasta, 'pomar-teste.png');
py(`import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(320,220),'#6fa8dc'); d=ImageDraw.Draw(im); d.rectangle((0,150,320,220),fill='#38761d'); d.ellipse((40,40,120,120),fill='#ffd966'); d.polygon([(180,150),(240,60),(300,150)],fill='#274e13'); d.line((0,150,320,150),fill='black',width=3); im.save(sys.argv[1])`, IMG);
const galeria = async (m, sel) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(400); await p.click(sel); await espera(900); };
const bruto = () => p.$eval('.dc-texto .dc-img-sel.sel', (c) => { const n = c.closest('[data-bruto]'); return n ? n.getAttribute('data-bruto') : ''; }).catch(() => '');
const salvar = async () => { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const f = join(pasta, `e${Date.now()}.docx`); await d.saveAs(f); return f; };
const doc = (arq) => py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode('utf8'))`, arq);
const lista = (arq) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); print('|'.join(z.namelist())); print(z.read('word/_rels/document.xml.rels').decode('utf8'))`, arq);
const pixels = () => p.$eval('.dc-texto img.dc-img', (im) => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 40, 30); return [...g.getImageData(0, 0, 40, 30).data].filter((_, i) => i % 4 !== 3); });
const dif = (a, b) => a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length;
async function escolherImagem() { const r = await p.$eval('.dc-texto img.dc-img', (im) => { const q = im.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); await p.mouse.click(r.x, r.y); await espera(400); }
async function escolherForma() { const r = await p.$eval('.dc-texto .dc-forma', (f) => { const q = f.getBoundingClientRect(); return { x: q.left + 6, y: q.top + 6 }; }); await p.mouse.click(r.x, r.y); await espera(400); await aba('Formato da Forma'); }

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Foto do pomar para o relatorio.'); await p.keyboard.press('Enter');
await aba('Inserir');
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(1200);
const ORIGINAL = await pixels();

await caso('Formato da Imagem tem Efeitos Artísticos no grupo Ajustar; a galeria mostra os 22 do Word e o Nenhum, cada um com a própria imagem', async () => {
  await escolherImagem(); await aba('Formato da Imagem');
  await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(1200);
  const itens = await p.$$eval('[data-galeria-img="artisticos"] [data-artistico]', (l) => l.map((b) => b.getAttribute('aria-label')));
  const pintadas = await p.$$eval('[data-galeria-img="artisticos"] canvas', (l) => l.filter((c) => { const d = c.getContext('2d').getImageData(0, 0, 64, 48).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i + 3]; return s > 0; }).length);
  await p.keyboard.press('Escape');
  certo(itens.length === 23 && itens[0] === 'Nenhum' && ['Esboço a Lápis', 'Desfoque', 'Mosaico de Bolhas', 'Fotocópia', 'Bordas Brilhantes', 'Granulado do Filme'].every((x) => itens.includes(x)) && pintadas === 23, JSON.stringify({ n: itens.length, pintadas }));
});

await caso('Efeito Desfoque: a imagem muda na folha; o .docx leva a figura nova e guarda a original (as duas mídias)', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await galeria('artisticosImgDoc', '[data-artistico="desfoque"]');
  const px = await pixels(), b = await bruto();
  const arq = await salvar(), x = doc(arq), l = lista(arq);
  const emb = (/<a:blip\b[^>]*r:embed="([^"]+)"/.exec(x) || [])[1], org = (/<vtx:original\b[^>]*r:embed="([^"]+)"[^>]*efeito="desfoque"/.exec(x) || [])[1];
  certo(dif(px, ORIGINAL) > 2 && /efeito="desfoque"/.test(b) && emb && org && emb !== org && l.includes(`Id="${emb}"`) && l.includes(`Id="${org}"`) && (l.match(/word\/media\//g) || []).length >= 2, JSON.stringify({ d: dif(px, ORIGINAL).toFixed(1), emb, org }));
});

await caso('Trocar para Esboço a Lápis parte da original (não do desfoque) e não acumula figuras no documento', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await galeria('artisticosImgDoc', '[data-artistico="lapisCinza"]');
  const px = await pixels(), cinza = px.every((v, i) => i % 3 !== 0 || (Math.abs(v - px[i + 1]) < 3 && Math.abs(v - px[i + 2]) < 3));
  const arq = await salvar(), l = lista(arq);
  certo(cinza && (l.split('\n')[0].match(/word\/media\//g) || []).length === 2, JSON.stringify({ cinza, midias: l.split('\n')[0] }));
});

await caso('a galeria acende o efeito de agora; Nenhum volta a imagem original e tira a extensão', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(600);
  const aceso = await p.$eval('[data-galeria-img="artisticos"] [aria-pressed="true"]', (b) => b.getAttribute('data-artistico'));
  await p.click('[data-artistico="nenhum"]'); await espera(900);
  const px = await pixels(), b = await bruto();
  certo(aceso === 'lapisCinza' && dif(px, ORIGINAL) < 2 && !/vtx:original/.test(b), JSON.stringify({ aceso, d: dif(px, ORIGINAL).toFixed(1) }));
});

await caso('Redefinir Imagem também tira o Efeito Artístico (volta a original)', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await galeria('artisticosImgDoc', '[data-artistico="mosaico"]');
  const antes = await pixels();
  await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.redefinir"]'); await espera(1200);
  const px = await pixels(), b = await bruto();
  certo(dif(antes, ORIGINAL) > 2 && dif(px, ORIGINAL) < 2 && !/vtx:original/.test(b), JSON.stringify({ a: dif(antes, ORIGINAL).toFixed(1), d: dif(px, ORIGINAL).toFixed(1) }));
});

await caso('os 22 efeitos rodam na imagem sem erro e cada um muda os pixels (miniaturas)', async () => {
  await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(1500);
  const iguais = await p.$$eval('[data-galeria-img="artisticos"] canvas', (l) => { const dados = l.map((c) => [...c.getContext('2d').getImageData(0, 0, 64, 48).data]); return dados.slice(1).map((d, k) => (d.reduce((s, v, i) => s + Math.abs(v - dados[0][i]), 0) / d.length < 1.5 ? k + 1 : null)).filter((x) => x != null); });
  await p.keyboard.press('Escape');
  certo(!iguais.length, 'sem mudança: ' + iguais.join(','));
});

await caso('Gradiente: o Preenchimento da Forma tem Sem Gradiente e as Variações Claras e Escuras; a forma fica com a:gradFill e o desenho com o gradiente', async () => {
  await p.click('.dc-texto > .dc-p >> nth=0'); await p.keyboard.press('End');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(400); await p.click('[data-forma-gal="rect"]'); await espera(400);
  const F = await p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await p.mouse.move(F.x + 380, F.y + 600); await p.mouse.down(); await p.mouse.move(F.x + 520, F.y + 680, { steps: 4 }); await p.mouse.up(); await espera(900);
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="preenchimentoFormaDoc"]'); await espera(400);
  const n = await p.$$eval('[data-galeria-gradiente] [data-gradiente]', (l) => l.length);
  await p.click('[data-gradiente="escuro:baixo"]'); await espera(900);
  const b = await bruto(), svg = await p.$eval('.dc-texto .dc-forma svg', (s) => ({ g: !!s.querySelector('linearGradient'), fill: s.querySelector('path').getAttribute('fill') }));
  certo(n === 19 && /<a:gradFill flip="none" rotWithShape="1"><a:gsLst><a:gs pos="0">/.test(b) && /<a:lin ang="5400000" scaled="1"\/>/.test(b) && svg.g && /^url\(#/.test(svg.fill), JSON.stringify({ n, svg }));
});

await caso('Mais Gradientes (Formatar Forma): Radial com duas cores; a janela abre com o gradiente de agora', async () => {
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="preenchimentoFormaDoc"]'); await espera(300); await p.click('.rb-lista [data-cmd="formaDoc.painel"]'); await p.waitForSelector('[data-janela-forma]');
  const tipo = await p.inputValue('[data-campo="tipo-fundo"]');
  await p.selectOption('[data-campo="grad-tipo"]', 'radial');
  await p.$eval('[data-campo="grad-c2"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '#c00000'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('[data-janela-ok]'); await espera(900);
  const b = await bruto(), rad = !!(await p.$('.dc-texto .dc-forma svg radialGradient'));
  certo(tipo === 'gradiente' && /<a:path path="circle">/.test(b) && /C00000/.test(b) && rad, JSON.stringify({ tipo, rad }));
});

await caso('Efeitos de Forma › Sombra Externa (Inferior Direito): a:outerShdw no lugar certo do spPr e a sombra no desenho', async () => {
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(400);
  const partes = await p.$$eval('[data-galeria-efeitos-forma] [data-parte-efeito]', (l) => l.map((x) => x.textContent));
  await p.click('[data-efeito="sombra:extBaixoDir"]'); await espera(900);
  const b = await bruto(), f = await p.$eval('.dc-texto .dc-forma svg', (s) => s.style.filter);
  certo(partes.join() === 'Sombra,Brilho,Bisel' && /<\/a:ln><a:effectLst><a:outerShdw blurRad="50800" dist="38100" dir="2700000" algn="tl" rotWithShape="0">/.test(b) && /drop-shadow/.test(f), JSON.stringify({ partes, f }));
});

await caso('Brilho 8 pt Laranja e Bisel Círculo juntos com a sombra: a:glow antes da sombra, a:sp3d com a:bevelT; o desenho tem o filtro do bisel', async () => {
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(300); await p.click('[data-parte-efeito="brilho"]'); await p.click('[data-efeito="brilho:ED7D31:8"]'); await espera(800);
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(300); await p.click('[data-parte-efeito="bisel"]'); await p.click('[data-efeito="bisel:circle"]'); await espera(800);
  const b = await bruto(), filtro = !!(await p.$('.dc-texto .dc-forma svg filter feSpecularLighting'));
  certo(/<a:effectLst><a:glow rad="101600"><a:srgbClr val="ED7D31"><a:alpha val="40000"\/><\/a:srgbClr><\/a:glow><a:outerShdw/.test(b) && /<\/a:effectLst><a:scene3d><a:camera prst="orthographicFront"\/><a:lightRig rig="threePt" dir="t"\/><\/a:scene3d><a:sp3d><a:bevelT w="76200" h="76200"\/><\/a:sp3d>/.test(b) && filtro, (/<a:effectLst>[\s\S]*<\/wps:spPr>/.exec(b) || [''])[0].slice(0, 400));
});

await caso('Sombra Interna troca a externa (uma sombra só); Sem Sombra, Sem Brilho e Sem Bisel limpam', async () => {
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(300); await p.click('[data-efeito="sombra:intCentro"]'); await espera(800);
  const b1 = await bruto(), inner = !!(await p.$('.dc-texto .dc-forma svg filter feOffset'));
  for (const [parte, v] of [['sombra', 'sombra:nenhuma'], ['brilho', 'brilho:nenhum'], ['bisel', 'bisel:nenhum']]) { await escolherForma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(300); await p.click(`[data-parte-efeito="${parte}"]`); await p.click(`[data-efeito="${v}"]`); await espera(700); }
  const b2 = await bruto();
  certo(/<a:innerShdw/.test(b1) && !/<a:outerShdw/.test(b1) && inner && !/Shdw|a:glow|bevelT/.test(b2), b2.slice(b2.indexOf('<wps:spPr'), b2.indexOf('</wps:spPr>')).slice(0, 300));
});

await caso('o Word com Efeito Artístico, gradiente e efeitos abre no LibreOffice (a imagem e o texto)', async () => {
  await escolherForma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(300); await p.click('[data-efeito="sombra:extBaixo"]'); await espera(700);
  await escolherImagem(); await aba('Formato da Imagem'); await galeria('artisticosImgDoc', '[data-artistico="recorte"]');
  const arq = await salvar();
  const r = py(`import sys,subprocess,tempfile,glob
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
im=subprocess.run(['pdfimages','-list',f[0]],capture_output=True,text=True).stdout if f else ''
print('OK' if ('Foto do pomar' in t and len(im.strip().split('\\n'))>=3) else 'FALTA '+t[:200].replace('\\n',' ')+' | '+im[:200])`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
