/* Vértice Docs v0.6.230: os PARCIAIS da pasta 6 do Grok que eram defeito, no Documento: notas com seções e com negrito, painéis, clique
   no alto da Web e do Rascunho, acessibilidade, campo de hora, sinônimos, nomes das setinhas, tinta, envelope com Ctrl+Z, registro da
   Mala Direta digitado e .csv em ANSI. Dados inventados. Falha na v0.6.229.
   Uso: node scripts/testar-grok-v06230-doc2.mjs <endereço ou pasta>   (SO=168,148 roda só esses) */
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

/* ---------------- os defeitos marcados como PARCIAL ---------------- */
const lista = async (nome, conteudo) => { const csv = join(pasta, nome); writeFileSync(csv, conteudo); await aba('Correspondências'); await menu('destinatariosMalaDoc', 'mala.usarLista'); await p.waitForSelector('[data-janela-usar-lista]'); await p.setInputFiles('[data-mm-input]', csv); await espera(900); };
const okJan = () => p.click('.rg-jan [data-janela-ok]');
await caso('162.11 lista .csv em ANSI (Windows-1252), com acentos: os nomes entram certos na Mala Direta', async () => {
  await novo(); await lista('ansi.csv', Buffer.from('Nome;Cidade\r\nJoão Inventado;Maranguape\r\nConceição;Limoeiro\r\n', 'latin1')); await okJan(); await espera(700);
  await p.click('.ribbon [data-cmd="mala.editarLista"]'); await p.waitForSelector('[data-janela-editar-lista]'); const t = await p.$eval('[data-janela-editar-lista]', (e) => e.textContent + [...e.querySelectorAll('input')].map((i) => i.value).join(' ')); await p.keyboard.press('Escape');
  certo(/João Inventado/.test(t) && /Conceição/.test(t) && !/�/.test(t), t.slice(0, 300));
});
await caso('163.4 caixa do número do registro: abrir, escrever 3 e Enter mostra o 3º destinatário', async () => {
  await novo(); await lista('l.csv', 'Nome\r\nAna\r\nBruno\r\nCarlos\r\nDora\r\n'); await okJan(); await espera(700);
  await p.click('.ribbon [data-cmd="mala.visualizar"]'); await espera(500); await p.click('.ribbon [data-cx="registroMalaDoc"]'); await espera(400); await p.keyboard.type('3'); await p.keyboard.press('Enter'); await espera(500);
  const v = (await p.textContent('.ribbon [data-cx="registroMalaDoc"]')).trim(); await p.keyboard.press('Escape'); certo(v === '3', 'caixa: ' + v);
});
await caso('164.5 Adicionar o envelope ao documento: um Ctrl+Z tira e um Ctrl+Y põe de novo', async () => {
  await novo(); await p.keyboard.type('Carta inventada'); await espera(700); await aba('Correspondências'); await p.click('.ribbon [data-cmd="mala.envelopes"]'); await p.waitForSelector('[data-janela-envelopes]');
  await p.fill('[data-campo="destinatario"]', 'Destino Inventado\nRua Um, 10'); await okJan(); await espera(1500);
  const n = () => p.$$eval('.dc-folha', (l) => l.length), n1 = await n();
  await p.evaluate(() => document.querySelector('.dc-area .dc-texto').focus()); await p.keyboard.press('Control+z'); await espera(1200); const n2 = await n(); await p.evaluate(() => document.querySelector('.dc-area .dc-texto').focus()); await p.keyboard.press('Control+y'); await espera(1200); const n3 = await n();
  certo(n1 === 2 && n2 === 1 && n3 === 2, [n1, n2, n3].join(' > ')); return [n1, n2, n3].join(' > ');
});
const FAZ = new URL('./apoio-teste/notasDocx.py', import.meta.url).pathname;
await caso('148.16 escrever no fim de uma nota que tem negrito: o negrito continua no Word', async () => {
  const a = join(pasta, 'nota.docx'); execFileSync('python3', [FAZ, a, 'uma']); await novo(); await abrir(a);
  const el = await p.$('.dc-nt-p'); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(); await p.mouse.click(b.x + 150, b.y + b.height / 2); await p.keyboard.press('End'); await p.keyboard.type(' extra'); await p.keyboard.press('Escape'); await espera(900);
  const x = xmlDe(await salvar(), 'word/footnotes.xml'); certo(/<w:b\/><\/w:rPr><w:t[^>]*>em negrito</.test(x) && /e o fim extra</.test(x), x.slice(x.indexOf('w:id="1"'), x.indexOf('w:id="1"') + 700));
});
await caso('148.15 documento com seções (uma deitada): o texto de cada nota aparece no pé da folha dela, sem cobrir o texto', async () => {
  const a = join(pasta, 'sec.docx'); execFileSync('python3', [FAZ, a, 'sec']); await novo(); await abrir(a); await espera(500);
  const r = await p.evaluate(() => { const fs = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect()), ps = [...document.querySelectorAll('.dc-area .dc-texto > p, .dc-area .dc-texto > div:not(.dc-notas-ancora):not(.dc-vao)')].filter((e) => /Linha/.test(e.textContent)).map((e) => e.getBoundingClientRect());
    return { fs: fs.length, notas: [...document.querySelectorAll('.dc-nt')].map((n) => { const b = n.getBoundingClientRect(), k = fs.findIndex((f) => b.top >= f.top && b.bottom <= f.bottom && b.left >= f.left && b.right <= f.right); return { t: n.textContent, k, pe: k >= 0 ? Math.round((fs[k].bottom - b.bottom) / (fs[k].height / (k ? 210 : 297))) : -1, cobre: ps.some((q) => q.left < b.right && q.top < b.bottom - 1 && q.bottom > b.top + 1) }; }) }; });
  await p.screenshot({ path: join(pasta, 'secoes.png') });
  if (process.env.FOTOS) { await p.evaluate(() => { const f = document.querySelectorAll('.dc-folha')[0], a = document.querySelector('.dc-area'); let e = f; while (e && e.scrollHeight <= e.clientHeight + 4) e = e.parentElement; void a; if (e) e.scrollTop += f.getBoundingClientRect().bottom - innerHeight + 90; }); await espera(400); await p.screenshot({ path: `${process.env.FOTOS}/notas.png` }); }
  certo(r.notas.length === 2 && r.notas[0].k === 0 && r.notas[1].k === 1 && r.notas.every((n) => !n.cobre && n.pe >= 20 && n.pe <= 30), JSON.stringify(r) + pasta); return JSON.stringify(r.notas.map((n) => [n.k, n.pe]));
});
await caso('159.5 Navegação e Revisões abertos juntos: um embaixo do outro, os dois com o botão de fechar à vista', async () => {
  await novo(); await p.keyboard.type('Texto'); await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.navegacao"]'); await espera(500); await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.painel"]'); await espera(600);
  const r = await p.evaluate(() => { const a = document.querySelector('.dc-painel-nav'), b = document.querySelector('.dc-painel-rev:not(.dc-painel-nav):not(.dc-painel-dir)'); const q = (e) => { const x = e.querySelector('header button').getBoundingClientRect(); const z = document.elementFromPoint(x.x + x.width / 2, x.y + x.height / 2); return !!z && z.closest('aside') === e; }; return a && b ? [q(a), q(b), Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom)] : [!!a, !!b]; });
  await p.screenshot({ path: join(pasta, 'paineis.png') }); if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/paineis.png` }); await p.click('.dc-painel-nav header button:last-child').catch(() => {}); certo(r[0] && r[1] && r[2] >= 0, JSON.stringify(r));
});
for (const modo of ['web', 'rascunho']) await caso(`160.16 clique 6 px acima do primeiro texto (${modo}): o cursor vai para o começo dele`, async () => {
  await novo(); await p.keyboard.type('Primeira linha inventada'); await p.keyboard.press('Enter'); await p.keyboard.type('Outra'); await aba('Exibir'); await p.click(`.ribbon [data-cmd="exibir.${modo}"]`); await espera(600); await p.$eval('.dc-area', (e) => { e.scrollTop = 0; }); await espera(200);
  const b = await p.$eval('.dc-area .dc-texto', (e) => { const r = e.getBoundingClientRect(), z = document.elementFromPoint(r.left + 3, r.top - 6); return { x: r.left + 3, y: r.top - 6, q: z && z.className }; }); await p.mouse.click(b.x, b.y); await espera(300); await p.keyboard.type('Z'); await espera(200);
  const t = await p.$eval('.dc-area .dc-texto', (e) => e.textContent); await p.click('.ribbon [data-cmd="exibir.impressao"]'); certo(/ZPrimeira/.test(t), JSON.stringify(b) + t.slice(0, 60));
});
await caso('161.6 Verificar Acessibilidade › Usar a 1ª linha como cabeçalho grava o tblHeader no Word', async () => {
  await novo(); await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.click('[data-grade-tabela] button >> nth=11'); await espera(700);
  await aba('Revisão'); await p.click('.ribbon [data-cmd="revisao.acessibilidade"]'); await espera(700); await p.click('[data-acess-item="cabecalho"] button'); await espera(300); await p.click('[data-painel-acessibilidade] button:has-text("Usar a 1ª linha como cabeçalho")'); await espera(process.env.RAPIDO ? 50 : 900);
  const x = xmlDe(await salvar(), 'word/document.xml'); certo(/<w:tblHeader\/>/.test(x), (/<w:tr\b[\s\S]{0,300}/.exec(x) || [''])[0]);
});
await caso('153.5 Campo › Hora de agora já vem com o formato de hora', async () => {
  await novo(); await aba('Inserir'); await menu('partesRapidasDoc', 'inserir.campoWord'); await p.waitForSelector('[data-janela-campo]');
  await p.selectOption('[data-campo="codigo"]', 'TIME'); const f = await p.$eval('[data-campo="formato"]', (e) => e.value); await p.selectOption('[data-campo="codigo"]', 'DATE'); const d = await p.$eval('[data-campo="formato"]', (e) => e.value); await p.keyboard.press('Escape');
  certo(f === 'HH:mm' && d === 'dd/MM/yyyy', f + ' ' + d);
});
await caso('146.2 sinônimos: sem as palavras com erro de digitalização', async () => {
  const d = await p.evaluate(async () => { const r = await (await fetch('assets/dados/sinonimos-pt-BR.json')).json(); const t = new Set(r.s.flatMap((s) => [s[0], ...s[1]])); return ['pancadâo', 'enormebile', 'benévolocaritativo', 'bemaventwrado', 'própero', 'gozozo', 'bonito', 'próspero'].map((w) => t.has(w)); });
  certo(JSON.stringify(d) === '[false,false,false,false,false,false,true,true]', JSON.stringify(d));
});
await caso('143.18 os botões da faixa têm nome para o leitor de tela (inclusive as setinhas de Equação e Borracha)', async () => {
  await novo(); const r = []; for (const a of ['Inserir', 'Desenhar', 'Página Inicial', 'Revisão', 'Layout']) { await aba(a); await espera(300); r.push(...await p.$$eval('.ribbon button', (l) => l.filter((b) => b.offsetParent && !(b.getAttribute('aria-label') || b.textContent.trim())).map((b) => b.className + ' ' + (b.dataset.menuFaixa || b.dataset.cmd)))); }
  certo(!r.length, r.join(' | '));
});
const traco = async (pts) => { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up(); };
const nTinta = () => p.$$eval('.dc-area .dc-texto svg.dc-tinta path[data-i]', (l) => l.length);
const canto = () => p.$eval('.dc-area .dc-texto', (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top }; });
await caso('168.4 laço, arrastar e Delete: a tinta continua escolhida e o Delete apaga', async () => {
  await novo(); for (let i = 0; i < 8; i++) await p.keyboard.press('Enter'); await aba('Desenhar'); await p.click('[data-caneta="0"]'); await espera(300); const o = await canto();
  await traco([[o.x + 100, o.y + 60], [o.x + 200, o.y + 60]]); await espera(1700); await p.click('.ribbon [data-cmd="desenhar.laco"]'); await espera(300);
  await traco([[o.x + 80, o.y + 40], [o.x + 220, o.y + 40], [o.x + 220, o.y + 80], [o.x + 80, o.y + 80], [o.x + 80, o.y + 40]]); await espera(300); await traco([[o.x + 150, o.y + 60], [o.x + 150, o.y + 130]]); await espera(900);
  certo(await nTinta() === 1 && await p.$('.dc-tinta-sel'), 'depois de arrastar: ' + await nTinta() + ' ' + !!(await p.$('.dc-tinta-sel'))); await p.keyboard.press('Delete'); await espera(700); certo(await nTinta() === 0, 'não apagou');
});
await caso('168.9 marca-texto, caneta e Borracha de Ponto: as figuras de reserva do Word têm as duas cores', async () => {
  await novo(); await p.keyboard.type('Texto inventado para desenhar'); await aba('Desenhar'); await p.click('[data-caneta="3"]'); await espera(300); const o = await canto();
  await traco([[o.x, o.y + 10], [o.x + 180, o.y + 10]]); await espera(1700); await p.click('[data-caneta="1"]'); await espera(200);
  for (const dy of [50, 70, 90]) await traco([[o.x + 10, o.y + dy], [o.x + 200, o.y + dy]]); await espera(1700);
  await p.click('.ribbon [data-menu-faixa="borrachaDoc"]'); await espera(300); await p.click('[data-cmd="desenhar.borracha|pontoPequena"]'); await espera(300);
  await traco([[o.x + 100, o.y + 62], [o.x + 100, o.y + 78]]); await espera(1200);
  const arq = await salvar();
  const r = py(`import sys,zipfile,io,re\nfrom PIL import Image\nz=zipfile.ZipFile(sys.argv[1]); d=z.read('word/document.xml').decode(); rel=z.read('word/_rels/document.xml.rels').decode()\nfor n in z.namelist():\n  if 'media/tinta' in n:\n    im=Image.open(io.BytesIO(z.read(n))).convert('RGBA'); c={}\n    for q in im.getdata():\n      if q[3]>60: k=('amarelo' if q[0]>200 and q[1]>200 and q[2]<120 else 'vermelho' if q[0]>150 and q[1]<100 else 'outra'); c[k]=c.get(k,0)+1\n    i=re.search(r'Id="([^"]+)"[^>]*Target="'+n[5:]+'"',rel); print(n,c,'usada' if i and i.group(1) in d else 'solta')`, arq);
  certo(/amarelo[^\n]*usada/.test(r) && /vermelho[^\n]*usada/.test(r), r); return r.replace(/\n/g, ' ; ');
});
await caso('161.3 Exibir › Dividir e o Desfazer do app: só volta o último passo', async () => {
  await novo(); await p.keyboard.type('Um texto inventado'); await espera(900); await p.keyboard.press('Enter'); await p.keyboard.type('Segundo'); await espera(900);
  const n = () => p.$eval('.dc-area .dc-texto', (e) => e.textContent.replace(/​/g, '')); await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.dividir"]'); await espera(900); const a = await n();
  await p.click('[data-cmd="editar.desfazer"], button[aria-label^="Desfazer"]'); await espera(900); const b = await n(); await p.click('.ribbon [data-cmd="exibir.dividir"]'); certo(/Um texto inventado/.test(b), a + ' > ' + b); return a + ' > ' + b;
});

certo2(!erros.length, 'sem erro no console', erros.slice(0, 3).join(' | '));
function certo2(c, n, d) { if (c) { ok++; console.log('  ok    ' + n); } else { falhas++; console.log('  FALHA ' + n + ' — ' + d); } }
console.log(`\n${ok} de ${ok + falhas} casos passaram`); await nav.close(); srv.fechar(); process.exit(falhas ? 1 : 0);
