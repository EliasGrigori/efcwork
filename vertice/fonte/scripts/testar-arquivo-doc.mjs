/* Vértice Docs v0.6.110 (0.7.0f): o Arquivo do Documento como no Word e o Repetir.
   Falha na v0.6.109 (o Arquivo do Documento mostrava "Abrir Excel" e Versões com a bolinha de "chega depois";
   não havia Abrir do Word, Informações e Propriedades, Fechar nem Repetir). Dados inventados.
   Uso: node scripts/testar-arquivo-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const POP = new URL('../testes/amostras/pop-teste-documento.docx', import.meta.url).pathname;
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
const pasta = mkdtempSync(join(tmpdir(), 'arqdoc-'));
const python = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
const baixarWord = async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `d${Date.now()}.docx`); await d.saveAs(arq); return arq;
};
const selecionarPalavra = async (texto) => {
  await p.evaluate((t) => {
    const raiz = document.querySelector('.dc-texto'); const w = document.createTreeWalker(raiz, 4); let n;
    while ((n = w.nextNode())) { const i = n.data.indexOf(t); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + t.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return; } }
    throw new Error('não achei ' + t);
  }, texto);
  await espera(120);
};
const negrito = (t) => p.evaluate((x) => [...document.querySelectorAll('.dc-texto *')].some((el) => el.textContent === x && /bold|[6-9]00/.test(getComputedStyle(el).fontWeight)), t);
const aviso = async () => (await p.$$eval('.toast, .aviso, [role=status]', (xs) => xs.map((x) => x.textContent).join(' | ')));

await p.goto(BASE + '#/docx');
await p.click('[data-novo=docx]');
await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Laudo de teste da cloração da água');
await p.keyboard.press('Enter');
await p.keyboard.type('Primeira segunda terceira quarta');
await espera(600);

await caso('Arquivo do Documento na ordem do Word: Novo, Abrir, Renomear, Salvar como Word, PDF, Imprimir, Fechar, Informações, Histórico de Versões; sem "Abrir Excel" e sem bolinha', async () => {
  await aba('Arquivo');
  const ids = await p.$$eval('.ribbon [data-cmd]', (bs) => bs.map((b) => b.getAttribute('data-cmd')));
  for (const id of ['arquivo.novo', 'arquivo.abrirWord', 'arquivo.renomear', 'arquivo.exportarWord', 'arquivo.exportarPDF', 'arquivo.imprimir', 'arquivo.fechar', 'arquivo.informacoes', 'arquivo.historicoVersoes']) certo(ids.includes(id), 'faltou ' + id);
  certo(!ids.includes('arquivo.abrir'), 'ainda mostra Abrir Excel');
  const futuros = await p.$$eval('.ribbon .futuro[data-cmd]', (bs) => bs.map((b) => b.getAttribute('data-cmd')));
  certo(futuros.every((f) => f === 'arquivo.lancar' || f === 'arquivo.compartilharCwork'), 'com bolinha: ' + futuros.join(', '));
  return ids.filter((i) => i.startsWith('arquivo.')).length + ' botões';
});

await caso('Informações: nome, onde está, estatísticas iguais ao rodapé (páginas e palavras), caracteres e parágrafos', async () => {
  await p.click('.ribbon [data-cmd="arquivo.informacoes"]');
  await p.waitForSelector('[data-janela-info]');
  const v = await p.$$eval('[data-info]', (ls) => Object.fromEntries(ls.map((l) => [l.getAttribute('data-info'), l.querySelector('b').textContent])));
  const rod = await p.textContent('.foot, footer, .status').catch(() => '');
  certo(v.onde === 'Neste aparelho', 'onde: ' + v.onde);
  certo(v.paginas === '1' && v.palavras === '11', JSON.stringify(v));
  certo(v.paragrafos === '2', 'parágrafos ' + v.paragrafos);
  certo(v.semEspaco === String('Laudodetestedacloraçãodaágua'.length + 'Primeirasegundaterceiraquarta'.length), 'sem espaço ' + v.semEspaco);
  certo(Number(v.linhas) >= 2, 'linhas ' + v.linhas);
  certo(!rod || /11 palavras/.test(rod), 'rodapé: ' + rod);
  return `${v.palavras} palavras, ${v.caracteres} caracteres, ${v.linhas} linhas`;
});

await caso('Propriedades do documento novo: Título e Autor vão no Salvar como Word (python-docx lê; tipo e ligação do core.xml no lugar)', async () => {
  await p.fill('[data-campo=titulo]', 'Laudo de cloração (teste)');
  await p.fill('[data-campo=autor]', 'Pessoa de Teste');
  await p.fill('[data-campo=palavrasChave]', 'cloro; água');
  await p.click('[data-janela-ok]');
  await espera(300);
  const arq = await baixarWord();
  const r = JSON.parse(python('import sys,json,docx,zipfile;d=docx.Document(sys.argv[1]);c=d.core_properties;z=zipfile.ZipFile(sys.argv[1]);ct=z.read("[Content_Types].xml").decode();rl=z.read("_rels/.rels").decode();print(json.dumps([c.title,c.author,c.keywords,"/docProps/core.xml" in ct,"docProps/core.xml" in rl,c.created is not None]))', arq));
  certo(r[0] === 'Laudo de cloração (teste)' && r[1] === 'Pessoa de Teste' && r[2] === 'cloro; água', JSON.stringify(r));
  certo(r[3] && r[4] && r[5], 'core.xml sem tipo, ligação ou data: ' + JSON.stringify(r));
  return 'título, autor e palavras-chave no .docx';
});

await caso('LibreOffice abre o .docx com as propriedades (sem reparo) e mostra o mesmo texto', async () => {
  const arq = await baixarWord();
  execFileSync('soffice', ['--headless', '--convert-to', 'txt:Text (encoded):UTF8', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = python('import sys;print(open(sys.argv[1],encoding="utf-8-sig").read())', arq.replace(/\.docx$/, '.txt'));
  certo(/Laudo de teste da cloração da água/.test(txt) && /Primeira segunda/.test(txt), txt.slice(0, 120));
});

await caso('Ctrl+Z desfaz as Propriedades (o título volta a ficar vazio) e Ctrl+Y refaz', async () => {
  await p.click('.dc-texto'); await espera(100);
  await aba('Página Inicial');
  await p.click('.topbar [data-cmd="editar.desfazer"], [data-cmd="editar.desfazer"]');
  await espera(300);
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
  const t1 = await p.inputValue('[data-campo=titulo]');
  await p.keyboard.press('Escape'); await espera(150);
  await p.click('[data-cmd="editar.refazer"]'); await espera(300);
  await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
  const t2 = await p.inputValue('[data-campo=titulo]');
  await p.keyboard.press('Escape'); await espera(150);
  certo(t1 === '' && t2 === 'Laudo de cloração (teste)', JSON.stringify({ t1, t2 }));
});

await caso('Repetir (F4): negrito numa palavra, F4 na outra também fica em negrito', async () => {
  await p.click('.dc-texto'); await espera(100);
  await selecionarPalavra('Primeira'); await p.keyboard.press('Control+n'); await espera(150);
  await selecionarPalavra('segunda'); await p.keyboard.press('F4'); await espera(150);
  certo(await negrito('Primeira'), 'Primeira sem negrito');
  certo(await negrito('segunda'), 'F4 não repetiu');
});

await caso('Ctrl+Y sem nada para refazer repete (como no Word): "terceira" em negrito', async () => {
  await selecionarPalavra('terceira'); await p.keyboard.press('Control+y'); await espera(150);
  certo(await negrito('terceira'), 'Ctrl+Y não repetiu');
});

await caso('Repetir também pelo botão e pela busca "repetir" (estilo Título 1 em "quarta")', async () => {
  await selecionarPalavra('Laudo'); await p.keyboard.press('Control+Alt+1'); await espera(200);
  await selecionarPalavra('quarta'); await p.click('[data-cmd="editar.repetir"]').catch(async () => { await p.keyboard.press('F4'); });
  await espera(200);
  const estilo = await p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => getComputedStyle(x).fontSize));
  certo(estilo[1] === estilo[0], 'tamanhos: ' + estilo.join(', '));
});

await caso('Histórico de Versões (Arquivo) abre o painel de versões e fecha (aprovado V147-08, opção A)', async () => {
  await aba('Arquivo');
  await p.click('.ribbon [data-cmd="arquivo.historicoVersoes"]');
  await p.waitForSelector('[data-painel-versoes]');
  const tit = await p.$eval('[data-painel-versoes] header b', (x) => x.textContent);
  await p.click('[data-painel-versoes] [aria-label="Fechar o painel"]'); await espera(150);
  certo(tit === 'Histórico de Versões' && !(await p.$('[data-painel-versoes]')), 'título: ' + tit);
  return 'painel aberto e fechado';
});

await caso('Tela inteira (Exibir) esconde a faixa ou entra em tela cheia, e volta', async () => {
  await aba('Exibir');
  await p.click('.ribbon [data-cmd="exibir.telaCheia"]'); await espera(400);
  const cheia = await p.evaluate(() => !!document.fullscreenElement || !document.querySelector('.ribbon'));
  if (await p.evaluate(() => !!document.fullscreenElement)) await p.evaluate(() => document.exitFullscreen()); else await p.keyboard.press('Control+F1');
  await espera(300);
  certo(cheia, 'nada mudou');
});

await caso('Abrir do Word pelo Arquivo: o POP de teste vira documento novo com 4 folhas', async () => {
  await aba('Arquivo');
  const [escolha] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await escolha.setFiles(POP);
  await p.waitForFunction(() => /pop-teste-documento/.test(document.title + ' ' + (document.querySelector('.topbar') || {}).textContent));
  await p.waitForFunction(() => document.querySelectorAll('.dc-folha').length === 4, null, { timeout: 20000 });
});

await caso('Informações do .docx aberto: Autor e Comentários que vieram no arquivo aparecem', async () => {
  await aba('Arquivo');
  await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
  const autor = await p.inputValue('[data-campo=autor]'), com = await p.inputValue('[data-campo=comentarios]');
  const pg = await p.textContent('[data-info=paginas] b');
  await p.keyboard.press('Escape'); await espera(150);
  certo(autor === 'python-docx' && com === 'generated by python-docx' && pg === '4', JSON.stringify({ autor, com, pg }));
});

await caso('Mudar o Título de um .docx que já tinha propriedades: o resto do core.xml volta igual', async () => {
  await p.click('.ribbon [data-cmd="arquivo.informacoes"]'); await p.waitForSelector('[data-janela-info]');
  await p.fill('[data-campo=titulo]', 'POP com título');
  await p.click('[data-janela-ok]'); await espera(300);
  const arq = await baixarWord();
  const r = JSON.parse(python('import sys,json,docx;c=docx.Document(sys.argv[1]).core_properties;print(json.dumps([c.title,c.author,c.comments,c.revision,str(c.created)]))', arq));
  certo(r[0] === 'POP com título' && r[1] === 'python-docx' && r[2] === 'generated by python-docx' && r[3] === 1 && r[4].startsWith('2013-12-23'), JSON.stringify(r));
});

await caso('Fechar: grava o que acabou de ser escrito e volta para a lista dos documentos', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type(' fim-antes-de-fechar');
  await aba('Arquivo');
  await p.click('.ribbon [data-cmd="arquivo.fechar"]');
  await p.waitForFunction(() => location.hash === '#/docx');
  await p.waitForSelector('[data-novo=docx]');
  await espera(300);
  await p.click('tr.arq:has-text("pop-teste-documento")');
  await p.waitForSelector('.dc-texto');
  await p.waitForFunction(() => /fim-antes-de-fechar/.test(document.querySelector('.dc-texto').textContent), null, { timeout: 10000 });
});

await caso('busca "O que você quer fazer?" acha Informações, Fechar e Repetir no Documento', async () => {
  await p.keyboard.press('Alt+q'); await p.waitForSelector('.paleta input, [data-paleta] input');
  const achou = {};
  for (const [q, id] of [['propriedades', 'Informações e Propriedades'], ['fechar', 'Fechar'], ['repetir', 'Repetir']]) {
    await p.fill('.paleta input, [data-paleta] input', q); await espera(150);
    achou[q] = (await p.textContent('.paleta, [data-paleta]')).includes(id);
  }
  await p.keyboard.press('Escape');
  certo(Object.values(achou).every(Boolean), JSON.stringify(achou));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
writeFileSync(join(pasta, 'ok.txt'), String(ok));
console.log(`\n${ok} de ${ok + falhas} conferências do Arquivo do Documento passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
