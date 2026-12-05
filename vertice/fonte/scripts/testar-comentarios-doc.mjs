/* Vértice Docs v0.6.144 (0.7.5a): Revisão › Comentários, como no Word (W159, W289 a W297): Novo Comentário (o escolhido ou a palavra
   do cursor), balão na margem direita na altura do texto, Publicar, Responder, Resolver e Reabrir, Editar, Excluir (o escolhido,
   os resolvidos, todos), Anterior e Próximo, Mostrar Comentários, o .docx do Word (comments.xml, commentsExtended.xml e as marcas;
   o LibreOffice lê as anotações), abrir um .docx com comentários, a proteção "Comentários" e o painel do celular.
   Falha na v0.6.143. Uso: node scripts/testar-comentarios-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; try { localStorage.setItem('efcdocs-desenvolvedor', '1'); localStorage.setItem('efcdocs.autor', 'Carla Dias'); } catch { /* */ } });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'comentarios-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `c${Date.now()}.docx`); await d.saveAs(arq); await aba('Revisão'); return arq;
}
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const baloes = () => p.$$eval('[data-com-balao]', (l) => l.map((b) => ({ id: b.getAttribute('data-com-balao'), on: b.classList.contains('on'), feito: b.classList.contains('feito'), txt: (b.querySelector('.dc-bal-txt') || {}).textContent || '', resp: b.querySelectorAll('[data-com-resposta]').length })));
const aguardar = async (f, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await f()) return true; await espera(150); } return false; };
/* escolhe a palavra w no texto do documento (duplo clique) */
async function escolherPalavra(w) {
  const r = await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const q = g.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; } } return null; }, w);
  if (!r) throw new Error('não achei a palavra ' + w);
  await p.mouse.dblclick(r.x, r.y); await espera(200); return r;
}
async function publicar(texto) { await p.waitForSelector('[data-com-texto]'); await p.fill('[data-com-balao] [data-com-texto]', texto); await p.click('[data-com-balao] [data-com-publicar]'); await espera(500); }

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Registro de coleta da amostra de água tratada.'); await p.keyboard.press('Enter');
await p.keyboard.type('Responsável pela análise: técnico do laboratório.'); await p.keyboard.press('Enter');
await p.keyboard.type('Observação final sobre o cloro residual.'); await espera(500);

await caso('a aba Revisão tem Comentários (Novo Comentário, Excluir, Anterior, Próximo, Mostrar Comentários) e o Inserir tem Comentário', async () => {
  await aba('Inserir'); const ins = !!(await p.$('.ribbon [data-cmd="editar.comentar"]'));
  await aba('Revisão');
  const tem = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  const quer = ['editar.comentar', 'revisao.excluirComentario', 'revisao.comentarioAnterior', 'revisao.comentarioProximo', 'revisao.mostrarComentarios'];
  const emBreve = await p.$$eval('.ribbon [data-cmd="editar.comentar"]', (l) => l.some((b) => b.disabled || b.getAttribute('aria-disabled') === 'true' || /em breve/i.test(b.title || '')));
  certo(ins && quer.every((q) => tem.includes(q)) && !emBreve, JSON.stringify({ ins, falta: quer.filter((q) => !tem.includes(q)), emBreve }));
});

await caso('Novo Comentário no texto escolhido: balão na margem direita com a caixa de escrever; Publicar mostra o texto e o autor; o trecho fica marcado', async () => {
  await escolherPalavra('coleta'); await botao('editar.comentar');
  await publicar('Conferir a hora da coleta.');
  const b = await baloes(), marca = await p.$$eval('.dc-texto .dc-com', (l) => l.map((x) => x.textContent).join(''));
  const autor = await p.$eval('[data-com-balao] .dc-bal-nomes b', (e) => e.textContent);
  certo(b.length === 1 && b[0].txt === 'Conferir a hora da coleta.' && marca === 'coleta' && autor === 'Carla Dias', JSON.stringify({ b, marca, autor }));
});

await caso('o balão fica à direita da folha, na altura da linha comentada', async () => {
  const f = await p.$eval('.dc-folha', (e) => e.getBoundingClientRect().right), bal = await p.$eval('[data-com-balao]', (e) => e.getBoundingClientRect());
  const linha = await p.$eval('.dc-texto .dc-com', (e) => e.getBoundingClientRect().top);
  certo(bal.left > f && Math.abs(bal.top - linha) < 40, JSON.stringify({ folhaDir: f, bal: [bal.left, bal.top], linha }));
});

await caso('sem nada escolhido, Novo Comentário comenta a palavra do cursor (como no Word)', async () => {
  const r = await escolherPalavra('cloro'); await espera(700); await p.mouse.click(r.x, r.y); await espera(200);
  await botao('editar.comentar'); await publicar('Valor dentro do limite?');
  const marcas = await p.$$eval('.dc-texto .dc-com', (l) => l.map((x) => x.textContent));
  certo(marcas.includes('cloro') && (await baloes()).length === 2, JSON.stringify(marcas));
});

await caso('Responder: a resposta aparece no balão, com o nome', async () => {
  const id = (await baloes())[0].id;
  await p.click(`[data-com-balao="${id}"] .dc-bal-txt`); await espera(200);
  await p.fill(`[data-com-balao="${id}"] [data-com-texto]`, 'Foi às 8h10.'); await p.click(`[data-com-balao="${id}"] [data-com-publicar]`); await espera(500);
  const b = (await baloes()).find((x) => x.id === id), txt = await p.$eval(`[data-com-balao="${id}"] [data-com-resposta]`, (e) => e.textContent);
  certo(b.resp === 1 && /Foi às 8h10\./.test(txt) && /Carla Dias/.test(txt), JSON.stringify({ b, txt }));
});

await caso('Resolver marca a conversa como resolvida (o trecho fica cinza); Reabrir volta', async () => {
  const id = (await baloes())[0].id;
  await p.click(`[data-com-balao="${id}"] [data-com-resolver]`); await espera(400);
  const r1 = (await baloes()).find((x) => x.id === id), cinza = await p.$$eval('.dc-texto .dc-com-feito', (l) => l.length);
  await p.click(`[data-com-balao="${id}"] [data-com-reabrir]`); await espera(400);
  const r2 = (await baloes()).find((x) => x.id === id);
  certo(r1.feito && cinza >= 1 && !r2.feito, JSON.stringify({ r1, cinza, r2 }));
});

await caso('Editar (lápis) troca o texto do comentário', async () => {
  const id = (await baloes())[1].id;
  await p.click(`[data-com-balao="${id}"] .dc-bal-txt`); await espera(150);
  await p.click(`[data-com-balao="${id}"] [data-com-editar]`);
  await p.fill(`[data-com-balao="${id}"] [data-com-texto]`, 'Valor de 0,8 mg/L, dentro do limite.'); await p.click(`[data-com-balao="${id}"] [data-com-publicar]`); await espera(400);
  const b = (await baloes()).find((x) => x.id === id);
  certo(b.txt === 'Valor de 0,8 mg/L, dentro do limite.', JSON.stringify(b));
});

await caso('Anterior e Próximo andam pelos comentários (o balão acende e o trecho fica escolhido)', async () => {
  const rg = await escolherPalavra('Registro'); await espera(700); await p.mouse.click(rg.x, rg.y); await espera(200);
  await botao('revisao.comentarioProximo'); await espera(300);
  const a = (await baloes()).find((x) => x.on), s1 = await p.$$eval('.dc-texto .dc-com-ativo', (l) => l.map((x) => x.textContent).join(''));
  await botao('revisao.comentarioProximo'); await espera(300);
  const b = (await baloes()).find((x) => x.on);
  await botao('revisao.comentarioAnterior'); await espera(300);
  const c = (await baloes()).find((x) => x.on);
  certo(a && b && c && a.id !== b.id && c.id === a.id && s1 === 'coleta', JSON.stringify({ a, b, c, s1 }));
});

await caso('S1 (aprovada): uma linha tracejada liga o balão escolhido ao trecho comentado, e só o escolhido tem linha', async () => {
  const linhas = await p.$$('[data-bal-liga]');
  const r = await p.evaluate(() => {
    const path = document.querySelector('[data-bal-liga] path'), b = path.getBoundingClientRect();
    const bal = document.querySelector('[data-com-balao].on').getBoundingClientRect(), t = document.querySelector('.dc-texto .dc-com-ativo').getBoundingClientRect(), folhaDir = document.querySelector('.dc-folha').getBoundingClientRect().right;
    return { dash: getComputedStyle(path).strokeDasharray, esq: b.left, dir: b.right, folhaDir, textoDir: t.right, balEsq: bal.left, balTop: bal.top, balBase: bal.bottom, yTexto: t.top, bTop: b.top, bBase: b.bottom };
  });
  certo(linhas.length === 1 && r.dash !== 'none', JSON.stringify({ n: linhas.length, ...r }));
  certo(r.esq >= r.folhaDir - 60 && r.esq < r.folhaDir && Math.abs(r.dir - r.balEsq) < 3, 'a linha não vai da margem da folha ao balão: ' + JSON.stringify(r));
  certo(r.bTop >= Math.min(r.yTexto, r.balTop) - 3 && r.bBase <= Math.max(r.yTexto + 24, r.balBase) + 3, 'a linha sai do lugar: ' + JSON.stringify(r));
});

await caso('Mostrar Comentários esconde e mostra os balões (o botão fica aceso quando mostra)', async () => {
  await botao('revisao.mostrarComentarios'); await espera(300);
  const fora = (await baloes()).length, aceso1 = await p.$eval('.ribbon [data-cmd="revisao.mostrarComentarios"]', (b) => b.getAttribute('aria-pressed'));
  await botao('revisao.mostrarComentarios'); await espera(300);
  const volta = (await baloes()).length, aceso2 = await p.$eval('.ribbon [data-cmd="revisao.mostrarComentarios"]', (b) => b.getAttribute('aria-pressed'));
  certo(fora === 0 && volta === 2 && aceso1 !== 'true' && aceso2 === 'true', JSON.stringify({ fora, volta, aceso1, aceso2 }));
});

let arq;
await caso('Salvar como Word: comments.xml (autor, texto), commentsExtended (resposta ligada) e as três marcas no texto', async () => {
  arq = await salvarWord();
  const c = xmlDe(arq, 'word/comments.xml'), e = xmlDe(arq, 'word/commentsExtended.xml'), d = xmlDe(arq, 'word/document.xml'), ct = xmlDe(arq, '[Content_Types].xml');
  const n = (c.match(/<w:comment /g) || []).length;
  const marcas = ['commentRangeStart', 'commentRangeEnd', 'commentReference'].every((t) => (d.match(new RegExp('<w:' + t + '\\b', 'g')) || []).length === 3);
  certo(n === 3 && /w:author="Carla Dias"/.test(c) && /Foi às 8h10\./.test(c) && /w15:paraIdParent=/.test(e) && marcas && /comments\+xml/.test(ct), JSON.stringify({ n, marcas, ext: e.slice(0, 200) }));
});

await caso('o LibreOffice abre o Word salvo e acha as 3 anotações (com a resposta) e os textos', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'odt', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const odt = arq.replace(/\.docx$/, '.odt');
  const cont = py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('content.xml').decode('utf8'))`, odt);
  const n = (cont.match(/<office:annotation[ >]/g) || []).length;
  certo(n === 3 && /Conferir a hora da coleta\./.test(cont) && /dentro do limite/.test(cont), JSON.stringify({ n }));
  void readFileSync;
});

await caso('abrir o Word salvo (Arquivo › Abrir): os balões voltam com a resposta', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1500);
  await p.waitForSelector('[data-com-balao]', { timeout: 8000 });
  const b = await baloes();
  certo(b.length === 2 && b.some((x) => x.resp === 1), JSON.stringify(b));
});

await caso('Excluir apaga o comentário escolhido (com as respostas); Excluir Todos apaga o resto', async () => {
  await aba('Revisão');
  const id = (await baloes())[0].id;
  await p.click(`[data-com-balao="${id}"] .dc-bal-txt`); await espera(150);
  await botao('revisao.excluirComentario'); await espera(400);
  const um = await baloes();
  await p.click('.ribbon [data-menu-faixa="excluirComDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.excluirTodos"]');
  await espera(400);
  const zero = await baloes(), marcas = await p.$$eval('.dc-texto .dc-com', (l) => l.length);
  certo(um.length === 1 && um[0].id !== id && zero.length === 0 && marcas === 0, JSON.stringify({ um, zero, marcas }));
});

await caso('documento protegido em "Comentários": o texto não muda, mas Novo Comentário funciona', async () => {
  await aba('Desenvolvedor'); await p.click('.ribbon [data-cmd="dev.restringir"]'); await p.waitForSelector('[data-janela-restringir]');
  await p.selectOption('[data-campo="edit"]', 'comments'); await p.click('[data-janela-ok]');
  await aguardar(() => p.evaluate(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false'));
  const antes = await p.$eval('.dc-texto', (e) => e.innerText);
  await p.click('.dc-texto .dc-p'); await p.keyboard.type('XYZ'); await espera(300);
  await escolherPalavra('amostra'); await aba('Revisão'); await botao('editar.comentar');
  await publicar('Comentário com o documento protegido.');
  const depois = await p.$eval('.dc-texto', (e) => e.innerText), b = await baloes();
  certo(antes === depois && b.length === 1 && b[0].txt === 'Comentário com o documento protegido.', JSON.stringify({ mudou: antes !== depois, b }));
});

await caso('no celular (390 px), os comentários ficam num painel embaixo, com Anterior e Próximo', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage();
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]').catch(() => null);
  await q.waitForSelector('.dc-texto', { timeout: 15000 });
  const [fc] = await Promise.all([q.waitForEvent('filechooser'), q.evaluate(() => document.querySelector('[data-word-arquivo-doc]').click())]);
  await fc.setFiles(arq); await q.waitForTimeout(2000);
  const painel = await q.$('[data-painel-comentarios].dc-coms-cel'), r = painel ? await painel.boundingBox() : null, n = await q.$$eval('[data-com-balao]', (l) => l.length);
  await q.screenshot({ path: join(pasta, 'cel.png') });
  /* S1 da v0.6.147 (aprovada): com o painel embaixo, o contêiner dos avisos fica em cima da tela e não cobre os botões do painel */
  const av = await q.$eval('.toasts', (e) => { const x = getComputedStyle(e); return { top: x.top, bottom: x.bottom, y: e.getBoundingClientRect().top }; });
  await c.close();
  certo(painel && r.y + r.height > 700 && n === 2, JSON.stringify({ r, n }));
  certo(av.y < 200, 'o aviso ficou embaixo, sobre o painel: ' + JSON.stringify(av));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
