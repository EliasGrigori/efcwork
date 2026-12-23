/* Vértice Docs v0.6.236: desenhar tabela dentro de tabela com o Lápis, como no Word, e editar a tabela de dentro (também a que veio do Word).
   Dados inventados. Uso: node scripts/_rodar.mjs testar-tabela-dentro   (FOTOS=<pasta>) */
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
const arrastar = async (de, ate) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move((de.x + ate.x) / 2, (de.y + ate.y) / 2, { steps: 4 }); await p.mouse.move(ate.x, ate.y, { steps: 4 }); await p.mouse.up(); await espera(500); };
const fora = () => p.$$eval('.dc-texto > table > tbody > tr > td', (l) => l.filter((x) => x.style.display !== 'none').map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, t: e.textContent }; }));
const dentro = () => p.$$eval('.dc-texto > table td table', (ts) => ts.map((t) => { const r = t.getBoundingClientRect(), c = t.parentElement.closest('td').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cabe: r.left >= c.left - 1 && r.right <= c.right + 1 && r.bottom <= c.bottom + 1, cel: [...t.rows].map((l) => [...l.cells].map((x) => x.textContent)), borda: getComputedStyle(t.rows[0].cells[0]).borderTopStyle }; }));
const tabelas = (arq) => JSON.parse(py('import sys,json\nfrom docx import Document\nd=Document(sys.argv[1])\ndef f(t): return [[{"t":[p.text for p in c.paragraphs],"d":[f(x) for x in c.tables],"fim":c._tc[-1].tag.split("}")[1]} for c in r.cells] for r in t.rows]\nprint(json.dumps([f(t) for t in d.tables]))', arq));
const lapis = async () => { await aba('Layout da Tabela'); await p.click('.ribbon [data-cmd="tabelaDoc.desenhar"]'); await espera(300); };
await novo(); await p.keyboard.type('Ficha do dia'); await p.keyboard.press('Enter'); await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="2x2"]'); await espera(500); await p.keyboard.type('Ponto'); await p.keyboard.press('Tab'); await p.keyboard.type('Leituras'); for (let i = 0; i < 6; i++) await p.keyboard.press('Enter'); await espera(400);
await caso('1 com o Lápis, arrastar torto dentro da célula desenha uma tabela dentro dela, do tamanho do retângulo', async () => {
  await lapis(); const c = (await fora())[1], de = { x: c.x + 20, y: c.y + 30 }, ate = { x: c.x + 200, y: c.y + 90 }; await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move(ate.x, ate.y, { steps: 6 }); certo(await p.locator('.dc-ret-lapis.vale').count() === 1, 'sem o retângulo na tela'); if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/dentro-arrastando.png` }); await p.mouse.up(); await espera(600);
  const d = await dentro(); certo(d.length === 1 && d[0].cabe && Math.abs(d[0].w - 180) < 14 && d[0].h >= 55 && Math.abs(d[0].x - de.x) < 14 && d[0].borda === 'solid', JSON.stringify(d)); certo((await fora()).length === 4, 'a tabela de fora mudou'); });
await caso('2 o traço reto dentro da nova divide só ela, no ponto do traço', async () => {
  let d = (await dentro())[0]; await arrastar({ x: d.x + 70, y: d.y + 4 }, { x: d.x + 71, y: d.y + d.h - 4 }); d = (await dentro())[0]; certo(d.cel[0].length === 2, 'colunas ' + JSON.stringify(d.cel)); await arrastar({ x: d.x + 3, y: d.y + d.h / 2 }, { x: d.x + d.w - 3, y: d.y + d.h / 2 + 1 }); d = (await dentro())[0]; certo(d.cel.length === 2 && d.cel[1].length === 2, 'linhas ' + JSON.stringify(d.cel)); certo((await fora()).length === 4, 'a de fora dividiu'); await p.keyboard.press('Escape'); });
await caso('3 escrever e andar com Tab na de dentro; Tab na última célula cria linha só nela', async () => {
  await p.locator('.dc-texto > table td table td').first().click(); for (const t of ['Hora', '°C', '08:00', '4,1']) { await p.keyboard.type(t); await p.keyboard.press('Tab'); } await p.keyboard.type('09:00'); await espera(400); const d = (await dentro())[0]; certo(JSON.stringify(d.cel) === JSON.stringify([['Hora', '°C'], ['08:00', '4,1'], ['09:00', '']]) && d.cabe, JSON.stringify(d)); certo((await fora()).length === 4, 'linha na de fora'); });
await caso('4 salvar como Word: a tabela dentro da célula, com o texto, e um parágrafo no fim da célula', async () => { const arq = await salvar(), t = tabelas(arq), c = t[0][0][1]; certo(t.length === 1 && c.d.length === 1 && c.d[0][1][0].t[0] === '08:00' && c.d[0].length === 3 && c.fim === 'p' && c.t[0] === 'Leituras', JSON.stringify(t).slice(0, 500)); });
await caso('5 Desfazer volta passo a passo até antes da tabela de dentro; Refazer traz de volta', async () => { let n = 0; while ((await dentro()).length && n < 40) { await p.keyboard.press('Control+z'); await espera(80); n++; } certo(n < 40 && (await fora()).length === 4 && /Leituras/.test((await fora())[1].t), 'n ' + n); for (let i = 0; i < n; i++) { await p.keyboard.press('Control+y'); await espera(60); } certo((await dentro())[0].cel[1][0] === '08:00', JSON.stringify(await dentro())); });
await caso('6 apagar a tabela de dentro (Excluir Tabela) deixa a de fora', async () => { await p.locator('.dc-texto > table td table td').first().click(); await aba('Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.excluir|tabela"]'); await espera(500); certo((await dentro()).length === 0 && (await fora()).length === 4, JSON.stringify(await dentro())); await p.keyboard.press('Control+z'); await espera(300); });
await caso('7 tabela dentro de tabela que veio do Word: abre igual, edita e volta com o resto intacto', async () => {
  const arq = join(pasta, 'v.docx'); py('import sys\nfrom docx import Document\nd=Document(); t=d.add_table(2,2); t.style="Table Grid"\nc=t.cell(0,1); c.text="Antes"; s=c.add_table(2,2); s.style="Table Grid"\nfor i in range(2):\n  for j in range(2): s.cell(i,j).text="d%d%d"%(i,j)\nc.add_paragraph("Depois"); t.cell(1,0).text="Outra"\nd.save(sys.argv[1])', arq); await abrir(arq); const d = await dentro(); certo(d.length === 1 && d[0].cel[1][1] === 'd11', JSON.stringify(d));
  const a1 = tabelas(await salvar()); await p.locator('.dc-texto > table td table td').last().click(); await p.keyboard.press('End'); await p.keyboard.type(' novo'); await espera(400); const a2 = tabelas(await salvar()); certo(a2[0][0][1].d[0][1][1].t[0] === 'd11 novo' && JSON.stringify(a2).replace('d11 novo', 'd11') === JSON.stringify(a1), JSON.stringify(a2).slice(0, 400)); });
await caso('8 a altura na tela é a que as folhas e a impressão usam (o texto depois da tabela não sai do lugar)', async () => { const r = await p.evaluate(() => { const t = document.querySelector('.dc-texto > table'); return { tela: t.getBoundingClientRect().height, linhas: t.rows.length }; }); await p.evaluate(() => { window.print = () => { const t = document.querySelector('.dc-imprimir table'); window.__h = [document.querySelectorAll('.dc-imprimir table table').length, document.querySelector('.dc-imprimir').textContent.includes('d11 novo'), t.style.width]; }; }); await aba('Arquivo'); await p.locator('.ribbon [data-cmd="arquivo.imprimir"]').first().click(); await espera(900); await p.locator('.janela .btn.primary').last().click({ timeout: 1500 }).catch(() => {}); await espera(700); const h = await p.evaluate(() => window.__h); certo(h && h[0] === 1 && h[1], JSON.stringify([r, h])); await p.evaluate(() => dispatchEvent(new Event('afterprint'))); });
await caso('sem erro na página', async () => certo(!erros.length, erros.join(' | ')));
console.log(`testar-tabela-dentro: ${ok} ok, ${falhas} falha(s)`); await nav.close(); srv.fechar(); process.exit(falhas ? 1 : 0);
