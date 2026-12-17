/* Vértice Docs v0.6.156 (0.7.7c): Estilos como no Word (galeria com os estilos rápidos, estilo de caractere, painel ao lado, Criar,
   Modificar, Atualizar para Corresponder à Seleção, Inspetor, Excluir, Aplicar Estilos com Ctrl+Shift+S) e a aba Design (Temas, Fontes,
   Conjunto de Estilos, Espaçamento, Cor da Página, Bordas da Página e Definir como Padrão); o .docx. Falha na v0.6.155.
   Uso: node scripts/testar-estilos-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'estilos-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { if (m === 'conjuntoEstilosDoc') { await p.click(`[data-galeria=conjuntoEstilosDoc] [data-gal-mais]`); await p.waitForSelector('[data-gal-tudo]'); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(600); return; } /* v0.6.206 (aprovado pelo Elias em 17/12): o Conjunto de Estilos é a galeria de miniaturas da aba Design */ if (m === 'estilosDoc') { await p.click((await p.locator('[data-gal-mais]').isVisible()) ? '[data-gal-mais]' : '[data-gal-botao]'); await p.waitForSelector('[data-gal-tudo]'); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(600); return; } await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta, .ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(600); }; /* v0.6.202 (aprovado pelo Elias em 14/12, R52): o estilo é escolhido pela galeria de Estilos (Mais ou o botão Estilos, com a faixa apertada) */
const estiloP = (texto, props) => p.evaluate(([t, props]) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; const c = getComputedStyle(el); return Object.fromEntries(props.map((k) => [k, c.getPropertyValue(k)])); }, [texto, props]);
const estiloT = (palavra, props) => p.evaluate(([w, props]) => { const tw = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let x; while ((x = tw.nextNode())) if (x.data.includes(w)) { const c = getComputedStyle(x.parentElement); return Object.fromEntries(props.map((k) => [k, c.getPropertyValue(k)])); } return null; }, [palavra, props]);
async function noParagrafo(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, 4); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, Math.max(0, u.data.length - 1)); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function escolher(palavra) {
  await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, 4); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); el.focus(); return; } } }, palavra);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(150);
}
let arq = '';
const salvar = async (nome) => { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const f = join(pasta, nome); await d.saveAs(f); return f; };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Resultados da coleta'); await p.keyboard.press('Enter');
await p.keyboard.type('A análise foliar é obrigatória todo mês.'); await p.keyboard.press('Enter');
await p.keyboard.type('Objetivo do procedimento'); await p.keyboard.press('Enter');
await p.keyboard.type('Escopo do procedimento'); await p.keyboard.press('Enter');
await p.keyboard.type('Paragrafo de destaque do POP.'); await p.keyboard.press('Enter');
await p.keyboard.type('Texto comum no fim.'); await espera(400);

await caso('a galeria tem os estilos rápidos do Word e a setinha do painel; Design tem Temas, Conjunto, Cores, Fontes, Espaçamento, Padrão, Cor e Bordas da Página', async () => {
  await aba('Página Inicial'); await p.click((await p.locator('[data-gal-mais]').isVisible()) ? '[data-gal-mais]' : '[data-gal-botao]'); await p.waitForSelector('[data-gal-tudo]'); const g = await p.$$eval('.rb-lista [data-gal-estilo], .rb-lista .rb-lista-it', (l) => l.map((x) => x.dataset.galEstilo || x.textContent.trim())); await p.keyboard.press('Escape'); /* v0.6.202 (aprovado pelo Elias em 14/12, R52): o estilo é escolhido pela galeria de Estilos (Mais ou o botão Estilos, com a faixa apertada) */
  const lanca = !!(await p.$('.ribbon .rb-lanca[data-cmd="estilos.painel"]'));
  await aba('Design'); const d = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa], .ribbon [data-galeria]', (l) => l.map((x) => x.getAttribute('data-cmd') || x.getAttribute('data-menu-faixa') || x.getAttribute('data-galeria'))); /* v0.6.206: o Conjunto é a galeria (data-galeria) */
  certo(['Sem Espaçamento', 'Título', 'Subtítulo', 'Citação', 'Forte', 'Título do Livro', 'Criar um Estilo…', 'Aplicar Estilos…'].every((x) => g.some((y) => y.startsWith(x))) && lanca && ['temasDoc', 'conjuntoEstilosDoc', 'coresTemaDoc', 'fontesTemaDoc', 'espacamentoParDoc', 'design.padrao', 'corPaginaDoc', 'design.bordasPagina'].every((x) => d.includes(x)), JSON.stringify({ g: g.slice(0, 6), lanca, d: d.filter((x) => /design|Doc$/.test(x)) }));
});

await caso('galeria: Citação centraliza e inclina o parágrafo; Forte (estilo de caractere) deixa a palavra em negrito', async () => {
  await aba('Página Inicial'); await noParagrafo('análise foliar'); await menu('estilosDoc', 'estilos.rapido|Quote');
  const c = await estiloP('análise foliar', ['text-align', 'font-style']);
  await escolher('obrigatória'); await menu('estilosDoc', 'estilos.rapido|Strong'); const f = await estiloT('obrigatória', ['font-weight']);
  certo(c['text-align'] === 'center' && c['font-style'] === 'italic' && f['font-weight'] === '700', JSON.stringify({ c, f }));
});

await caso('painel de Estilos: abre ao lado, acende o estilo do cursor e aplica Título 1 com um clique', async () => {
  await noParagrafo('Resultados da coleta'); await p.click('.ribbon .rb-lanca[data-cmd="estilos.painel"]'); await p.waitForSelector('[data-painel-estilos]');
  await espera(700); const aceso1 = await p.$$eval('[data-painel-estilos] li.on .dc-est-nome span', (l) => l.map((x) => x.textContent));
  await p.click('[data-painel-estilos] .dc-est-nome:has-text("Título 1")'); await espera(500);
  const t = await estiloP('Resultados da coleta', ['font-size']);
  certo(aceso1.includes('Normal') && parseFloat(t['font-size']) > 18, JSON.stringify({ aceso1, t }));
});

await caso('Criar um Estilo: "Destaque POP" com 14 pt e cor; entra no painel e no parágrafo', async () => {
  await noParagrafo('Paragrafo de destaque'); await p.click('[data-estilo-novo]'); await p.waitForSelector('[data-janela-estilo]');
  await p.fill('[data-campo="nome"]', 'Destaque POP'); await p.fill('[data-campo="pt"]', '14'); await p.fill('[data-campo="cor"]', '#c00000'); await p.click('[data-janela-ok]'); await espera(800);
  const c = await estiloP('Paragrafo de destaque', ['font-size', 'color']); const lista = await p.$$eval('[data-painel-estilos] .dc-est-nome span', (l) => l.map((x) => x.textContent));
  certo(Math.round(parseFloat(c['font-size'])) === Math.round(14 / 0.75) && c.color === 'rgb(192, 0, 0)' && lista.includes('Destaque POP'), JSON.stringify({ c, tem: lista.includes('Destaque POP') }));
});

await caso('Modificar: Destaque POP passa a 18 pt e o parágrafo muda junto', async () => {
  await p.click('[data-painel-estilos] li[data-estilo] .dc-est-nome:has-text("Destaque POP")'); await espera(200);
  const id = await p.$eval('[data-painel-estilos] li:has(.dc-est-nome:has-text("Destaque POP"))', (li) => li.getAttribute('data-estilo'));
  await p.click(`[data-estilo-menu="${id}"]`); await p.click('[data-estilo-modificar]'); await p.waitForSelector('[data-janela-estilo]');
  await p.fill('[data-campo="pt"]', '18'); await p.click('[data-janela-ok]'); await espera(800);
  const c = await estiloP('Paragrafo de destaque', ['font-size']);
  certo(Math.round(parseFloat(c['font-size'])) === 24, JSON.stringify(c));
});

await caso('Atualizar Título 2 para Corresponder à Seleção: o verde do parágrafo vai para o estilo e o outro Título 2 fica verde', async () => {
  await noParagrafo('Objetivo do procedimento'); await aba('Página Inicial'); await botao('formatar.estilo|t2').catch(async () => menu('estilosDoc', 'formatar.estilo|t2'));
  await noParagrafo('Escopo do procedimento'); await menu('estilosDoc', 'formatar.estilo|t2');
  await noParagrafo('Objetivo do procedimento'); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]'); await p.fill('[data-campo="cor"]', '#00a000'); await p.click('[data-janela-ok]'); await espera(400);
  const id = await p.$eval('[data-painel-estilos] li:has(.dc-est-nome span:text-is("Título 2"))', (li) => li.getAttribute('data-estilo'));
  await p.click(`[data-estilo-menu="${id}"]`); await p.click('[data-estilo-atualizar]'); await espera(900);
  const c = await estiloT('Escopo do procedimento', ['color']);
  certo(c.color === 'rgb(0, 160, 0)', JSON.stringify(c));
});

await caso('Inspetor de Estilo mostra o estilo e o formato direto; Limpar formatação do texto tira o negrito direto', async () => {
  await escolher('Texto comum'); await p.keyboard.press('Control+n'); await espera(300);
  await p.click('[data-estilo-inspetor]'); await espera(800);
  const a = await p.textContent('[data-insp-car]'); const par = await p.textContent('[data-insp-par]');
  await p.click('[data-insp-limpar-car]'); await espera(400); const w = await estiloT('Texto comum', ['font-weight']);
  certo(/Negrito/.test(a) && /Normal/.test(par) && w['font-weight'] === '400', JSON.stringify({ a, par, w }));
});

await caso('Excluir Destaque POP: o parágrafo volta ao Normal (11 pt) e o estilo sai do painel', async () => {
  const id = await p.$eval('[data-painel-estilos] li:has(.dc-est-nome:has-text("Destaque POP"))', (li) => li.getAttribute('data-estilo'));
  await p.click(`[data-estilo-menu="${id}"]`); await p.click('[data-estilo-excluir]'); await espera(900);
  const c = await estiloP('Paragrafo de destaque', ['font-size']); const lista = await p.$$eval('[data-painel-estilos] .dc-est-nome span', (l) => l.map((x) => x.textContent));
  await p.click('[data-painel-estilos] [aria-label="Fechar o painel"]');
  certo(Math.round(parseFloat(c['font-size'])) === Math.round(11 / 0.75) && !lista.includes('Destaque POP'), JSON.stringify({ c, lista: lista.length }));
});

await caso('Ctrl+Shift+S (Aplicar Estilos): escrever "Citação" e aplicar', async () => {
  await noParagrafo('Texto comum'); await p.keyboard.press('Control+Shift+s'); await p.waitForSelector('[data-janela-aplicar-estilos]');
  await p.fill('[data-campo="nome"]', 'Citação'); await p.click('[data-janela-ok]'); await espera(500);
  const c = await estiloP('Texto comum', ['text-align']);
  certo(c['text-align'] === 'center', JSON.stringify(c));
});

await caso('Design: Fontes "Georgia" e o Tema Faceta (Trebuchet MS) mudam a letra do texto', async () => {
  await aba('Design'); await menu('fontesTemaDoc', 'design.fontes|Georgia');
  const a = await estiloP('Escopo do procedimento', ['font-family']), b = await estiloP('Paragrafo de destaque', ['font-family']);
  await menu('temasDoc', 'design.tema|Faceta'); const c = await estiloP('Paragrafo de destaque', ['font-family']);
  certo(/Georgia/.test(a['font-family']) && /Georgia/.test(b['font-family']) && /Trebuchet/.test(c['font-family']), JSON.stringify({ a, b, c }));
});

await caso('Conjunto de Estilos "Linhas (Simples)": o Título 1 ganha a linha embaixo; Espaçamento "Duplo" abre as linhas', async () => {
  const antes = await estiloP('Paragrafo de destaque', ['line-height']);
  await menu('conjuntoEstilosDoc', 'design.conjunto|Linhas (Simples)'); const t = await estiloP('Resultados da coleta', ['border-bottom-style']);
  await menu('espacamentoParDoc', 'design.espacamento|duplo'); const depois = await estiloP('Paragrafo de destaque', ['line-height']);
  certo(t['border-bottom-style'] === 'solid' && parseFloat(depois['line-height']) > parseFloat(antes['line-height']) * 1.6, JSON.stringify({ t, antes, depois }));
});

await caso('Cor da Página amarelo claro pinta as folhas; Bordas da Página (Caixa) desenha a moldura', async () => {
  await menu('corPaginaDoc', 'design.corPagina|FFF2CC'); await espera(400);
  const fundo = await p.$eval('.dc-folha', (f) => getComputedStyle(f).backgroundColor);
  await botao('design.bordasPagina'); await p.waitForSelector('[data-janela-bordas]');
  const abaPag = await p.getAttribute('[data-aba-bordas="pagina"]', 'aria-pressed');
  await p.click('[data-campo="config"][data-valor="caixa"]'); await p.click('[data-janela-ok]'); await espera(900);
  const m = await p.$eval('.dc-folha .dc-moldura', (d) => getComputedStyle(d).borderTopStyle).catch(() => '');
  certo(fundo === 'rgb(255, 242, 204)' && abaPag === 'true' && m === 'solid', JSON.stringify({ fundo, abaPag, m }));
});

await caso('Salvar como Word: w:background, pgBorders, o tema Faceta com Trebuchet, o Título 1 com borda, sem o Destaque POP', async () => {
  arq = await salvar('estilos.docx');
  const x = xmlDe(arq, 'word/document.xml'), st = xmlDe(arq, 'word/styles.xml'), tm = xmlDe(arq, 'word/theme/theme1.xml');
  const falta = [[/<w:background w:color="FFF2CC"\/>/, x], [/<w:pgBorders w:offsetFrom="page"><w:top w:val="single"/, x], [/<a:minorFont>\s*<a:latin typeface="Trebuchet MS"/, tm], [/<a:clrScheme name="Faceta">/, tm], [/heading 1"\/>[\s\S]*?<w:pBdr><w:bottom/, st], [/<w:pPrDefault><w:pPr>[\s\S]*?w:line="480"/, st]].filter(([r, t]) => !r.test(t)).map(([r]) => String(r));
  certo(!falta.length && !/Destaque POP/.test(st) && /w:val="Quote"/.test(st), JSON.stringify(falta));
});

await caso('Definir como Padrão: o documento novo nasce com o Título 1 de linha embaixo e as fontes Trebuchet', async () => {
  await aba('Design'); await botao('design.padrao'); await espera(300);
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Novo título'); await aba('Página Inicial'); await menu('estilosDoc', 'formatar.estilo|t1');
  const t = await estiloP('Novo título', ['border-bottom-style', 'font-family']);
  certo(t['border-bottom-style'] === 'solid' && /Trebuchet/.test(t['font-family']), JSON.stringify(t));
});

await caso('o LibreOffice abre o Word salvo', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('Resultados da coleta' in t and 'Escopo do procedimento' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await p.evaluate(() => { try { localStorage.removeItem('vertice-padrao-docx'); } catch { /* */ } });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
