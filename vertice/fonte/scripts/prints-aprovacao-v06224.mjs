/* Vértice Docs — fotos da página de aprovação da etapa 0.8.21 (v0.6.224: menu da coluna nas Pastas, Abrir do Word). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06224.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirCheio } from './layout/encher.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
async function cenas(BASE, q) {
  for (const cel of [false, true]) {
    const { page: p, ir, ctx } = await abrirCheio(nav, BASE, { cel, escala: 1.5 }); p.setDefaultTimeout(4000);
    const foto = async (n, clip) => { await p.waitForTimeout(450); await p.screenshot({ path: `${PASTA}/fotos/${cel ? 'cel-' : ''}${n}-${q}.png`, clip }); feitas++; };
    const T = (w, h) => (cel ? { x: 0, y: 0, width: 390, height: 640 } : { x: 0, y: 0, width: w, height: h });
    await foto('inicio', T(1366, 420));
    if (cel) { await p.click('.topbar button >> nth=0'); await p.waitForTimeout(400); }
    await p.click((cel ? '.gaveta' : '.rail') + ' .novo-drive-b'); await foto('novo', T(620, 380)); await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await ir('');
    await p.reload(); await p.waitForTimeout(600); await ir('pastas'); if (q === 'depois') { await p.click('[data-col-menu=qt]'); } await foto('pastas', T(1366, 700)); await p.keyboard.press('Escape');
    if (q === 'depois') { await p.click('[data-col-menu=nome]'); await p.fill('.col-bs input', 'form'); await p.waitForTimeout(300); await p.keyboard.press('Escape'); await foto('filtrada', T(1366, 380)); await p.locator('.efl-ferramentas button').click(); }
    await p.click('[data-pst-aba=exc]'); await foto('excluidas', T(1366, 380));
    await ctx.close();
  }
}
await cenas(DEPOIS, 'depois'); await cenas(ANTES, 'antes');
await nav.close(); console.log('fotos: ' + feitas);
