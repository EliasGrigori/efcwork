/* Vértice Docs v0.6.112 (fecha a v0.7.0): as três janelas de listas do Word (L-27 a).
   Critérios de aceite do cabeçalho de controle de qualidade de 03/12/2026. Falha na v0.6.111 (as janelas não existiam).
   Depois "Salvar como Word": python-docx lê o numbering.xml e o LibreOffice mostra as listas. Dados inventados.
   Uso: node scripts/testar-listas-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const par = (i) => p.locator('.dc-texto .dc-p').nth(i);
const pars = () => p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => (x.getAttribute('data-marcador') || '') + '|' + x.textContent));
const noComeco = async (i) => { await par(i).click(); await espera(200); await p.keyboard.press('Home'); await espera(80); };
const escolher = async (de, ate) => { await noComeco(de); for (let k = de; k < ate; k++) await p.keyboard.press('Shift+ArrowDown'); await p.keyboard.press('Shift+End'); await espera(100); };
const menu = async (m, cmd) => { await aba('Página Inicial'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${cmd}"]`); };
const pasta = mkdtempSync(join(tmpdir(), 'listas-'));
const baixarWord = async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `d${Date.now()}.docx`); await d.saveAs(arq); return arq;
};
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
const estiloMarca = (i) => par(i).evaluate((el) => { const s = getComputedStyle(el, '::before'); return { fonte: s.fontFamily, cor: s.color, peso: s.fontWeight, x: s.transform }; });

await p.goto(BASE + '#/docx');
await p.click('[data-novo=docx]');
await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
for (const t of ['Título do POP de teste', 'Coletar a amostra', 'Medir o cloro', 'Anotar o resultado', 'Lavar o frasco', 'Guardar o frasco', 'Primeira parte', 'Subparte um', 'Detalhe da subparte', 'Segunda parte']) { await p.keyboard.type(t); await p.keyboard.press('Enter'); }
await p.keyboard.type('Fim');
await espera(500);

await caso('as três janelas estão nos menus do Word (Marcadores, Numeração, Lista de Vários Níveis) e na busca', async () => {
  await aba('Página Inicial');
  const achar = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); const tem = await p.$(`.rb-lista [data-cmd="${cmd}"]`); await p.keyboard.press('Escape'); await espera(150); return !!tem; };
  const r = [await achar('marcadoresDoc', 'formatar.novoMarcador'), await achar('numeradaDoc', 'formatar.novoFormatoNumero'), await achar('niveisDoc', 'formatar.novaListaNiveis')];
  certo(r.every(Boolean), JSON.stringify(r));
});

await caso('QUANDO escolho Definir Novo Marcador, símbolo ★, fonte Georgia, cor vermelha e centralizado, O APP mostra a prévia e aplica nos itens escolhidos', async () => {
  await escolher(1, 3);
  await menu('marcadoresDoc', 'formatar.novoMarcador');
  await p.waitForSelector('[data-janela-lista="marcador"]');
  await p.click('[data-simbolo="★"]');
  await p.selectOption('[data-campo="fonte"]', 'Georgia');
  await p.selectOption('[data-campo="cor"]', 'FF0000');
  await p.selectOption('[data-campo="jc"]', 'center');
  const previa = await p.$$eval('[data-previa] [data-rotulo]', (xs) => xs.map((x) => x.textContent + '|' + getComputedStyle(x).color));
  await p.click('[data-janela-ok]'); await espera(300);
  const a = (await pars()).slice(1, 4).map((x) => x.split('|')[0]);
  const m = await estiloMarca(1);
  certo(previa.length === 3 && previa.every((x) => x === '★|rgb(255, 0, 0)'), 'prévia ' + JSON.stringify(previa));
  certo(JSON.stringify(a) === '["★","★","★"]', JSON.stringify(a));
  certo(/Georgia/.test(m.fonte) && m.cor === 'rgb(255, 0, 0)' && m.x !== 'none', JSON.stringify(m));
  return 'prévia e folha com ★ vermelho em Georgia';
});

await caso('QUANDO defino o formato de número "Etapa 1:" em romano maiúsculo e negrito, O APP mostra a prévia e aplica (Etapa I:, Etapa II:)', async () => {
  await escolher(4, 5);
  await menu('numeradaDoc', 'formatar.novoFormatoNumero');
  await p.waitForSelector('[data-janela-lista="numero"]');
  await p.selectOption('[data-campo="fmt"]', 'upperRoman');
  await p.fill('[data-campo="antes"]', 'Etapa ');
  await p.fill('[data-campo="depois"]', ':');
  await p.check('[data-campo="negrito"]');
  const previa = await p.$$eval('[data-previa] [data-rotulo]', (xs) => xs.map((x) => x.textContent));
  await p.click('[data-janela-ok]'); await espera(300);
  const a = (await pars()).slice(4, 6).map((x) => x.split('|')[0]);
  const m = await estiloMarca(4);
  certo(JSON.stringify(previa) === '["Etapa I:","Etapa II:","Etapa III:"]', 'prévia ' + JSON.stringify(previa));
  certo(JSON.stringify(a) === '["Etapa I:","Etapa II:"]', JSON.stringify(a));
  certo(Number(m.peso) >= 700, 'negrito ' + m.peso);
});

await caso('QUANDO defino a lista de vários níveis (nível 2 "a)" sem os de cima; nível 3 com os de cima; recuo do nível 2 em 2 cm), O APP mostra a prévia e aplica', async () => {
  await escolher(6, 9);
  await menu('niveisDoc', 'formatar.novaListaNiveis');
  await p.waitForSelector('[data-janela-lista="niveis"]');
  await p.click('[data-nivel="2"]');
  await p.selectOption('[data-campo="fmt"]', 'lowerLetter');
  await p.fill('[data-campo="depois"]', ')');
  await p.uncheck('[data-campo="incluir"]');
  await p.fill('[data-campo="recuo"]', '2');
  await p.click('[data-nivel="3"]');
  const previa = (await p.$$eval('[data-previa] [data-rotulo]', (xs) => xs.map((x) => x.textContent))).slice(0, 3);
  await p.click('[data-janela-ok]'); await espera(300);
  /* Tab desce o nível (como no Word) */
  await noComeco(7); await p.keyboard.press('Tab'); await espera(150);
  await noComeco(8); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await espera(250);
  const a = (await pars()).slice(6, 10).map((x) => x.split('|')[0]);
  const esq = await par(7).evaluate((el) => parseFloat(getComputedStyle(el).paddingLeft));
  /* como no Word: o nível 3 mostra os números dos níveis de cima no estilo de cada um (1.a.1.) */
  certo(JSON.stringify(previa) === '["1.","a)","1.a.1."]', 'prévia ' + JSON.stringify(previa));
  certo(JSON.stringify(a) === '["1.","a)","1.a.1.","2."]', JSON.stringify(a));
  certo(Math.abs(esq - (2 / 2.54) * 96) < 2, 'recuo do nível 2 ' + esq);
  return JSON.stringify(a);
});

await caso('Ctrl+Z depois de aplicar a lista de vários níveis volta como estava (sem lista nos 4 parágrafos), e Ctrl+Y refaz', async () => {
  const antes = (await pars()).slice(6, 10).map((x) => x.split('|')[0]);
  await p.click('.dc-texto'); for (let k = 0; k < 4; k++) { await p.keyboard.press('Control+z'); await espera(120); }
  const meio = (await pars()).slice(6, 10).map((x) => x.split('|')[0]);
  for (let k = 0; k < 4; k++) { await p.keyboard.press('Control+y'); await espera(120); }
  const depois = (await pars()).slice(6, 10).map((x) => x.split('|')[0]);
  certo(antes.filter(Boolean).length === 4, 'antes sem lista: ' + JSON.stringify(antes));
  certo(meio.every((x) => x === ''), 'desfeito: ' + JSON.stringify(meio));
  certo(JSON.stringify(depois) === JSON.stringify(antes), JSON.stringify({ antes, depois }));
});

await caso('SE salvo como Word, o numbering.xml leva o marcador, o "Etapa %1:" e os níveis (python-docx abre; LibreOffice mostra as listas)', async () => {
  const arq = await baixarWord();
  const n = py('import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read("word/numbering.xml").decode())', arq);
  py('import sys,docx;d=docx.Document(sys.argv[1]);print(len(d.paragraphs))', arq);
  certo(/<w:lvlText w:val="★"\/>/.test(n) && /w:ascii="Georgia"/.test(n) && /<w:color w:val="FF0000"\/>/.test(n) && /<w:lvlJc w:val="center"\/>/.test(n), 'marcador');
  certo(/<w:numFmt w:val="upperRoman"\/><w:lvlText w:val="Etapa %1:"\/>/.test(n) && /<w:b\/>/.test(n), 'formato de número');
  certo(/<w:lvl w:ilvl="1"><w:start w:val="1"\/><w:numFmt w:val="lowerLetter"\/><w:lvlText w:val="%2\)"\/>/.test(n) && /<w:ind w:left="1134"/.test(n), 'níveis');
  /* o PDF do LibreOffice (o texto puro dele troca qualquer marcador por •) */
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = py('import sys,pypdf;print(pypdf.PdfReader(sys.argv[1]).pages[0].extract_text())', arq.replace(/\.docx$/, '.pdf'));
  certo(/★\s*Coletar a amostra/.test(txt) && /Etapa I:\s*Lavar o frasco/.test(txt) && /Etapa II:\s*Guardar/.test(txt) && /a\)\s*Subparte um/.test(txt) && /1\.a\.1\.\s*Detalhe/.test(txt), txt.slice(0, 400));
  if (process.env.PRINT_FOLHA) { await aba('Página Inicial'); await p.locator('.dc-folha').first().screenshot({ path: process.env.PRINT_FOLHA }); }
  return 'LibreOffice: ★, Etapa I:, a), 1.a.1.';
});

await caso('a janela abre com a lista do cursor (Novo Formato de Número num item "Etapa I:" mostra Etapa e romano)', async () => {
  await noComeco(4);
  await menu('numeradaDoc', 'formatar.novoFormatoNumero');
  await p.waitForSelector('[data-janela-lista="numero"]');
  const v = [await p.inputValue('[data-campo="antes"]'), await p.inputValue('[data-campo="fmt"]'), await p.inputValue('[data-campo="depois"]')];
  await p.click('.janela button:has-text("Cancelar")'); await espera(200);
  certo(JSON.stringify(v) === '["Etapa ","upperRoman",":"]', JSON.stringify(v));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: a janela não aplica a lista', async () => {
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const antes = await q.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => x.getAttribute('data-marcador') || ''));
  let abriu = false, item = null;
  try {
    await q.locator('.dc-texto .dc-p').nth(10).click({ timeout: 3000 });
    await q.click('.tab:has-text("Página Inicial")', { timeout: 3000 }); await q.click('.ribbon [data-menu-faixa="marcadoresDoc"]', { timeout: 3000 });
    item = await q.$('.rb-lista [data-cmd="formatar.novoMarcador"]');
  } catch { /* a tela só para ler não deixa chegar no menu */ }
  if (item) { await item.click().catch(() => {}); await q.waitForTimeout(300); abriu = !!(await q.$('[data-janela-lista]')); }
  if (abriu) { await q.click('[data-simbolo="◆"]'); await q.click('[data-janela-ok]'); await q.waitForTimeout(300); }
  const depois = await q.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => x.getAttribute('data-marcador') || ''));
  await q.close();
  certo(JSON.stringify(depois) === JSON.stringify(antes), 'mudou só para ler: ' + JSON.stringify(depois));
  return abriu ? 'a janela abriu e o OK não mudou nada' : 'o comando ficou barrado';
});

await caso('celular 390 px: as três janelas cabem na largura e o OK fica à vista', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  const medidas = [];
  for (const cmd of ['formatar.novoMarcador', 'formatar.novoFormatoNumero', 'formatar.novaListaNiveis']) {
    await q.keyboard.press('Alt+q').catch(() => {});
    await q.evaluate((id) => window.dispatchEvent(new CustomEvent('vertice:teste-comando', { detail: id })), cmd);
    await q.evaluate(() => {});
    const aberta = await q.$('[data-janela-lista]');
    if (!aberta) { const i = await q.waitForSelector('.paleta input, [data-paleta] input'); await i.fill(cmd === 'formatar.novoMarcador' ? 'Definir Novo Marcador' : cmd === 'formatar.novoFormatoNumero' ? 'Definir Novo Formato' : 'Definir Nova Lista'); await q.keyboard.press('Enter'); }
    await q.waitForSelector('[data-janela-lista]');
    medidas.push(await q.evaluate(() => { const j = document.querySelector('.janela').getBoundingClientRect(), b = document.querySelector('[data-janela-ok]').getBoundingClientRect(); return { larg: Math.round(j.width), dentro: j.right <= innerWidth + 1, ok: b.bottom <= innerHeight + 1 && b.height >= 40, rola: document.documentElement.scrollWidth <= innerWidth }; }));
    await q.click('.janela button:has-text("Cancelar")'); await q.waitForTimeout(250);
  }
  await c.close();
  certo(medidas.every((m) => m.dentro && m.ok && m.rola), JSON.stringify(medidas));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências das janelas de listas passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
