/* v0.6.133 (0.7.3c): prints para o crítico visual e a página de aprovação: a aba Formato da Imagem completa, Quebra de Texto, a folha com
   o texto em volta da imagem, Posição, Correções, Cor, Transparência, Estilos, Borda, Girar, o modo Cortar, a janela Layout, a janela
   Compactar e Layout › Organizar; PC 1920 e 1366, celular, claro e escuro; antes = a v0.6.132.
   Uso: node scripts/prints-critico-v06133.mjs <antes> <depois> <pasta>. Dados e imagens inventados. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const [ANTES, DEPOIS, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const IMG = `${PASTA}/logo-fazenda-teste.png`;
execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(480,320),'#2e6e3c'); d=ImageDraw.Draw(im)
d.rectangle((24,24,456,296),outline='white',width=6); d.ellipse((150,70,330,250),fill='#f2c94c'); d.polygon([(60,280),(200,140),(300,240),(380,170),(440,280)],fill='#1f4e79')
im.save(sys.argv[1])`, IMG]);
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const TEXTO = 'Na recepção, o lote é conferido pela temperatura da polpa, pelo aspecto da casca e pela limpeza das caixas. O lote que não atende vai para a área de bloqueio, com etiqueta vermelha, até a decisão do responsável. ';
const abas = async (p) => { if (!(await p.$('.tab:has-text("Inserir")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const verFim = (p, cel) => (cel ? p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; }) : null);
const verIni = (p) => p.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = 0; });
async function abrir(base, op, tema) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => {
    globalThis.EFC_MENU_FIXO = true; globalThis.__cls = 0; globalThis.__longas = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) globalThis.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) globalThis.__longas.push(Math.round(e.duration)); }).observe({ type: 'longtask', buffered: true });
  });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Procedimento de recepção de frutos · Fazenda Exemplo'); await p.keyboard.press('Enter');
  await aba(p, 'Inserir');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]);
  await fc.setFiles(IMG); await p.waitForTimeout(900);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('End'); await p.keyboard.press('Enter');
  for (let i = 0; i < 3; i++) { await p.keyboard.type(TEXTO.repeat(2)); await p.keyboard.press('Enter'); }
  return { c, p };
}
const selecionar = async (p) => {
  await p.click('.dc-texto'); await p.waitForTimeout(100);
  const pt = await p.evaluate(() => { const im = document.querySelector('.dc-texto img.dc-img'); im.scrollIntoView({ block: 'center' }); const r = im.getBoundingClientRect(); return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 }; });
  await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(400);
};
const menu = async (p, m, cel) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(400); };
const fechar = async (p) => { await p.keyboard.press('Escape'); await p.waitForTimeout(250); };
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  const cel = disp === 'celular';
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(ANTES, op, tema); await selecionar(p); await aba(p, 'Formato da Imagem').catch(() => {}); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/antes-${disp}-${tema}-formato.png` }); await c.close(); }
    const { c, p } = await abrir(DEPOIS, op, tema);
    const m = { disp, tema };
    await selecionar(p); await aba(p, 'Formato da Imagem'); await p.waitForTimeout(250);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-formato.png` });
    if (cel) { await verFim(p, cel); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-formato-fim.png` }); await verIni(p); }
    await menu(p, 'quebraImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-quebra.png` });
    m.quebra_ms = await p.evaluate(() => new Promise((r) => { const b = document.querySelector('.rb-lista [data-cmd="imagemDoc.quebra|quadrado"]'); const t0 = performance.now(); b.click(); setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => r(Math.round(performance.now() - t0)))), 0); }));
    await p.waitForTimeout(700); await selecionar(p);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folha-quadrado.png` });
    await aba(p, 'Formato da Imagem'); await menu(p, 'posicaoImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-posicao.png` }); await fechar(p);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await menu(p, 'correcoesImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-correcoes.png` }); await fechar(p);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await menu(p, 'corImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-cor.png` }); await fechar(p);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await menu(p, 'transparenciaImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-transparencia.png` }); await fechar(p);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await menu(p, 'estilosImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-galeria-estilos.png` });
    await p.click('[data-galeria-img="estilos"] [data-estilo-img="molduraBranca"]'); await p.waitForTimeout(600);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await menu(p, 'bordaImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-borda.png` }); await fechar(p);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await verFim(p, cel); await menu(p, 'girarImgDoc'); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-menu-girar.png` });
    await p.click('.rb-lista [data-cmd="imagemDoc.girar|direita"]').catch(() => {}); await p.waitForTimeout(600);
    await selecionar(p); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-folha-girada.png` });
    await aba(p, 'Formato da Imagem'); await verFim(p, cel); await p.click('.ribbon [data-menu-faixa="girarImgDoc"]'); await p.click('.rb-lista [data-cmd="imagemDoc.girar|esquerda"]'); await p.waitForTimeout(500);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await verFim(p, cel); await p.click('.ribbon [data-cmd="imagemDoc.cortar"]'); await p.waitForTimeout(400);
    await p.evaluate(() => { const a = document.querySelector('.dc-corte-alca'); if (a) a.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-cortar.png` });
    await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await menu(p, 'quebraImgDoc'); await p.click('.rb-lista [data-cmd="imagemDoc.layout"]'); await p.waitForSelector('[data-janela-layout]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-layout-posicao.png` });
    await p.click('[data-janela-layout] [data-aba="quebra"]'); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-layout-quebra.png` });
    await p.click('[data-janela-layout] [data-aba="tamanho"]'); await p.waitForTimeout(200); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-layout-tamanho.png` });
    await p.click('.janela button:has-text("Cancelar")'); await p.waitForTimeout(300);
    await selecionar(p); await aba(p, 'Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.compactar"]'); await p.waitForSelector('[data-janela-compactar]'); await p.waitForTimeout(1200);
    await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-janela-compactar.png` });
    await p.click('.janela button:has-text("Cancelar")'); await p.waitForTimeout(300);
    await selecionar(p); await aba(p, 'Layout'); await verFim(p, cel); await p.waitForTimeout(250); await p.screenshot({ path: `${PASTA}/depois-${disp}-${tema}-layout-organizar.png` });
    const extra = await p.evaluate(() => ({ cls: Math.round(globalThis.__cls * 1000) / 1000, longas: globalThis.__longas }));
    medidas.push({ ...m, ...extra });
    await c.close();
  }
}
for (const [k, base] of [['antes', ANTES], ['depois', DEPOIS]]) { const { c, p } = await abrir(base, { viewport: { width: 1366, height: 860 } }, 'claro'); await selecionar(p); await aba(p, 'Formato da Imagem').catch(() => {}); await p.waitForTimeout(300); await p.screenshot({ path: `${PASTA}/${k}-pc1366-claro-formato.png` }); await c.close(); }
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close();
