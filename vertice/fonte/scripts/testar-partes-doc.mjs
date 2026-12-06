/* Vértice Docs v0.6.152 (0.7.6d): Índice remissivo (Marcar Entrada, Marcar Todas, Inserir e Atualizar Índice), Campos do Word (Inserir › Partes
   Rápidas › Campo), Fórmula na tabela (Layout › Dados), Partes Rápidas e AutoTexto (no aparelho, começam vazias), Texto de Arquivo e F9; o .docx
   (fldSimple, XE, INDEX). Falha na v0.6.151. Uso: node scripts/testar-partes-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const WORD = new URL('../../../projeto/tools/visual/v0687/amostras/teste-campos-word.docx', import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, "falha-" + falhas + ".png") }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'partes-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(500); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.textContent.replace(/​/g, '')));
async function cursorNoFim(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto .dc-p, .dc-texto td p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, u.data.length - 1); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function escolher(palavra) {
  await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); el.focus(); return; } } }, palavra);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(150);
}
const celula = async (l, c) => { const r = await p.evaluate(([l, c]) => { const td = document.querySelectorAll('.dc-texto table')[0].rows[l].cells[c]; td.scrollIntoView({ block: 'center' }); const b = td.getBoundingClientRect(); return { x: b.left + 12, y: b.top + b.height / 2 }; }, [l, c]); await p.mouse.click(r.x, r.y); await espera(150); };
const hoje = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('O cálcio da acerola subiu no talhão um.'); await p.keyboard.press('Enter');
await p.keyboard.type('Emitido em: '); await p.keyboard.press('Enter');
await p.keyboard.type('O cálcio do solo ficou dentro do limite.'); await p.keyboard.press('Enter');
await p.keyboard.type('O pH foi medido no laboratório.'); await p.keyboard.press('Enter'); await espera(300);

await caso('Inserir tem Partes Rápidas e Texto de Arquivo; Referências tem o grupo Índice; Layout da Tabela tem Fórmula', async () => {
  await aba('Inserir'); const i = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa]', (l) => l.map((b) => b.getAttribute('data-cmd') || b.getAttribute('data-menu-faixa')));
  await aba('Referências'); const r = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  certo(i.includes('partesRapidasDoc') && i.includes('inserir.textoArquivo') && ['referencias.marcarEntrada', 'referencias.inserirIndice', 'referencias.atualizarIndiceRem'].every((x) => r.includes(x)), JSON.stringify({ i: i.filter((x) => /partes|texto/i.test(x)), r: r.filter((x) => /ndice|Entrada/.test(x)) }));
});

await caso('Campo (DATE, dd/MM/yyyy): a data de hoje no texto; Total de páginas', async () => {
  await cursorNoFim('Emitido em:'); await aba('Inserir'); await menu('partesRapidasDoc', 'inserir.campoWord'); await p.waitForSelector('[data-janela-campo]');
  const previa = await p.textContent('[data-campo-previa]');
  await p.click('[data-janela-ok]'); await espera(500);
  await p.keyboard.type(' de '); await menu('partesRapidasDoc', 'inserir.campoWord'); await p.waitForSelector('[data-janela-campo]');
  await p.selectOption('[data-campo="codigo"]', 'NUMPAGES'); await p.click('[data-janela-ok]'); await espera(500);
  const t = (await paras())[1];
  certo(previa === hoje() && t === `Emitido em: ${hoje()} de 1`, JSON.stringify({ previa, t }));
});

await caso('Fórmula na tabela: =SUM(ABOVE) na última linha; mudou o número + F9 = a soma muda', async () => {
  await cursorNoFim('laboratório.'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.click('[data-q="2x3"]'); await espera(500);
  await celula(0, 0); await p.keyboard.type('T1'); await celula(0, 1); await p.keyboard.type('1.200,5');
  await celula(1, 0); await p.keyboard.type('T2'); await celula(1, 1); await p.keyboard.type('800');
  await celula(2, 0); await p.keyboard.type('Total'); await celula(2, 1);
  await aba('Layout da Tabela'); await botao('tabelaDoc.formula'); await p.waitForSelector('[data-janela-formula]');
  const f = await p.inputValue('[data-campo="formula"]');
  await p.selectOption('[data-campo="formato"]', '#.##0,00'); await p.click('[data-janela-ok]'); await espera(600);
  const t1 = await p.$eval('.dc-texto table', (t) => t.rows[2].cells[1].textContent);
  await celula(1, 1); await p.keyboard.press('End'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace'); await p.keyboard.press('Backspace'); await p.keyboard.type('99'); await espera(300);
  await p.keyboard.press('F9'); await espera(700);
  const t2 = await p.$eval('.dc-texto table', (t) => t.rows[2].cells[1].textContent);
  certo(f === '=SUM(ABOVE)' && t1 === '2.000,50' && t2 === '1.299,50', JSON.stringify({ f, t1, t2 }));
});

await caso('Marcar Entrada (cálcio, com Marcar Todas) e "pH"; Inserir Índice monta letras e páginas', async () => {
  await aba('Referências'); await escolher('cálcio'); await botao('referencias.marcarEntrada'); await p.waitForSelector('[data-janela-entrada]');
  const ent = await p.inputValue('[data-campo="entrada"]');
  await p.click('[data-entrada-todas]'); await espera(500);
  await escolher('pH'); await botao('referencias.marcarEntrada'); await p.waitForSelector('[data-janela-entrada]'); await p.click('[data-janela-ok]'); await espera(400);
  await cursorNoFim('Emitido em'); await p.keyboard.press('Home'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowUp');
  await botao('referencias.inserirIndice'); await espera(1000);
  const l = await p.$$eval('.dc-sumario .dc-p', (x) => x.map((e) => e.textContent.replace(/​/g, '')));
  const visivel = (await paras())[0];
  certo(ent === 'cálcio' && JSON.stringify(l) === JSON.stringify(['C', 'cálcio, 1', 'P', 'pH, 1']) && !/XE/.test(visivel), JSON.stringify({ ent, l, visivel }));
});

await caso('Partes Rápidas: AutoTexto começa vazio; salvar a seleção, inserir em outro lugar e excluir', async () => {
  await aba('Inserir'); await menu('partesRapidasDoc', 'partes.autotexto'); await p.waitForSelector('[data-janela-partes]');
  const vazio = !!(await p.$('[data-partes-vazio]')); await p.keyboard.press('Escape'); await espera(300);
  await cursorNoFim('medido no laboratório.'); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await espera(200);
  await menu('partesRapidasDoc', 'partes.salvarSelecao'); await p.waitForSelector('[data-janela-salvar-parte]');
  await p.fill('[data-campo="nome"]', 'Frase do pH'); await p.click('[data-janela-ok]'); await espera(400);
  await cursorNoFim('Emitido em'); await p.keyboard.press('End'); await p.keyboard.type(' — ');
  await menu('partesRapidasDoc', 'partes.galeria'); await p.waitForSelector('[data-janela-partes]');
  const n = await p.$$eval('[data-parte]', (l) => l.length);
  await p.click('[data-parte-inserir]'); await espera(500);
  const t = (await paras()).find((x) => /Emitido em/.test(x));
  await menu('partesRapidasDoc', 'partes.galeria'); await p.waitForSelector('[data-janela-partes]'); await p.click('[data-parte-excluir]'); await espera(300);
  const depois = !!(await p.$('[data-partes-vazio]')); await p.keyboard.press('Escape');
  certo(vazio && n === 1 && /— O pH foi medido no laboratório\./.test(t) && depois, JSON.stringify({ vazio, n, t, depois }));
});

await caso('Texto de Arquivo: o texto de outro Word entra no cursor', async () => {
  certo(existsSync(WORD), 'sem o Word de teste ' + WORD);
  await cursorNoFim('dentro do limite'); await aba('Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), botao('inserir.textoArquivo')]);
  await fc.setFiles(WORD); await espera(1500);
  const t = await paras();
  certo(t.some((x) => /FICHA DE ENVIO DE AMOSTRAS \(MODELO DE TESTE\)/.test(x)), JSON.stringify(t).slice(0, 300));
});

let arq;
await caso('Salvar como Word: DATE e NUMPAGES, a fórmula (=SUM(ABOVE) com formato), as entradas XE e o INDEX', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'partes.docx'); await d.saveAs(arq);
  const x = xmlDe(arq, 'word/document.xml');
  certo(/w:instr=" DATE \\@ &quot;dd\/MM\/yyyy&quot; "/.test(x) && /w:instr=" NUMPAGES "/.test(x) && /w:instr=" =SUM\(ABOVE\) \\# &quot;#,##0\.00&quot; "/.test(x) && (x.match(/XE "cálcio"/g) || []).length === 2 && /XE "pH"/.test(x) && /INDEX \\h/.test(x), 'faltou algo');
});

await caso('o LibreOffice abre: a data, a tabela e o índice estão no PDF (a soma ele refaz do jeito dele)', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('Emitido em:' in t and 'cálcio, 1' in t and 'Total' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
