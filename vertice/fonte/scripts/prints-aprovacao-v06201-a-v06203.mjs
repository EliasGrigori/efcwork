/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.11 (v0.6.201 a v0.6.203, Documento igual ao Word no PC). Dados inventados.
   As mesmas cenas no antes (v0.6.200) e no depois. Uso: node scripts/prints-aprovacao-v06201-a-v06203.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const png = join(PASTA, 'foto-pomar.png');
execFileSync('python3', ['-c', "import sys\nfrom PIL import Image, ImageDraw\ni=Image.new('RGB',(320,200),'#cfe3c4')\nd=ImageDraw.Draw(i)\nd.ellipse((40,40,150,150),fill='#2e6e3c')\nd.ellipse((170,60,280,170),fill='#3f8a4d')\ni.save(sys.argv[1])", png]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 160)); } };

async function cenas(BASE, q) {
  const foto = async (p, nome, clip) => { await espera(400); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
  const abrir = async (w = 1366, h = 800, tema = 'claro') => {
    const r = await abrirSemeado(nav, BASE, { w, h, tema }); const p = r.page;
    await p.evaluate(() => { location.hash = '#/docx'; }); await espera(500);
    await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(700);
    await p.click('.dc-texto');
    await p.keyboard.type('Relatório de inspeção do pomar'); await p.keyboard.press('Enter');
    await p.keyboard.type('Talhão 4, acerola orgânica. Frutos com boa cor e sem sinal de praga nas folhas novas.'); await p.keyboard.press('Enter');
    await p.keyboard.type('Conferir a irrigação do setor B na próxima visita.'); await espera(500);
    const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await espera(350); };
    const noTexto = (i, k = 0.3) => p.evaluate(([i, k]) => { const el = document.querySelectorAll('.dc-texto .dc-p')[i]; const r = el.getBoundingClientRect(); return { x: r.x + Math.min(r.width, 300) * k, y: r.y + r.height / 2 }; }, [i, k]);
    return { ...r, p, aba, noTexto };
  };
  const recorteMenu = async (p) => p.evaluate(() => {
    const els = [...document.querySelectorAll('.pl-menu, [data-minibarra-doc]')]; if (!els.length) return null;
    let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const e of els) { const b = e.getBoundingClientRect(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom); }
    x0 = Math.max(0, x0 - 260); y0 = Math.max(0, y0 - 60); return { x: x0, y: y0, width: Math.min(innerWidth - x0, x1 - x0 + 40), height: Math.min(innerHeight - y0, y1 - y0 + 30) };
  });
  // v0.6.201: botão direito no texto, na tabela e na imagem
  await tentar('v201 ' + q, async () => {
    const { ctx, p, aba, noTexto } = await abrir();
    await p.keyboard.press('Shift+Home'); await espera(200);
    let c = await noTexto(2); await p.mouse.click(c.x, c.y, { button: 'right' }); await espera(500);
    await foto(p, 'menu-texto', (await recorteMenu(p)) || undefined); await p.keyboard.press('Escape'); await espera(250);
    if (q === 'depois') {
      await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
      await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.click('[data-q="3x2"]'); await espera(500);
      const r = await p.evaluate(() => { const td = document.querySelector('.dc-texto table td'); const b = td.getBoundingClientRect(); return { x: b.x + 10, y: b.y + b.height / 2 }; });
      await p.mouse.click(r.x, r.y, { button: 'right' }); await p.waitForSelector('.pl-menu'); await p.locator('.pl-menu button:has-text("Inserir")').first().hover(); await espera(400);
      await foto(p, 'menu-tabela', (await recorteMenu(p)) || undefined); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await espera(250);
      await p.click('.dc-texto'); await p.keyboard.press('Control+End');
      await aba('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(png); await espera(900);
      const im = await p.evaluate(() => { const b = document.querySelector('.dc-texto img.dc-img').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
      await p.mouse.click(im.x, im.y); await espera(200); await p.mouse.click(im.x, im.y, { button: 'right' }); await p.waitForSelector('.pl-menu'); await espera(300);
      await foto(p, 'menu-imagem', (await recorteMenu(p)) || undefined); await p.keyboard.press('Escape');
    }
    await ctx.close();
  });
  // v0.6.202: galeria de Estilos na faixa
  await tentar('v202 ' + q, async () => {
    const a = await abrir(1600, 800); await a.aba('Página Inicial'); await foto(a.p, 'faixa-1600', { x: 0, y: 50, width: 1600, height: 150 });
    if (q === 'depois') { await a.p.click('[data-gal-mais]'); await espera(500); await foto(a.p, 'galeria-mais', { x: 700, y: 50, width: 900, height: 560 }); await a.p.keyboard.press('Escape'); }
    await a.ctx.close();
    const b = await abrir(1366, 800); await b.aba('Página Inicial'); await foto(b.p, 'faixa-1366', { x: 0, y: 50, width: 1366, height: 150 }); await b.ctx.close();
  });
  // v0.6.203: barra de baixo, cinza em volta da folha e cor da seleção
  await tentar('v203 ' + q, async () => {
    const a = await abrir(1366, 800); const { p, noTexto } = a;
    const c = await noTexto(1, 0.05); await p.mouse.click(c.x, c.y); await p.keyboard.press('Shift+End'); await espera(300);
    await foto(p, 'tela-doc');
    await foto(p, 'barra-baixo', { x: 0, y: 760, width: 1366, height: 40 });
    await a.ctx.close();
    const e = await abrir(1366, 800, 'escuro'); await foto(e.p, 'tela-doc-escuro'); await e.ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
