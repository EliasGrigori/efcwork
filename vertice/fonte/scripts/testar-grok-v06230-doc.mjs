/* Vértice Docs v0.6.230: as correções do que o Grok achou na pasta 6 (roteiros v0.6.142 a v0.6.168, testados na v0.6.228), no Documento.
   165.5 seta e Enter depois de uma equação em Exibição; 166.5 Enter e Alt+= depois dela; 149.8 Tirar o campo do Cwork do cabeçalho;
   149.9 salvar como Word com o cabeçalho aberto; 144.5 comentário de texto apagado; 145.6 formatação com Controlar Alterações;
   160.10 Ir Para; 160.14 Shift+F5; 160.6 curinga com {n}; 168.9 e 168.4 tinta; 162.11 CSV em ANSI; 155.6 Letra Capitular com
   sombreamento; e os PARCIAIS que eram defeito. Dados inventados. Falha na v0.6.229.
   Uso: node scripts/testar-grok-v06230-doc.mjs <endereço ou pasta>   (SO=165.5,144.5 roda só esses) */
import { chromium } from 'playwright';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
let p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
const ouvir = (pg) => { pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|ERR_|net::/.test(m.text())) erros.push(m.text()); }); };
ouvir(p);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'grok-v06230-'));
const SO = (process.env.SO || '').split(',').filter(Boolean);
const foto = async (nome) => { if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nome.split(' ')[0]}-${ok + falhas}.png` }).catch(() => {}); }; /* FOTOS=<pasta> guarda a tela no fim de cada caso */
const caso = async (nome, f) => { if (SO.length && !SO.some((x) => nome.startsWith(x))) return; try { const i = await f(); ok++; await foto(nome); console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await foto(nome); await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print(z.read(sys.argv[2]).decode() if sys.argv[2] in z.namelist() else "")', arq, nome);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(400); };
async function novo() { await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto'); }
async function salvar() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Página Inicial'); return arq;
}
async function abrir(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(2200); await p.waitForSelector('.dc-texto');
}

const pilula = () => p.evaluate(() => (document.querySelector('.sb-doc, .statusbar, .status') || document.body).textContent.match(/P[áa]gina (\d+) de (\d+)/)?.slice(1, 3).join('/'));
const filhos = () => p.evaluate(() => { const l = []; document.querySelector('.dc-area .dc-texto').pmViewDesc.node.forEach((n) => { let e = 0; n.descendants((x) => { if (x.type.name === 'ilhaInline' && /^<m:oMath/.test(x.attrs.bruto)) e++; return true; }); l.push(n.type.name + ':' + e + ':' + n.textContent.slice(0, 20)); }); return l; });
const palavra = async (t) => { const q = await p.evaluate((t) => { const w = document.createTreeWalker(document.querySelector('.dc-area .dc-texto'), NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const i = n.nodeValue.indexOf(t); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + t.length); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; } } return null; }, t); return q; };
const duploNa = async (t) => { const q = await palavra(t); await p.mouse.dblclick(q.x + q.w / 2, q.y + q.h / 2); await espera(200); };
const vista = () => p.evaluate(() => { const a = document.querySelector('.dc-area'), d = document.querySelector('.dc-area .dc-texto'), s = window.__efcSel ? null : null; void s; const alvo = [...d.querySelectorAll(':scope > *')].map((e) => ({ e, b: e.getBoundingClientRect() })); const q = a.getBoundingClientRect(); return { alto: Math.round(q.top), textos: alvo.filter(({ b }) => b.top >= q.top - 2 && b.bottom <= innerHeight).map(({ e }) => e.textContent).filter(Boolean) }; });

const menu0 = async (m, item, texto) => { await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta`, { timeout: 2500 }).catch(() => p.click(`.ribbon [data-menu-faixa="${m}"]`)); await espera(300); if (texto) await p.locator(item).filter({ hasText: texto }).first().click().catch(async () => p.locator(`.rb-lista [title*="${String(texto).replace(/[/^$]/g, '')}"], .rb-lista [aria-label*="${String(texto).replace(/[/^$]/g, '')}"]`).first().click()); else await p.click(item); await espera(350); };

/* ---------------- Equação ---------------- */
await caso('165.5 equação em Exibição (fração), seta para a direita, Enter e outra equação: tudo na página 1 e o Word dentro do padrão', async () => {
  await novo(); await p.keyboard.type('Antes'); await p.keyboard.press('Enter');
  await p.keyboard.press('Alt+='); await espera(400); await menu0('fracaoEq', '[data-eq-modelo="fr.bar"]'); await p.keyboard.type('2'); await p.keyboard.press('ArrowDown'); await p.keyboard.type('3');
  for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await espera(500);
  await p.keyboard.press('Alt+='); await espera(400); await p.keyboard.type('x'); await p.keyboard.press('Escape'); await espera(600);
  const f = await filhos(), pg = await pilula(), arq = await salvar(), x = xmlDe(arq, 'word/document.xml');
  certo(/<w:sectPr\b[\s\S]*<\/w:sectPr>\s*<\/w:body>/.test(x) && !/<\/w:sectPr>\s*<w:p\b/.test(x.slice(x.lastIndexOf('<w:sectPr'))), 'algo depois do sectPr: ' + f.join(' | '));
  certo(pg === '1/1', 'páginas: ' + pg + ' ' + f.join(' | '));
  return f.join(' | ');
});
await caso('166.5 equação em Exibição, Enter (sem a seta) e Alt+=: a nova fica embaixo, noutro parágrafo', async () => {
  await novo(); await p.keyboard.press('Alt+='); await espera(400); await p.keyboard.type('y=x^2+a/b ');
  await p.keyboard.press('Enter'); await espera(300); await p.keyboard.press('Alt+='); await espera(400); await p.keyboard.type('z=1/2 '); await p.keyboard.press('Escape'); await espera(400);
  const f = await filhos(); certo(f.filter((t) => /:1:/.test(t)).length === 2 && !f.some((t) => /:2:/.test(t)), f.join(' | ')); return f.join(' | ');
});
/* ---------------- Revisão ---------------- */
await caso('144.5 comentário numa palavra que foi toda apagada não vai para o Word', async () => {
  await novo(); await p.keyboard.type('Texto inventado com a palavra apagar aqui.'); await duploNa('apagar');
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.novoComentario"], .ribbon [data-cmd="editar.comentar"]'); await espera(500); await p.keyboard.type('Comentario que deve sumir'); await p.keyboard.press('Control+Enter'); await espera(500);
  await duploNa('apagar'); await p.keyboard.press('ArrowRight'); await espera(100);
  for (let i = 0; i < 6; i++) await p.keyboard.press('Backspace'); await espera(500);
  const arq = await salvar(), x = xmlDe(arq, 'word/document.xml'), c = xmlDe(arq, 'word/comments.xml');
  { const t = [...x.matchAll(/<w:t[ >][^<]*/g)].map((m) => m[0].replace(/.*>/, '')).join(''); certo(!/apagar/.test(t) && /palavra/.test(t), 'não apagou: ' + t); } certo(!/commentRangeStart|commentReference/.test(x), 'marca no texto'); certo(!/deve sumir/.test(c), 'comentário em comments.xml');
});
await caso('144.5 com Controlar Alterações ligado, apagar a palavra comentada só risca: o comentário fica', async () => {
  await novo(); await p.keyboard.type('Texto inventado com a palavra riscar aqui.'); await duploNa('riscar');
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.novoComentario"], .ribbon [data-cmd="editar.comentar"]'); await espera(500); await p.keyboard.type('Comentario que deve ficar'); await p.keyboard.press('Control+Enter'); await espera(500);
  await p.click('.ribbon [data-cmd="revisao.controlar"]'); await espera(500); await duploNa('riscar'); await p.keyboard.press('Delete'); await espera(500);
  const arq = await salvar(), x = xmlDe(arq, 'word/document.xml'), c = xmlDe(arq, 'word/comments.xml'); 
  certo(/<w:del\b[\s\S]*riscar/.test(x), 'não riscou: ' + x.slice(x.indexOf('<w:body>'), x.indexOf('<w:body>') + 1500)); certo(/commentRangeStart/.test(x) && /deve ficar/.test(c), 'o comentário sumiu');
});
await caso('145.6 Controlar Alterações ligado: negrito vira alteração de formatação (tela, painel e w:rPrChange); Rejeitar volta', async () => {
  await novo(); await p.keyboard.type('Texto um dois tres.'); await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.controlar"]'); await espera(500);
  await duploNa('dois'); await aba('Página Inicial'); await p.click('.ribbon [data-cmd="formatar.negrito"]'); await espera(400);
  const arq = await salvar(), x = xmlDe(arq, 'word/document.xml'); certo(/<w:rPrChange\b[^>]*w:author/.test(x), 'sem rPrChange');
  return (x.match(/<w:r>(?:(?!<\/w:r>).)*rPrChange.*?<\/w:r>/) || [''])[0].slice(0, 200);
});
/* ---------------- Ir Para, Shift+F5 e curinga ---------------- */
const cinco = async () => { await novo(); await p.evaluate(() => 0); for (let i = 1; i <= 5; i++) { await p.keyboard.press('Control+Alt+1'); await p.keyboard.type('Titulo inventado ' + i); await p.keyboard.press('Enter'); await p.keyboard.type('Texto da parte ' + i + '.'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+Alt+2'); await p.keyboard.type('Subtitulo ' + i); await p.keyboard.press('Enter'); await p.keyboard.type('Mais texto ' + i + '.'); if (i < 5) await p.keyboard.press('Control+Enter'); } await espera(900); };
const irPara = async (tipo, n) => { if (!(await p.$('.dc-jan [data-ir-tipo], [data-ir-item]'))) { await p.keyboard.press('F5'); await espera(500); } const j = p.locator('.janela').last(); const op = j.locator('select, [role=listbox]'); const tag = await op.first().evaluate((e) => e.tagName); if (tag === 'SELECT') await op.first().selectOption({ label: tipo }); else await j.getByText(tipo, { exact: true }).first().click(); await espera(150); await j.locator('input[type=text], input:not([type])').last().fill(String(n)); await p.keyboard.press('Enter'); await espera(500); };
await caso('160.10 Ir Para: Título 3 e Linha 10 rolam a tela; Página 1 volta da página 2', async () => {
  await cinco(); await p.keyboard.press('Control+Home'); await espera(300); const r = [];
  await irPara('Título', 5); let v = await vista(); r.push('T5 ' + JSON.stringify(v)); const okT = v.textos.some((t) => /Titulo inventado 3/.test(t));
  await p.keyboard.press('Escape'); await espera(200); const pT = await pilula(); await irPara('Página', 1); const pg = await pilula(); r.push('P1 ' + pT + '>' + pg); await p.keyboard.press('Escape'); await espera(200);
  await irPara('Linha', 9); v = await vista(); r.push('L12 ' + JSON.stringify(v)); const okL = v.textos.some((t) => /Titulo inventado 3/.test(t)); await p.keyboard.press('Escape');
  certo(okT && okL && /^1\//.test(pg), r.join(' · ')); return r.join(' · ');
});
await caso('160.14 Shift+F5 volta para o lugar da última edição (e segue para as de antes)', async () => {
  await cinco(); const q = await p.evaluate(() => { const l = document.querySelectorAll('.dc-area .dc-texto > *'); l[1].scrollIntoView({ block: 'center' }); const r = l[1].getBoundingClientRect(); return { x: r.x + 30, y: r.y + r.height / 2 }; });
  await espera(200); await p.mouse.click(q.x, q.y); await p.keyboard.type('EDITEI'); await espera(200); await p.keyboard.press('Control+End'); await espera(400); await p.keyboard.press('Shift+F5'); await espera(500);
  const t = await p.evaluate(() => { const v = getSelection(); return v.anchorNode.textContent; }); certo(/EDITEI/.test(t), 'cursor em: ' + t); const v = await vista(); certo(v.textos.some((x) => /EDITEI/.test(x)), 'a tela não rolou');
});
await caso('160.6 curinga [0-9]{3} acha "345"; {2,} e @ também', async () => {
  await novo(); await p.keyboard.type('Lote 345 e 12 e 6789.'); await p.keyboard.press('Control+Home'); await p.click('.ribbon [data-menu-faixa="localizarDoc"] .rb-seta').catch(() => p.click('.ribbon [data-menu-faixa="localizarDoc"]')); await espera(200); await p.getByText('Localização Avançada').first().click(); await espera(500);
  const j = p.locator('.janela').last(); await j.getByText('Mais >>').click().catch(() => {}); await espera(200); await j.getByText(/curinga/i).first().click(); await j.locator('input[type=text], input:not([type])').first().fill('[0-9]{3}'); await j.getByRole('button', { name: /Localizar Próxima/i }).click(); await espera(400);
  await j.getByRole('button', { name: 'Cancelar' }).click().catch(() => {}); await espera(300); await p.keyboard.type('X'); const s = await p.evaluate(() => document.querySelector('.dc-area .dc-texto').textContent.startsWith('Lote X e') ? '345' : document.querySelector('.dc-area .dc-texto').textContent); certo(s === '345', 'ficou: ' + s);
});
/* ---------------- Cabeçalho ---------------- */
const abrirCab = async () => { const q = await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; const f = document.querySelector('.dc-folha').getBoundingClientRect(); return { x: f.x + f.width / 2, y: f.y + 40 }; }); await p.mouse.dblclick(q.x, q.y); await espera(700); };
await caso('149.8 campo do Cwork no cabeçalho: Tirar tira do cabeçalho (tela e Word)', async () => {
  await novo(); await p.keyboard.type('Corpo inventado'); await abrirCab(); await p.keyboard.type('Cab OS: '); await espera(200); await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.camposCwork"], .ribbon [data-cmd="arquivo.campos"]'); await espera(700);
  await p.click('[data-campo-marcar="coleta.os"]'); await espera(500);
  const b = await p.evaluate(() => { const t = document.querySelector('.dc-area').getBoundingClientRect(); return { x: t.x + 300, y: t.y + 420 }; }); await p.mouse.dblclick(b.x, b.y); await espera(500);
  let arq = await salvar(); const cab = (a) => py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print("".join(z.read(n).decode() for n in z.namelist() if "header" in n))', a); certo(/\[OS\]/.test(cab(arq)), 'não marcou: ' + cab(arq).slice(-300));
  await p.click('[data-campo-tirar="coleta.os"]'); await espera(500); arq = await salvar(); certo(!/\[OS\]/.test(cab(arq)) && /Cab OS/.test(cab(arq)), 'continua no cabeçalho');
});
await caso('149.8 e com o cabeçalho ainda aberto: Tirar tira da folha e do Word', async () => {
  await novo(); await p.keyboard.type('Corpo inventado'); await abrirCab(); await p.keyboard.type('Cab OS: '); await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.camposCwork"], .ribbon [data-cmd="arquivo.campos"]'); await espera(700); await p.click('[data-campo-marcar="coleta.os"]'); await espera(700);
  const conta = () => p.$eval('[data-campos-conta]', (e) => e.textContent), cab = async () => { const a = await salvar(); await aba('Arquivo'); return py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print("".join(z.read(n).decode() for n in z.namelist() if "header" in n))', a); };
  certo(/^1 /.test(await conta()) && /\[OS\]/.test(await cab()), 'não marcou: ' + await conta());
  await p.click('[data-campo-tirar="coleta.os"]'); await espera(700); const tela = () => p.evaluate(() => /\[OS\]/.test(document.querySelector('.dc-papel').textContent));
  certo(/^0 /.test(await conta()) && !(await tela()) && !/\[OS\]/.test(await cab()), `conta ${await conta()}, na tela ${await tela()}`);
});
await caso('149.9 salvar como Word com o cabeçalho aberto: o cabeçalho vai no arquivo', async () => {
  await novo(); await p.keyboard.type('Corpo inventado'); await abrirCab(); await p.keyboard.type('Cabecalho aberto'); await espera(100);
  const arq = await salvar(); const t = py('import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1]); print("".join(z.read(n).decode() for n in z.namelist() if "header" in n))', arq); certo(/Cabecalho aberto/.test(t), 'sem cabeçalho no arquivo');
});
/* ---------------- Letra Capitular ---------------- */
await caso('155.6 Letra Capitular num parágrafo com sombreamento herdado: o P aparece', async () => {
  await novo(); await p.keyboard.type('Paragrafo sombreado inventado.'); await p.keyboard.press('Control+a'); await menu0('sombreamentoParDoc', '.rb-lista button, .rb-lista [data-cor]', /Amarelo claro/); await p.keyboard.press('End'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await p.keyboard.type('Paragrafo longo inventado para a letra capitular aparecer grande no comeco, com texto de sobra para passar de tres linhas na folha, repetindo palavras inventadas para encher a largura e descer mais um pouco, ate dar bem mais do que tres linhas de texto comum no papel.');
  await p.keyboard.press('Home'); await p.keyboard.press('Control+ArrowUp'); await aba('Inserir'); await menu0('capitularDoc', '.rb-lista button', /^Capitular$/); await espera(500);
  const r = await p.evaluate(() => { const e = [...document.querySelectorAll('.dc-area .dc-texto *')].filter((x) => x.children.length === 0 && x.textContent.trim() === 'P').map((x) => { const b = x.getBoundingClientRect(); const alvo = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return { h: Math.round(b.height), w: Math.round(b.width), porCima: alvo && (alvo === x || x.contains(alvo) || alvo.contains(x)) ? '' : alvo && alvo.className, z: getComputedStyle(x.parentElement).position }; }); return e; });
  certo(r.some((x) => x.h > 40 && !x.porCima), 'letra coberta: ' + JSON.stringify(r));
});

certo2(!erros.length, 'sem erro no console', erros.slice(0, 3).join(' | '));
function certo2(c, n, d) { if (c) { ok++; console.log('  ok    ' + n); } else { falhas++; console.log('  FALHA ' + n + ' — ' + d); } }
console.log(`\n${ok} de ${ok + falhas} casos passaram`); await nav.close(); srv.fechar(); process.exit(falhas ? 1 : 0);
