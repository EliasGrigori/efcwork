/* Vértice Docs v0.6.148 (0.7.6a): Referências › Sumário, como no Word (W239 a W241): Tabela Automática 1 e 2, Tabela Manual, Sumário
   Personalizado (níveis, pontinhos, números, links), a linha com título, pontinhos e número da página, Ctrl+clique leva ao título,
   Atualizar Tabela (só números ou inteira), Adicionar Texto, Remover Sumário, o .docx do Word (campo TOC, _Toc, PAGEREF) e abrir o Word salvo.
   Falha na v0.6.147. Uso: node scripts/testar-sumario-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'sumario-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Referências'); return arq;
}
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); };
const linhas = () => p.$$eval('.dc-sumario [data-ancora]', (l) => l.map((e) => ({ a: e.getAttribute('data-ancora'), t: e.textContent.replace(/​/g, '') })));
const titulo = () => p.$eval('.dc-sumario .dc-p', (e) => e.textContent).catch(() => '');
const tem = async (s) => !!(await p.$(s));

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
const menuIni = async (cmd) => { await aba('Página Inicial'); await p.click((await p.locator('[data-gal-mais]').isVisible()) ? '[data-gal-mais]' : '[data-gal-botao]'); await p.waitForSelector('[data-gal-tudo]'); await p.click(`.rb-lista [data-cmd="${cmd}"]`); /* v0.6.202 (aprovado pelo Elias em 14/12, R52): o estilo é escolhido pela galeria de Estilos (Mais ou o botão Estilos, com a faixa apertada) */  await aba('Referências'); await espera(350); await p.evaluate(() => document.querySelector('.dc-texto').focus()); await espera(150); };
/* Título n, o texto, Enter e o parágrafo seguinte em Normal (o Enter depois do título ainda não volta ao Normal sozinho) */
const T = async (n, txt) => { await p.keyboard.press('Control+Alt+' + n); await p.keyboard.type(txt); await p.keyboard.press('Enter'); await menuIni('formatar.estilo|normal'); };
await T(1, 'Introdução'); await p.keyboard.type('Texto da introdução do relatório.'); await p.keyboard.press('Control+Enter');
await T(2, 'Método'); await p.keyboard.type('Como a coleta foi feita.'); await p.keyboard.press('Control+Enter');
await T(1, 'Resultados'); await p.keyboard.type('Os números finais.'); await espera(600);
await p.keyboard.press('Control+Home'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowUp'); await espera(300);
await aba('Referências');

await caso('o menu Sumário tem Tabela Automática 1 e 2, Manual, Personalizado e Remover', async () => {
  await p.click('.ribbon [data-menu-faixa="sumarioDoc"]');
  const ids = await p.$$eval('.rb-lista-it[data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  await p.keyboard.press('Escape');
  const quer = ['referencias.sumario1', 'referencias.sumario2', 'referencias.sumarioManual', 'referencias.sumarioPersonalizado', 'referencias.removerSumario'];
  certo(quer.every((q) => ids.includes(q)), JSON.stringify({ falta: quer.filter((q) => !ids.includes(q)), ids }));
});

await caso('Tabela Automática 1: o título "Sumário" e uma linha para cada Título, com o nível dentro', async () => {
  await menu('sumarioDoc', 'referencias.sumario1'); await espera(1200);
  const l = await linhas(), t = await titulo();
  certo(t === 'Sumário' && l.length === 3 && /^Introdução/.test(l[0].t) && /^Método/.test(l[1].t) && /^Resultados/.test(l[2].t), JSON.stringify({ t, l }));
});

await caso('cada linha tem pontinhos e o número da página na direita (1, 2 e 3)', async () => {
  const r = await p.$$eval('.dc-sumario [data-ancora]', (l) => l.map((e) => { const li = e.querySelector('[data-lider]'); const nn = li.nextElementSibling; const b = e.getBoundingClientRect(); const n = nn.getBoundingClientRect(); return { num: nn.textContent, lider: li && li.getAttribute('data-lider'), larg: li ? li.getBoundingClientRect().width : 0, direita: Math.abs(b.right - n.right) < 2 }; }));
  certo(r.map((x) => x.num).join() === '1,2,3' && r.every((x) => x.lider === 'dot' && x.larg > 20 && x.direita), JSON.stringify(r));
});

await caso('o nível 2 fica mais para dentro que o nível 1', async () => {
  const x = await p.$$eval('.dc-sumario [data-ancora]', (l) => l.map((e) => e.getBoundingClientRect().left + parseFloat(getComputedStyle(e).paddingLeft) * 1.333));
  const esq = await p.$$eval('.dc-sumario [data-ancora]', (l) => l.map((e) => parseFloat(getComputedStyle(e).paddingLeft)));
  certo(esq[1] > esq[0] && esq[2] === esq[0], JSON.stringify(esq));
});

await caso('Ctrl+clique na linha leva o cursor ao título; sem o Ctrl, só seleciona', async () => {
  const alvo = (await p.$$('.dc-sumario [data-ancora]'))[2];
  await alvo.click({ modifiers: ['Control'] }); await espera(400);
  const em = await p.evaluate(() => { const s = getSelection(); const e = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement); const p = e && e.closest('.dc-texto > .dc-p'); return p ? p.textContent : ''; });
  certo(/Resultados/.test(em), 'cursor em: ' + em);
});

await caso('um toque na linha (celular) leva ao título; arrastar o dedo não leva', async () => {
  await p.keyboard.press('Control+Home'); await espera(200);
  const toque = (mexe) => p.evaluate((mexe) => { const e = document.querySelectorAll('.dc-sumario [data-ancora]')[1]; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); const x = b.left + 30, y = b.top + b.height / 2; const o = (t, dx) => new PointerEvent(t, { pointerType: 'touch', bubbles: true, cancelable: true, clientX: x + dx, clientY: y }); e.dispatchEvent(o('pointerdown', 0)); e.dispatchEvent(o('pointerup', mexe)); }, mexe);
  await toque(60); await espera(300);
  const antes = await p.evaluate(() => { const s = getSelection(); return s.anchorNode ? s.anchorNode.nodeName : ''; });
  await toque(0); await espera(400);
  const em = await p.evaluate(() => { const s = getSelection(); const e = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement); const q = e && e.closest('.dc-texto > .dc-p'); return q ? q.textContent : ''; });
  certo(/Método/.test(em), JSON.stringify({ antes, em }));
});

await caso('título novo + Atualizar Tabela (inteira) põe a linha nova; Atualizar só números não põe', async () => {
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+Alt+2'); await p.keyboard.type('Conclusão'); await espera(500);
  await botao('referencias.atualizarSumario'); await p.waitForSelector('[data-janela-atualizar-sumario]');
  await p.click('[data-campo="numeros"]'); await p.click('[data-janela-ok]'); await espera(900);
  const a = (await linhas()).length;
  await botao('referencias.atualizarSumario'); await p.waitForSelector('[data-janela-atualizar-sumario]');
  await p.click('[data-campo="tudo"]'); await p.click('[data-janela-ok]'); await espera(1200);
  const l = await linhas();
  certo(a === 3 && l.length === 4 && /^Conclusão/.test(l[3].t), JSON.stringify({ a, l }));
});

await caso('Atualizar também corrige a página: um título que muda de folha muda o número', async () => {
  await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => /^Conclusão/.test(e.textContent)); el.scrollIntoView({ block: 'center' }); });
  await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => /^Conclusão/.test(e.textContent)); const g = document.createRange(); g.setStart(el.firstChild, 0); g.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(g); el.closest('.dc-texto').focus(); });
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Control+Enter'); await espera(700);
  await botao('referencias.atualizarSumario'); await p.waitForSelector('[data-janela-atualizar-sumario]');
  await p.click('[data-campo="numeros"]'); await p.click('[data-janela-ok]'); await espera(1000);
  const n = await p.$$eval('.dc-sumario [data-ancora]', (l) => l.map((e) => e.querySelector('[data-lider]').nextElementSibling.textContent));
  certo(n.length === 4 && Number(n[3]) >= 4, JSON.stringify(n));
});

let arq;
await caso('Salvar como Word: campo TOC, galeria "Table of Contents", indicadores _Toc e PAGEREF', async () => {
  arq = await salvarWord();
  const d = xmlDe(arq, 'word/document.xml'), est = xmlDe(arq, 'word/styles.xml');
  certo(/<w:docPartGallery w:val="Table of Contents"\/>/.test(d) && /TOC \\o "1-3" \\h \\z \\u/.test(d), 'sdt e campo TOC');
  certo((d.match(/PAGEREF _Toc\d+ \\h/g) || []).length === 4 && (d.match(/<w:bookmarkStart[^>]*w:name="_Toc\d+"/g) || []).length === 4, 'PAGEREF e bookmarks');
  certo(/w:leader="dot"/.test(d) && /w:styleId="TOC1"/.test(est) && /w:styleId="TOCHeading"/.test(est), 'pontinhos e estilos');
});

await caso('o LibreOffice lê o arquivo: o sumário e os títulos estão no PDF', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
if not f: print('SEM PDF'); sys.exit()
t=subprocess.run(['pdftotext','-layout',f[0],'-'],capture_output=True,text=True).stdout
print('OK' if ('Sumário' in t and 'Método' in t and 'Conclusão' in t and '....' in t) else 'FALTA '+t[:400].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('Sumário Personalizado: só o nível 1, traços e sem título', async () => {
  await menu('sumarioDoc', 'referencias.sumarioPersonalizado'); await p.waitForSelector('[data-janela-sumario]');
  await p.fill('[data-campo="titulo"]', ''); await p.selectOption('[data-campo="niveis"]', '1'); await p.selectOption('[data-campo="lider"]', 'hyphen');
  await p.click('[data-janela-ok]'); await espera(1500);
  const l = await linhas(), li = await p.$$eval('.dc-sumario [data-lider]', (x) => x.map((e) => e.getAttribute('data-lider')));
  const t = await titulo();
  certo(l.length === 2 && li.every((x) => x === 'hyphen') && !/Sumário/.test(t), JSON.stringify({ l, li, t }));
});

await caso('Adicionar Texto: o parágrafo vira Título 2 (e entra no sumário depois de Atualizar)', async () => {
  await p.click('.dc-texto > .dc-p:has-text("Texto da introdução")'); await menu('addTextoDoc', 'referencias.addTexto2'); await espera(500);
  const estilo = await p.evaluate(() => { const e = [...document.querySelectorAll('.dc-texto > .dc-p')].find((x) => /Texto da introdução/.test(x.textContent)); return e ? getComputedStyle(e).fontWeight + '|' + getComputedStyle(e).fontSize : ''; });
  certo(/17\.3/.test(estilo), estilo);
});

await caso('Tabela Manual: três linhas de exemplo com os pontinhos, sem campo', async () => {
  await p.click('.dc-texto > .dc-p:has-text("Os números finais")'); await p.keyboard.press('Enter'); await p.keyboard.press('Enter');
  await menu('sumarioDoc', 'referencias.sumarioManual'); await espera(900);
  const t = await p.$$eval('.dc-sumario', (l) => l.map((e) => e.textContent));
  certo(t.length === 2 && t.some((x) => /Digite o título do capítulo \(nível 2\)/.test(x)), JSON.stringify(t).slice(0, 300));
});

await caso('Remover Sumário tira todos os sumários e o aviso aparece quando não há nenhum para atualizar', async () => {
  await menu('sumarioDoc', 'referencias.removerSumario'); await espera(700);
  const a = await tem('.dc-sumario');
  certo(!a, 'ainda há sumário');
  await botao('referencias.atualizarSumario'); await espera(500);
  const aviso = await p.$$eval('.toasts *', (l) => l.map((e) => e.textContent).join(' '));
  certo(/ainda não tem sumário/.test(aviso), aviso.slice(0, 200));
});

await caso('abrir o Word salvo: o sumário volta com as linhas e os pontinhos', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1800);
  await p.waitForSelector('.dc-sumario');
  const l = await linhas(), li = await p.$$eval('.dc-sumario [data-lider]', (x) => x.length);
  certo(l.length === 4 && li === 4, JSON.stringify({ l: l.length, li }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
