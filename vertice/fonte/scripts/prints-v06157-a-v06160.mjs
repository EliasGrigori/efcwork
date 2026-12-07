/* Vértice Docs: as fotos das páginas de aprovação das v0.6.157 a v0.6.160 (antes = a publicada v0.6.156; depois = o dist).
   Uso: node scripts/prints-v06157-a-v06160.mjs <pasta publicada> <dist> <pasta de saída> */
import { chromium } from 'playwright';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const [ANTES, DEPOIS, SAIDA] = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pasta = (v) => { const d = join(SAIDA, v, 'fotos'); mkdirSync(d, { recursive: true }); return d; };
const IMG = join(mkdtempSync(join(tmpdir(), 'fotos-')), 'pomar.png');
execFileSync('python3', ['-c', `import sys,random
from PIL import Image, ImageDraw
random.seed(3); im=Image.new('RGB',(480,320),'#87b5e0'); d=ImageDraw.Draw(im); d.rectangle((0,200,480,320),fill='#4a8c2a')
for i in range(12):
    x=random.randint(0,460); d.ellipse((x,150+random.randint(0,40),x+60,230),fill=(30+random.randint(0,40),100+random.randint(0,60),30))
d.ellipse((360,30,430,100),fill='#ffd54a'); d.rectangle((140,120,260,220),fill='#c0392b'); d.polygon([(130,120),(200,60),(270,120)],fill='#7b241c'); im.save(sys.argv[1])`, IMG]);
async function abrir(dir, w = 1366, h = 860) {
  const srv = await servir(dir);
  const ctx = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: w < 500, isMobile: w < 500 });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; try { localStorage.removeItem('vertice-exibir-doc'); localStorage.removeItem('vertice-leitura-doc'); } catch { /* */ } });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  return { p, fim: async () => { await ctx.close(); srv.fechar(); } };
}
const espera = (p, ms) => p.waitForTimeout(ms);
const aba = (p, n) => p.click(`.tab:has-text("${n}")`);
const menu = async (p, m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(p, 350); if (cmd) { await p.click(`.rb-lista [data-cmd="${cmd}"]`); await espera(p, 700); } };
const foto = (p, v, nome) => p.screenshot({ path: join(pasta(v), nome + '.png') });
const T = 'A recepção confere o lote, a temperatura e o lacre de cada carga antes de liberar a descarga para a câmara fria. ';
async function noPar(p, t) { const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.startsWith(t)); el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect(); const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0; return { x: b.left + pad + 8, y: b.top + Math.min(9, b.height / 2) }; }, t); await p.mouse.click(r.x, r.y); await espera(p, 150); }
async function documento(p, partes = [['Objetivo', 2], ['Escopo', 2], ['Procedimento', 5], ['Registros', 3], ['Anexos', 3]], vezes = 4) {
  await p.click('.dc-texto');
  for (const [h, n] of partes) { await p.keyboard.type(h); await p.keyboard.press('Enter'); for (let i = 0; i < n; i++) { await p.keyboard.type(T.repeat(vezes)); await p.keyboard.press('Enter'); } }
  await p.keyboard.type('Fim do procedimento.');
  for (const [h] of partes) { await noPar(p, h); await p.keyboard.press(h === 'Escopo' ? 'Control+Alt+2' : 'Control+Alt+1'); await espera(p, 100); }
  await p.keyboard.press('Control+Home'); await espera(p, 400);
}

/* ---------- antes (v0.6.156) ---------- */
{ const { p, fim } = await abrir(ANTES); await p.click('.dc-texto'); await p.keyboard.type('Texto de exemplo.');
  await aba(p, 'Layout'); await foto(p, 'v0.6.157', 'antes-layout');
  await aba(p, 'Inserir'); await foto(p, 'v0.6.157', 'antes-inserir');
  await aba(p, 'Exibir'); await foto(p, 'v0.6.159', 'antes-exibir'); await foto(p, 'v0.6.160', 'antes-exibir');
  await aba(p, 'Página Inicial'); await foto(p, 'v0.6.160', 'antes-inicio');
  await aba(p, 'Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(p, 1200);
  const r = await p.$eval('.dc-texto img.dc-img', (im) => { const q = im.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); await p.mouse.click(r.x, r.y); await espera(p, 400);
  await aba(p, 'Formato da Imagem'); await foto(p, 'v0.6.158', 'antes-formato-imagem'); await fim(); }

/* ---------- v0.6.157 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await documento(p, [['Objetivo', 2], ['Procedimento', 3]], 3);
  await aba(p, 'Layout'); await foto(p, 'v0.6.157', 'depois-layout');
  await aba(p, 'Inserir'); await foto(p, 'v0.6.157', 'depois-inserir');
  await menu(p, 'folhaRostoDoc'); await foto(p, 'v0.6.157', 'menu-folha-rosto'); await p.click('.rb-lista [data-cmd="inserir.folhaRosto|pop"]'); await espera(p, 1000);
  await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await foto(p, 'v0.6.157', 'capa-pop');
  await aba(p, 'Inserir'); await menu(p, 'folhaRostoDoc', 'inserir.removerFolhaRosto');
  await aba(p, 'Layout'); await menu(p, 'numerosLinhaDoc', 'pagina.numerosLinha|continuo'); await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await foto(p, 'v0.6.157', 'numeros-linha');
  await aba(p, 'Layout'); await menu(p, 'numerosLinhaDoc', 'pagina.opcoesNumerosLinha'); await p.waitForSelector('[data-janela-numeros-linha]'); await foto(p, 'v0.6.157', 'janela-numeros-linha'); await p.keyboard.press('Escape'); await espera(p, 300);
  await aba(p, 'Layout'); await menu(p, 'numerosLinhaDoc', 'pagina.numerosLinha|nenhum');
  await aba(p, 'Layout'); await menu(p, 'hifenizacaoDoc', 'pagina.opcoesHifenizacao'); await p.waitForSelector('[data-janela-hifenizacao]'); await foto(p, 'v0.6.157', 'janela-hifenizacao'); await p.keyboard.press('Escape'); await espera(p, 300);
  await aba(p, 'Layout'); await p.click('.ribbon .rb-lanca[data-cmd="pagina.configurar"]'); await espera(p, 600); await foto(p, 'v0.6.157', 'janela-pagina-alinhamento'); await p.keyboard.press('Escape'); await espera(p, 300);
  await noPar(p, 'Fim do'); await p.keyboard.press('End'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(p, 500); await p.keyboard.type('Lote');
  await aba(p, 'Design da Tabela'); await menu(p, 'estilosTabDoc', 'tabelaDoc.novoEstilo'); await p.waitForSelector('[data-janela-estilo-tabela]'); await p.fill('[data-campo="nome"]', 'Tabela do POP');
  await p.$eval('[data-campo="cabFundo"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '#2f5496'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.$eval('[data-campo="cabCor"]', (i) => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(i, '#ffffff'); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.click('[data-campo="cabNegrito"]'); await foto(p, 'v0.6.157', 'janela-estilo-tabela'); await p.keyboard.press('Escape'); await espera(p, 300);
  await aba(p, 'Arquivo'); await p.click('.ribbon [data-cmd="arquivo.salvarModelo"]'); await p.waitForSelector('[data-janela-salvar-modelo]'); await p.fill('[data-campo="nome"]', 'Recebimento padrão'); await p.click('[data-janela-ok]'); await espera(p, 600);
  await aba(p, 'Arquivo'); await p.click('.ribbon [data-cmd="arquivo.novoModelo"]'); await p.waitForSelector('[data-janela-modelos]'); await foto(p, 'v0.6.157', 'janela-modelos');
  await p.click('[data-aba][data-valor="pessoais"], [data-campo="aba"][data-valor="pessoais"]'); await espera(p, 300); await foto(p, 'v0.6.157', 'janela-modelos-pessoais'); await p.keyboard.press('Escape'); await fim(); }
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto'); await p.keyboard.type('Caixas de texto ligadas: o texto que não cabe na primeira continua na segunda.');
  const F = await p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  const caixa = async (x0, x1, h) => { await aba(p, 'Inserir'); await menu(p, 'caixaTextoDoc', 'inserir.caixaTexto|desenhar'); await p.mouse.move(F.x + x0, F.y + 160); await p.mouse.down(); await p.mouse.move(F.x + x1, F.y + 160 + h, { steps: 5 }); await p.mouse.up(); await espera(p, 800); };
  await caixa(100, 330, 70); await p.keyboard.type('Primeira linha da caixa. Segunda linha da caixa. Terceira linha da caixa. Quarta linha da caixa. Quinta linha da caixa. Sexta linha.'); await p.mouse.click(F.x + 60, F.y + 700); await espera(p, 500);
  await caixa(420, 650, 110); await p.keyboard.press('Escape'); await p.mouse.click(F.x + 60, F.y + 700); await espera(p, 500);
  const cs = await p.$$('.dc-texto .dc-forma'); let a = cs[0], b = cs[1]; if (!(await a.evaluate((e) => /Primeira/.test(e.textContent)))) [a, b] = [b, a];
  const ra = await a.boundingBox(); await p.mouse.click(ra.x + 4, ra.y + 4); await espera(p, 400); await aba(p, 'Formato da Forma'); await p.click('.ribbon [data-cmd="formaDoc.criarVinculo"]'); await espera(p, 400);
  const rb = await b.boundingBox(); await p.mouse.click(rb.x + rb.width / 2, rb.y + rb.height / 2); await espera(p, 1200); await p.mouse.click(F.x + 60, F.y + 700); await espera(p, 500);
  await foto(p, 'v0.6.157', 'caixas-ligadas'); await fim(); }

/* ---------- v0.6.158 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await p.click('.dc-texto'); await p.keyboard.type('Foto do pomar para o relatório.'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(p, 1200);
  const img = async () => { const r = await p.$eval('.dc-texto img.dc-img', (im) => { const q = im.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); await p.mouse.click(r.x, r.y); await espera(p, 400); await aba(p, 'Formato da Imagem'); };
  await img(); await foto(p, 'v0.6.158', 'depois-formato-imagem');
  await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(p, 1500); await foto(p, 'v0.6.158', 'galeria-artisticos'); await p.click('[data-artistico="lapis"]'); await espera(p, 1500);
  await p.mouse.click(5, 500); await foto(p, 'v0.6.158', 'imagem-lapis');
  await img(); await p.click('.ribbon [data-menu-faixa="artisticosImgDoc"]'); await espera(p, 800); await p.click('[data-artistico="aquarela"]'); await espera(p, 1500); await p.mouse.click(5, 500); await foto(p, 'v0.6.158', 'imagem-aquarela');
  await p.click('.dc-texto > .dc-p >> nth=0'); await p.keyboard.press('End');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(p, 400); await p.click('[data-forma-gal="roundRect"], [data-forma-gal="rect"]'); await espera(p, 400);
  const F = await p.$eval('.dc-folha', (f) => { const r = f.getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await p.mouse.move(F.x + 520, F.y + 120); await p.mouse.down(); await p.mouse.move(F.x + 700, F.y + 230, { steps: 4 }); await p.mouse.up(); await espera(p, 900);
  const forma = async () => { const r = await p.$eval('.dc-texto .dc-forma', (f) => { const q = f.getBoundingClientRect(); return { x: q.left + 6, y: q.top + 6 }; }); await p.mouse.click(r.x, r.y); await espera(p, 400); await aba(p, 'Formato da Forma'); };
  await forma(); await foto(p, 'v0.6.158', 'depois-formato-forma');
  await p.click('.ribbon [data-menu-faixa="preenchimentoFormaDoc"]'); await espera(p, 400); await foto(p, 'v0.6.158', 'galeria-gradiente'); await p.click('[data-gradiente="escuro:baixo"]'); await espera(p, 600);
  await forma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(p, 400); await foto(p, 'v0.6.158', 'galeria-sombra'); await p.click('[data-efeito="sombra:extBaixoDir"]'); await espera(p, 500);
  await forma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(p, 300); await p.click('[data-parte-efeito="brilho"]'); await foto(p, 'v0.6.158', 'galeria-brilho'); await p.keyboard.press('Escape');
  await forma(); await p.click('.ribbon [data-menu-faixa="efeitosFormaDoc"]'); await espera(p, 300); await p.click('[data-parte-efeito="bisel"]'); await foto(p, 'v0.6.158', 'galeria-bisel'); await p.click('[data-efeito="bisel:circle"]'); await espera(p, 600);
  await p.mouse.click(5, 500); await espera(p, 400); await foto(p, 'v0.6.158', 'forma-com-efeitos');
  await forma(); await p.click('.ribbon [data-menu-faixa="preenchimentoFormaDoc"]'); await espera(p, 300); await p.click('.rb-lista [data-cmd="formaDoc.painel"]'); await p.waitForSelector('[data-janela-forma]'); await foto(p, 'v0.6.158', 'janela-mais-gradientes'); await p.keyboard.press('Escape'); await fim(); }

/* ---------- v0.6.159 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await documento(p);
  const ex = async (cmd) => { await aba(p, 'Exibir'); await p.click(`.ribbon [data-cmd="${cmd}"]`); await espera(p, 1000); };
  await aba(p, 'Exibir'); await foto(p, 'v0.6.159', 'depois-exibir');
  await ex('exibir.navegacao'); await ex('exibir.regua'); await noPar(p, 'A recepção'); await espera(p, 500); await foto(p, 'v0.6.159', 'navegacao-regua');
  await p.fill('[data-nav-busca]', 'lacre'); await espera(p, 900); await foto(p, 'v0.6.159', 'navegacao-resultados'); await p.fill('[data-nav-busca]', '');
  await p.click('[data-nav-aba="paginas"]'); await espera(p, 1200); await foto(p, 'v0.6.159', 'navegacao-paginas'); await p.click('[data-nav-fechar]'); await ex('exibir.regua');
  await ex('exibir.grade'); await foto(p, 'v0.6.159', 'linhas-grade'); await ex('exibir.grade');
  await ex('exibir.variasPaginas'); await foto(p, 'v0.6.159', 'varias-paginas');
  await ex('exibir.ladoALado'); await foto(p, 'v0.6.159', 'lado-a-lado'); await ex('exibir.vertical');
  await ex('exibir.web'); await foto(p, 'v0.6.159', 'layout-web');
  await ex('exibir.rascunho'); await foto(p, 'v0.6.159', 'rascunho'); await ex('exibir.impressao');
  await ex('exibir.foco'); await foto(p, 'v0.6.159', 'foco'); await p.keyboard.press('Escape'); await espera(p, 400);
  await ex('exibir.leitura'); await p.waitForSelector('[data-modo-leitura]'); await espera(p, 800); await foto(p, 'v0.6.159', 'leitura');
  await p.click('[data-leitura-menu]'); await espera(p, 300); await foto(p, 'v0.6.159', 'leitura-menu');
  await p.click('[data-leitura="cor:sepia"]'); await p.click('[data-leitura-menu]'); await espera(p, 500); await foto(p, 'v0.6.159', 'leitura-sepia');
  await p.click('[data-leitura-menu]'); await p.click('[data-leitura="cor:inverso"]'); await p.click('[data-leitura="layout:papel"]'); await p.click('[data-leitura-menu]'); await espera(p, 800); await foto(p, 'v0.6.159', 'leitura-papel-inverso'); await fim(); }
{ const { p, fim } = await abrir(DEPOIS, 390, 844); await documento(p, [['Objetivo', 2], ['Procedimento', 2]], 2);
  await aba(p, 'Exibir').catch(() => {}); await p.click('.ribbon [data-cmd="exibir.navegacao"]').catch(() => {}); await espera(p, 900); await foto(p, 'v0.6.159', 'celular-navegacao'); await fim(); }

/* ---------- v0.6.160 ---------- */
{ const { p, fim } = await abrir(DEPOIS); await documento(p);
  await aba(p, 'Página Inicial'); await p.click('.ribbon [data-menu-faixa="localizarDoc"]'); await espera(p, 300); await foto(p, 'v0.6.160', 'menu-localizar');
  await p.click('.rb-lista [data-cmd="editar.localizacaoAvancada"]'); await p.waitForSelector('[data-janela-localizar]'); await p.fill('[data-campo="localizar"]', 'lacre'); await p.click('[data-la-mais]'); await p.click('[data-op="palavra"]'); await p.click('[data-la="proxima"]'); await espera(p, 500); await foto(p, 'v0.6.160', 'janela-localizar-avancada');
  await p.click('[data-la-aba="substituir"]'); await p.click('[data-campo="localizar"]'); await p.click('[data-la-menu="especial"]'); await espera(p, 200); await foto(p, 'v0.6.160', 'janela-substituir-especial'); await p.keyboard.press('Escape'); await espera(p, 200);
  await p.click('[data-la-aba="irpara"]').catch(() => {}); await espera(p, 200);
  if (!(await p.$('[data-janela-localizar]'))) { await p.keyboard.press('F5'); await p.waitForSelector('[data-janela-localizar]'); }
  else await p.click('[data-la-aba="irpara"]');
  await p.selectOption('[data-campo="alvo"]', 'titulo'); await p.fill('[data-campo="numero"]', '3'); await p.click('[data-ir="proximo"]'); await espera(p, 500); await foto(p, 'v0.6.160', 'janela-ir-para'); await p.keyboard.press('Escape'); await espera(p, 300);
  await noPar(p, 'Registros'); await aba(p, 'Página Inicial'); await menu(p, 'selecionarDoc', 'editar.selecionarSemelhante'); await espera(p, 500); await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await foto(p, 'v0.6.160', 'selecionar-semelhante');
  await p.keyboard.press('ArrowRight');
  await aba(p, 'Exibir'); await foto(p, 'v0.6.160', 'depois-exibir');
  await p.click('.ribbon [data-cmd="exibir.topicos"]'); await espera(p, 1000); await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await foto(p, 'v0.6.160', 'topicos');
  await noPar(p, 'Procedimento'); await p.click('.ribbon [data-cmd="topicos.recolher"]'); await espera(p, 400); await noPar(p, 'Objetivo'); await p.click('.ribbon [data-cmd="topicos.recolher"]'); await espera(p, 400);
  await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await foto(p, 'v0.6.160', 'topicos-recolhidos'); await fim(); }

await nav.close();
console.log('fotos prontas');
