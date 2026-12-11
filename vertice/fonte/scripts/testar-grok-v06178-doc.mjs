/* Vértice Docs v0.6.178: as correções do que o Grok achou nos roteiros v0.6.169 a v0.6.171 (Documento).
   169.6 número em hindi perto de texto árabe na ordem certa; 169.11 campos (data, número da página) e Sumário em hindi na tela;
   169.9 título grande com a grade de linhas fica na altura da grade; 169.1 Reflexo com o espaço dele e Interno aparecendo;
   169.12 a lista Grade inteira no celular; 170.4 aba Leitura Avançada depois do Arquivo; 170.9 Leitura Avançada numa coluna só e
   com 200% sem sair da tela; 170.10 Foco de Linha inteiro no fim; 170.12 letra da Leitura Avançada no celular; 171.10 Efeito
   Artístico continua depois de tirar o fundo; 171.7 a figura sem fundo no tamanho da original; 171.13 acumulador com imagem;
   171.5 Ctrl+Z logo depois de digitar desfaz só a colagem; 171.15 a janela Remover Plano de Fundo no celular; 171.11 o aviso
   diz que o documento está protegido. Falha na v0.6.177.
   Uso: node scripts/testar-grok-v06178-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
let p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
const ouvir = (pg) => { pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::/.test(m.text())) erros.push(m.text()); }); };
ouvir(p);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'grok-v06178-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode() if sys.argv[2] in z.namelist() else "")', arq, nome);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(400); };
async function novo() { await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); }
async function salvar() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrir(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2200); await p.waitForSelector('.dc-texto');
}
/* um .docx: a base do Vértice com outras partes no lugar (nome -> texto) */
function comPartes(base, trocas, nome) {
  const arq = join(pasta, nome); writeFileSync(join(pasta, 'trocas.json'), JSON.stringify(trocas));
  py(`import sys,zipfile,json
t=json.load(open(sys.argv[3])); a=zipfile.ZipFile(sys.argv[1]); b=zipfile.ZipFile(sys.argv[2],'w')
for n in a.namelist(): b.writestr(n, t[n] if n in t else a.read(n))
b.close()`, base, arq, join(pasta, 'trocas.json'));
  return arq;
}
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="wps"';
const DOC = (body, grade = '<w:docGrid w:linePitch="360"/>') => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/>${grade}</w:sectPr></w:body></w:document>`;
const numerais = async (v) => { await p.click('[data-opcoes-faixa]'); await p.click('[data-faixa-temas-mais]'); await p.waitForSelector('[data-sec="tela"]'); if (!(await p.$('[data-sec="tela"].aberta'))) await p.click('[data-sec="tela"] .op-cab'); await p.click(`[data-op-numerais] button:has-text("${v}")`); await p.keyboard.press('Escape'); await espera(900); };
const toasts = () => p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '));

await novo(); await p.keyboard.type('Base.'); await espera(300);
const BASE = await salvar();

/* ---------------- v0.6.169 ---------------- */
await caso('169.6: Numerais Hindi perto de texto árabe: "مرحبا 45" mostra ٤٥ (quatro antes do cinco), um pedaço só por número', async () => {
  await novo(); await p.keyboard.type('مرحبا 45'); await p.keyboard.press('Enter'); await p.keyboard.type('Lote 123'); await espera(300);
  await numerais('Hindi');
  const r = await p.evaluate(() => {
    const p0 = document.querySelectorAll('.dc-area .dc-texto > .dc-p')[0], sp = [...p0.querySelectorAll('.dc-num-hindi')];
    const t = sp.length === 1 ? sp[0].firstChild : null; let ordem = null;
    if (t && t.nodeValue === '45') { const rg = document.createRange(); rg.setStart(t, 0); rg.setEnd(t, 1); const a = rg.getBoundingClientRect().left; rg.setStart(t, 1); rg.setEnd(t, 2); const b = rg.getBoundingClientRect().left; ordem = a < b ? 'certa' : 'invertida'; }
    return { n: sp.length, h: sp.map((s) => s.getAttribute('data-hindi')), ordem, lote: [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')[1].querySelectorAll('.dc-num-hindi')].map((s) => s.getAttribute('data-hindi')).join('|') };
  });
  await numerais('Árabe');
  certo(r.n === 1 && r.h[0] === '٤٥' && r.ordem === 'certa' && r.lote === '١٢٣', JSON.stringify(r));
});

await caso('169.11: Numerais Hindi também na data automática, no número da página do rodapé e no Sumário da tela; Árabe volta tudo', async () => {
  await novo();
  await p.keyboard.press('Control+Alt+1'); await p.keyboard.type('Introdução'); await p.keyboard.press('Enter');
  await p.keyboard.type('Lote 77. Data: ');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.dataHora"]'); await espera(400);
  await p.click('[data-janela-data] [data-formato="dd/MM/yyyy"]'); await p.check('[data-janela-data] [data-campo="atualizar"]'); await p.click('[data-janela-ok]'); await espera(500);
  await p.keyboard.press('Enter'); await p.keyboard.press('Control+Enter');
  await p.keyboard.press('Control+Alt+1'); await p.keyboard.type('Resultados'); await p.keyboard.press('Enter'); await espera(400);
  await aba('Inserir'); await menu('numeroPaginaDoc', 'inserir.numeroPagina|pe-centro'); await espera(800);
  await p.keyboard.press('Escape'); await espera(300);
  await p.keyboard.press('Control+Home'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowUp'); await espera(300);
  await aba('Referências'); await menu('sumarioDoc', 'referencias.sumario1'); await espera(1500);
  const ver = () => p.evaluate(() => ({
    data: (document.querySelector('.dc-area .dc-texto [data-ilha="w:fldSimple"]') || {}).textContent || '',
    rod: [...document.querySelectorAll('.dc-area .dc-rod')].map((r) => r.textContent.trim()).join('|'),
    sum: [...document.querySelectorAll('.dc-area .dc-sumario [data-ancora]')].map((e) => e.textContent.replace(/[​]/g, '').trim()).join('|'),
  }));
  const antes = await ver();
  await numerais('Hindi');
  const hindi = await ver();
  await numerais('Árabe');
  const volta = await ver();
  const temLatino = (s) => /[0-9]/.test(s), temHindi = (s) => /[٠-٩]/.test(s);
  certo(temLatino(antes.data) && temLatino(antes.rod) && temLatino(antes.sum)
    && !temLatino(hindi.data) && temHindi(hindi.data) && !temLatino(hindi.rod) && temHindi(hindi.rod) && !temLatino(hindi.sum) && temHindi(hindi.sum)
    && JSON.stringify(volta) === JSON.stringify(antes), JSON.stringify({ antes, hindi, volta }));
  return `data ${hindi.data}, rodapé ${hindi.rod.split('|')[0]}`;
});

await caso('169.9: grade de 20 linhas com um título de 26 pt: o título fica com a altura exata das linhas da grade e as de baixo seguem no mesmo passo', async () => {
  const par = (t, sz) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r>${sz ? `<w:rPr><w:sz w:val="${sz}"/></w:rPr>` : ''}<w:t>${t}</w:t></w:r></w:p>`;
  await abrir(comPartes(BASE, { 'word/document.xml': DOC(par('Título do relatório', 52) + [1, 2, 3, 4].map((i) => par('Linha ' + i)).join(''), '<w:docGrid w:type="lines" w:linePitch="700"/>') }, 'grade-titulo.docx'));
  const r = await p.$$eval('.dc-area .dc-texto > .dc-p', (l) => l.map((e) => ({ top: e.getBoundingClientRect().top, h: e.getBoundingClientRect().height })));
  const passos = r.slice(1).map((x, i) => Math.round((x.top - r[i].top) * 10) / 10);
  certo(r.length === 5 && passos.every((x) => Math.abs(x - passos[1]) < 0.6), JSON.stringify({ passos }));
  return `passo ${passos[1]} px`;
});

await caso('169.1: Design › Efeitos: Reflexo ganha espaço embaixo (o texto de baixo não fica por cima do reflexo); Interno escurece a beirada da forma', async () => {
  const fonte = readFileSync(new URL('./testar-pagina-word-doc.mjs', import.meta.url), 'utf8'), forma = /const forma = `([^`]*)`/.exec(fonte)[1];
  await abrir(comPartes(BASE, { 'word/document.xml': DOC(forma + '<w:p><w:r><w:t>Texto logo abaixo da forma.</w:t></w:r></w:p>') }, 'reflexo.docx'));
  const efeito = async (k) => { await aba('Design'); await menu('efeitosTemaDoc', 'design.efeitos|' + k); await espera(800); };
  await efeito('Office');
  const vao = () => p.evaluate(() => { const f = document.querySelector('.dc-area .dc-forma').getBoundingClientRect(), t = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')].find((x) => /Texto logo/.test(x.textContent)).getBoundingClientRect(); return { fh: f.height, vao: t.top - f.bottom }; });
  const sem = await vao();
  await efeito('Reflexo'); const com = await vao();
  await efeito('Interno');
  const borda = await p.evaluate(async () => {
    const svg = document.querySelector('.dc-area .dc-forma svg'), r = svg.getBoundingClientRect(), xml = new XMLSerializer().serializeToString(svg);
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml); await new Promise((ok) => { im.onload = ok; im.onerror = ok; });
    const c = document.createElement('canvas'); c.width = Math.round(r.width); c.height = Math.round(r.height); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
    const px = (x, y) => g.getImageData(Math.round(x), Math.round(y), 1, 1).data;
    const meio = px(c.width / 2, c.height / 2), canto = px(c.width - 5, c.height / 2);
    return { meio: [...meio].slice(0, 3), canto: [...canto].slice(0, 3) };
  });
  await efeito('Office');
  const escuro = borda.meio[2] - borda.canto[2];
  certo(com.vao - sem.vao > sem.fh * 0.35 && escuro >= 6, JSON.stringify({ sem, com, borda }));
  return `espaço do reflexo ${Math.round(com.vao - sem.vao)} px; beirada ${escuro} mais escura`;
});

/* ---------------- v0.6.170 ---------------- */
await caso('170.4: a aba Leitura Avançada fica logo depois do Arquivo, como no Word', async () => {
  await novo(); await p.keyboard.type('Texto para ler.'); await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.leituraAvancada"]'); await espera(600);
  const abas = await p.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()));
  await p.click('.ribbon [data-cmd="leitura.fechar"]'); await espera(400);
  certo(abas[0] === 'Arquivo' && abas[1] === 'Leitura Avançada', JSON.stringify(abas.slice(0, 4)));
});

let TEXTO_COLUNAS = '';
await caso('170.9: Leitura Avançada junta as colunas numa coluna só; com 200% de zoom a coluna cabe na tela (nada sai pela direita)', async () => {
  const pp = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`;
  const corpo = pp('Título do relatório de inspeção') + Array.from({ length: 14 }, (_, i) => pp(`Texto em duas colunas número ${i + 1}, com uma frase longa para quebrar a linha do relatório do dia.`)).join('');
  TEXTO_COLUNAS = comPartes(BASE, { 'word/document.xml': DOC(corpo).replace('<w:cols w:space="708"/>', '<w:cols w:num="2" w:space="708"/>') }, 'colunas.docx');
  await abrir(TEXTO_COLUNAS);
  const lados = () => p.$$eval('.dc-area .dc-texto > .dc-p', (l) => [...new Set(l.map((e) => Math.round(e.getBoundingClientRect().left)))]);
  const antes = await lados();
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.leituraAvancada"]'); await espera(700);
  const ia = await lados();
  await aba('Exibir'); await menu('zoomDoc', 'exibir.zoom|200'); await espera(900);
  const z = await p.evaluate(() => { const a = document.querySelector('.dc-area'), ar = a.getBoundingClientRect(); const ps = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')]; return { sw: a.scrollWidth, cw: a.clientWidth, dir: Math.max(...ps.map((x) => x.getBoundingClientRect().right)), aDir: ar.right, letra: parseFloat(getComputedStyle(ps[1]).fontSize) * (document.querySelector('.dc-papel').getBoundingClientRect().width / document.querySelector('.dc-papel').offsetWidth) }; });
  await menu('zoomDoc', 'exibir.zoom|100'); await espera(400);
  await aba('Leitura Avançada'); await p.click('.ribbon [data-cmd="leitura.fechar"]'); await espera(400);
  certo(antes.length >= 2 && ia.length === 1 && z.sw <= z.cw + 2 && z.dir <= z.aDir && z.letra > 25, JSON.stringify({ antes, ia, z }));
  return `com 200%: letra de ${Math.round(z.letra)} px e a coluna dentro da tela`;
});

await caso('170.10: Foco de Linha de 5 linhas no fim do documento: a faixa fica inteira no texto (5 linhas, sem cortar a última)', async () => {
  await abrir(TEXTO_COLUNAS);
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.leituraAvancada"]'); await espera(700);
  await menu('focoLinhaIA', 'leitura.foco|5'); await espera(500);
  for (let i = 0; i < 80; i++) await p.keyboard.press('ArrowDown');
  await espera(600);
  const r = await p.evaluate(() => {
    const f = document.querySelector('.dc-ia-foco').getBoundingClientRect(), t = document.querySelector('.dc-area .dc-texto').getBoundingClientRect();
    const ps = [...document.querySelectorAll('.dc-area .dc-texto > .dc-p')], ult = ps[ps.length - 1].getBoundingClientRect();
    return { fTop: f.top, fBot: f.bottom, fh: f.height, tBot: t.bottom, ultBot: ult.bottom };
  });
  await menu('focoLinhaIA', 'leitura.foco|0'); await p.click('.ribbon [data-cmd="leitura.fechar"]'); await espera(400);
  certo(r.fBot <= r.tBot + 3 && r.fBot >= r.ultBot - 3, JSON.stringify(r));
});

/* ---------------- v0.6.171 ---------------- */
const IMG = join(pasta, 'muda.png'), GRANDE = join(pasta, 'grande.png');
py(`import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(360,240),(236,238,240)); d=ImageDraw.Draw(im)
d.ellipse((110,40,250,200),fill=(46,125,50)); d.rectangle((165,150,195,225),fill=(93,64,55))
im.save(sys.argv[1])
g=Image.new('RGB',(4800,3200),(236,238,240)); d=ImageDraw.Draw(g); d.ellipse((1500,500,3300,2700),fill=(178,34,34)); g.save(sys.argv[2])`, IMG, GRANDE);
const brutoSel = () => p.$eval('.dc-texto .dc-img-sel.sel', (c) => { const n = c.closest('[data-bruto]'); return n ? n.getAttribute('data-bruto') : ''; }).catch(() => '');
const alfaCanto = () => p.$eval('.dc-texto img.dc-img', (im) => { const c = document.createElement('canvas'); c.width = 36; c.height = 24; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 36, 24); return g.getImageData(1, 1, 1, 1).data[3]; });
async function escolherImagem() { const r = await p.$eval('.dc-texto img.dc-img', (im) => { const q = im.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height - 8 }; }); await p.mouse.click(r.x, r.y); await espera(400); }
async function inserirImagem(arq) { await aba('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(arq); await espera(1500); }
const abrirFundo = async () => { await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.removerFundo"]'); await p.waitForSelector('[data-janela-fundo]'); await p.waitForFunction(() => /Sai \d+%/.test((document.querySelector('[data-fundo-parte]') || {}).textContent || '')); };

await caso('171.10: Efeito Artístico (Marcador) e depois Remover Plano de Fundo: o fundo sai e o efeito continua; Nenhum mantém sem fundo; Redefinir volta a original', async () => {
  await novo(); await p.keyboard.type('Foto da muda.'); await p.keyboard.press('Enter'); await inserirImagem(IMG);
  await escolherImagem(); await aba('Formato da Imagem'); await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(900); await p.click('[data-artistico="marcador"]'); await espera(1500);
  await abrirFundo(); await p.click('[data-fundo-manter]'); await espera(1800);
  await escolherImagem(); const b1 = await brutoSel(), a1 = await alfaCanto();
  await aba('Formato da Imagem'); await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(900);
  const aceso = await p.$eval('[data-artistico="marcador"]', (b) => b.getAttribute('aria-pressed')).catch(() => null);
  await p.click('[data-artistico="nenhum"]'); await espera(1500);
  await escolherImagem(); const b2 = await brutoSel(), a2 = await alfaCanto();
  await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.redefinir"]'); await espera(1500);
  await escolherImagem(); const b3 = await brutoSel(), a3 = await alfaCanto();
  certo(/efeito="marcador"/.test(b1) && /<vtx:fundo\b/.test(b1) && a1 < 40 && aceso === 'true' && /efeito="semFundo"/.test(b2) && a2 < 40 && !/<vtx:original\b/.test(b3) && a3 === 255,
    JSON.stringify({ b1: (/<vtx:[\s\S]*?<\/a:ext>/.exec(b1) || [''])[0], a1, aceso, b2: (/efeito="\w+"/.exec(b2) || [''])[0], a2, b3: /<vtx:/.test(b3), a3 }));
});

await caso('171.7: figura de 4800 px vinda de um Word: sem o fundo ela continua com 4800 px (antes ficava com 1600)', async () => {
  await novo(); await p.keyboard.type('Foto grande.'); await p.keyboard.press('Enter'); await inserirImagem(IMG); await espera(500);
  const arq0 = await salvar();
  const media = py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print([n for n in z.namelist() if n.startswith("word/media/")][0])', arq0);
  const arq = join(pasta, 'grande.docx');
  py(`import sys,zipfile
a=zipfile.ZipFile(sys.argv[1]); b=zipfile.ZipFile(sys.argv[2],'w')
for n in a.namelist(): b.writestr(n, open(sys.argv[4],'rb').read() if n==sys.argv[3] else a.read(n))
b.close()`, arq0, arq, media, GRANDE);
  await abrir(arq);
  await abrirFundo(); await p.click('[data-fundo-manter]'); await espera(4000);
  const sai = await salvar();
  const larg = py(`import sys,zipfile,io
from PIL import Image
import re
z=zipfile.ZipFile(sys.argv[1]); doc=z.read('word/document.xml').decode(); rels=z.read('word/_rels/document.xml.rels').decode()
rid=re.search(r'<a:blip\\b[^>]*r:embed="([^"]+)"', doc).group(1); alvo=re.search(r'Id="'+rid+r'"[^>]*Target="([^"]+)"', rels).group(1)
print(Image.open(io.BytesIO(z.read('word/'+alvo))).size[0])`, sai); /* a figura que aparece (a do r:embed), não a original guardada */
  certo(Number(larg) >= 4700, 'largura da figura sem fundo: ' + larg);
  return `${larg} px`;
});

await caso('171.13 e 171.5: acumulador com texto e imagem: a imagem chega no outro documento e o Word salvo tem o arquivo dela; Ctrl+Z logo depois de digitar desfaz só a colagem', async () => {
  await novo(); await p.keyboard.type('Antes da foto.'); await p.keyboard.press('Enter'); await inserirImagem(IMG); await espera(400);
  await p.click('.dc-texto'); await p.keyboard.press('Control+a'); await p.keyboard.press('Control+F3'); await espera(700);
  await novo(); await p.keyboard.type('abc');
  await p.keyboard.press('Control+Shift+F3'); await espera(1200);
  const img = await p.$eval('.dc-texto img.dc-img', (im) => im.naturalWidth).catch(() => 0);
  const arq = await salvar();
  const quebradas = py(`import sys,zipfile,re
z=zipfile.ZipFile(sys.argv[1]); rels=z.read('word/_rels/document.xml.rels').decode(); doc=z.read('word/document.xml').decode()
alvo=dict(re.findall(r'Id="([^"]+)"[^>]*Target="([^"]+)"', rels)); nomes=set(z.namelist())
ids=re.findall(r'r:embed="([^"]+)"', doc)
print(len(ids), sum(1 for i in ids if i not in alvo or ('word/'+alvo[i]) not in nomes))`, arq);
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.type('Pedaço novo'); await p.keyboard.press('Shift+Home'); await p.keyboard.press('Control+F3'); await espera(900);
  await p.keyboard.type('xyz'); await p.keyboard.press('Control+Shift+F3'); await p.keyboard.press('Control+z'); await espera(500);
  const texto = await p.$eval('.dc-area .dc-texto', (e) => e.textContent);
  const [n, ruins] = quebradas.split(' ').map(Number);
  certo(img > 0 && n >= 1 && ruins === 0 && /xyz$/.test(texto) && !/Pedaço novo/.test(texto), JSON.stringify({ img, quebradas, texto: texto.slice(-40) }));
  return `imagem de ${img} px; ${n} ligação(ões) certa(s)`;
});

await caso('171.11: documento só leitura (Restringir Edição): "Remover Plano de Fundo" pela busca diz que o documento está protegido', async () => {
  const st = xmlDe(BASE, 'word/settings.xml');
  await abrir(comPartes(BASE, { 'word/settings.xml': st.replace(/(<w:settings\b[^>]*>)/, '$1<w:documentProtection w:edit="readOnly" w:enforcement="1"/>') }, 'protegido.docx'));
  await espera(800);
  await p.keyboard.press('Control+k'); await espera(300); await p.keyboard.type('Remover Plano de Fundo'); await espera(400); await p.keyboard.press('Enter'); await espera(700);
  const t = await toasts();
  certo(/protegido/i.test(t), t);
});

/* ---------------- celular (390 px) ---------------- */
await ctx.close();
ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
p = await ctx.newPage(); p.setDefaultTimeout(15000); ouvir(p);
const abaCel = async (nome) => { if (!(await p.locator(`.tab:has-text("${nome}")`).first().isVisible().catch(() => false))) { await p.click('button:has-text("Abas")'); await espera(400); } await p.click(`.tab:has-text("${nome}")`); await espera(400); };

await caso('169.12 (celular): Configurar Página › Grade do documento: a lista Grade mostra a opção longa inteira', async () => {
  await novo(); await p.keyboard.type('Texto.');
  await abaCel('Layout'); await p.click('.ribbon .rb-lanca[data-cmd="pagina.configurar"]'); await p.waitForSelector('[data-janela-pagina]'); await espera(300);
  await p.selectOption('[data-campo="gTipo"]', 'linesAndChars'); await espera(200);
  const r = await p.$eval('[data-campo="gTipo"]', (s) => { const c = document.createElement('canvas').getContext('2d'); const cs = getComputedStyle(s); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; return { larg: s.clientWidth, texto: Math.ceil(c.measureText(s.options[s.selectedIndex].text).width) + 34, dir: s.getBoundingClientRect().right }; });
  await p.keyboard.press('Escape');
  certo(r.larg >= r.texto && r.dir <= 390, JSON.stringify(r));
});

await caso('170.12 (celular): na Leitura Avançada a letra fica do tamanho de verdade (a coluna é a largura da tela), sem rolar para o lado', async () => {
  await novo(); await p.keyboard.type('Um texto para ler no celular com a letra do tamanho certo, sem precisar de lupa.');
  await abaCel('Exibir'); await p.click('.ribbon [data-cmd="exibir.leituraAvancada"]'); await espera(900);
  const r = await p.evaluate(() => { const a = document.querySelector('.dc-area'), pp = document.querySelector('.dc-papel'), k = pp.getBoundingClientRect().width / pp.offsetWidth, e = document.querySelector('.dc-area .dc-texto > .dc-p'); return { k, letra: parseFloat(getComputedStyle(e).fontSize) * k, sw: a.scrollWidth, cw: a.clientWidth, dir: e.getBoundingClientRect().right }; });
  certo(r.letra >= 13 && r.sw <= r.cw + 2 && r.dir <= 390, JSON.stringify(r));
  return `letra de ${r.letra.toFixed(1)} px`;
});

await caso('171.15 (celular): a janela Remover Plano de Fundo cabe na tela, os botões aparecem inteiros e o risco com o dedo cai onde foi feito', async () => {
  await novo(); await p.keyboard.type('Foto.'); await p.keyboard.press('Enter');
  await abaCel('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(1500);
  await escolherImagem(); await abaCel('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.removerFundo"]'); await p.waitForSelector('[data-janela-fundo]');
  await p.waitForFunction(() => /Sai \d+%/.test((document.querySelector('[data-fundo-parte]') || {}).textContent || ''));
  const medir = () => p.evaluate(() => { const j = document.querySelector('[data-janela-fundo]').closest('.janela'), jr = j.getBoundingClientRect(), c = document.querySelector('[data-fundo-tela]').getBoundingClientRect();
    return { jl: jr.left, jr: jr.right, botoes: [...document.querySelectorAll('[data-fundo-modo]')].map((b) => Math.round(b.getBoundingClientRect().right)), cl: c.left, ct: c.top, cw: c.width, ch: c.height, sl: [...j.querySelectorAll('*')].reduce((s, e) => s + e.scrollLeft, 0) }; });
  const a = await medir();
  await p.click('[data-fundo-modo="remover"]');
  const cdp = await ctx.newCDPSession(p), x0 = a.cl + a.cw * 0.3, y = a.ct + a.ch * 0.5, x1 = a.cl + a.cw * 0.6;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
  for (let k = 1; k <= 8; k++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + ((x1 - x0) * k) / 8, y }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await espera(500);
  const b = await medir();
  const cor = await p.evaluate(({ fx, fy }) => { const c = document.querySelector('[data-fundo-tela]'); const g = c.getContext('2d'); return [...g.getImageData(Math.round(fx * c.width), Math.round(fy * c.height), 1, 1).data]; }, { fx: 0.45, fy: 0.5 });
  const marcas = await p.$eval('[data-fundo-parte]', (e) => e.textContent);
  await p.click('[data-fundo-descartar]');
  certo(a.jl >= 0 && a.jr <= 390 && a.botoes.every((x) => x <= a.jr) && Math.abs(b.cl - a.cl) < 1 && b.sl === 0 && /1 marca/.test(marcas) && cor[0] > 150 && cor[1] < 110, JSON.stringify({ a, b, cor, marcas }));
});

await nav.close(); srv.fechar();
if (erros.length) { falhas++; console.log('  FALHA erros no navegador: ' + erros.slice(0, 5).join(' | ')); }
console.log(`${ok} ok, ${falhas} falha(s) (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
