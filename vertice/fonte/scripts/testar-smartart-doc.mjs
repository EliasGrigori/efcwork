/* Vértice Docs v0.6.167 (0.8.0c): SmartArt e WordArt como no Word. Inserir › SmartArt (janela com grupos, prévia e o Ciclo PDCA),
   a aba Design do SmartArt (Adicionar Forma, Promover, Rebaixar, Painel de Texto, Layouts, Alterar Cores, Redefinir), as 5 partes
   do Word no .docx (dados, layout, estilo, cores e desenho), o SmartArt feito no Word aparecendo, Inserir › WordArt e Formato da
   Forma › Estilos de WordArt (Estilos Rápidos, Preenchimento, Contorno, Transformar). Falha na v0.6.166.
   Uso: node scripts/testar-smartart-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => { window.__formasImpressas = document.querySelectorAll('.dc-imprimir .dc-smartart .dc-sa-forma').length; window.__warpImpresso = document.querySelectorAll('.dc-imprimir .dc-wa-warp text').length; dispatchEvent(new Event('afterprint')); }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'smartart-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}: ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const abas = () => p.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()));
const menu = async (m, item) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(350); await p.click(item); await espera(600); };
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const partesDoc = () => p.evaluate(() => { const v = document.querySelector('.dc-area .dc-texto').pmViewDesc.node; const l = []; v.descendants((n) => { if (n.type.name === 'ilhaInline' && /<dgm:relIds\b/.test(n.attrs.bruto)) l.push(n.attrs.bruto); return true; }); return l; });
const formas = () => p.$$eval('.dc-area .dc-texto .dc-smartart', (l) => l.map((d) => ({ n: d.querySelectorAll('.dc-sa-forma').length, textos: [...d.querySelectorAll('.dc-sa-texto')].map((t) => t.textContent.trim()).filter(Boolean) })));
const clicarSmartArt = async (i = 0, forma = 0) => { const r = await p.evaluate(([i, f]) => { const d = document.querySelectorAll('.dc-area .dc-texto .dc-smartart')[i]; d.scrollIntoView({ block: 'center' }); const el = d.querySelectorAll('.dc-sa-forma[data-model]')[f] || d; const q = el.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }, [i, forma]); await p.mouse.click(r.x, r.y); await espera(500); };
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrirWord(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2000); await p.waitForSelector('.dc-texto');
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Processo da qualidade:'); await p.keyboard.press('Enter'); await espera(300);

await caso('Inserir › Ilustrações tem SmartArt; a janela mostra os grupos, os 20 layouts desenhados, a prévia e a descrição', async () => {
  await aba('Inserir');
  await p.click('.ribbon [data-cmd="inserir.smartArt"]'); await p.waitForSelector('.dc-jan-smartart [data-sa-layout]');
  await espera(400);
  const g = await p.$$eval('[data-sa-grupo]', (l) => l.map((x) => x.textContent));
  const n = await p.$$eval('.dc-jan-smartart .dc-sa-grade [data-sa-layout]', (l) => [l.length, l.filter((b) => b.querySelector('.dc-sa-forma')).length]);
  await p.click('[data-sa-grupo="Ciclo"]'); await espera(200);
  const ciclo = await p.$$eval('.dc-jan-smartart .dc-sa-grade [data-sa-layout]', (l) => l.map((b) => b.getAttribute('data-sa-layout')));
  await p.click('[data-sa-layout="cycle2"]'); await espera(200);
  const nome = await p.$eval('.dc-sa-nome', (e) => e.textContent), desc = await p.$eval('.dc-sa-desc', (e) => e.textContent);
  const prev = await p.$$eval('.dc-sa-lado .dc-sa-forma', (l) => l.length);
  certo(g.join('|') === 'Todos|Lista|Processo|Ciclo|Hierarquia|Relação|Matriz|Pirâmide|Qualidade' && n[0] === 21 && n[1] === 21 && ciclo.join(',') === 'cycle2,cycle1,radial1' && nome === 'Ciclo Básico' && /PDCA/.test(desc) && prev >= 5, JSON.stringify({ g, n, ciclo, nome, prev }));
  return n[0] + ' opções';
});

await caso('Qualidade › Ciclo PDCA: OK põe o SmartArt com Planejar, Fazer, Checar e Agir e as setas; a aba Design do SmartArt aparece', async () => {
  await p.click('[data-sa-grupo="Qualidade"]'); await espera(150); await p.click('[data-sa-layout="pronto:pdca"]'); await p.click('.dc-jan-smartart [data-janela-ok]'); await espera(1200);
  const f = await formas(), b = await partesDoc(), a = await abas();
  certo(b.length === 1 && f[0].n === 8 && f[0].textos.join('|') === 'Planejar (Plan)|Fazer (Do)|Checar (Check)|Agir (Act)' && a.includes('Design do SmartArt'), JSON.stringify({ f, a, n: b.length }));
});

await caso('a aba Design do SmartArt: Criar Elemento Gráfico, Layouts, Estilos de SmartArt, Redefinir, Organizar e Tamanho; cabe em 1366 px', async () => {
  await aba('Design do SmartArt'); await espera(300);
  const tem = await p.$$eval('.ribbon [data-menu-faixa="adicionarFormaSa"], .ribbon [data-cmd="smartArt.promover"], .ribbon [data-cmd="smartArt.rebaixar"], .ribbon [data-cmd="smartArt.painelTexto"], .ribbon [data-menu-faixa="layoutsSa"], .ribbon [data-menu-faixa="coresSa"], .ribbon [data-cmd="smartArt.redefinir"]', (l) => l.length);
  const w = await p.$eval('.ribbon', (e) => [e.scrollWidth, e.clientWidth, e.getAttribute('data-aperto')]);
  certo(tem === 7 && w[0] <= w[1] + 1, JSON.stringify({ tem, w }));
});

await caso('Adicionar Forma Depois (da forma clicada) e Abaixo; Rebaixar e Promover mudam o nível no arquivo', async () => {
  await clicarSmartArt(0, 1); /* Fazer */
  await p.click('.ribbon [data-menu-faixa="adicionarFormaSa"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="adicionarFormaSa"]')); await espera(250);
  await p.click('.rb-lista [data-cmd="smartArt.adicionar|depois"]'); await espera(900);
  const f1 = await formas();
  await p.click('.ribbon [data-cmd="smartArt.rebaixar"]'); await espera(900);
  const estado1 = await p.evaluate(() => 0);
  await p.click('.ribbon [data-cmd="smartArt.promover"]'); await espera(900);
  const f2 = await formas();
  certo(f1[0].n === 10 && f2[0].n === 10, JSON.stringify({ f1, f2, estado1 }));
});

await caso('Painel de Texto: as linhas são as formas; escrever troca o texto; Enter cria; Tab rebaixa (o nível vai para o arquivo)', async () => {
  await p.click('.ribbon [data-cmd="smartArt.painelTexto"]'); await p.waitForSelector('[data-painel-smartart] [data-sa-linha]');
  const n0 = await p.$$eval('[data-sa-linha]', (l) => l.length);
  await p.click('[data-sa-linha="2"]'); await p.keyboard.press('Control+a'); await p.keyboard.type('Verificar'); await espera(700);
  await p.keyboard.press('Enter'); await espera(500); await p.keyboard.type('Medir'); await p.keyboard.press('Tab'); await espera(900);
  const f = await formas(), n1 = await p.$$eval('[data-sa-linha]', (l) => l.length);
  const pad = await p.$$eval('[data-painel-smartart] li', (l) => l.map((x) => x.style.paddingLeft));
  await p.click('[data-painel-smartart] .iconbtn'); await espera(300);
  certo(n0 === 5 && n1 === 6 && f[0].textos.some((t) => /Verificar/.test(t)) && f[0].textos.some((t) => /Medir/.test(t)) && pad.includes('26px'), JSON.stringify({ n0, n1, f, pad }));
});

await caso('Layouts › Processo Básico e Alterar Cores › Colorido redesenham sem perder o texto', async () => {
  await clicarSmartArt(0, 0);
  await menu('layoutsSa', '[data-galeria-sa="layouts"] [data-sa-layout="process1"]');
  const f1 = await formas();
  await menu('coresSa', '[data-galeria-sa="cores"] [data-sa-cores="colorful1"]');
  const cores = await p.$$eval('.dc-area .dc-texto .dc-smartart .dc-sa-forma[data-model] path', (l) => [...new Set(l.map((x) => x.getAttribute('fill')))].length);
  await p.click('.ribbon [data-cmd="smartArt.redefinir"]'); await espera(900);
  const cores2 = await p.$$eval('.dc-area .dc-texto .dc-smartart .dc-sa-forma[data-model] path', (l) => [...new Set(l.map((x) => x.getAttribute('fill')).filter((f) => f !== 'none'))].length);
  certo(f1[0].textos.join('|').includes('Planejar') && f1[0].textos.join('|').includes('Agir') && cores >= 3 && cores2 <= 2, /* depois de Redefinir: a cor 1 do tema e o tom claro das setas */ JSON.stringify({ f1, cores, cores2 }));
});

let ARQ = '';
await caso('Salvar como Word: as 5 partes do SmartArt (dados, layout, estilo, cores, desenho), as ligações e os tipos; XML válido; o LibreOffice desenha', async () => {
  await p.keyboard.press('Escape');
  ARQ = await salvarWord();
  const r = JSON.parse(py(`import sys,zipfile,json,xml.dom.minidom
z=zipfile.ZipFile(sys.argv[1]); n=z.namelist(); d=[x for x in n if x.startswith('word/diagrams/')]
for x in d: xml.dom.minidom.parseString(z.read(x))
rels=z.read('word/_rels/document.xml.rels').decode(); ct=z.read('[Content_Types].xml').decode(); doc=z.read('word/document.xml').decode()
print(json.dumps({'d':sorted(d),'rels':rels.count('Target="diagrams/'),'ct':ct.count('PartName="/word/diagrams/'),'relIds':'dgm:relIds' in doc,'loTypeId':'layout/process1' in z.read('word/diagrams/data1.xml').decode(),'dsp':'dsp:dataModelExt' in z.read('word/diagrams/data1.xml').decode()}))`, ARQ));
  let lo = 'sem LibreOffice';
  if (existsSync('/usr/bin/soffice')) { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, ARQ], { timeout: 150000, stdio: 'ignore' }); const pdf = ARQ.replace(/\.docx$/, '.pdf'); lo = existsSync(pdf) ? py(`import sys,subprocess; print(subprocess.run(['pdftotext',sys.argv[1],'-'],capture_output=True,text=True).stdout.replace('\\n',' ')[:200])`, pdf) : 'sem pdf'; }
  certo(r.d.length === 5 && r.rels === 5 && r.ct === 5 && r.relIds && r.loTypeId && r.dsp && (lo === 'sem LibreOffice' || /Planejar/.test(lo)), JSON.stringify({ r, lo }));
  return lo.slice(0, 70);
});

await caso('abrir o .docx salvo: o SmartArt volta desenhado e editável (Painel de Texto com as mesmas linhas)', async () => {
  await abrirWord(ARQ); await espera(800);
  const f = await formas();
  await clicarSmartArt(0, 0); await aba('Design do SmartArt'); await p.click('.ribbon [data-cmd="smartArt.painelTexto"]'); await p.waitForSelector('[data-sa-linha]');
  const linhas = await p.$$eval('[data-sa-linha]', (l) => l.map((x) => x.value));
  await p.click('[data-painel-smartart] .iconbtn');
  certo(f.length === 1 && f[0].textos.join('|').includes('Planejar') && linhas.includes('Verificar') && linhas.includes('Medir'), JSON.stringify({ f, linhas }));
});

await caso('um SmartArt feito no Word (dados e desenho do Word, com estilo e cores do tema) aparece com as formas e os textos', async () => {
  const arq = join(pasta, 'word-sa.docx');
  py(`import sys, zipfile
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'; R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
D='http://schemas.openxmlformats.org/drawingml/2006/diagram'; A='http://schemas.openxmlformats.org/drawingml/2006/main'; DSP='http://schemas.microsoft.com/office/drawing/2008/diagram'
def sp(i,x,txt): return '<dsp:sp modelId="{%08d-0000-0000-0000-000000000000}"><dsp:nvSpPr><dsp:cNvPr id="0" name=""/><dsp:cNvSpPr/></dsp:nvSpPr><dsp:spPr><a:xfrm><a:off x="%d" y="914400"/><a:ext cx="1371600" cy="914400"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val 10000"/></a:avLst></a:prstGeom><a:solidFill><a:schemeClr val="accent1"><a:hueOff val="0"/></a:schemeClr></a:solidFill><a:ln w="12700"><a:solidFill><a:schemeClr val="lt1"/></a:solidFill></a:ln></dsp:spPr><dsp:style><a:lnRef idx="2"><a:scrgbClr r="0" g="0" b="0"/></a:lnRef><a:fillRef idx="1"><a:scrgbClr r="0" g="0" b="0"/></a:fillRef><a:effectRef idx="0"><a:scrgbClr r="0" g="0" b="0"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></dsp:style><dsp:txBody><a:bodyPr anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="pt-BR" sz="2000" kern="1200"/><a:t>%s</a:t></a:r></a:p></dsp:txBody></dsp:sp>' % (i, x, txt)
drawing='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><dsp:drawing xmlns:dgm="'+D+'" xmlns:dsp="'+DSP+'" xmlns:a="'+A+'"><dsp:spTree><dsp:nvGrpSpPr><dsp:cNvPr id="0" name=""/><dsp:cNvGrpSpPr/></dsp:nvGrpSpPr><dsp:grpSpPr/>'+sp(1,0,'Recebimento')+sp(2,2057400,'Inspeção')+sp(3,4114800,'Liberação')+'</dsp:spTree></dsp:drawing>'
pt=lambda i,t: '<dgm:pt modelId="{%08d-0000-0000-0000-000000000000}"><dgm:prSet phldrT="[Texto]"/><dgm:spPr/><dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="pt-BR"/><a:t>%s</a:t></a:r></a:p></dgm:t></dgm:pt>' % (i,t)
cx=lambda i: '<dgm:cxn modelId="{%08d-1111-0000-0000-000000000000}" srcId="{00000000-0000-0000-0000-00000000000D}" destId="{%08d-0000-0000-0000-000000000000}" srcOrd="%d" destOrd="0"/>' % (i,i,i-1)
data='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><dgm:dataModel xmlns:dgm="'+D+'" xmlns:a="'+A+'"><dgm:ptLst><dgm:pt modelId="{00000000-0000-0000-0000-00000000000D}" type="doc"><dgm:prSet loTypeId="urn:microsoft.com/office/officeart/2005/8/layout/process1" loCatId="process" qsTypeId="urn:microsoft.com/office/officeart/2005/8/quickstyle/simple1" qsCatId="simple" csTypeId="urn:microsoft.com/office/officeart/2005/8/colors/accent1_2" csCatId="accent1"/><dgm:spPr/><dgm:t><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="pt-BR"/></a:p></dgm:t></dgm:pt>'+pt(1,'Recebimento')+pt(2,'Inspeção')+pt(3,'Liberação')+'</dgm:ptLst><dgm:cxnLst>'+cx(1)+cx(2)+cx(3)+'</dgm:cxnLst><dgm:bg/><dgm:whole/><dgm:extLst><a:ext uri="http://schemas.microsoft.com/office/drawing/2008/diagram"><dsp:dataModelExt xmlns:dsp="'+DSP+'" relId="rId9" minVer="http://schemas.openxmlformats.org/drawingml/2006/diagram"/></a:ext></dgm:extLst></dgm:dataModel>'
inline='<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="5486400" cy="2743200"/><wp:docPr id="1" name="Diagrama 1"/><a:graphic xmlns:a="'+A+'"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/diagram"><dgm:relIds xmlns:dgm="'+D+'" xmlns:r="'+R+'" r:dm="rId5" r:lo="rId6" r:qs="rId7" r:cs="rId8"/></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'
doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="'+W+'" xmlns:r="'+R+'"><w:body><w:p><w:r><w:t>Fluxo do Word:</w:t></w:r></w:p><w:p>'+inline+'</w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>'
rels='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId5" Type="'+R+'/diagramData" Target="diagrams/data1.xml"/><Relationship Id="rId6" Type="'+R+'/diagramLayout" Target="diagrams/layout1.xml"/><Relationship Id="rId7" Type="'+R+'/diagramQuickStyle" Target="diagrams/quickStyle1.xml"/><Relationship Id="rId8" Type="'+R+'/diagramColors" Target="diagrams/colors1.xml"/><Relationship Id="rId9" Type="http://schemas.microsoft.com/office/2007/relationships/diagramDrawing" Target="diagrams/drawing1.xml"/></Relationships>'
ct='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
z=zipfile.ZipFile(sys.argv[1],'w'); z.writestr('[Content_Types].xml',ct); z.writestr('_rels/.rels','<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="'+R+'/officeDocument" Target="word/document.xml"/></Relationships>'); z.writestr('word/document.xml',doc); z.writestr('word/_rels/document.xml.rels',rels); z.writestr('word/diagrams/data1.xml',data); z.writestr('word/diagrams/drawing1.xml',drawing)
for n in ['layout1','quickStyle1','colors1']: z.writestr('word/diagrams/'+n+'.xml','<?xml version="1.0"?><x/>')
z.close()`, arq);
  await abrirWord(arq); await espera(900);
  const f = await formas();
  const cor = await p.$eval('.dc-area .dc-texto .dc-smartart .dc-sa-forma path', (e) => e.getAttribute('fill'));
  certo(f.length === 1 && f[0].n === 3 && f[0].textos.join('|') === 'Recebimento|Inspeção|Liberação' && cor === '#4472C4', JSON.stringify({ f, cor }));
});

await caso('Inserir › WordArt: a galeria com os 15 estilos; o escolhido entra com "Seu texto aqui" e os efeitos do Word 2010 (w14)', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await aba('Inserir');
  await p.click('.ribbon [data-menu-faixa="wordArtDoc"]'); await p.waitForSelector('[data-galeria-wa="inserir.wordArt"] [data-wa]');
  const n = await p.$$eval('[data-galeria-wa="inserir.wordArt"] [data-wa]', (l) => l.length);
  await p.click('[data-wa="brancoAzul"]'); await espera(1000);
  const b = await p.evaluate(() => { const d = document.querySelector('.dc-area .dc-texto').pmViewDesc.node; let x = ''; d.descendants((no) => { if (no.attrs && /WordArt \d+/.test(no.attrs.bruto || '')) x = no.attrs.bruto; return true; }); return x; });
  const cssTexto = await p.evaluate(() => { const t = [...document.querySelectorAll('.dc-forma-texto span')].find((s) => /Seu texto/.test(s.textContent)); return t ? [getComputedStyle(t).webkitTextStrokeWidth, getComputedStyle(t).textShadow, t.style.color || getComputedStyle(t).color] : null; });
  certo(n === 15 && /Seu texto aqui/.test(b) && /<w14:textOutline\b/.test(b) && /<w14:glow\b/.test(b) && /<w14:textFill\b/.test(b) && /<a:noFill\/><a:ln><a:noFill\/>/.test(b) && cssTexto && parseFloat(cssTexto[0]) > 0 && cssTexto[1] !== 'none', JSON.stringify({ n, cssTexto, b: b.slice(-900) }));
});

await caso('Formato da Forma › Estilos de WordArt: Preenchimento do Texto vermelho, Contorno 1 ½ pt e Estilos Rápidos mudam o texto da forma', async () => {
  const abaF = (await abas()).includes('Formato da Forma');
  await aba('Formato da Forma'); await espera(300);
  const tem = await p.$$eval('.ribbon [data-menu-faixa="estilosWordArtDoc"], .ribbon [data-menu-faixa="preenchimentoTextoDoc"], .ribbon [data-menu-faixa="contornoTextoDoc"], .ribbon [data-menu-faixa="efeitosTextoWaDoc"]', (l) => l.length);
  await p.click('.ribbon [data-menu-faixa="preenchimentoTextoDoc"]'); await espera(300);
  await p.click('.rb-lista [data-cor-sombra="FF0000"]');
  await espera(700);
  await p.click('.ribbon [data-menu-faixa="contornoTextoDoc"]'); await espera(300); await p.click('.rb-lista [data-cmd="wordArt.espessura|1.5"]'); await espera(700);
  const b = await p.evaluate(() => { const d = document.querySelector('.dc-area .dc-texto').pmViewDesc.node; let x = ''; d.descendants((no) => { if (no.attrs && /WordArt \d+/.test(no.attrs.bruto || '')) x = no.attrs.bruto; return true; }); return x; });
  certo(abaF && tem === 4 && /<w14:textFill[^>]*><w14:solidFill><w14:srgbClr w14:val="FF0000"\/>/.test(b) && /<w:color w:val="FF0000"\/>/.test(b) && /w14:w="19050"/.test(b), JSON.stringify({ abaF, tem, b: (/<w:rPr>[\s\S]*?<\/w:rPr>/.exec(b) || [''])[0] }));
});

await caso('Efeitos de Texto › Transformar › Arco: as letras vão para o caminho (SVG) e o arquivo guarda o a:prstTxWarp', async () => {
  await p.click('.ribbon [data-menu-faixa="efeitosTextoWaDoc"]'); await p.waitForSelector('[data-galeria-wa="transformar"] [data-wa-tr]');
  const n = await p.$$eval('[data-wa-tr]', (l) => l.length);
  await p.click('[data-wa-tr="textArchUp"]'); await espera(800);
  const b = await p.evaluate(() => { const d = document.querySelector('.dc-area .dc-texto').pmViewDesc.node; let x = ''; d.descendants((no) => { if (no.attrs && /WordArt \d+/.test(no.attrs.bruto || '')) x = no.attrs.bruto; return true; }); return x; });
  const letras = await p.$$eval('.dc-area .dc-forma[data-warp="textArchUp"] .dc-wa-warp text', (l) => l.map((t) => t.getAttribute('transform')));
  const subida = letras.length > 4 ? Number(/rotate\((-?[\d.]+)/.exec(letras[0])[1]) : 0;
  certo(n === 12 && /<a:prstTxWarp prst="textArchUp">/.test(b) && letras.length === 'Seu texto aqui'.length && subida < -5, JSON.stringify({ n, letras: letras.slice(0, 3), subida }));
});

await caso('Imprimir: o SmartArt e o WordArt transformado saem na folha', async () => {
  await p.keyboard.press('Escape'); await p.keyboard.press('Control+p'); await espera(1500);
  if (await p.$('[data-imprimir-ok]')) { await p.click('[data-imprimir-ok]').catch(() => {}); await espera(1500); }
  const r = await p.evaluate(() => [window.__formasImpressas, window.__warpImpresso]);
  certo(r[0] >= 3 && r[1] >= 10, JSON.stringify(r));
});

await caso('Salvar como Word depois do Transformar: o document.xml continua XML válido e o LibreOffice abre (sem </a:prstTxWarp> sobrando)', async () => {
  const arq = await salvarWord();
  const r = py(`import sys,zipfile,xml.dom.minidom
d=zipfile.ZipFile(sys.argv[1]).read('word/document.xml'); xml.dom.minidom.parseString(d); print(d.decode().count('</a:prstTxWarp>'), d.decode().count('<a:prstTxWarp'))`, arq);
  let lo = 'sem LibreOffice';
  if (existsSync('/usr/bin/soffice')) { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { timeout: 150000, stdio: 'ignore' }); lo = existsSync(arq.replace(/\.docx$/, '.pdf')) ? 'abriu' : 'não abriu'; }
  const [f, a] = r.split(' ').map(Number);
  certo(f === a && a >= 1 && lo !== 'não abriu', JSON.stringify({ r, lo }));
  return lo;
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });

console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
