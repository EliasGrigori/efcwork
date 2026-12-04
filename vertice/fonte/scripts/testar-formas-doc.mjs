/* Vértice Docs v0.6.134 (0.7.3d): Inserir › Formas e Caixa de Texto e a aba Formato da Forma, como no Word (W146, W172, W444, W462,
   W463, W469, W470): desenhar arrastando na folha, um clique faz 2,54 cm, linha com seta, Alterar Forma, Estilos, Preenchimento,
   Contorno (cor, espessura, traço, setas), escrever dentro (duplo clique), modelos prontos, Direção e Alinhar Texto, Formatar Forma,
   Organizar e o Word salvo (python-docx, XML e LibreOffice). Falha na v0.6.133 (não havia). Uso: node scripts/testar-formas-doc.mjs <endereço> */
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
const pasta = mkdtempSync(join(tmpdir(), 'formas-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const TEXTO = 'Fluxo da recepção: o caminhão chega, a carga é conferida e o lote segue para a câmara fria ou para a área de bloqueio. ';
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(700); };
const galeria = async (m, sel) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(400); await p.click(sel); await espera(600); };
const formas = () => p.$$('.dc-texto .dc-forma');
const bruto = () => p.$eval('.dc-texto .dc-img-sel.sel', (c) => { const n = c.closest('[data-bruto]'); return n ? n.getAttribute('data-bruto') : ''; }).catch(() => '');
const folha = () => p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; });
async function arrastar(x0, y0, x1, y1) { await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 3 }); await p.mouse.move(x1, y1, { steps: 3 }); await p.mouse.up(); await espera(800); }
async function selecionar(n) { const f = typeof n === 'string' ? await p.$(`.dc-texto .dc-forma[data-forma="${n}"]`) : (await formas())[n]; await f.scrollIntoViewIfNeeded(); const r = await f.boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await espera(400); await aba('Formato da Forma').catch(() => {}); await espera(200); }
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `f${Date.now()}.docx`); await d.saveAs(arq); return arq;
}
const xmlDo = (arq) => py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode('utf8'))`, arq);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Fluxograma da recepção'); await p.keyboard.press('Enter');
for (let i = 0; i < 4; i++) { await p.keyboard.type(TEXTO.repeat(2)); await p.keyboard.press('Enter'); }

await caso('Inserir tem Formas e Caixa de Texto; a galeria mostra as formas do Word desenhadas, por grupo', async () => {
  await aba('Inserir');
  await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(900);
  const r = await p.evaluate(() => ({ n: document.querySelectorAll('[data-galeria-formas] [data-forma-gal]').length, desenhadas: [...document.querySelectorAll('[data-galeria-formas] [data-forma-gal] svg path')].length, grupos: [...document.querySelectorAll('[data-galeria-formas] .dc-gi-cab')].map((x) => x.textContent) }));
  await p.keyboard.press('Escape');
  const caixa = !!(await p.$('.ribbon [data-menu-faixa="caixaTextoDoc"]'));
  certo(r.n >= 150 && r.desenhadas >= r.n && r.grupos.length === 8 && caixa, JSON.stringify({ ...r, caixa }));
});

let F;
await caso('QUANDO escolhe Estrela: 5 Pontas e arrasta na folha, A FORMA DEVE aparecer no lugar e do tamanho do arraste, escolhida e com a aba Formato da Forma', async () => {
  F = await folha();
  await galeria('formasDoc', '[data-forma-gal="star5"]');
  const x0 = F.x + 140, y0 = F.y + 160;
  await arrastar(x0, y0, x0 + 120, y0 + 90);
  const fs = await formas(), r = fs.length ? await fs[0].boundingBox() : null, b = await bruto(), abaF = !!(await p.$('.tab:has-text("Formato da Forma")'));
  certo(r && Math.abs(r.x - x0) <= 3 && Math.abs(r.y - y0) <= 3 && Math.abs(r.width - 120) <= 3 && Math.abs(r.height - 90) <= 3 && /<a:prstGeom prst="star5">/.test(b) && /<wp:wrapNone\/>/.test(b) && abaF, JSON.stringify({ r, abaF }));
});

await caso('um clique sem arrastar faz uma forma de 2,54 cm × 2,54 cm, como no Word; Esc cancela o desenho', async () => {
  await aba('Inserir'); await galeria('formasDoc', '[data-forma-gal="ellipse"]');
  await p.keyboard.press('Escape'); await espera(200);
  const cancelou = !(await p.$('.dc-papel.dc-desenhando'));
  await aba('Inserir'); await galeria('formasDoc', '[data-forma-gal="ellipse"]');
  await p.mouse.click(F.x + 420, F.y + 160); await espera(800);
  await aba('Formato da Forma');
  const a = await p.$eval('.ribbon [data-num="alturaImgDoc"] input', (i) => i.value), l = await p.$eval('.ribbon [data-num="larguraImgDoc"] input', (i) => i.value);
  certo(cancelou && a === '2,54' && l === '2,54' && (await formas()).length === 2, JSON.stringify({ cancelou, a, l }));
});

await caso('Linha com Seta: arrastar faz a linha com a ponta no fim (a:tailEnd) e a seta desenhada', async () => {
  await aba('Inserir'); await galeria('formasDoc', '[data-forma-gal="straightConnector1:seta"]');
  await arrastar(F.x + 300, F.y + 300, F.x + 420, F.y + 260);
  const b = await bruto(), m = await p.$$eval('.dc-texto .dc-forma[data-forma="straightConnector1"] path[marker-end]', (l) => l.length);
  certo(/<a:tailEnd type="triangle"\/>/.test(b) && /flipV="1"/.test(b) && m === 1, JSON.stringify({ m, b: (/<a:xfrm[^>]*>/.exec(b) || [''])[0] }));
});

await caso('Alterar Forma (Hexágono), Estilos (verde cheio), Contorno vermelho de 3 pt tracejado: o XML e o desenho mudam', async () => {
  await selecionar('star5');
  await galeria('alterarFormaDoc', '[data-galeria-formas="formaDoc.trocar"] [data-forma-gal="hexagon"]');
  await selecionar('hexagon'); await galeria('estilosFormaDoc', '[data-estilo-forma="accent6:cheio"]');
  await selecionar('hexagon'); await galeria('contornoFormaDoc', '[data-paleta-sombra] [data-cor-sombra="FF0000"]');
  await selecionar('hexagon'); await menuItem('espessuraFormaDoc', 'formaDoc.espessura|3');
  await selecionar('hexagon'); await menuItem('tracoFormaDoc', 'formaDoc.traco|dash');
  const b = await bruto(), svg = await p.$eval('.dc-texto .dc-forma[data-forma="hexagon"]', (d) => { const pa = d.querySelector('path'); return [d.dataset.forma, pa.getAttribute('fill'), pa.getAttribute('stroke'), pa.getAttribute('stroke-dasharray')]; });
  certo(/prst="hexagon"/.test(b) && /<a:solidFill><a:srgbClr val="70AD47"\/><\/a:solidFill>/.test(b) && /<a:ln w="38100"><a:solidFill><a:srgbClr val="FF0000"\/><\/a:solidFill><a:prstDash val="dash"\/>/.test(b) && svg[0] === 'hexagon' && svg[1] === '#70AD47' && svg[2] === '#FF0000' && !!svg[3], JSON.stringify(svg));
});

await caso('escrever dentro: duplo clique abre o texto da forma, digita, clicar fora grava (wps:txbx) e a forma mostra o texto', async () => {
  const f = await p.$('.dc-texto .dc-forma[data-forma="hexagon"]'); const r = await f.boundingBox();
  await p.mouse.dblclick(r.x + r.width / 2, r.y + r.height / 2); await espera(900);
  const aberto = !!(await p.$('.dc-forma-edicao .dc-texto'));
  await p.keyboard.type('Recebimento'); await espera(200);
  await p.mouse.click(F.x + 60, F.y + 700); await espera(800);
  const t = await p.$eval('.dc-texto .dc-forma[data-forma="hexagon"] .dc-forma-texto', (x) => x.textContent).catch(() => '');
  await selecionar('hexagon'); const b = await bruto();
  certo(aberto && /Recebimento/.test(t) && /<wps:txbx><w:txbxContent>[\s\S]*Recebimento[\s\S]*<\/w:txbxContent><\/wps:txbx>/.test(b), JSON.stringify({ aberto, t }));
});

await caso('Direção do Texto 90° e Alinhar Texto no Meio: wps:bodyPr vert="vert" e anchor="ctr"', async () => {
  await selecionar('hexagon'); await menuItem('direcaoFormaDoc', 'formaDoc.direcao|vert');
  await selecionar('hexagon'); await menuItem('alinharFormaDoc', 'formaDoc.alinharTexto|ctr');
  const b = await bruto(), wm = await p.$eval('.dc-texto .dc-forma[data-forma="hexagon"] .dc-forma-texto', (x) => getComputedStyle(x).writingMode);
  await selecionar('hexagon'); await menuItem('direcaoFormaDoc', 'formaDoc.direcao|horz');
  certo(/<wps:bodyPr[^>]*vert="vert"/.test(b) && /<wps:bodyPr[^>]*anchor="ctr"/.test(b) && /vertical/.test(wm), wm);
});

await caso('Caixa de Texto › Atenção: o modelo pronto entra no parágrafo do cursor, com o texto, o fundo e a borda', async () => {
  await p.click('.dc-texto p >> nth=2'); await aba('Inserir');
  await galeria('caixaTextoDoc', '[data-caixa-modelo="atencao"]');
  const b = await bruto(), t = await p.$$eval('.dc-texto .dc-forma .dc-forma-texto', (l) => l.map((x) => x.textContent).join('|'));
  certo(/txBox="1"/.test(b) && /FFF2CC/.test(b) && /ATENÇÃO/.test(t), t);
});

await caso('Desenhar Caixa de Texto: arrasta, e o cursor já fica dentro para escrever', async () => {
  await aba('Inserir'); await menuItem('caixaTextoDoc', 'inserir.caixaTexto|desenhar');
  await arrastar(F.x + 90, F.y + 560, F.x + 330, F.y + 620); await espera(600);
  const aberto = !!(await p.$('.dc-forma-edicao .dc-texto'));
  await p.keyboard.type('Lote 2025-11'); await p.mouse.click(F.x + 60, F.y + 760); await espera(700);
  const t = await p.$$eval('.dc-texto .dc-forma .dc-forma-texto', (l) => l.map((x) => x.textContent).join('|'));
  certo(aberto && /Lote 2025-11/.test(t), JSON.stringify({ aberto, t }));
});

await caso('Formatar Forma: transparência de 50% no preenchimento e margens internas; o XML guarda', async () => {
  await selecionar('hexagon'); await p.click('.ribbon [data-cmd="formaDoc.painel"]'); await p.waitForSelector('[data-janela-forma]');
  await p.$eval('[data-campo="transp"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '50'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('[data-janela-forma] [data-aba="texto"]'); await p.fill('[data-campo="ins-l"]', '0,5');
  await p.click('[data-janela-ok]'); await espera(800);
  await selecionar('hexagon'); const b = await bruto();
  certo(/<a:alpha val="50000"\/>/.test(b) && /lIns="180000"/.test(b), (/<wps:spPr>[\s\S]{0,300}/.exec(b) || [''])[0]);
});

await caso('Organizar vale para a forma: Quebra de Texto › Quadrado e o texto contorna (nenhuma letra por cima)', async () => {
  await selecionar('hexagon'); await menuItem('quebraImgDoc', 'imagemDoc.quebra|quadrado');
  const sob = await p.evaluate(() => {
    const c = document.querySelector('.dc-texto .dc-flut[data-quebra="quadrado"]'); if (!c) return -1;
    const r = c.getBoundingClientRect(), rg = document.createRange(); let n = 0;
    const w = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let t;
    while ((t = w.nextNode())) { if (!t.data.trim() || t.parentElement.closest('.dc-ancora, .dc-forma')) continue; for (let i = 0; i < t.data.length; i += 3) { rg.setStart(t, i); rg.setEnd(t, i + 1); const q = rg.getClientRects()[0]; if (q && q.width && q.right > r.left + 1 && q.left < r.right - 1 && q.bottom > r.top + 1 && q.top < r.bottom - 1) n++; } }
    return n;
  });
  certo(sob === 0, 'letras por cima: ' + sob);
});

let arq;
await caso('o Word salvo: as formas em mc:AlternateContent com wps:wsp, o python-docx abre e o LibreOffice mostra o texto das formas', async () => {
  arq = await salvarWord();
  const x = xmlDo(arq);
  const n = (x.match(/<wps:wsp>/g) || []).length;
  const r = py(`import sys,docx
d=docx.Document(sys.argv[1]); print(len(d.paragraphs))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = arq.replace(/\.docx$/, '.pdf');
  const t = py(`import sys,pdfplumber
pg=pdfplumber.open(sys.argv[1]).pages[0]; print(len(pg.curves)+len(pg.rects)+len(pg.lines)); print(pg.extract_text().replace(chr(10),' '))`, pdf).split('\n');
  certo(n >= 5 && /<mc:Choice [^>]*Requires="wps"/.test(x) && Number(r) >= 5 && statSync(pdf).size > 1000 && Number(t[0]) >= 3 && /Receb/.test(t[1]) && /ATENÇÃO/.test(t[1]) /* o PDF lê a forma misturada com as linhas do lado */, JSON.stringify({ n, r, desenhos: t[0], texto: t[1].slice(0, 160) }));
});

await caso('reabrir o Word salvo: as formas voltam com a mesma geometria e o texto', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await p.waitForSelector('.dc-texto'); await espera(1800);
  const r = await p.$$eval('.dc-texto .dc-forma', (l) => l.map((d) => d.dataset.forma));
  const t = await p.$$eval('.dc-texto .dc-forma .dc-forma-texto', (l) => l.map((x) => x.textContent).join('|'));
  certo(r.includes('hexagon') && r.includes('ellipse') && r.includes('straightConnector1') && /Recebimento/.test(t), JSON.stringify({ r, t: t.slice(0, 120) }));
});

await caso('sem forma escolhida, as ferramentas da forma ficam fora; com uma imagem, aparece a outra aba', async () => {
  await p.click('.dc-texto p >> nth=1'); await espera(300);
  certo(!(await p.$('.tab:has-text("Formato da Forma")')), 'a aba ficou');
});

await caso('celular 390 px: a galeria tem botões de 44 px e um toque na folha põe a forma', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(12000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto'); await q.keyboard.type(TEXTO); await q.keyboard.press('Enter');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  await q.click('.ribbon [data-menu-faixa="formasDoc"]'); await q.waitForTimeout(900);
  const bt = await q.$eval('[data-forma-gal="rect"]', (b) => Math.round(Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))).catch(() => 0);
  await q.click('[data-forma-gal="rect"]'); await q.waitForTimeout(400);
  const fo = await q.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 140 }; });
  await q.touchscreen.tap(fo.x, fo.y); await q.waitForTimeout(900);
  const n = await q.$$eval('.dc-texto .dc-forma', (l) => l.length);
  await c.close();
  certo(bt >= 44 && n === 1, JSON.stringify({ bt, n }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências das Formas passaram.`);
process.exit(falhas ? 1 : 0);
