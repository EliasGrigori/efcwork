/* Vértice Docs v0.6.133 (0.7.3c): a imagem flutuante e o resto do Formato da Imagem, como no Word (W225 a W228, W232, W434, W435,
   W437, W438, W441, W442, W445, W447): Quebra de Texto (7), Posição (9 lugares), Avançar e Recuar, Girar (alça, 90° e espelhar),
   Cortar na folha, Correções, Cor, Transparência, Borda, Estilos, Mais Opções de Layout e Compactar Imagens.
   Falha na v0.6.132 (não havia). Confere a tela, o Word salvo (python-docx e o XML) e o LibreOffice (o texto não passa por cima da
   imagem com Quadrado). Imagens inventadas. Uso: node scripts/testar-flutuante-doc.mjs <endereço> */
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
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'flut-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const png = (nome, w, h, cor) => { const f = join(pasta, nome); py(`import sys
from PIL import Image, ImageDraw
w,h=int(sys.argv[2]),int(sys.argv[3]); im=Image.new('RGB',(w,h),sys.argv[4]); d=ImageDraw.Draw(im); d.rectangle((w//8,h//8,w*7//8,h*7//8),outline='white',width=max(2,w//60)); d.ellipse((w//3,h//3,w*2//3,h*2//3),fill='yellow'); im.save(sys.argv[1])`, f, String(w), String(h), cor); return f; };
const foto = () => { const f = join(pasta, 'foto-grande-teste.jpg'); py(`import sys,random
from PIL import Image
random.seed(5); im=Image.effect_noise((3000,2000),70).convert('RGB'); im.save(sys.argv[1],quality=95)`, f); return f; };
const IMG1 = png('logo-teste.png', 240, 180, '#2e6e3c'), IMG2 = png('selo-teste.png', 160, 160, '#1f4e79');
const TEXTO = 'Recebimento de frutos no galpão: conferir a temperatura da carga, a limpeza das caixas e o lacre do caminhão antes de descarregar. ';
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(700); };
const galeria = async (m, sel) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(sel); await espera(700); };
const bruto = () => p.$eval('.dc-texto .dc-img-sel.sel', (c) => { const n = c.closest('[data-bruto]'); return n ? n.getAttribute('data-bruto') : ''; }).catch(() => '');
/* o XML da imagem: pelo Word salvo (o caminho de verdade) */
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `f${Date.now()}.docx`); await d.saveAs(arq); return arq;
}
const xmlDo = (arq) => py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode('utf8'))`, arq);
const desenhos = (xml) => [...xml.matchAll(/<w:drawing>[\s\S]*?<\/w:drawing>/g)].map((m) => m[0]);
/* clica na imagem n num ponto sem letra por cima (a imagem Atrás do Texto só se escolhe assim, como no Word) */
async function selecionar(n = 0) {
  await p.click('.dc-texto'); await espera(100);
  const pt = await p.evaluate((k) => {
    const im = document.querySelectorAll('.dc-texto img.dc-img')[k]; if (!im) return null;
    im.scrollIntoView({ block: 'center' });
    const r = im.getBoundingClientRect(), rg = document.createRange();
    for (let fy = 0.5; fy < 0.98; fy += 0.07) for (let fx = 0.5; fx < 0.98; fx += 0.07) for (const [ax, ay] of [[fx, fy], [1 - fx, fy], [fx, 1 - fy], [1 - fx, 1 - fy]]) {
      const x = r.left + r.width * ax, y = r.top + r.height * ay, c = document.caretPositionFromPoint(x, y), no = c && c.offsetNode;
      let letra = false;
      if (no && no.nodeType === 3 && no.data.length) for (const i of [c.offset, c.offset - 1]) { if (i < 0 || i >= no.data.length) continue; rg.setStart(no, i); rg.setEnd(no, i + 1); const q = rg.getBoundingClientRect(); if (q.width && x >= q.left - 1 && x <= q.right + 1 && y >= q.top && y <= q.bottom) letra = true; }
      if (!letra) return { x, y };
    }
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, n);
  if (pt) await p.mouse.click(pt.x, pt.y);
  await espera(400); await aba('Formato da Imagem').catch(() => {}); await espera(200);
}
async function inserir(arq) {
  await aba('Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]);
  await fc.setFiles(arq); await espera(900);
}
/* sobreposição do texto com a imagem na tela: retângulos das letras que caem dentro da figura */
const sobreposicao = () => p.evaluate(() => {
  const im = document.querySelector('.dc-texto .dc-flut img.dc-img');
  if (!im) return -1;
  const r = im.getBoundingClientRect(), rg = document.createRange();
  let n = 0;
  const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4);
  let t;
  while ((t = w.nextNode())) {
    if (!t.data.trim() || t.parentElement.closest('.dc-ancora')) continue;
    for (let i = 0; i < t.data.length; i += 3) { rg.setStart(t, i); rg.setEnd(t, Math.min(i + 1, t.data.length)); const q = rg.getClientRects()[0]; if (q && q.width && q.right > r.left + 1 && q.left < r.right - 1 && q.bottom > r.top + 1 && q.top < r.bottom - 1) n++; }
  }
  return n;
});

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Procedimento de recebimento.'); await p.keyboard.press('Enter');
await inserir(IMG1);
await p.keyboard.press('ArrowRight'); await p.keyboard.press('End'); await p.keyboard.press('Enter');
for (let i = 0; i < 3; i++) { await p.keyboard.type(TEXTO.repeat(3)); await p.keyboard.press('Enter'); }

await caso('Formato da Imagem tem Ajustar (Correções, Cor, Transparência, Compactar), Estilos, Organizar e Cortar, e cabe em 1366 px', async () => {
  await selecionar();
  const tem = await p.evaluate(() => ['correcoesImgDoc', 'corImgDoc', 'transparenciaImgDoc', 'estilosImgDoc', 'bordaImgDoc', 'posicaoImgDoc', 'quebraImgDoc', 'avancarImgDoc', 'recuarImgDoc', 'girarImgDoc'].filter((k) => !document.querySelector(`.ribbon [data-menu-faixa="${k}"]`)));
  const cortar = !!(await p.$('.ribbon [data-cmd="imagemDoc.cortar"]')), comp = !!(await p.$('.ribbon [data-cmd="imagemDoc.compactar"]')), mais = !!(await p.$('.ribbon .rb-mais:visible, .ribbon [data-mais]:visible'));
  certo(!tem.length && cortar && comp && !mais, JSON.stringify({ faltam: tem, cortar, comp, mais }));
});

await caso('QUANDO escolhe Quebra de Texto › Quadrado, A IMAGEM DEVE ficar flutuante no mesmo lugar e o texto contornar (nenhuma letra por cima)', async () => {
  const antes = await p.$eval('.dc-texto img.dc-img', (i) => { const r = i.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
  await menuItem('quebraImgDoc', 'imagemDoc.quebra|quadrado');
  const q = await p.$eval('.dc-texto .dc-flut', (c) => c.getAttribute('data-quebra')).catch(() => '');
  const depois = await p.$eval('.dc-texto img.dc-img', (i) => { const r = i.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
  const sob = await sobreposicao();
  /* o texto sobe para o lado da imagem: a 1ª linha de texto começa à direita dela */
  const lado = await p.evaluate(() => { const im = document.querySelector('.dc-texto .dc-flut img').getBoundingClientRect(); const ps = [...document.querySelectorAll('.dc-texto > p')].filter((x) => x.textContent.includes('Recebimento de frutos')); const rg = document.createRange(); rg.setStart(ps[0].firstChild.firstChild || ps[0].firstChild, 0); rg.setEnd(rg.startContainer, 1); const r = rg.getClientRects()[0]; return { texto: Math.round(r.left), img: Math.round(im.right), topo: Math.round(r.top), imgTopo: Math.round(im.top), imgBase: Math.round(im.bottom) }; });
  certo(q === 'quadrado' && Math.abs(antes[0] - depois[0]) <= 2 && Math.abs(antes[1] - depois[1]) <= 3 && sob === 0 && lado.texto >= lado.img && lado.topo < lado.imgBase, JSON.stringify({ q, antes, depois, sob, lado }));
});

let arq1;
await caso('o Word salvo tem wp:anchor com wrapSquare, presa à coluna e ao parágrafo; o python-docx abre', async () => {
  arq1 = await salvarWord();
  const x = desenhos(xmlDo(arq1))[0] || '';
  const r = py(`import sys,docx
d=docx.Document(sys.argv[1]); print(len(d.paragraphs))`, arq1);
  certo(/<wp:anchor\b/.test(x) && /<wp:wrapSquare wrapText="bothSides"\/>/.test(x) && /relativeFrom="column"/.test(x) && /relativeFrom="paragraph"/.test(x) && Number(r) >= 4, x.slice(0, 300) + ' | ' + r);
});

await caso('LibreOffice: no PDF do Word salvo, nenhuma palavra cai em cima da imagem (o texto contorna)', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq1], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq1.replace(/\.docx$/, '.pdf');
  const r = py(`import sys,pdfplumber
pg=pdfplumber.open(sys.argv[1]).pages[0]
im=pg.images[0]; ws=pg.extract_words()
n=sum(1 for w in ws if w['x1']>im['x0']+1 and w['x0']<im['x1']-1 and w['bottom']>im['top']+1 and w['top']<im['bottom']-1)
beside=sum(1 for w in ws if w['top']<im['bottom']-2 and w['bottom']>im['top']+2)
print(n, beside)`, pdf).split(' ').map(Number);
  certo(statSync(pdf).size > 1000 && r[0] === 0 && r[1] > 3, JSON.stringify(r));
});

await caso('Superior e Inferior: nenhuma palavra do lado da imagem', async () => {
  await selecionar();
  await menuItem('quebraImgDoc', 'imagemDoc.quebra|superior');
  const r = await p.evaluate(() => {
    const im = document.querySelector('.dc-texto .dc-flut img').getBoundingClientRect(), rg = document.createRange();
    let lado = 0; const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let t;
    while ((t = w.nextNode())) { if (!t.data.trim() || t.parentElement.closest('.dc-ancora')) continue; for (let i = 0; i < t.data.length; i += 4) { rg.setStart(t, i); rg.setEnd(t, i + 1); const q = rg.getClientRects()[0]; if (q && q.bottom > im.top + 1 && q.top < im.bottom - 1) lado++; } }
    return lado;
  });
  certo(r === 0, 'letras do lado: ' + r);
});

await caso('Atrás do Texto: o texto passa por cima da imagem e ela fica abaixo (z-index negativo, behindDoc="1")', async () => {
  await selecionar();
  await menuItem('quebraImgDoc', 'imagemDoc.quebra|atras');
  const z = await p.$eval('.dc-texto .dc-flut', (c) => Number(getComputedStyle(c).zIndex));
  const b = await bruto(), sob = await sobreposicao();
  certo(z < 0 && /behindDoc="1"/.test(b) && /<wp:wrapNone\/>/.test(b) && sob > 0, JSON.stringify({ z, sob, b: b.slice(0, 160) }));
});

await caso('Posição › Inferior Direita: a imagem vai para o canto de baixo à direita da margem (presa à margem, com o texto em volta)', async () => {
  await selecionar();
  await galeria('posicaoImgDoc', '[data-galeria-img="posicao"] [data-posicao="br"]');
  await espera(500);
  const r = await p.evaluate(() => {
    const im = document.querySelector('.dc-texto .dc-flut img').getBoundingClientRect(), fl = [...document.querySelectorAll('.dc-folha')].find((f) => { const q = f.getBoundingClientRect(); return q.top <= im.top && q.bottom >= im.bottom; });
    if (!fl) return null; const q = fl.getBoundingClientRect(), k = q.width / 595.3; /* A4: 595,3 pt; margens de 2,5 e 3 cm do modelo em branco */
    return { dir: Math.round((q.right - im.right) / k), baixo: Math.round((q.bottom - im.bottom) / k) };
  });
  const b = await bruto();
  certo(r && Math.abs(r.dir - 85) <= 4 && Math.abs(r.baixo - 71) <= 6 && /<wp:align>right<\/wp:align>/.test(b) && /<wp:align>bottom<\/wp:align>/.test(b) && /<wp:wrapSquare\b/.test(b), JSON.stringify({ r, b: b.slice(0, 200) }));
});

await caso('arrastar a imagem flutuante muda a posição (posOffset) e ela fica onde soltou', async () => {
  await selecionar();
  const a = await p.$eval('.dc-texto .dc-flut img', (i) => { i.scrollIntoView({ block: 'center' }); const r = i.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, vh: innerHeight }; });
  console.log('    (arrastar de', JSON.stringify(a), ')');
  await p.mouse.move(a.x, a.y); await p.mouse.down(); await p.mouse.move(a.x - 120, a.y - 60, { steps: 6 }); await p.mouse.up(); await espera(700);
  const d = await p.$eval('.dc-texto .dc-flut img', (i) => { const r = i.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const b = await bruto();
  certo(Math.abs(d.x - (a.x - 120)) <= 4 && Math.abs(d.y - (a.y - 60)) <= 6 && /<wp:posOffset>/.test(b), JSON.stringify({ a, d }));
});

await caso('Girar 90° à Direita e Inverter Horizontalmente: rot="5400000" e flipH="1"; a alça de girar gira à mão', async () => {
  await selecionar();
  await menuItem('girarImgDoc', 'imagemDoc.girar|direita');
  await menuItem('girarImgDoc', 'imagemDoc.girar|horizontal');
  const sobGirada = await p.evaluate(() => { /* (crítico) girada: o texto contorna o retângulo girado, nenhuma letra por cima */
    const c = document.querySelector('.dc-texto .dc-flut'), r = c.getBoundingClientRect(), rg = document.createRange(); let n = 0;
    const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let t;
    while ((t = w.nextNode())) { if (!t.data.trim() || t.parentElement.closest('.dc-ancora')) continue; for (let i = 0; i < t.data.length; i += 3) { rg.setStart(t, i); rg.setEnd(t, i + 1); const q = rg.getClientRects()[0]; if (q && q.width && q.right > r.left + 1 && q.left < r.right - 1 && q.bottom > r.top + 1 && q.top < r.bottom - 1) n++; } }
    return n;
  });
  const b = await bruto(), tr = await p.$eval('.dc-texto .dc-flut', (c) => c.style.transform + ' | ' + c.querySelector('img').style.transform); /* a caixa gira com as alças; a figura espelha */
  const g = await p.$eval('.dc-img-sel.sel .dc-girar', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const c = await p.$eval('.dc-img-sel.sel', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(c.x + 200, c.y, { steps: 5 }); await p.mouse.up(); await espera(600);
  const b2 = await bruto();
  certo(/rot="5400000"/.test(b) && /flipH="1"/.test(b) && /rotate\(90deg\)/.test(tr) && /scale\(-1, 1\)/.test(tr) && sobGirada === 0 && /rot="5400000"/.test(b2), JSON.stringify({ tr, sobGirada, rot: (/rot="\d+"/.exec(b2) || [''])[0] }));
});

await caso('Cortar: as alças pretas na folha; puxar a da direita e Enter corta (a:srcRect r) e a imagem fica mais estreita', async () => {
  await selecionar();
  await menuItem('girarImgDoc', 'imagemDoc.girar|esquerda'); await menuItem('girarImgDoc', 'imagemDoc.girar|horizontal');
  await selecionar();
  const w0 = await p.$eval('.dc-texto .dc-flut img', (i) => i.getBoundingClientRect().width);
  await p.click('.ribbon [data-cmd="imagemDoc.cortar"]'); await espera(400);
  const alcas = await p.$$eval('.dc-corte-alca', (l) => { l[0].scrollIntoView({ block: 'center' }); return l.length; });
  const h = await p.$eval('.dc-corte-alca[data-corte="e"]', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(h.x, h.y); await p.mouse.down(); await p.mouse.move(h.x - 60, h.y, { steps: 5 }); await p.mouse.up(); await espera(200);
  await p.keyboard.press('Enter'); await espera(700);
  const w1 = await p.$eval('.dc-texto .dc-flut img', (i) => i.getBoundingClientRect().width), b = await bruto();
  certo(alcas === 8 && /<a:srcRect r="\d+"\/>/.test(b) && w1 < w0 - 40 && /object-view-box/.test(await p.$eval('.dc-texto .dc-flut img', (i) => i.style.cssText)), JSON.stringify({ alcas, w0: Math.round(w0), w1: Math.round(w1), src: (/<a:srcRect[^>]*>/.exec(b) || [''])[0] }));
});

await caso('Correções +20/+20, Cor › Tons de Cinza e Transparência 50%: a:lum, a:grayscl e a:alphaModFix, e a tela mostra', async () => {
  await selecionar();
  await galeria('correcoesImgDoc', '[data-galeria-img="correcoes"] [data-correcao="20:20"]');
  await selecionar();
  await galeria('corImgDoc', '[data-galeria-img="cor"] [data-cor-img="cinza"]');
  await selecionar();
  await galeria('transparenciaImgDoc', '[data-galeria-img="transparencia"] [data-transp="50"]');
  const b = await bruto(), css = await p.$eval('.dc-texto .dc-flut img', (i) => getComputedStyle(i).filter + ' | ' + getComputedStyle(i).opacity);
  certo(/<a:lum bright="20000" contrast="20000"\/>/.test(b) && /<a:grayscl\/>/.test(b) && /<a:alphaModFix amt="50000"\/>/.test(b) && /grayscale\(1\)/.test(css) && /brightness\(1\.2\)/.test(css) && /\| 0\.5$/.test(css), css + ' | ' + (/<a:blip[\s\S]*?<\/a:blip>/.exec(b) || [''])[0]);
});

await caso('Borda vermelha de 3 pt tracejada, e depois Estilos › Oval Suave: a:ln com FF0000 e prstDash, depois prstGeom ellipse', async () => {
  await selecionar();
  await galeria('bordaImgDoc', '[data-paleta-sombra] [data-cor-sombra="FF0000"]');
  await selecionar(); await menuItem('espessuraImgDoc', 'imagemDoc.borda|peso:3');
  await selecionar(); await menuItem('tracoImgDoc', 'imagemDoc.borda|traco:dash');
  const b = await bruto(), out = await p.$eval('.dc-texto .dc-flut img', (i) => { const c = i.closest('.dc-flut'); const e = getComputedStyle(i).outlineStyle !== 'none' ? i : c; return getComputedStyle(e).outlineStyle + ' ' + getComputedStyle(e).outlineColor; }); /* v0.6.143 (V143-11 A, aprovada 05/12): com Tons de Cinza ou Transparência a borda fica na caixa */
  await selecionar();
  await galeria('estilosImgDoc', '[data-galeria-img="estilos"] [data-estilo-img="oval"]');
  const b2 = await bruto(), raio = await p.$eval('.dc-texto .dc-flut img', (i) => i.style.borderRadius);
  certo(/<a:ln w="38100"><a:solidFill><a:srgbClr val="FF0000"\/><\/a:solidFill><a:prstDash val="dash"\/><\/a:ln>/.test(b) && /dashed rgb\(255, 0, 0\)/.test(out) && /prst="ellipse"/.test(b2) && raio === '50%', JSON.stringify({ out, raio, ln: (/<a:ln\b[\s\S]*?<\/a:ln>/.exec(b) || [''])[0] }));
});

await caso('Avançar e Recuar com duas imagens flutuantes: a ordem (relativeHeight) troca e a de cima fica por cima na tela', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await inserir(IMG2); await aba('Formato da Imagem');
  await menuItem('quebraImgDoc', 'imagemDoc.quebra|frente');
  await selecionar(0); await menuItem('quebraImgDoc', 'imagemDoc.quebra|frente');
  const zs = () => p.$$eval('.dc-texto .dc-flut', (l) => l.map((c) => Number(getComputedStyle(c).zIndex)));
  const z0 = await zs();
  await selecionar(0); await menuItem('avancarImgDoc', 'imagemDoc.avancar|frente');
  const z1 = await zs();
  await selecionar(0); await menuItem('recuarImgDoc', 'imagemDoc.recuar|tras');
  const z2 = await zs();
  certo(z1[0] > z1[1] && z2[0] < z2[1], JSON.stringify({ z0, z1, z2 }));
});

await caso('Mais Opções de Layout: posição absoluta de 2 cm à direita da Página e Distância do texto; o XML guarda', async () => {
  await selecionar(1);
  await menuItem('quebraImgDoc', 'imagemDoc.quebra|quadrado');
  await selecionar(1);
  await menuItem('quebraImgDoc', 'imagemDoc.layout');
  await p.waitForSelector('[data-janela-layout]');
  const h = '[data-eixo="Horizontal"]';
  await p.click(`${h} .dc-marcar:nth-of-type(2) input`).catch(() => p.click(`${h} label:has-text("Posição absoluta") input`));
  await p.fill('[data-campo="Horizontal-off"]', '2');
  await p.selectOption(`${h} select[aria-label="Posição relativa a Horizontal"]`, 'page');
  await p.click('[data-janela-layout] [data-aba="quebra"]'); await p.fill('[data-campo="dist-r"]', '0,5');
  await p.click('[data-janela-layout] [data-aba="tamanho"]'); await p.fill('[data-campo="rotacao"]', '30');
  await p.click('[data-janela-ok]'); await espera(800);
  await selecionar(1);
  const b = await bruto();
  certo(/<wp:positionH relativeFrom="page"><wp:posOffset>720000<\/wp:posOffset>/.test(b) && /distR="180000"/.test(b) && /rot="1800000"/.test(b), (/<wp:positionH[\s\S]*?<\/wp:positionH>/.exec(b) || [''])[0] + ' ' + (/distR="\d+"/.exec(b) || [''])[0]);
});

await caso('Compactar Imagens: a janela mostra quanto diminui e o OK troca a foto grande por uma menor', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await inserir(foto());
  await aba('Formato da Imagem');
  await p.click('.ribbon [data-cmd="imagemDoc.compactar"]'); await p.waitForSelector('[data-janela-compactar]');
  await p.click('[data-ppp="96"]');
  await p.waitForFunction(() => /passam de/.test(document.querySelector('[data-conta]').textContent), null, { timeout: 15000 });
  const texto = await p.$eval('[data-conta]', (e) => e.textContent);
  const nat0 = await p.$$eval('.dc-texto img.dc-img', (l) => l[l.length - 1].naturalWidth);
  await p.click('[data-janela-ok]'); await espera(1500);
  const nat1 = await p.$$eval('.dc-texto img.dc-img', (l) => l[l.length - 1].naturalWidth);
  certo(nat1 < nat0 && nat1 <= 600, JSON.stringify({ texto, nat0, nat1 }));
});

await caso('reabrir o Word salvo: as flutuantes continuam flutuantes, com a quebra e a ordem', async () => {
  const arq = await salvarWord();
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await p.waitForSelector('.dc-texto'); await espera(1500);
  const q = await p.$$eval('.dc-texto .dc-flut', (l) => l.map((c) => c.getAttribute('data-quebra')));
  certo(q.length === 2 && q.includes('quadrado') && q.includes('frente'), JSON.stringify(q));
});

await caso('sem imagem escolhida, Layout › Organizar fica apagado', async () => {
  await p.click('.dc-texto p >> nth=0'); await espera(300);
  await aba('Layout');
  const d = await p.$eval('.ribbon [data-menu-faixa="quebraImgDoc"]', (b) => b.disabled).catch(() => null);
  certo(d === true, String(d));
});

await caso('celular 390 px: a flutuante seleciona, a alça de girar tem 44 px e as galerias têm botões de 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(12000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto'); await q.keyboard.type(TEXTO); await q.keyboard.press('Enter');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  const [fc] = await Promise.all([q.waitForEvent('filechooser'), q.click('.ribbon [data-cmd="inserir.imagem"]')]);
  await fc.setFiles(IMG1); await q.waitForTimeout(900);
  await q.click('.tab:has-text("Formato da Imagem")').catch(() => {}); await q.waitForTimeout(300);
  await q.click('.ribbon [data-menu-faixa="quebraImgDoc"]'); await q.click('.rb-lista [data-cmd="imagemDoc.quebra|quadrado"]'); await q.waitForTimeout(700);
  await q.click('.dc-texto'); await q.tap('.dc-texto .dc-flut img'); await q.waitForTimeout(400);
  const g = await q.$eval('.dc-img-sel.sel .dc-girar', (a) => { const r = a.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); }).catch(() => 0);
  await q.click('.tab:has-text("Formato da Imagem")').catch(() => {}); await q.waitForTimeout(300);
  await q.click('.ribbon [data-menu-faixa="corImgDoc"]'); await q.waitForTimeout(300);
  const bt = await q.$eval('[data-galeria-img="cor"] button', (b) => Math.round(b.getBoundingClientRect().height)).catch(() => 0);
  await c.close();
  certo(g >= 44 && bt >= 44, JSON.stringify({ g, bt }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da imagem flutuante passaram.`);
process.exit(falhas ? 1 : 0);
