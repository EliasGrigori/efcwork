/* v0.6.137 (S1 e S2): prints de prova para a página de aprovação: o Cortar e o laço funcionando igual depois de irem para o uso.
   Uso: node scripts/prints-v06137.mjs <endereço> <pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const [BASE, PASTA] = process.argv.slice(2); mkdirSync(PASTA, { recursive: true });
const IMG = join(PASTA, 'foto.png');
execFileSync('python3', ['-c', `import sys
from PIL import Image, ImageDraw
im=Image.new('RGB',(480,320),'#2e6e3c'); d=ImageDraw.Draw(im); d.ellipse((170,90,310,230),fill='#f2c94c'); d.rectangle((40,30,440,290),outline='white',width=6); im.save(sys.argv[1])`, IMG]);
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await nav.newPage({ viewport: { width: 1920, height: 1000 } });
await p.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const aba = (n) => p.click(`.tab:has-text("${n}")`), espera = (ms) => p.waitForTimeout(ms);
await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Registro da inspeção do galpão · Fazenda Exemplo'); await p.keyboard.press('Enter');
await aba('Inserir'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="inserir.imagem"]')]); await fc.setFiles(IMG); await espera(900);
const r = await p.$eval('.dc-texto img.dc-img', (i) => { const q = i.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
await p.mouse.click(...r); await espera(300); await aba('Formato da Imagem'); await p.click('.ribbon [data-cmd="imagemDoc.cortar"]'); await p.waitForSelector('.dc-corte-alca');
const h = await p.$eval('.dc-corte-alca[data-corte="e"]', (a) => { const q = a.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
await p.mouse.move(...h); await p.mouse.down(); await p.mouse.move(h[0] - 90, h[1], { steps: 4 }); await p.mouse.up(); await espera(200);
await p.screenshot({ path: join(PASTA, 'cortando.png') });
await p.keyboard.press('Enter'); await espera(500); await p.keyboard.press('Escape');
await p.click('.dc-texto p >> nth=0'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); for (let i = 0; i < 3; i++) { await p.keyboard.type('Piso limpo, ralos tampados e lixeiras com tampa. '); await p.keyboard.press('Enter'); }
const F = await p.$eval('.dc-folha', (f) => { const q = f.getBoundingClientRect(); return { x: q.left, y: q.top }; });
for (const [prst, x0, y0] of [['rect', 160, 640], ['ellipse', 330, 650], ['triangle', 500, 630]]) {
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="formasDoc"]'); await espera(600); await p.click(`[data-forma-gal="${prst}"]`); await espera(200);
  await p.mouse.move(F.x + x0, F.y + y0); await p.mouse.down(); await p.mouse.move(F.x + x0 + 90, F.y + y0 + 60, { steps: 4 }); await p.mouse.up(); await espera(600);
}
await p.keyboard.press('Escape'); await espera(200); await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await espera(200); await p.click('.rb-lista [data-cmd="editar.selecionarObjetos"]'); await espera(500);
const a = await p.$eval('.dc-forma[data-forma="rect"]', (d) => d.getBoundingClientRect().toJSON()), b = await p.$eval('.dc-forma[data-forma="triangle"]', (d) => d.getBoundingClientRect().toJSON());
await p.mouse.move(a.left - 16, Math.min(a.top, b.top) - 16); await p.mouse.down(); await p.mouse.move((a.left + b.right) / 2, Math.max(a.bottom, b.bottom) + 10, { steps: 4 });
await p.screenshot({ path: join(PASTA, 'laco.png') });
await p.mouse.move(b.right + 16, Math.max(a.bottom, b.bottom) + 16, { steps: 3 }); await p.mouse.up(); await espera(400);
await p.screenshot({ path: join(PASTA, 'tres-escolhidas.png') });
await nav.close();
