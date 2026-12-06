/* Vértice Docs v0.6.157 (0.7.7d): Modelos (Novo a partir de Modelo, Salvar como Modelo, Modelos Pessoais neste aparelho),
   Inserir › Folha de Rosto (as do Word e as de qualidade), Layout › Números de Linha, Hifenização, Direção do Texto e Alinhamento
   vertical, Design da Tabela › Novo, Modificar e Excluir Estilo de Tabela e Criar Vínculo entre caixas de texto; o .docx.
   Falha na v0.6.156. Dados inventados. Uso: node scripts/testar-modelos-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'modelos-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = async (cmd) => { await p.click(`.ribbon [data-cmd="${cmd}"]`); await espera(600); };
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(300); await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(700); };
/** o texto que está em cima da folha i (os parágrafos ficam numa camada por cima das folhas) */
const textoFolha = (i) => p.evaluate((i) => { const f = document.querySelectorAll('.dc-folha')[i]; if (!f) return ''; const r = f.getBoundingClientRect(); return [...document.querySelectorAll('.dc-texto > .dc-p')].filter((e) => { const q = e.getBoundingClientRect(); return q.height > 0 && q.top >= r.top - 1 && q.top < r.bottom; }).map((e) => e.textContent).join('\n'); }, i);
const folha = () => p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width }; });
async function arrastar(x0, y0, x1, y1) { await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 3 }); await p.mouse.move(x1, y1, { steps: 3 }); await p.mouse.up(); await espera(800); }
async function noParagrafo(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); return { x: q.left + 20, y: q.top + Math.min(q.height / 2, 9) }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
const salvar = async (nome) => { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const f = join(pasta, nome); await d.saveAs(f); return f; };
const LONGO = 'A recepção confere o lote, a temperatura e o lacre de cada carga antes de liberar a descarga para a câmara fria. ';

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Relatorio de recebimento'); await p.keyboard.press('Enter');
await p.keyboard.type(LONGO.repeat(3)); await p.keyboard.press('Enter');
await p.keyboard.type('Conclusao do recebimento.'); await espera(500);

await caso('a faixa tem os botões do Word: Arquivo (Novo a partir de Modelo, Salvar como Modelo, Modelos Pessoais), Inserir › Folha de Rosto e Layout › Números de Linha, Hifenização e Direção do Texto', async () => {
  await aba('Arquivo'); const a = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((x) => x.getAttribute('data-cmd')));
  await aba('Inserir'); const i = !!(await p.$('.ribbon [data-menu-faixa="folhaRostoDoc"]'));
  await aba('Layout'); const l = await p.$$eval('.ribbon [data-menu-faixa]', (x) => x.map((y) => y.getAttribute('data-menu-faixa')));
  certo(['arquivo.novoModelo', 'arquivo.salvarModelo', 'arquivo.modelosPessoais'].every((x) => a.includes(x)) && i && ['numerosLinhaDoc', 'hifenizacaoDoc', 'direcaoTextoDoc'].every((x) => l.includes(x)), JSON.stringify({ i, l }));
});

await caso('Folha de Rosto: o menu tem as do Word e as de qualidade; a de POP entra sozinha na 1ª folha e o texto passa para a 2ª', async () => {
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="folhaRostoDoc"]'); await espera(300);
  const itens = await p.$$eval('.rb-lista [data-cmd]', (l) => l.map((x) => x.textContent.trim()));
  await p.click('.rb-lista [data-cmd="inserir.folhaRosto|pop"]'); await espera(900);
  const f1 = await textoFolha(0), f2 = await textoFolha(1);
  certo(['Simples', 'Faixa', 'Linhas', 'Moldura', 'POP', 'Relatório Técnico', 'Laudo de Análise'].every((x) => itens.some((y) => y.startsWith(x))) && /PROCEDIMENTO OPERACIONAL PADRÃO/.test(f1) && !/Relatorio de recebimento/.test(f1) && /Relatorio de recebimento/.test(f2), JSON.stringify({ itens, f1: f1.slice(0, 120), f2: f2.slice(0, 60) }));
});

await caso('Folha de Rosto de novo troca a capa (não empilha); Remover Folha de Rosto tira só a capa', async () => {
  await aba('Inserir'); await menu('folhaRostoDoc', 'inserir.folhaRosto|faixa');
  const n = await p.$$eval('.dc-folha', (l) => l.length), t1 = await textoFolha(0);
  await aba('Inserir'); await menu('folhaRostoDoc', 'inserir.removerFolhaRosto');
  const t2 = await textoFolha(0);
  certo(n === 2 && !/PROCEDIMENTO OPERACIONAL/.test(t1) && /Título do documento/.test(t1) && /^Relatorio de recebimento/.test(t2.trim()), JSON.stringify({ n, t1: t1.slice(0, 80), t2: t2.slice(0, 40) }));
});

await caso('Números de Linha › Contínuo: os números aparecem na margem esquerda da folha, um por linha', async () => {
  await aba('Layout'); await menu('numerosLinhaDoc', 'pagina.numerosLinha|continuo');
  const nums = await p.$$eval('.dc-folha .dc-num-linha', (l) => l.map((x) => ({ n: x.textContent, x: x.getBoundingClientRect().left })));
  const fl = await folha(), p0 = await p.$eval('.dc-texto > .dc-p', (e) => e.getBoundingClientRect().left);
  certo(nums.length >= 4 && nums[0].n === '1' && nums[1].n === '2' && nums.every((x) => x.x < p0 && x.x > fl.x), JSON.stringify({ nums: nums.slice(0, 5), p0 }));
});

await caso('Opções de Numeração de Linha: Intervalo 2 mostra só os pares; o .docx guarda w:lnNumType com countBy', async () => {
  await aba('Layout'); await menu('numerosLinhaDoc', 'pagina.opcoesNumerosLinha'); await p.waitForSelector('[data-janela-numeros-linha]');
  await p.fill('[data-campo="contar"]', '2'); await p.click('[data-janela-ok]'); await espera(800);
  const nums = await p.$$eval('.dc-folha .dc-num-linha', (l) => l.map((x) => Number(x.textContent)));
  const x = xmlDe(await salvar('linhas.docx'), 'word/document.xml');
  certo(nums.length >= 2 && nums.every((n) => n % 2 === 0) && /<w:lnNumType w:countBy="2"/.test(x), JSON.stringify({ nums, ln: (/<w:lnNumType[^>]*>/.exec(x) || [''])[0] }));
});

await caso('Números de Linha › Nenhum tira os números', async () => {
  await aba('Layout'); await menu('numerosLinhaDoc', 'pagina.numerosLinha|nenhum');
  certo(!(await p.$('.dc-folha .dc-num-linha')), 'ainda tem números');
});

await caso('Hifenização › Automática: os parágrafos dividem as palavras; o settings.xml guarda autoHyphenation no lugar do Word', async () => {
  await aba('Layout'); await menu('hifenizacaoDoc', 'pagina.hifenizacao|auto');
  const h = await p.$eval('.dc-texto > .dc-p', (e) => getComputedStyle(e).hyphens);
  const s = xmlDe(await salvar('hifen.docx'), 'word/settings.xml');
  certo(h === 'auto' && /<w:defaultTabStop[^>]*\/><w:autoHyphenation\/>/.test(s), JSON.stringify({ h, s: (/<w:defaultTabStop[\s\S]{0,120}/.exec(s) || [''])[0] }));
});

await caso('Opções de Hifenização: desligar volta ao normal e a janela mostra a zona em cm', async () => {
  await aba('Layout'); await menu('hifenizacaoDoc', 'pagina.opcoesHifenizacao'); await p.waitForSelector('[data-janela-hifenizacao]');
  const zona = await p.inputValue('[data-campo="zona"]'); await p.click('[data-campo="auto"]'); await p.click('[data-janela-ok]'); await espera(800);
  const h = await p.$eval('.dc-texto > .dc-p', (e) => getComputedStyle(e).hyphens);
  certo(zona === '0,63' && h !== 'auto', JSON.stringify({ zona, h }));
});

await caso('Configurar Página › Alinhamento vertical Centralizado: o texto desce para o meio da folha; o .docx guarda w:vAlign', async () => {
  const antes = await p.$eval('.dc-texto > .dc-p', (e) => e.getBoundingClientRect().top);
  await aba('Layout'); await p.click('.ribbon .rb-lanca[data-cmd="pagina.configurar"]'); await espera(500);
  await p.click('[data-aba="layout"], [data-aba-pagina="layout"], button:has-text("Layout")').catch(() => {});
  await p.selectOption('[data-campo="vAlign"]', 'center').catch(async () => { await p.click('[data-campo="vAlign"][data-valor="center"]'); });
  await p.click('[data-janela-ok]'); await espera(900);
  const depois = await p.$eval('.dc-texto > .dc-p', (e) => e.getBoundingClientRect().top);
  const x = xmlDe(await salvar('valign.docx'), 'word/document.xml');
  certo(depois - antes > 150 && /<w:vAlign w:val="center"\/>/.test(x), JSON.stringify({ antes, depois }));
});

await caso('Alinhamento vertical Superior volta o texto para cima e tira o w:vAlign', async () => {
  await aba('Layout'); await p.click('.ribbon .rb-lanca[data-cmd="pagina.configurar"]'); await espera(500);
  await p.click('[data-aba="layout"], [data-aba-pagina="layout"], button:has-text("Layout")').catch(() => {});
  await p.selectOption('[data-campo="vAlign"]', 'top').catch(async () => { await p.click('[data-campo="vAlign"][data-valor="top"]'); });
  await p.click('[data-janela-ok]'); await espera(900);
  const x = xmlDe(await salvar('valign2.docx'), 'word/document.xml'), t = await p.$eval('.dc-texto > .dc-p', (e) => e.getBoundingClientRect().top), fl = await folha();
  certo(!/<w:vAlign/.test(x) && t - fl.y < 140, JSON.stringify({ t, fy: fl.y }));
});

await caso('Design da Tabela › Novo Estilo de Tabela: a janela com prévia cria o estilo e ele vale na tabela (cabeçalho pintado)', async () => {
  await noParagrafo('Conclusao do recebimento'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(500);
  await p.keyboard.type('Lote'); await espera(200);
  await aba('Design da Tabela'); await menu('estilosTabDoc', 'tabelaDoc.novoEstilo'); await p.waitForSelector('[data-janela-estilo-tabela]');
  const previa = !!(await p.$('[data-previa-tabela]'));
  await p.fill('[data-campo="nome"]', 'Tabela do POP');
  await p.$eval('[data-campo="cabFundo"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '#c00000'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('[data-janela-ok]'); await espera(900);
  const fundo = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => getComputedStyle(td).backgroundColor);
  const arq = await salvar('estilo-tab.docx'), st = xmlDe(arq, 'word/styles.xml'), d = xmlDe(arq, 'word/document.xml');
  certo(previa && fundo === 'rgb(192, 0, 0)' && /w:type="table" w:customStyle="1" w:styleId="EstiloTabela"/.test(st) && /Tabela do POP/.test(st) && /<w:tblStyle w:val="EstiloTabela"\/>/.test(d), JSON.stringify({ previa, fundo }));
});

await caso('Modificar Estilo de Tabela abre com os valores do estilo e muda a cor; Excluir tira o estilo e a tabela volta ao normal', async () => {
  await p.click('.dc-texto table.dc-tab-ed td'); await espera(200);
  await aba('Design da Tabela'); await menu('estilosTabDoc', 'tabelaDoc.modificarEstilo'); await p.waitForSelector('[data-janela-estilo-tabela]');
  const nome = await p.inputValue('[data-campo="nome"]'), cor = await p.inputValue('[data-campo="cabFundo"]');
  await p.$eval('[data-campo="cabFundo"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '#00b050'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('[data-janela-ok]'); await espera(900);
  const f1 = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => getComputedStyle(td).backgroundColor);
  await p.click('.dc-texto table.dc-tab-ed td'); await aba('Design da Tabela'); await menu('estilosTabDoc', 'tabelaDoc.excluirEstilo');
  const f2 = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => getComputedStyle(td).backgroundColor);
  const st = xmlDe(await salvar('estilo-tab2.docx'), 'word/styles.xml');
  certo(nome === 'Tabela do POP' && cor === '#c00000' && f1 === 'rgb(0, 176, 80)' && f2 !== f1 && !/Tabela do POP/.test(st), JSON.stringify({ nome, cor, f1, f2 }));
});

await caso('Direção do Texto na célula: Girar 90° deixa o texto em pé; o .docx guarda w:textDirection', async () => {
  await p.click('.dc-texto table.dc-tab-ed td'); await aba('Layout'); await menu('direcaoTextoDoc', 'pagina.direcaoTexto|vert');
  const wm = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => { const c = td.querySelector('.dc-p') || td; return getComputedStyle(td).writingMode + '|' + getComputedStyle(c).writingMode; });
  const d = xmlDe(await salvar('direcao.docx'), 'word/document.xml');
  certo(/vertical/.test(wm) && /<w:textDirection w:val="tbRl"\/>/.test(d), wm);
});

await caso('Criar Vínculo: o texto que não cabe na 1ª caixa continua na 2ª, linha inteira; o .docx guarda wps:linkedTxbx', async () => {
  await p.click('.dc-texto > .dc-p >> nth=0'); await p.keyboard.press('Control+Home');
  const F = await folha();
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="caixaTextoDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="inserir.caixaTexto|desenhar"]'); await espera(500);
  await arrastar(F.x + 100, F.y + 420, F.x + 330, F.y + 470);
  await p.keyboard.type('Primeira linha da caixa. Segunda linha da caixa. Terceira linha da caixa. Quarta linha da caixa. Quinta linha.'); await p.mouse.click(F.x + 60, F.y + 900); await espera(700);
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="caixaTextoDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="inserir.caixaTexto|desenhar"]'); await espera(500);
  await arrastar(F.x + 420, F.y + 420, F.x + 650, F.y + 520); await p.keyboard.press('Escape'); await p.mouse.click(F.x + 60, F.y + 900); await espera(600);
  const cx0 = await p.$$('.dc-texto .dc-forma'); certo(cx0.length >= 2, 'caixas ' + cx0.length); const caixas = []; for (const c of cx0) if (await c.evaluate((e) => /Primeira/.test(e.textContent))) caixas.unshift(c); else caixas.push(c);
  const a = await caixas[0].boundingBox(); await p.mouse.click(a.x + 4, a.y + 4); await espera(400);
  await aba('Formato da Forma'); await botao('formaDoc.criarVinculo');
  const b = await caixas[1].boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await espera(1200);
  const vis = await p.$$eval('.dc-texto .dc-forma .dc-forma-texto[data-cadeia]', (l) => l.map((t) => { const r = t.getBoundingClientRect(), c = t.firstElementChild; const ri = document.createRange(); ri.selectNodeContents(c); const rects = [...ri.getClientRects()].filter((q) => q.height > 0 && q.top >= r.top - 1 && q.bottom <= r.bottom + 1); return { seq: t.getAttribute('data-seq'), linhas: new Set(rects.map((q) => Math.round(q.top))).size, vis: getComputedStyle(t).visibility, clip: t.style.clipPath }; }));
  const d = xmlDe(await salvar('vinculo.docx'), 'word/document.xml');
  certo(vis.length === 2 && vis.every((x) => x.vis === 'visible' && x.linhas >= 1) && /<wps:txbx id="\d+"/.test(d) && /<wps:linkedTxbx id="\d+" seq="1"\/>/.test(d), JSON.stringify({ vis }));
});

await caso('Quebrar Vínculo: a 2ª caixa fica vazia de novo e o texto volta todo para a 1ª', async () => {
  const cx0 = await p.$$('.dc-texto .dc-forma'); const caixas = []; for (const c of cx0) if (await c.evaluate((e) => /Primeira/.test(e.textContent) && !e.querySelector('[data-seq="1"]'))) caixas.unshift(c); else caixas.push(c); const a = await caixas[0].boundingBox(); await p.mouse.click(a.x + 4, a.y + 4); await espera(400);
  await aba('Formato da Forma'); await botao('formaDoc.quebrarVinculo'); await espera(600);
  const d = xmlDe(await salvar('vinculo2.docx'), 'word/document.xml'), n = await p.$$eval('[data-cadeia]', (l) => l.length);
  certo(!/linkedTxbx/.test(d) && n <= 1, 'cadeias ' + n);
});

await caso('Salvar como Modelo guarda neste aparelho; Modelos Pessoais lista e cria o documento novo com o mesmo texto', async () => {
  await aba('Arquivo'); await botao('arquivo.salvarModelo'); await p.waitForSelector('[data-janela-salvar-modelo]');
  await p.fill('[data-campo="nome"]', 'Recebimento padrão'); await p.click('[data-janela-ok]'); await espera(600);
  const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-modelos-docx') || '[]').map((m) => m.nome));
  await aba('Arquivo'); await botao('arquivo.modelosPessoais'); await p.waitForSelector('[data-janela-modelos]');
  const lista = await p.$$eval('[data-janela-modelos] .dc-modelo b', (l) => l.map((x) => x.textContent));
  await p.click('[data-janela-ok]'); await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]');
  const t = await p.$eval('.dc-texto', (e) => e.innerText);
  certo(guardado[0] === 'Recebimento padrão' && lista.includes('Recebimento padrão') && /Relatorio de recebimento/.test(t), JSON.stringify({ guardado, lista }));
});

await caso('Novo a partir de Modelo › POP: o documento novo vem com Objetivo, Escopo e Procedimento em Títulos', async () => {
  await aba('Arquivo'); await botao('arquivo.novoModelo'); await p.waitForSelector('[data-janela-modelos]');
  const nomes = await p.$$eval('[data-janela-modelos] .dc-modelo b', (l) => l.map((x) => x.textContent));
  await p.click('[data-modelo="pop"]'); await p.click('[data-janela-ok]'); await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]');
  const t = await p.$eval('.dc-texto', (e) => e.innerText), h = await p.$$eval('.dc-texto > .dc-p', (l) => l.filter((e) => /OBJETIVO/i.test(e.textContent)).map((e) => getComputedStyle(e).fontSize));
  certo(['Documento em branco', 'POP (Procedimento Operacional Padrão)', 'Relatório técnico', 'Ata de reunião'].every((x) => nomes.includes(x)) && /PROCEDIMENTO OPERACIONAL PADRÃO/.test(t) && /Objetivo/i.test(t) && h.length && parseFloat(h[0]) > 15, JSON.stringify({ nomes, h }));
});

await caso('Modelos Pessoais: a lixeira tira o modelo da lista e do aparelho', async () => {
  await aba('Arquivo'); await botao('arquivo.modelosPessoais'); await p.waitForSelector('[data-janela-modelos]');
  await p.click('[data-janela-modelos] [data-tirar]'); await espera(300);
  const vazio = !!(await p.$('[data-sem-modelos]')), ls = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-modelos-docx') || '[]').length);
  await p.keyboard.press('Escape');
  certo(vazio && ls === 0, JSON.stringify({ vazio, ls }));
});

await caso('a capa de Laudo vai para o Word e abre no LibreOffice com o texto da capa e o do corpo', async () => {
  await aba('Inserir'); await menu('folhaRostoDoc', 'inserir.folhaRosto|laudo');
  const arq = await salvar('laudo.docx');
  const r = py(`import sys,subprocess,tempfile,glob
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('LAUDO' in t.upper() and 'OBJETIVO' in t.upper()) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
