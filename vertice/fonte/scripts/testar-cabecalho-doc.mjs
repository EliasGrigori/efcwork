/* Vértice Docs v0.6.126 (0.7.2a): Inserir › Cabeçalho, Rodapé e Número de Página, editados na própria folha, e a aba Cabeçalho e Rodapé,
   como no Word (W160 a W168, W472, W473, W476). Falha na v0.6.125 (não havia). Confere a tela, o Imprimir, o Word salvo e o LibreOffice.
   Dados inventados. Uso: node scripts/testar-cabecalho-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__imprimiu = 0; window.print = () => { globalThis.__imprimiu++; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'cabecalho-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };






async function abrirNovo() {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Relatório da semana'); await p.keyboard.press('Enter'); await p.keyboard.type('Primeira folha.');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="pagina.quebra"]'); await espera(300); await p.keyboard.type('Segunda folha.'); await espera(500);
}
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(500); };
const cabDa = (k, qual = 'dc-cab') => p.$eval(`.dc-folha[data-folha="${k}"] .${qual}`, (e) => e.innerText.replace(/​/g, '').trim());
const editando = () => p.evaluate(() => { const b = document.querySelector('.dc-cr-edicao'); return b ? b.getAttribute('data-cr') : null; });
const abaAtiva = () => p.$eval('nav.tabs .tab.active', (t) => t.textContent.trim()).catch(() => '');
const papel = async (k, onde) => { /* o ponto no alto (ou no pé) da folha k, fora do texto */
  return p.evaluate(({ k, onde }) => { const el = document.querySelector(`.dc-folha[data-folha="${k}"]`); el.scrollIntoView({ block: onde === 'alto' ? 'start' : 'end' }); const f = el.getBoundingClientRect(); return { x: f.left + f.width / 2, y: onde === 'alto' ? f.top + 22 : f.bottom - 22 }; }, { k, onde });
};
await abrirNovo();

await caso('Inserir tem o grupo Cabeçalho e Rodapé (Cabeçalho, Rodapé, Número de Página); em 1366 px nada vai para o "Mais"', async () => {
  await aba('Inserir');
  const r = await p.evaluate(() => ({ cab: !!document.querySelector('.ribbon [data-menu-faixa="cabecalhoDoc"]'), rod: !!document.querySelector('.ribbon [data-menu-faixa="rodapeDoc"]'), num: !!document.querySelector('.ribbon [data-menu-faixa="numeroPaginaDoc"]'), mais: !!document.querySelector('.rb-mais-area') }));
  certo(r.cab && r.rod && r.num && !r.mais, JSON.stringify(r));
});

await caso('QUANDO escolhe Cabeçalho › Em branco, O APP DEVE abrir a edição no alto da folha, com a aba Cabeçalho e Rodapé e o corpo apagado', async () => {
  await menuItem('cabecalhoDoc', 'inserir.cabecalho|branco');
  const ed = await editando(), ab = await abaAtiva(), op = await p.$eval('[data-dc-editor]', (e) => getComputedStyle(e).opacity);
  certo(ed === 'header' && /Cabeçalho e Rodapé/.test(ab) && Number(op) < 0.8, JSON.stringify({ ed, ab, op }));
});

await caso('o texto escrito no cabeçalho, centralizado pela Página Inicial, aparece no alto de todas as folhas depois do Esc', async () => {
  await p.keyboard.type('Fazenda Exemplo · Controle de Qualidade');
  await aba('Página Inicial'); await p.click('.ribbon [data-cmd="formatar.centro"]'); await espera(200);
  await p.keyboard.press('Escape'); await espera(600);
  const c1 = await cabDa(1), c2 = await cabDa(2), ed = await editando(), ab = await abaAtiva();
  const alin = await p.$eval('.dc-folha[data-folha="2"] .dc-cab .dc-p', (e) => getComputedStyle(e).textAlign);
  certo(/Fazenda Exemplo/.test(c1) && /Fazenda Exemplo/.test(c2) && alin === 'center' && !ed && !/Cabeçalho e Rodapé/.test(ab), JSON.stringify({ c1, c2, alin, ed, ab }));
});

await caso('o corpo começa abaixo do cabeçalho (o texto não fica por baixo dele)', async () => {
  const r = await p.evaluate(() => { const c = document.querySelector('.dc-folha[data-folha="1"] .dc-cab').getBoundingClientRect(), t = document.querySelector('[data-dc-editor]').getBoundingClientRect(); return [Math.round(c.bottom), Math.round(t.top)]; });
  certo(r[1] >= r[0], JSON.stringify(r));
});

await caso('duplo clique no pé da folha abre o rodapé; Número de Página › Página X de Y dá "Página 1 de 2" e "Página 2 de 2"', async () => {
  const q = await papel(1, 'pe'); await p.mouse.dblclick(q.x, q.y); await espera(400);
  const ed = await editando();
  await menuItem('numeroPaginaDoc', 'inserir.numeroPagina|pe-xy');
  await p.keyboard.press('Escape'); await espera(600);
  const r1 = await cabDa(1, 'dc-rod'), r2 = await cabDa(2, 'dc-rod');
  certo(ed === 'footer' && /Página 1 de 2/.test(r1) && /Página 2 de 2/.test(r2), JSON.stringify({ ed, r1, r2 }));
});

await caso('Distância do cabeçalho em 2 cm: o cabeçalho desce para 2 cm do alto da folha', async () => {
  const q = await papel(1, 'alto'); await p.mouse.dblclick(q.x, q.y); await espera(400);
  const campo = p.locator('.ribbon [data-num="distCabDoc"] input, .ribbon input[aria-label*="cabeçalho" i]').first();
  await campo.fill('2'); await campo.press('Enter'); await espera(500);
  await p.keyboard.press('Escape'); await espera(500);
  const topo = await p.$eval('.dc-folha[data-folha="1"] .dc-cab', (e) => parseFloat(e.style.top));
  certo(Math.abs(topo - 56.7) < 1, String(topo));
});

await caso('SE salvo como Word: cabeçalho e rodapé nas partes, ligados no rels, no [Content_Types] e na seção; o LibreOffice mostra os dois e os números', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `c${Date.now()}.docx`); await d.saveAs(arq);
  const r = py(`import sys,docx,zipfile,re
z=zipfile.ZipFile(sys.argv[1]); ct=z.read('[Content_Types].xml').decode()
d=docx.Document(sys.argv[1]); s=d.sections[0]
h=' '.join(p.text for p in s.header.paragraphs); f=s.footer._element.xml
print(('Fazenda Exemplo' in h), 'header+xml' in ct and 'footer+xml' in ct, 'NUMPAGES' in f and 'PAGE' in f, round(s.header_distance.cm,1))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(r === 'True True True 2.0' && /Página 1 de 2/.test(txt) && /Página 2 de 2/.test(txt) && (txt.match(/Fazenda Exemplo/g) || []).length === 2, r + ' | ' + txt.replace(/\s+/g, ' ').slice(0, 200));
  return r;
});

await caso('Imprimir: cada folha com o cabeçalho e o seu número', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const r = await p.evaluate(() => [...document.querySelectorAll('.dc-imprimir .dc-pg')].map((g) => g.innerText.replace(/​/g, '').replace(/\s+/g, ' ')));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(r.length === 2 && /Fazenda Exemplo/.test(r[0]) && /Página 1 de 2/.test(r[0]) && /Página 2 de 2/.test(r[1]), JSON.stringify(r));
});

await caso('Remover Números de Página tira o "Página X de Y"; Remover Cabeçalho tira o cabeçalho e Ctrl+Z traz de volta', async () => {
  await aba('Inserir'); await menuItem('numeroPaginaDoc', 'inserir.removerNumeros'); await p.keyboard.press('Escape'); await espera(400);
  const r1 = await cabDa(1, 'dc-rod');
  await aba('Inserir'); await menuItem('cabecalhoDoc', 'cabecalho.remover');
  const c1 = await cabDa(1);
  await p.click('.dc-texto'); await p.keyboard.press('Control+z'); await espera(600);
  const c2 = await cabDa(1);
  certo(!/\d/.test(r1) && c1 === '' && /Fazenda Exemplo/.test(c2), JSON.stringify({ r1, c1, c2 }));
});

await caso('abrir e fechar o cabeçalho de um .docx do Word sem escrever não muda a parte (fica igual, letra por letra)', async () => {
  await p.goto(BASE + '#/docx'); await p.waitForTimeout(400);
  /* v0.6.142 (V141-04, opção A aprovada em 05/12): a ficha vem protegida do Word (só campos) e agora abre protegida; aqui vai uma cópia sem a proteção */
  const semProtecao = (await import('node:os')).tmpdir() + '/cadeia-sem-protecao.docx'; /* fora do projeto */
  (await import('node:child_process')).execFileSync('python3', ['-c', `import sys,zipfile,re
a=zipfile.ZipFile(sys.argv[1]); b=zipfile.ZipFile(sys.argv[2],'w',zipfile.ZIP_DEFLATED)
for i in a.infolist():
  d=a.read(i.filename)
  if i.filename=='word/settings.xml': d=re.sub(rb'<w:documentProtection\\b[^>]*/>',b'',d)
  b.writestr(i,d)
b.close()`, new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname, semProtecao]);
  await p.setInputFiles('[data-word-arquivo]', semProtecao);
  await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(1500);
  const antes = await p.$eval('.dc-folha[data-folha="1"] .dc-cab', (e) => e.innerHTML.length);
  const q = await papel(1, 'alto'); await p.mouse.dblclick(q.x, q.y); await espera(600);
  const ed = await editando(), temTab = await p.$$eval('.dc-cr-edicao table', (t) => t.length);
  await p.keyboard.press('Escape'); await espera(600);
  const depois = await p.$eval('.dc-folha[data-folha="1"] .dc-cab', (e) => e.innerHTML.length);
  certo(ed === 'header' && temTab >= 1 && antes === depois, JSON.stringify({ ed, temTab, antes, depois }));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: duplo clique no alto não abre o cabeçalho', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const f = await q.evaluate(() => { const el = document.querySelector('.dc-folha[data-folha="1"]'); el.scrollIntoView({ block: 'start' }); const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 22 }; });
  await q.mouse.dblclick(f.x, f.y); await q.waitForTimeout(400);
  const abriu = await q.$('.dc-cr-edicao');
  await q.close();
  certo(!abriu, 'abriu a edição só para ler');
});

await caso('celular 390 px: Número de Página pelo Inserir abre o rodapé com a aba Cabeçalho e Rodapé; Fechar com 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  await q.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
  await q.click('.ribbon [data-menu-faixa="numeroPaginaDoc"]'); await q.click('.rb-lista [data-cmd="inserir.numeroPagina|pe-direita"]'); await q.waitForTimeout(600);
  const ed = await q.evaluate(() => { const b = document.querySelector('.dc-cr-edicao'); return b ? b.getAttribute('data-cr') : null; });
  const h = await q.$eval('.ribbon [data-cmd="cabecalho.fechar"]', (b) => Math.round(b.getBoundingClientRect().height)).catch(() => 0);
  await q.click('.ribbon [data-cmd="cabecalho.fechar"]'); await q.waitForTimeout(500);
  const rod = await q.$eval('.dc-folha[data-folha="1"] .dc-rod', (e) => e.innerText.trim());
  await c.close();
  certo(ed === 'footer' && h >= 44 && rod === '1', JSON.stringify({ ed, h, rod }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências do Cabeçalho, do Rodapé e do Número de Página passaram.`);
process.exit(falhas ? 1 : 0);
