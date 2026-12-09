/* Vértice Docs v0.6.168 (0.8.0d): a aba Desenhar como a do Word. Canetas (caneta, lápis, marca-texto; espessura e cor), Adicionar
   Caneta, Borracha de Traço e de Ponto, Seleção a Laço (mover e apagar), Selecionar, Tinta para Forma, Tela de Desenho, Repetição
   da Tinta, Ocultar Tinta (Revisão); a tinta gravada como a do Word (InkML em word/ink + figura PNG), aberta de novo, a tinta feita
   no Word aparecendo e o LibreOffice mostrando a figura. Falha na v0.6.167.
   Uso: node scripts/testar-tinta-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, existsSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => { window.__tintaImpressa = document.querySelectorAll('.dc-imprimir svg.dc-tinta path').length; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'tinta-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const traco = async (pts, passos = 3) => { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(x, y, { steps: passos }); await p.mouse.up(); };
const circulo = (cx, cy, rx, ry, n = 32) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI)]);
const tintas = () => p.$$eval('.dc-area .dc-texto svg.dc-tinta', (l) => l.map((s) => ({ n: s.querySelectorAll('path[data-i]').length, cores: [...s.querySelectorAll('path')].map((x) => x.getAttribute('stroke')), tela: !!s.closest('.dc-tela'), r: (({ left, top, width, height }) => ({ x: Math.round(left), y: Math.round(top), w: Math.round(width), h: Math.round(height) }))(s.getBoundingClientRect()) })));
const brutos = () => p.evaluate(() => { const v = document.querySelector('.dc-area .dc-texto').pmViewDesc.node; const l = []; v.descendants((n) => { if (n.type.name === 'ilhaInline' && /<w14:contentPart\b|<wpc:wpc\b|<wps:wsp\b/.test(n.attrs.bruto)) l.push(n.attrs.bruto); return true; }); return l; });
const origem = () => p.$eval('.dc-area .dc-texto', (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top }; });
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `t${Date.now()}.docx`); await d.saveAs(arq); await aba('Desenhar'); return arq;
}
async function abrirWord(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2200); await p.waitForSelector('.dc-texto');
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Relatório de inspeção de campo: marcar o que precisa de atenção.');
for (let i = 0; i < 16; i++) await p.keyboard.press('Enter');
await p.keyboard.type('Fim.'); await p.keyboard.press('Control+Home');

await caso('a aba Desenhar fica entre Inserir e Design, com os grupos do Word, e cabe em 1366 px', async () => {
  const nomes = await p.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()));
  await aba('Desenhar'); await espera(500);
  const grupos = await p.$$eval('.ribbon .rb-g .rb-n', (l) => l.map((x) => x.textContent));
  const canetas = await p.$$eval('[data-caneta]', (l) => l.map((b) => b.dataset.tipoCaneta));
  const larg = await p.$eval('.ribbon', (r) => [r.scrollWidth, r.clientWidth]);
  const i = nomes.indexOf('Desenhar');
  certo(nomes[i - 1] === 'Inserir' && nomes[i + 1] === 'Design' && grupos.join('|') === 'Ferramentas de Desenho|Converter|Inserir|Repetição' && canetas.join(',') === 'caneta,caneta,caneta,marca,lapis' && larg[0] <= larg[1] && await p.$('.ribbon [data-cmd="desenhar.selecionar"].on'), JSON.stringify({ nomes, grupos, canetas, larg }));
  return canetas.length + ' canetas';
});

const o = await origem();
await caso('Caneta: dois traços seguidos viram uma tinta só, na frente do texto; o marca-texto (começando na margem) fica transparente por cima', async () => {
  await p.click('[data-caneta="0"]'); await espera(300);
  certo(await p.$eval('.dc-papel, .dc-area', () => !!document.querySelector('.dc-tinta-modo')), 'sem modo de tinta');
  await traco(circulo(o.x + 200, o.y + 140, 60, 34));
  await traco([[o.x + 300, o.y + 210], [o.x + 380, o.y + 240], [o.x + 460, o.y + 200]]);
  await espera(1700);
  await p.click('[data-caneta="3"]'); await espera(200);
  await traco([[o.x - 40, o.y + 10], [o.x + 200, o.y + 10]], 8); await espera(1700); /* começa na margem da folha */
  const t = await tintas(), b = await brutos();
  const marca = await p.$eval('.dc-area svg.dc-tinta path[stroke="#FFFF00"]', (x) => [x.getAttribute('opacity'), getComputedStyle(x).mixBlendMode]);
  certo(t.length === 2 && t[0].n + t[1].n === 3 && b.every((x) => /Requires="wpi"/.test(x) && /<wp:wrapNone\/>/.test(x) && /behindDoc="0"/.test(x)) && marca[0] === '0.5' && marca[1] === 'multiply', JSON.stringify({ t, marca }));
  return t.map((x) => x.n).join(' + ') + ' traços';
});

await caso('clicar de novo na caneta ligada abre espessura e cor; a escolha fica guardada; Esc fecha só a lista', async () => {
  await p.click('[data-caneta="0"]'); await espera(200); await p.click('[data-caneta="0"]'); await p.waitForSelector('[data-menu-caneta="0"]');
  const esp = await p.$$eval('[data-menu-caneta] [data-espessura]', (l) => l.map((b) => b.dataset.espessura));
  await p.click('[data-menu-caneta] [data-espessura="2"]'); await espera(200);
  await p.click('[data-caneta="0"]'); await p.waitForSelector('[data-menu-caneta="0"]'); await p.click('[data-menu-caneta] [data-cor-caneta="#00B050"]'); await espera(200);
  const guardada = await p.evaluate(() => JSON.parse(localStorage.getItem('efcdocs-canetas'))[0]);
  await p.click('[data-caneta="0"]'); await p.waitForSelector('[data-menu-caneta="0"]'); await p.keyboard.press('Escape'); await espera(200);
  const menuAberto = !!(await p.$('[data-menu-caneta]')), modo = await p.evaluate(() => !!document.querySelector('.dc-tinta-modo'));
  certo(esp.join(',') === '0.25,0.35,0.5,0.7,1,2,3.5' && guardada.cor === '#00B050' && guardada.mm === 2 && !menuAberto && modo, JSON.stringify({ esp, guardada, menuAberto, modo }));
  return 'verde 2 mm';
});

await caso('Adicionar Caneta › Lápis: o lápis novo entra ligado e desenha com grão', async () => {
  await p.click('.ribbon [data-menu-faixa="adicionarCanetaDoc"]'); await espera(300); await p.click('[data-cmd="desenhar.adicionarCaneta|lapis"]'); await espera(400);
  const c = await p.$$eval('[data-caneta]', (l) => l.map((b) => [b.dataset.tipoCaneta, b.getAttribute('aria-pressed')]));
  await traco([[o.x + 520, o.y + 60], [o.x + 600, o.y + 90], [o.x + 650, o.y + 70]]); await espera(1700);
  const lapis = await p.$$eval('.dc-area svg.dc-tinta path[filter]', (l) => l.length);
  certo(c.length === 6 && c[5][0] === 'lapis' && c[5][1] === 'true' && lapis === 1, JSON.stringify({ c, lapis }));
});

await caso('Borracha de Traço apaga o traço inteiro (e a tinta some quando fica vazia)', async () => {
  const antes = await tintas();
  await p.click('.ribbon [data-cmd="desenhar.borracha"]'); await espera(200);
  const lap = antes.find((t) => t.cores.length === 1 && t.r.x > o.x + 480);
  await traco([[lap.r.x + 10, lap.r.y - 6], [lap.r.x + 40, lap.r.y + lap.r.h + 6], [lap.r.x + 70, lap.r.y - 6]], 10); await espera(900);
  const depois = await tintas();
  certo(depois.length === antes.length - 1 && await p.$('.ribbon [data-cmd="desenhar.borracha"].on'), JSON.stringify({ antes: antes.length, depois: depois.length }));
});

await caso('Borracha de Ponto corta o traço em dois (só por onde passou)', async () => {
  await p.click('[data-caneta="1"]'); await espera(200);
  await traco([[o.x + 80, o.y + 330], [o.x + 420, o.y + 330]], 20); await espera(1700);
  const antes = (await tintas()).reduce((s, t) => s + t.n, 0);
  await p.click('.ribbon [data-menu-faixa="borrachaDoc"]'); await espera(300); await p.click('[data-cmd="desenhar.borracha|pontoPequena"]'); await espera(300);
  await traco([[o.x + 250, o.y + 300], [o.x + 250, o.y + 360]], 12); await espera(900);
  const depois = (await tintas()).reduce((s, t) => s + t.n, 0);
  certo(depois === antes + 1, JSON.stringify({ antes, depois }));
  return `${antes} para ${depois} traços`;
});

await caso('Seleção a Laço marca os traços de dentro; arrastar move; Delete apaga', async () => {
  const antes = await tintas(), circ = antes.find((t) => t.cores[0] === '#000000');
  await p.click('.ribbon [data-cmd="desenhar.laco"]'); await espera(200);
  await traco(circulo(o.x + 200, o.y + 140, 95, 60), 2); await espera(300);
  const sel = await p.$('.dc-tinta-sel');
  certo(sel, 'sem seleção');
  const b = await sel.boundingBox();
  await traco([[b.x + b.width / 2, b.y + b.height / 2], [b.x + b.width / 2 + 60, b.y + b.height / 2 + 30]], 6); await espera(900);
  const movida = (await tintas()).find((t) => t.cores[0] === '#000000');
  await p.click('.ribbon [data-cmd="desenhar.laco"]'); await espera(200);
  await traco(circulo(movida.r.x + movida.r.w / 2, movida.r.y + movida.r.h / 2, movida.r.w / 2 + 40, movida.r.h / 2 + 30), 2); await espera(300);
  await p.keyboard.press('Delete'); await espera(900);
  const fim = await tintas();
  certo(Math.abs(movida.r.x - circ.r.x - 60) < 8 && Math.abs(movida.r.y - circ.r.y - 30) < 8 && fim.length === antes.length - 1, JSON.stringify({ circ: circ.r, movida: movida.r, antes: antes.length, fim: fim.length }));
});

await caso('Tinta para Forma: o retângulo, o círculo e o triângulo à mão viram formas do Word (desenhadas como elas), sem preenchimento e com a cor da caneta', async () => {
  await p.click('[data-caneta="2"]'); await p.click('.ribbon [data-cmd="desenhar.tintaParaForma"]'); await espera(200);
  const on = !!(await p.$('.ribbon [data-cmd="desenhar.tintaParaForma"].on'));
  await traco([[o.x + 80, o.y + 400], [o.x + 260, o.y + 402], [o.x + 262, o.y + 480], [o.x + 82, o.y + 478], [o.x + 80, o.y + 402]], 8); await espera(800);
  await traco(circulo(o.x + 420, o.y + 440, 70, 40), 3); await espera(800);
  await traco([[o.x + 540, o.y + 480], [o.x + 590, o.y + 405], [o.x + 640, o.y + 480], [o.x + 540, o.y + 480]], 8); await espera(800);
  await p.click('.ribbon [data-cmd="desenhar.tintaParaForma"]');
  const desenho = await p.$$eval('.dc-area .dc-forma', (l) => l.map((d) => [d.dataset.forma, /^M0 0H[\d.]+V[\d.]+H0Z$/.test((d.querySelector('path') || {}).getAttribute?.('d') || '')]));
  const f = (await brutos()).filter((x) => /<wps:wsp\b/.test(x)).map((x) => [(/prst="(\w+)"/.exec(x) || [])[1], /<a:noFill\/>/.test(x), (/<a:ln w="\d+"><a:solidFill><a:srgbClr val="(\w+)"/.exec(x) || [])[1]]);
  certo(on && f.length === 3 && f.map((x) => x[0]).sort().join() === 'ellipse,rect,triangle' && f.every((x) => x[1] && x[2] === '0070C0') && desenho.filter(([k, retangulo]) => k !== 'rect' && retangulo).length === 0, JSON.stringify({ on, f, desenho }));
  return f.map((x) => x[0]).join(' e ');
});

await caso('Tela de Desenho: entra no cursor, alinhada com o texto; a tinta feita dentro dela fica dentro dela', async () => {
  await p.click('.ribbon [data-cmd="desenhar.selecionar"]'); await espera(200);
  await p.click('.dc-area .dc-texto p:nth-of-type(14)'); await p.keyboard.press('End');
  await p.click('.ribbon [data-cmd="desenhar.tela"]'); await espera(500);
  const t = await p.$('.dc-area .dc-tela'); certo(t, 'sem Tela'); await t.scrollIntoViewIfNeeded(); await espera(300);
  const b = await t.boundingBox();
  await p.click('[data-caneta="1"]'); await espera(200);
  await traco([[b.x + 40, b.y + 40], [b.x + 120, b.y + 90], [b.x + 200, b.y + 50]]); await espera(1800);
  const br = (await brutos()).find((x) => /<wpc:wpc\b/.test(x));
  const dentro = (await tintas()).filter((x) => x.tela);
  certo(br && /<wp:inline\b/.test(br) && (br.match(/<w14:contentPart\b/g) || []).length === 1 && dentro.length === 1 && /<v:imagedata\b/.test(br), JSON.stringify({ dentro, br: (br || '').slice(0, 300) }));
});

let ARQ = '';
await caso('Salvar como Word: InkML em word/ink com ligação customXml e tipo inkml, wpi com figura PNG de reserva, sem tinta sobrando; o LibreOffice mostra as figuras', async () => {
  await p.click('.ribbon [data-cmd="desenhar.selecionar"]'); await espera(1300);
  ARQ = await salvarWord();
  const r = JSON.parse(py(`import sys,zipfile,json,re,xml.dom.minidom
z=zipfile.ZipFile(sys.argv[1]); n=z.namelist(); d=z.read('word/document.xml').decode(); rels=z.read('word/_rels/document.xml.rels').decode(); ct=z.read('[Content_Types].xml').decode()
ink=[x for x in n if x.startswith('word/ink/')]; png=[x for x in n if re.match(r'word/media/tinta\\d+\\.png',x)]
for x in ink: xml.dom.minidom.parseString(z.read(x))
ids=re.findall(r'<w14:contentPart\\b[^>]*r:id="([^"]+)"',d)
ok=all(re.search(r'Id="%s" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="ink/ink\\d+\\.xml"'%i,rels) for i in ids)
xml.dom.minidom.parseString(d.encode())
print(json.dumps({'ink':len(ink),'ids':len(ids),'png':len(png),'rels':ok,'ct':ct.count('application/inkml+xml'),'wpi':d.count('Requires="wpi"'),'wpc':d.count('<wpc:wpc>'),'fallback':d.count('<v:imagedata'),'traces':sum(z.read(x).decode().count('<inkml:trace ') for x in ink)}))`, ARQ));
  let lo = 'sem LibreOffice';
  if (existsSync('/usr/bin/soffice')) { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, ARQ], { timeout: 150000, stdio: 'ignore' }); const pdf = ARQ.replace(/\.docx$/, '.pdf'); lo = existsSync(pdf) ? py(`import sys,subprocess; print(len([l for l in subprocess.run(['pdfimages','-list',sys.argv[1]],capture_output=True,text=True).stdout.splitlines()[2:] if l.split()[2:3]==['image']]))`, pdf) : 'sem pdf'; }
  certo(r.ink === r.ids && r.ids >= 3 && r.rels && r.ct === r.ink && r.wpi >= 2 && r.wpc === 1 && r.fallback >= 3 && r.png >= 3 && (lo === 'sem LibreOffice' || Number(lo) >= r.fallback), JSON.stringify({ r, lo })); /* a Tela com tinta também (pede wpc e wpi) */
  return `${r.ink} tintas, ${r.traces} traços, LibreOffice: ${lo} figuras`;
});

await caso('abrir de novo o .docx: a tinta e a Tela voltam iguais', async () => {
  const antes = await tintas();
  await abrirWord(ARQ); await espera(800);
  const depois = await tintas();
  certo(depois.length === antes.length && depois.reduce((s, t) => s + t.n, 0) === antes.reduce((s, t) => s + t.n, 0) && depois.filter((t) => t.tela).length === 1, JSON.stringify({ antes: antes.map((t) => t.n), depois: depois.map((t) => t.n) }));
});

await caso('Selecionar: clicar no traço escolhe a tinta (sem a aba Formato da Imagem); Delete apaga; Ctrl+Z volta', async () => {
  await aba('Desenhar');
  const antes = await tintas(), alvo = await p.$('.dc-area svg.dc-tinta:not(.dc-tela svg) path[stroke="#C00000"]');
  await alvo.scrollIntoViewIfNeeded();
  const bb = await alvo.boundingBox();
  await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await espera(400);
  const sel = await p.$$eval('.dc-area .dc-img-sel.sel', (l) => l.length);
  const nomes = await p.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()));
  await p.keyboard.press('Delete'); await espera(500);
  const apagou = (await tintas()).length;
  await p.keyboard.press('Control+z'); await espera(600);
  const voltou = (await tintas()).length;
  certo(sel === 1 && !nomes.includes('Formato da Imagem') && apagou === antes.length - 1 && voltou === antes.length, JSON.stringify({ sel, nomes, antes: antes.length, apagou, voltou }));
});

await caso('a tinta feita no Word (traços com diferenças e cores do pincel) aparece no lugar', async () => {
  const arq = join(pasta, 'word-tinta.docx');
  const ink = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><inkml:ink xmlns:inkml="http://www.w3.org/2003/InkML"><inkml:definitions><inkml:context xml:id="ctx0"><inkml:inkSource xml:id="inkSrc0"><inkml:traceFormat><inkml:channel name="X" type="integer" max="32767" units="in"/><inkml:channel name="Y" type="integer" max="32767" units="in"/><inkml:channel name="T" type="integer" max="2.14748E9" units="dev"/></inkml:traceFormat><inkml:channelProperties><inkml:channelProperty channel="X" name="resolution" value="2540" units="1/in"/><inkml:channelProperty channel="Y" name="resolution" value="2540" units="1/in"/><inkml:channelProperty channel="T" name="resolution" value="1" units="1/dev"/></inkml:channelProperties></inkml:inkSource><inkml:timestamp xml:id="ts0" timeString="2026-12-01T10:00:00.000"/></inkml:context><inkml:brush xml:id="br0"><inkml:brushProperty name="width" value="0.05292" units="cm"/><inkml:brushProperty name="height" value="0.05292" units="cm"/><inkml:brushProperty name="color" value="#E71224"/></inkml:brush></inkml:definitions><inkml:trace contextRef="#ctx0" brushRef="#br0">1000 1000 0,'200'0 8,'200'50 8,"0"50 8,'-50'200 8,'-300'100 8</inkml:trace><inkml:trace contextRef="#ctx0" brushRef="#br0">1000 2000 100,'600'0 16</inkml:trace></inkml:ink>`;
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="w14 wpi"><w:body><w:p><w:r><w:t>Assinado à mão no Word:</w:t></w:r><w:r><mc:AlternateContent><mc:Choice Requires="wpi"><w:drawing><wp:anchor distT="0" distB="0" distL="114300" distR="114300" simplePos="0" relativeHeight="251659264" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:posOffset>1828800</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>228600</wp:posOffset></wp:positionV><wp:extent cx="1440000" cy="720000"/><wp:effectExtent l="38100" t="38100" r="38100" b="38100"/><wp:wrapNone/><wp:docPr id="7" name="Tinta 7"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingInk"><w14:contentPart bwMode="auto" r:id="rId9"><w14:nvContentPartPr><w14:cNvContentPartPr/></w14:nvContentPartPr><w14:xfrm><a:off x="0" y="0"/><a:ext cx="1440000" cy="720000"/></w14:xfrm></w14:contentPart></a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice></mc:AlternateContent></w:r></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  writeFileSync(join(pasta, 'ink.xml'), ink); writeFileSync(join(pasta, 'doc.xml'), doc);
  py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1],'w')
z.writestr('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/ink/ink1.xml" ContentType="application/inkml+xml"/></Types>')
z.writestr('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
z.writestr('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="ink/ink1.xml"/></Relationships>')
z.writestr('word/document.xml',open(sys.argv[2]).read()); z.writestr('word/ink/ink1.xml',open(sys.argv[3]).read()); z.close()`, arq, join(pasta, 'doc.xml'), join(pasta, 'ink.xml'));
  await abrirWord(arq); await espera(800);
  const t = await tintas();
  const d = await p.$$eval('.dc-area svg.dc-tinta path', (l) => l.map((x) => x.getBBox()).map((b) => [Math.round(b.width), Math.round(b.height)]));
  certo(t.length === 1 && t[0].n === 2 && t[0].cores.every((c) => c === '#E71224') && Math.abs(t[0].r.w - 151) < 4 && d[0][0] > 90 && d[0][1] > 18 && d[1][1] < 2, JSON.stringify({ t, d }));
  return `${t[0].n} traços, ${t[0].r.w}×${t[0].r.h} px`;
});

await caso('Repetição da Tinta: a barra redesenha os traços na ordem (régua, pausar); Esc fecha e devolve a tinta inteira', async () => {
  await abrirWord(ARQ); await espera(600); await aba('Desenhar');
  await p.click('.ribbon [data-cmd="desenhar.repeticao"]'); await p.waitForSelector('[data-barra-repeticao]'); await espera(250);
  const meio = await p.$$eval('.dc-area svg.dc-tinta path', (l) => l.filter((x) => x.style.visibility === 'hidden').length);
  await p.click('[data-rep-play]'); await espera(100);
  const pausado = await p.$eval('[data-barra-repeticao]', (b) => b.dataset.repEstado);
  await p.$eval('[data-rep-regua]', (r) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(r, '1000'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
  await espera(150);
  const tudo = await p.$$eval('.dc-area svg.dc-tinta path', (l) => l.every((x) => x.style.visibility === 'visible'));
  await p.keyboard.press('Escape'); await espera(300);
  const fechou = !(await p.$('[data-barra-repeticao]')), limpo = await p.$$eval('.dc-area svg.dc-tinta path', (l) => l.every((x) => !x.style.strokeDasharray && !x.style.visibility));
  certo(meio >= 1 && pausado === 'parado' && tudo && fechou && limpo, JSON.stringify({ meio, pausado, tudo, fechou, limpo }));
});

await caso('Revisão › Tinta › Ocultar Tinta esconde a tinta na tela e mostra de novo', async () => {
  await aba('Revisão'); await espera(300);
  const larg = await p.$eval('.ribbon', (r) => [r.scrollWidth, r.clientWidth]);
  await p.click('.ribbon [data-cmd="revisao.ocultarTinta"]'); await espera(300);
  const oculta = await p.$$eval('.dc-area svg.dc-tinta', (l) => l.every((s) => getComputedStyle(s).visibility === 'hidden'));
  const on = !!(await p.$('.ribbon [data-cmd="revisao.ocultarTinta"].on'));
  await p.click('.ribbon [data-cmd="revisao.ocultarTinta"]'); await espera(300);
  const volta = await p.$$eval('.dc-area svg.dc-tinta', (l) => l.every((s) => getComputedStyle(s).visibility === 'visible'));
  certo(larg[0] <= larg[1] && oculta && on && volta, JSON.stringify({ larg, oculta, on, volta }));
});

await caso('Imprimir: a tinta sai na folha', async () => {
  await p.keyboard.press('Control+p'); await espera(1500);
  if (await p.$('[data-imprimir-ok]')) { await p.click('[data-imprimir-ok]').catch(() => {}); await espera(1500); }
  const n = await p.evaluate(() => window.__tintaImpressa);
  certo(n >= 3, String(n));
});

await caso('Selecionar volta a escrever no texto (o teclado vai para o documento), como no Word', async () => {
  await aba('Desenhar'); await p.click('[data-caneta="0"]'); await espera(200); await p.click('.ribbon [data-cmd="desenhar.selecionar"]'); await espera(300);
  await p.keyboard.press('Control+End'); await p.keyboard.type(' Fim da inspeção.'); await espera(300);
  const t = await p.$eval('.dc-area .dc-texto', (e) => e.textContent);
  certo(t.includes('Fim da inspeção.') && !(await p.evaluate(() => !!document.querySelector('.dc-tinta-modo'))), t.slice(-80));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });

console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
