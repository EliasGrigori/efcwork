/* Vértice Docs v0.6.148 (0.7.6a): Referências › Notas de Rodapé e de Fim, como no Word (W233 a W238): Inserir Nota de Rodapé e de Fim,
   o número no texto e na nota, a nota no pé da folha, escrever na nota, Próxima e Anterior, Mostrar Notas, Opções (formato e começo),
   Converter, o .docx do Word (footnotes.xml, endnotes.xml, marcas, estilos), abrir o Word salvo e a aba Referências.
   Falha na v0.6.147. Uso: node scripts/testar-notas-doc.mjs <endereço ou pasta> */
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
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; try { localStorage.setItem('efcdocs.autor', 'Carla Dias'); } catch { /* */ } });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'notas-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `n${Date.now()}.docx`); await d.saveAs(arq); await aba('Referências'); return arq;
}
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); };
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const marcas = () => p.$$eval('.dc-texto [data-nota]', (l) => l.map((e) => ({ t: e.getAttribute('data-nota'), id: e.getAttribute('data-nota-id'), n: getComputedStyle(e, '::after').content.replace(/"/g, '') })));
const notas = () => p.$$eval('[data-nota-ed]', (l) => l.map((e) => ({ k: e.getAttribute('data-nota-ed'), n: (e.querySelector('.dc-nt-n') || {}).textContent, txt: e.textContent })));
const aguardar = async (f, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await f()) return true; await espera(150); } return false; };
/* põe o cursor logo depois da palavra w (um clique de verdade, na beirada direita da última letra) */
async function cursorApos(w) {
  const r = await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (n.parentElement.closest('[data-nota-ed]')) continue; const i = n.data.indexOf(w); if (i >= 0) { n.parentElement.scrollIntoView({ block: 'center' }); const g = document.createRange(); g.setStart(n, i + w.length - 1); g.setEnd(n, i + w.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; } } return null; }, w);
  if (!r) throw new Error('sem ' + w);
  await p.mouse.click(r.x, r.y); await espera(200);
}
async function escreverNaNota(k, txt) {
  await p.click(`[data-nota-ed="${k}"] .dc-nt-p`); await p.keyboard.press('End'); await p.keyboard.type(txt); await p.keyboard.press('Escape'); await espera(500);
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('A amostra de água foi coletada no ponto três.'); await p.keyboard.press('Enter');
await p.keyboard.type('O cloro residual ficou dentro do limite.'); await p.keyboard.press('Enter');
await p.keyboard.type('Conclusão do relatório de análise.'); await espera(500);
await aba('Referências');

await caso('a aba Referências tem Sumário e Notas de Rodapé com os botões', async () => {
  const tem = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  const quer = ['referencias.nota', 'referencias.notaFim', 'referencias.mostrarNotas', 'referencias.atualizarSumario'];
  const abas = await p.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()));
  certo(quer.every((q) => tem.includes(q)) && abas.indexOf('Referências') < abas.indexOf('Revisão'), JSON.stringify({ falta: quer.filter((q) => !tem.includes(q)), abas }));
});

await caso('Inserir Nota de Rodapé: o 1 aparece no texto, a nota no pé da folha e o cursor vai para ela', async () => {
  await cursorApos('ponto três'); await botao('referencias.nota'); await espera(700);
  const m = await marcas(), n = await notas();
  const foco = await p.evaluate(() => !!document.activeElement.closest('[data-nota-ed]'));
  certo(m.length === 1 && m[0].t === 'f' && /counter\(nf\)/.test(m[0].n) && n.length === 1 && n[0].k === 'f:1' && n[0].n === '1' && foco, JSON.stringify({ m, n, foco }));
});

await caso('escrever na nota: o texto fica na nota, no pé da mesma folha', async () => {
  await p.keyboard.type('Coleta feita em 12/05 pelo técnico.'); await p.keyboard.press('Escape'); await espera(500);
  const n = await notas();
  const r = await p.evaluate(() => { const nt = document.querySelector('[data-nota-ed]').getBoundingClientRect(), f = document.querySelector('.dc-folha').getBoundingClientRect(); return { dentro: nt.bottom <= f.bottom + 1 && nt.top > f.top + f.height / 2, nt: nt.top, f: f.bottom }; });
  certo(/Coleta feita em 12\/05/.test(n[0].txt) && r.dentro, JSON.stringify({ n, r }));
});

await caso('a segunda nota ganha o 2 e a ordem das notas segue a do texto', async () => {
  await cursorApos('limite'); await botao('referencias.nota'); await espera(500);
  await p.keyboard.type('Limite da portaria vigente.'); await p.keyboard.press('Escape'); await espera(500);
  await cursorApos('amostra'); await botao('referencias.nota'); await espera(500);
  await p.keyboard.type('Ver o plano de coleta.'); await p.keyboard.press('Escape'); await espera(500);
  const m = await marcas(), n = await notas();
  certo(m.length === 3 && n.map((x) => x.n).join() === '1,2,3' && /plano de coleta/.test(n[0].txt) && /Coleta feita/.test(n[1].txt) && /Limite da portaria/.test(n[2].txt), JSON.stringify({ m, n }));
});

await caso('Próxima Nota e Nota Anterior levam o cursor de marca em marca', async () => {
  await cursorApos('Conclusão'); await menu('proximaNotaDoc', 'referencias.notaAnterior'); await espera(300);
  const a = await p.evaluate(() => document.querySelector('.ProseMirror-selectednode') ? document.querySelector('.ProseMirror-selectednode').getAttribute('data-nota-id') : '');
  await menu('proximaNotaDoc', 'referencias.notaAnterior'); await espera(300);
  const b = await p.evaluate(() => document.querySelector('.ProseMirror-selectednode') ? document.querySelector('.ProseMirror-selectednode').getAttribute('data-nota-id') : '');
  certo(a && b && a !== b, JSON.stringify({ a, b }));
});

await caso('Mostrar Notas leva o cursor para a nota da marca escolhida', async () => {
  await botao('referencias.proximaNota'); await espera(200); await botao('referencias.mostrarNotas'); await espera(500);
  const foco = await p.evaluate(() => { const e = document.activeElement.closest('[data-nota-ed]'); return e ? e.getAttribute('data-nota-ed') : ''; });
  certo(/^f:\d+$/.test(foco), 'foco: ' + foco);
});

await caso('Inserir Nota de Fim: vai para o fim do documento, em algarismos romanos', async () => {
  await cursorApos('Conclusão'); await botao('referencias.notaFim'); await espera(600);
  await p.keyboard.type('Relatório interno do laboratório.'); await p.keyboard.press('Escape'); await espera(500);
  const n = await notas(), m = await marcas();
  const fim = n.find((x) => x.k.startsWith('e:'));
  certo(fim && fim.n === 'i' && m.some((x) => x.t === 'e' && /lower-roman/.test(x.n)), JSON.stringify({ n, m }));
});

let arq;
await caso('Salvar como Word: footnotes.xml e endnotes.xml com os textos, marcas e estilos no documento', async () => {
  arq = await salvarWord();
  const fn = xmlDe(arq, 'word/footnotes.xml'), en = xmlDe(arq, 'word/endnotes.xml'), doc = xmlDe(arq, 'word/document.xml'), est = xmlDe(arq, 'word/styles.xml');
  certo(/Coleta feita em 12\/05/.test(fn) && /Limite da portaria/.test(fn) && /plano de coleta/.test(fn) && /Relatório interno/.test(en), 'textos das notas');
  certo((doc.match(/<w:footnoteReference/g) || []).length === 3 && (doc.match(/<w:endnoteReference/g) || []).length === 1, 'marcas no texto');
  certo(/w:id="-1"/.test(fn) && /separator/.test(fn) && /FootnoteText|footnote text/i.test(est), 'traços e estilos');
});

await caso('o LibreOffice lê o arquivo: as notas estão no PDF', async () => {
  const pdf = py(`import subprocess,sys,os,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf'); 
import re
if not f: print('SEM PDF'); sys.exit()
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout
print('OK' if ('Limite da portaria' in t and 'Relatório interno' in t and 'plano de coleta' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(pdf === 'OK', pdf);
});

await caso('Opções: formato das notas de rodapé em letras e começo em 3 (a, b, c fica c, d, e)', async () => {
  await botao('referencias.opcoesNotas'); await p.waitForSelector('[data-janela-opcoes-notas]');
  await p.selectOption('[data-campo="fFmt"]', 'lowerLetter'); await p.fill('[data-campo="fIni"]', '3'); await p.click('[data-janela-ok]'); await espera(900);
  const m = await marcas(), n = await notas();
  const set = await salvarWord().then((a) => xmlDe(a, 'word/settings.xml'));
  certo(m.filter((x) => x.t === 'f').every((x) => /lower-alpha/.test(x.n)) && n.filter((x) => x.k.startsWith('f:')).map((x) => x.n).join() === 'c,d,e' && /w:numFmt w:val="lowerLetter"/.test(set) && /w:numStart w:val="3"/.test(set), JSON.stringify({ m, n }));
});

await caso('Converter notas de rodapé em notas de fim: as 3 viram notas de fim e a ordem se mantém', async () => {
  await botao('referencias.opcoesNotas'); await p.waitForSelector('[data-janela-opcoes-notas]');
  await p.selectOption('[data-campo="converter"]', 'f'); await p.click('[data-janela-ok]'); await espera(1000);
  const m = await marcas(), n = await notas();
  certo(m.every((x) => x.t === 'e') && m.length === 4 && n.every((x) => x.k.startsWith('e:')) && n.length === 4, JSON.stringify({ m: m.length, n: n.map((x) => x.k) }));
});

await caso('Apagar a marca no texto tira a nota do arquivo', async () => {
  await cursorApos('Conclusão'); await p.keyboard.press('ArrowLeft');
  const antes = (await marcas()).length;
  await p.evaluate(() => { const s = document.querySelector('.dc-texto [data-nota]'); const r = document.createRange(); r.selectNode(s); const g = getSelection(); g.removeAllRanges(); g.addRange(r); });
  await p.keyboard.press('Delete'); await espera(600);
  const depois = (await marcas()).length;
  const a = await salvarWord(); const en = xmlDe(a, 'word/endnotes.xml'); const doc = xmlDe(a, 'word/document.xml');
  certo(antes === 4 && depois === 3 && (doc.match(/<w:endnoteReference/g) || []).length === 3 && (en.match(/<w:endnote /g) || []).length === 5, JSON.stringify({ antes, depois, refs: (doc.match(/<w:endnoteReference/g) || []).length, notas: (en.match(/<w:endnote /g) || []).length }));
});

await caso('abrir o Word salvo (Arquivo › Abrir): as notas voltam com os textos', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1800);
  await aguardar(async () => (await notas()).length >= 4);
  const n = await notas();
  certo(n.length === 4 && n.some((x) => /plano de coleta/.test(x.txt)) && n.some((x) => /Relatório interno/.test(x.txt)), JSON.stringify(n.map((x) => [x.k, x.n])));
});

await caso('nota que passa da folha: muitas notas na mesma página empurram o texto para a folha seguinte', async () => {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  for (let i = 0; i < 12; i++) { await p.keyboard.type(`Parágrafo ${i} com texto de enchimento para a folha.`); await p.keyboard.press('Enter'); }
  await aba('Referências');
  for (let i = 0; i < 5; i++) { await cursorApos(`Parágrafo ${i} `); await botao('referencias.nota'); await espera(300); await p.keyboard.type('Nota longa '.repeat(30)); await p.keyboard.press('Escape'); await espera(300); }
  const r = await p.evaluate(() => { const fs = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect()); return [...document.querySelectorAll('[data-nota-ed]')].every((n) => { const b = n.getBoundingClientRect(); return fs.some((f) => b.top >= f.top && b.bottom <= f.bottom + 1); }); });
  certo(r, 'alguma nota passou do fim da folha');
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
