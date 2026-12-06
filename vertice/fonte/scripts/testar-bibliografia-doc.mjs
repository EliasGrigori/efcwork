/* Vértice Docs v0.6.151 (0.7.6c): Referências › Citações e Bibliografia (W248 a W252), como no Word: Inserir Citação, Adicionar Nova Fonte,
   Gerenciar Fontes (Lista Mestra do aparelho e Lista Atual do documento), Estilo ABNT/APA/Vancouver, Bibliografia; o .docx (customXml b:Sources,
   CITATION, BIBLIOGRAPHY) e abrir de volta. Fontes inventadas. Falha na v0.6.150. Uso: node scripts/testar-bibliografia-doc.mjs <endereço ou pasta> */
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
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'bibliografia-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const nomesZip = (arq) => py(`import sys,zipfile\nprint('\\n'.join(zipfile.ZipFile(sys.argv[1]).namelist()))`, arq).split('\n');
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(500); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.textContent.replace(/​/g, '')));
const bib = () => p.$$eval('.dc-sumario .dc-p', (l) => l.map((e) => e.textContent.replace(/​/g, '')));
async function cursorNoFim(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, u.data.length - 1); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function novaFonte(o, pagina) {
  await botao('referencias.inserirCitacao'); await p.waitForSelector('[data-janela-citacao]'); await p.click('[data-citacao-nova]'); await p.waitForSelector('[data-janela-fonte]');
  await p.selectOption('[data-janela-fonte] [data-campo="tipo"]', o.tipo);
  for (const [k, v] of Object.entries(o)) if (k !== 'tipo') await p.fill(`[data-janela-fonte] [data-campo="${k}"]`, v);
  if (pagina) await p.fill('[data-janela-fonte] [data-campo="pagina"]', pagina);
  await p.click('[data-janela-ok]'); await espera(700);
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('O manejo do solo segue a recomendação'); await p.keyboard.press('Enter');
await p.keyboard.type('O cálcio melhora a firmeza da acerola'); await p.keyboard.press('Enter');
await p.keyboard.type('Fim do texto.'); await p.keyboard.press('Enter'); await espera(400);
await aba('Referências');

await caso('a aba Referências tem Citações e Bibliografia (Inserir Citação, Gerenciar Fontes, Estilo e Bibliografia)', async () => {
  const r = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa]', (l) => l.map((b) => b.getAttribute('data-cmd') || b.getAttribute('data-menu-faixa')));
  certo(['referencias.inserirCitacao', 'referencias.gerenciarFontes', 'estiloBibDoc', 'bibliografiaDoc'].every((q) => r.includes(q)), JSON.stringify(r.filter((x) => /refer|Bib/.test(x))));
});

await caso('Inserir Citação › Adicionar Nova Fonte (livro): a citação entra como (SILVA, 2020) no estilo ABNT', async () => {
  await cursorNoFim('a recomendação');
  await novaFonte({ tipo: 'livro', autores: 'Silva, João Pedro', titulo: 'Manejo do solo de teste', ano: '2020', local: 'Fortaleza', editora: 'Editora Teste', edicao: '2' });
  const t = (await paras())[0];
  certo(/a recomendação\(SILVA, 2020\)|a recomendação \(SILVA, 2020\)/.test(t), t);
});

await caso('a segunda fonte (artigo, dois autores) com página: (ARAÚJO; LIMA, 2019, p. 15)', async () => {
  await cursorNoFim('da acerola'); await p.keyboard.type(' ');
  await novaFonte({ tipo: 'artigo', autores: 'Araújo, Ana\nLima, Bruno', titulo: 'Cálcio na acerola de teste', revista: 'Revista Teste', ano: '2019', volume: '12', numero: '3', paginas: '10-20' }, '15');
  const t = (await paras())[1];
  certo(/\(ARAÚJO; LIMA, 2019, p\. 15\)/.test(t), t);
});

await caso('Bibliografia › Referências: o título e as duas entradas em ordem alfabética, título da obra em negrito', async () => {
  await cursorNoFim('Fim do texto'); await p.keyboard.press('Enter');
  await menu('bibliografiaDoc', 'referencias.referenciasBib'); await espera(800);
  const b = await bib();
  const negrito = await p.$$eval('.dc-sumario .dc-p span', (l) => l.filter((s) => getComputedStyle(s).fontWeight === '700').map((s) => s.textContent));
  certo(b[0] === 'Referências' && /^ARAÚJO, Ana; LIMA, Bruno\. Cálcio na acerola de teste\. Revista Teste, v\. 12/.test(b[1]) && /^SILVA, João Pedro\. Manejo do solo de teste\. 2\. ed\. Fortaleza: Editora Teste, 2020\.$/.test(b[2]) && negrito.includes('Manejo do solo de teste'), JSON.stringify({ b, negrito }));
});

await caso('Estilo APA: citações (Silva, 2020) e (Araújo & Lima, 2019, p. 15); entradas no jeito da APA, com itálico', async () => {
  await menu('estiloBibDoc', 'referencias.estiloAPA'); await espera(700);
  const t = await paras(), b = await bib();
  const ital = await p.$$eval('.dc-sumario .dc-p span', (l) => l.filter((s) => getComputedStyle(s).fontStyle === 'italic').map((s) => s.textContent));
  certo(/\(Silva, 2020\)/.test(t[0]) && /\(Araújo & Lima, 2019, p\. 15\)/.test(t[1]) && /^Araújo, A\., & Lima, B\. \(2019\)\./.test(b[1]) && ital.includes('Manejo do solo de teste'), JSON.stringify({ t: t.slice(0, 2), b, ital }));
});

await caso('Estilo Vancouver: citações numeradas pela ordem do texto e a lista numerada', async () => {
  await menu('estiloBibDoc', 'referencias.estiloVancouver'); await espera(700);
  const t = await paras(), b = await bib();
  certo(/\(1\)/.test(t[0]) && /\(2, p\. 15\)/.test(t[1]) && /^1\. Silva JP\./.test(b[1]) && /^2\. Araújo A, Lima B\./.test(b[2]), JSON.stringify({ t: t.slice(0, 2), b }));
  await menu('estiloBibDoc', 'referencias.estiloABNT'); await espera(500);
});

await caso('Gerenciar Fontes: Lista Mestra e Lista Atual com as duas (✓ nas citadas); excluir a citada é barrado', async () => {
  await botao('referencias.gerenciarFontes'); await p.waitForSelector('[data-janela-fontes]');
  const m = await p.$$eval('[data-fontes="mestra"] li', (l) => l.length), a = await p.$$eval('[data-fontes="atual"] li', (l) => l.map((x) => x.textContent));
  const tag = await p.getAttribute('[data-fontes="atual"] input', 'data-fonte');
  await p.click(`[data-fonte="${tag}"]`); await p.click('[data-fonte-excluir]'); await espera(500);
  const a2 = await p.$$eval('[data-fontes="atual"] li', (l) => l.length);
  const aviso = await p.$$eval('.toast', (l) => l.map((x) => x.textContent).join(' '));
  certo(m === 2 && a.length === 2 && a.every((x) => x.trim().startsWith('✓')) && a2 === 2 && /está citada/.test(aviso), JSON.stringify({ m, a, a2, aviso }));
});

await caso('Editar a fonte (ano 2021): a citação e a bibliografia mudam junto', async () => {
  const tag = await p.$eval('[data-fontes="atual"] input[data-fonte*="Sil"]', (e) => e.getAttribute('data-fonte'));
  await p.click(`[data-fonte="${tag}"]`); await p.click('[data-fonte-editar]'); await p.waitForSelector('[data-janela-fonte]');
  await p.fill('[data-janela-fonte] [data-campo="ano"]', '2021'); await p.click('[data-janela-ok]'); await espera(700);
  await p.waitForSelector('[data-janela-fontes]'); await p.click('[data-janela-fontes] ~ .janela-r [data-janela-ok], .janela-r [data-janela-ok]'); await espera(400);
  const t = await paras(), b = await bib();
  certo(/\(SILVA, 2021\)/.test(t[0]) && b.some((x) => /Editora Teste, 2021\.$/.test(x)), JSON.stringify({ t: t[0], b }));
});

let arq;
await caso('Salvar como Word: as fontes no customXml (b:Sources, ABNT), citações CITATION e a bibliografia BIBLIOGRAPHY', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'bibliografia.docx'); await d.saveAs(arq); await aba('Referências');
  const n = nomesZip(arq), item = n.find((x) => /^customXml\/item\d+\.xml$/.test(x)), cx = item ? xmlDe(arq, item) : '', x = xmlDe(arq, 'word/document.xml'), rels = xmlDe(arq, 'word/_rels/document.xml.rels');
  certo(item && /StyleName="ABNT"/.test(cx) && (cx.match(/<b:Source>/g) || []).length === 2 && /<b:Year>2021<\/b:Year>/.test(cx) && (x.match(/CITATION /g) || []).length === 2 && /\\p 15/.test(x) && /BIBLIOGRAPHY/.test(x) && /<w:citation\/>/.test(x) && /customXml\/item/.test(rels), JSON.stringify({ item, n: n.filter((y) => /customXml/.test(y)) }));
});

await caso('o LibreOffice abre: as citações e as referências estão no PDF', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('(SILVA, 2021)' in t and 'Referências' in t and 'Editora Teste, 2021' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('documento novo: a fonte vem da Lista Mestra (Copiar →) e se cita', async () => {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Outro relatório'); await aba('Referências');
  await botao('referencias.gerenciarFontes'); await p.waitForSelector('[data-janela-fontes]');
  const tag = await p.$eval('[data-fontes="mestra"] input[data-fonte*="Ara"]', (e) => e.getAttribute('data-fonte'));
  await p.click(`[data-fonte="${tag}"]`); await p.click('[data-fonte-copiar="atual"]'); await espera(400);
  const a = await p.$$eval('[data-fontes="atual"] li', (l) => l.length);
  await p.keyboard.press('Escape'); await espera(300);
  await cursorNoFim('Outro relatório'); await botao('referencias.inserirCitacao'); await p.waitForSelector('[data-janela-citacao]');
  await p.click('[data-citar]'); await p.click('[data-janela-ok]'); await espera(600);
  certo(a === 1 && /\(ARAÚJO; LIMA, 2019\)/.test((await paras())[0]), JSON.stringify({ a, t: (await paras())[0] }));
});

await caso('abrir o Word salvo: citações, bibliografia e as fontes do documento voltam', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1800); await p.waitForSelector('.dc-sumario'); await aba('Referências');
  await botao('referencias.gerenciarFontes'); await p.waitForSelector('[data-janela-fontes]');
  const a = await p.$$eval('[data-fontes="atual"] li', (l) => l.length); await p.keyboard.press('Escape');
  certo(/\(SILVA, 2021\)/.test((await paras())[0]) && (await bib()).length === 3 && a === 2, JSON.stringify({ a, b: await bib() }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
