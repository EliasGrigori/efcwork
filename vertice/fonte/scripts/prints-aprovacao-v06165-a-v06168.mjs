/* Vértice Docs — fotos das páginas de aprovação das v0.6.165 a v0.6.168 (lote 0.8.0: Equação, SmartArt e WordArt, Desenhar).
   Uso: node scripts/prints-aprovacao-v06165-a-v06168.mjs <pasta do dist novo> <pasta do dist de antes (v0.6.164)> <pasta de saída> */
import { chromium } from 'playwright';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const [NOVO, ANTES, SAIDA] = process.argv.slice(2);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pasta = (v) => { const d = join(SAIDA, v, 'fotos'); mkdirSync(d, { recursive: true }); return d; };
const erros = [];
async function abrir(dist) {
  const srv = await servir(dist);
  const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  return { p, fechar: async () => { await ctx.close(); srv.fechar(); } };
}
const foto = (p, v, nome, clip) => p.screenshot({ path: join(pasta(v), nome + '.png'), ...(clip ? { clip } : {}) });
const FAIXA = { x: 0, y: 0, width: 1366, height: 200 };
const espera = (p, ms) => p.waitForTimeout(ms);
const aba = (p, n) => p.click(`.tab:has-text("${n}")`);
const menu = async (p, m) => { await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta`).catch(() => p.click(`.ribbon [data-menu-faixa="${m}"]`)); await espera(p, 450); };
const traco = async (p, pts, passos = 3) => { await p.mouse.move(pts[0][0], pts[0][1]); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(x, y, { steps: passos }); await p.mouse.up(); };
const circulo = (cx, cy, rx, ry, n = 32) => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((i / n) * 2 * Math.PI), cy + ry * Math.sin((i / n) * 2 * Math.PI)]);
async function salvar(p, nome) {
  await aba(p, 'Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(SAIDA, nome + '.docx'); await d.saveAs(arq); return arq;
}
function noLibreOffice(arq, v, nome) {
  if (!existsSync('/usr/bin/soffice')) return;
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', SAIDA, arq], { timeout: 150000, stdio: 'ignore' });
  execFileSync('pdftoppm', ['-png', '-r', '70', '-f', '1', '-l', '1', '-singlefile', arq.replace(/\.docx$/, '.pdf'), join(pasta(v), nome)]);
}

/* ---------- antes (v0.6.164) ---------- */
{
  const { p, fechar } = await abrir(ANTES);
  await aba(p, 'Inserir'); await espera(p, 500); await foto(p, 'v0.6.165', 'antes-inserir', FAIXA);
  await aba(p, 'Revisão'); await espera(p, 500); await foto(p, 'v0.6.168', 'antes-revisao', FAIXA);
  await fechar();
}

/* ---------- v0.6.165 e v0.6.166: Equação ---------- */
{
  const { p, fechar } = await abrir(NOVO);
  await p.keyboard.type('Cálculo do coeficiente de variação das análises:'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); await espera(p, 500); await foto(p, 'v0.6.165', 'depois-inserir', FAIXA);
  await menu(p, 'equacaoDoc'); await p.waitForSelector('[data-eq-pronta]'); await espera(p, 400); await foto(p, 'v0.6.165', 'prontas');
  await p.click('[data-eq-pronta="cv"]'); await espera(p, 900);
  await p.keyboard.press('Escape'); await p.keyboard.press('End'); await p.keyboard.press('Enter');
  await p.keyboard.press('Alt+Equal'); await espera(p, 700); await foto(p, 'v0.6.165', 'nova-equacao');
  await p.keyboard.type('x='); await menu(p, 'fracaoEq'); await espera(p, 200); await foto(p, 'v0.6.165', 'estruturas-fracao');
  await p.click('[data-eq-modelo="fr.bar"]'); await espera(p, 500);
  await p.keyboard.type('a'); await p.keyboard.press('ArrowDown'); await p.keyboard.type('b-1'); await espera(p, 400);
  await foto(p, 'v0.6.165', 'escrevendo');
  await menu(p, 'simbolosEq'); await espera(p, 300); await foto(p, 'v0.6.165', 'simbolos'); await p.keyboard.press('Escape'); await espera(p, 200);
  const fr = await p.evaluate(() => { const e = document.querySelector('.dc-eq-vista.dc-eq-sel mfrac') || document.querySelector('.dc-eq-vista mfrac'); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 4 }; });
  await p.mouse.click(fr.x, fr.y, { button: 'right' }); await espera(p, 500); await foto(p, 'v0.6.165', 'comandos'); await p.keyboard.press('Escape'); await espera(p, 200);
  /* em linha no texto */
  await p.evaluate(() => { const l = document.querySelectorAll('.dc-area .dc-texto > .dc-p'); l[l.length - 1].scrollIntoView({ block: 'center' }); });
  const fim = await p.evaluate(() => { const l = document.querySelectorAll('.dc-area .dc-texto > .dc-p'); const r = l[l.length - 1].getBoundingClientRect(); return { x: r.right - 3, y: r.top + r.height / 2 }; });
  await p.mouse.click(fim.x, fim.y + 30); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await p.keyboard.type('A área do círculo é '); await p.keyboard.press('Alt+Equal'); await espera(p, 400); await p.keyboard.type('A=πr^2 '); await espera(p, 300);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('End'); await p.keyboard.type(', com r em metros.'); await espera(p, 300);
  await p.keyboard.press('Enter'); await p.keyboard.press('Alt+Equal'); await espera(p, 300);
  await menu(p, 'matrizEq'); await p.click('[data-eq-modelo="id.2"]').catch(() => {}); await espera(p, 500);
  await p.keyboard.press('Escape'); await espera(p, 300);
  await foto(p, 'v0.6.165', 'documento');
  /* v0.6.166 */
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.press('Alt+Equal'); await espera(p, 500);
  await foto(p, 'v0.6.166', 'conversoes', FAIXA);
  await p.keyboard.type('y=x^2+a/b'); await espera(p, 300); await foto(p, 'v0.6.166', 'unicode-antes');
  await p.keyboard.type(' '); await espera(p, 400); await foto(p, 'v0.6.166', 'unicode-depois');
  await menu(p, 'converterEq'); await espera(p, 300); await foto(p, 'v0.6.166', 'converter-menu');
  await p.click('.rb-lista [data-cmd="equacao.converter|atualLin"]').catch(() => p.keyboard.press('Escape')); await espera(p, 500); await foto(p, 'v0.6.166', 'linear');
  await menu(p, 'converterEq'); await p.click('.rb-lista [data-cmd="equacao.converter|atualProf"]').catch(() => p.keyboard.press('Escape')); await espera(p, 500);
  await p.click('.ribbon [data-cmd="equacao.numero"]'); await espera(p, 500);
  await p.keyboard.press('Escape'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.press('Alt+Equal'); await espera(p, 400);
  await p.click('.ribbon [data-cmd="equacao.latex"]'); await espera(p, 300);
  await p.keyboard.type('\\frac{1}{2}+\\sqrt[3]{x} '); await espera(p, 500);
  await p.click('.ribbon [data-cmd="equacao.numero"]'); await espera(p, 500);
  await p.click('.ribbon [data-cmd="equacao.unicode"]'); await espera(p, 200);
  await p.keyboard.press('Escape'); await espera(p, 300);
  await foto(p, 'v0.6.166', 'latex-numero');
  const arq = await salvar(p, 'equacoes'); noLibreOffice(arq, 'v0.6.166', 'libreoffice-equacoes');
  await fechar();
}

/* ---------- v0.6.167: SmartArt e WordArt ---------- */
{
  const { p, fechar } = await abrir(NOVO);
  await p.keyboard.type('Ciclo de melhoria da qualidade:'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="inserir.smartArt"]'); await p.waitForSelector('.dc-jan-smartart [data-sa-layout]'); await espera(p, 500);
  await p.click('[data-sa-grupo="Ciclo"]'); await p.click('[data-sa-layout="cycle2"]'); await espera(p, 300); await foto(p, 'v0.6.167', 'janela');
  await p.click('[data-sa-grupo="Qualidade"]'); await p.click('[data-sa-layout="pronto:pdca"]'); await espera(p, 200);
  await p.click('.dc-jan-smartart [data-janela-ok]'); await espera(p, 1300);
  await aba(p, 'Design do SmartArt').catch(() => {}); await espera(p, 400); await foto(p, 'v0.6.167', 'pdca');
  await p.click('.ribbon [data-cmd="smartArt.painelTexto"]'); await p.waitForSelector('[data-painel-smartart] [data-sa-linha]'); await espera(p, 300); await foto(p, 'v0.6.167', 'painel');
  await p.click('[data-painel-smartart] .iconbtn'); await espera(p, 300);
  await menu(p, 'layoutsSa'); await espera(p, 300); await foto(p, 'v0.6.167', 'layouts'); await p.keyboard.press('Escape'); await espera(p, 200);
  await menu(p, 'coresSa'); await espera(p, 300); await foto(p, 'v0.6.167', 'cores');
  await p.click('[data-galeria-sa="cores"] [data-sa-cores="colorful1"]'); await espera(p, 900);
  /* mais SmartArts e o WordArt */
  for (const l of ['hierarchy1', 'process1', 'pyramid1']) {
    await p.keyboard.press('Escape'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
    await aba(p, 'Inserir'); await p.click('.ribbon [data-cmd="inserir.smartArt"]'); await p.waitForSelector('.dc-jan-smartart [data-sa-layout]');
    await p.click('[data-sa-grupo="Todos"]'); await p.click(`[data-sa-layout="${l}"]`); await p.click('.dc-jan-smartart [data-janela-ok]'); await espera(p, 1200);
  }
  await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelector('.dc-area .dc-texto .dc-smartart:nth-of-type(1)')?.scrollIntoView({ block: 'start' }));
  await p.mouse.wheel(0, 500); await espera(p, 400); await foto(p, 'v0.6.167', 'varios');
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir'); await menu(p, 'wordArtDoc'); await p.waitForSelector('[data-galeria-wa="inserir.wordArt"] [data-wa]'); await espera(p, 300); await foto(p, 'v0.6.167', 'wordart-galeria');
  await p.click('[data-wa="brancoAzul"]'); await espera(p, 1000);
  await aba(p, 'Formato da Forma'); await espera(p, 300); await menu(p, 'efeitosTextoWaDoc'); await espera(p, 300); await foto(p, 'v0.6.167', 'transformar');
  await p.click('[data-wa-tr="textArchUp"]'); await espera(p, 900); await p.keyboard.press('Escape');
  await menu(p, 'estilosWordArtDoc').catch(() => {}); await espera(p, 300); await foto(p, 'v0.6.167', 'wordart-estilos'); await p.keyboard.press('Escape');
  await p.mouse.click(1300, 840); await espera(p, 400); await foto(p, 'v0.6.167', 'wordart');
  const arq = await salvar(p, 'smartart'); noLibreOffice(arq, 'v0.6.167', 'libreoffice-smartart');
  await fechar();
}

/* ---------- v0.6.168: Desenhar ---------- */
{
  const { p, fechar } = await abrir(NOVO);
  await p.keyboard.type('Inspeção do packing house · pontos para corrigir antes da auditoria.'); await p.keyboard.press('Enter');
  await p.keyboard.type('Esteira 2: limpeza do rolo de escovas e troca da lona.'); await p.keyboard.press('Enter');
  for (let i = 0; i < 6; i++) await p.keyboard.press('Enter');
  await p.keyboard.type('Croqui da linha:'); await p.keyboard.press('Enter');
  await aba(p, 'Desenhar'); await espera(p, 600); await foto(p, 'v0.6.168', 'aba', FAIXA);
  const o = await p.$eval('.dc-area .dc-texto', (e) => { const b = e.getBoundingClientRect(); return { x: b.left, y: b.top }; });
  await p.click('[data-caneta="3"]'); await espera(p, 300); await traco(p, [[o.x, o.y + 32], [o.x + 330, o.y + 32]], 10); await espera(p, 1500);
  await p.click('[data-caneta="1"]'); await espera(p, 300);
  await traco(p, circulo(o.x + 540, o.y + 30, 80, 24)); await espera(p, 1500);
  await p.click('[data-caneta="0"]'); await espera(p, 300);
  await traco(p, [[o.x + 140, o.y + 110], [o.x + 200, o.y + 130], [o.x + 260, o.y + 108], [o.x + 330, o.y + 134]]);
  await traco(p, [[o.x + 340, o.y + 120], [o.x + 420, o.y + 120], [o.x + 405, o.y + 110], [o.x + 420, o.y + 120], [o.x + 405, o.y + 130]]);
  await espera(p, 1500);
  await foto(p, 'v0.6.168', 'desenho');
  await p.click('[data-caneta="0"]'); await espera(p, 300); await p.waitForSelector('[data-menu-caneta]'); await espera(p, 200); await foto(p, 'v0.6.168', 'menu-caneta'); await p.keyboard.press('Escape');
  await menu(p, 'adicionarCanetaDoc'); await foto(p, 'v0.6.168', 'adicionar-caneta', { x: 0, y: 0, width: 1366, height: 330 }); await p.keyboard.press('Escape');
  await menu(p, 'borrachaDoc'); await foto(p, 'v0.6.168', 'borracha', { x: 0, y: 0, width: 1366, height: 330 }); await p.keyboard.press('Escape');
  await p.click('.ribbon [data-cmd="desenhar.laco"]'); await espera(p, 200);
  await traco(p, circulo(o.x + 290, o.y + 120, 175, 45), 2); await espera(p, 400); await foto(p, 'v0.6.168', 'laco');
  await p.keyboard.press('Escape');
  /* Tinta para Forma */
  await p.click('[data-caneta="2"]'); await espera(p, 300); await p.click('.ribbon [data-cmd="desenhar.tintaParaForma"]'); await espera(p, 300);
  await traco(p, [[o.x + 80, o.y + 190], [o.x + 230, o.y + 192], [o.x + 232, o.y + 250], [o.x + 82, o.y + 248], [o.x + 80, o.y + 192]], 8); await espera(p, 800);
  await traco(p, circulo(o.x + 340, o.y + 220, 60, 32), 3); await espera(p, 800);
  await traco(p, [[o.x + 470, o.y + 250], [o.x + 520, o.y + 185], [o.x + 570, o.y + 250], [o.x + 470, o.y + 250]], 8); await espera(p, 800);
  await foto(p, 'v0.6.168', 'tinta-para-forma');
  await p.click('.ribbon [data-cmd="desenhar.tintaParaForma"]');
  /* Tela de Desenho */
  await p.click('.ribbon [data-cmd="desenhar.selecionar"]'); await espera(p, 200);
  await p.keyboard.press('Control+End'); await p.click('.ribbon [data-cmd="desenhar.tela"]'); await espera(p, 600);
  const t = await (await p.$('.dc-area .dc-tela')).boundingBox();
  await p.click('[data-caneta="0"]'); await espera(p, 300);
  await traco(p, [[t.x + 30, t.y + 120], [t.x + 380, t.y + 120]], 8); await traco(p, [[t.x + 60, t.y + 120], [t.x + 60, t.y + 70], [t.x + 140, t.y + 70], [t.x + 140, t.y + 120]], 6);
  await traco(p, circulo(t.x + 260, t.y + 95, 30, 22)); await espera(p, 1700);
  await p.click('.ribbon [data-cmd="desenhar.selecionar"]'); await p.mouse.move(t.x + 200, t.y + 60); await espera(p, 300);
  await foto(p, 'v0.6.168', 'tela');
  await p.click('.ribbon [data-cmd="desenhar.repeticao"]'); await p.waitForSelector('[data-barra-repeticao]'); await espera(p, 1500);
  await p.click('[data-rep-play]'); await foto(p, 'v0.6.168', 'repeticao'); await p.keyboard.press('Escape'); await espera(p, 300);
  await aba(p, 'Revisão'); await espera(p, 400); await foto(p, 'v0.6.168', 'depois-revisao', FAIXA);
  await p.click('.ribbon [data-cmd="revisao.ocultarTinta"]'); await espera(p, 400); await foto(p, 'v0.6.168', 'ocultar');
  await p.click('.ribbon [data-cmd="revisao.ocultarTinta"]'); await espera(p, 300);
  const arq = await salvar(p, 'tinta'); noLibreOffice(arq, 'v0.6.168', 'libreoffice-tinta');
  await fechar();
}
console.log(erros.length ? 'ERROS: ' + erros.slice(0, 5).join(' | ') : 'sem erros');
await nav.close();
