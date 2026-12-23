/* Vértice Docs — fotos da página de aprovação da etapa 0.8.26 (v0.6.229: revisão geral dentro do Cwork), com o Cwork de verdade na demonstração. Dados inventados.
   Uso: node scripts/prints-aprovacao-v06229.mjs <dist da v0.6.228> <pasta> */
import { mkdirSync } from 'node:fs';
import { abrirNoCwork } from './layout/cwork.mjs';
const [ANTES, PASTA] = process.argv.slice(2); mkdirSync(PASTA + '/fotos', { recursive: true }); let n = 0;
for (const [vertice, q] of [[ANTES, 'antes'], ['', 'depois']]) {
  { const c = await abrirNoCwork({ w: 1280, h: 720, escala: 1.25, vertice }), { p, f } = c, w = (ms) => p.waitForTimeout(ms), foto = async (x) => { await w(500); await p.screenshot({ path: `${PASTA}/fotos/${x}-${q}.png` }); n++; };
    const novo = async (t) => { await f.evaluate((x) => { location.hash = x; }, '#/' + t); await w(500); await f.locator(`[data-novo="${t}"]`).first().click(); await w(1500); };
    await novo('planilha'); await f.locator('.pl-cv').click({ position: { x: 100, y: 36 } }); for (const v of ['Lote', 'L-01', 'L-02']) { await p.keyboard.type(v); await p.keyboard.press('Enter'); } await p.keyboard.type('L-03'); await w(150);
    await f.locator('a:has-text("Início"), button:has-text("Início")').first().click(); await w(900); await f.locator('.arq').first().click(); await w(400); if (!/arq\//.test(f.url())) await f.locator('.arq').first().dblclick(); await w(1500); await foto('digitar');
    await p.keyboard.press('Escape'); await f.locator('.pl-cv').click({ position: { x: 100, y: 60 } }); await p.keyboard.press('Control+1'); await w(500); if (q === 'depois') await foto('janela'); await p.evaluate(() => history.back()); await w(800); await foto('voltar');
    await f.locator('[data-tema-botao]').first().click(); await w(900); await p.mouse.move(640, 600); await foto('tema'); if (q === 'depois') await f.locator('[data-tema-botao]').first().click(); await w(500);
    await novo('docx'); const r = await f.locator('.dc-papel').first().boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + 380); await w(400); await p.keyboard.type('Cliquei no branco da folha e escrevi.'); await foto('folha'); await c.fechar(); }
  { const c = await abrirNoCwork({ w: 844, h: 390, toque: true, escala: 2, vertice }), { p, f } = c, w = (ms) => p.waitForTimeout(ms); await f.evaluate(() => { location.hash = '#/planilha'; }); await w(500); await f.locator('[data-novo="planilha"]').first().tap(); await w(1500); await f.locator('button:has-text("Abas")').first().tap(); await w(300);
    await f.locator('.tabs .tab:has-text("Fórmulas")').first().tap(); await w(200); await f.locator('[data-cmd="formula.autosoma"]').first().tap(); await w(700); await p.screenshot({ path: `${PASTA}/fotos/deitado-${q}.png` }); n++; await c.fechar(); }
}
console.log('fotos: ' + n);
