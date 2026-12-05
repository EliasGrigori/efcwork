/* v0.6.142 (S1 e S2): prints para o crítico e a página: a janela Configurar Página no celular (antes e depois, claro e escuro) e,
   como prova de que o motor carregado no uso funciona, duas colunas no PC. Uso: node scripts/prints-critico-v06142.mjs <antes> <depois> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { servir } from './servirPasta.mjs';
const [PA, PD, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const SA = await servir(PA), SD = await servir(PD);
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const abas = async (p) => { if (!(await p.$('.tab:has-text("Layout")'))) await p.click('button:has-text("Abas")'); };
for (const [rot, srv] of [['antes', SA], ['depois', SD]]) for (const tema of ['claro', 'escuro']) {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await c.newPage(); await p.goto(srv.url + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await abas(p);
  await p.click('.tab:has-text("Layout")'); await p.click('.ribbon [data-menu-faixa="margensDoc"]'); await p.waitForTimeout(300); await p.click('.rb-lista [data-cmd="pagina.configurar|margens"]'); await p.waitForTimeout(700);
  await p.screenshot({ path: `${PASTA}/${rot}-celular-${tema}-configurar.png` }); await c.close();
}
{ const c = await nav.newContext({ viewport: { width: 1920, height: 1000 } }); await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await c.newPage(); await p.goto(SD.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); for (let i = 1; i <= 24; i++) { await p.keyboard.type(`${i}. Conferir a temperatura da câmara fria no começo e no fim do turno e anotar na planilha de controle.`); await p.keyboard.press('Enter'); }
  await p.click('.tab:has-text("Layout")'); await p.click('.ribbon [data-menu-faixa="colunasDoc"]'); await p.waitForTimeout(300); await p.click('.rb-lista [data-cmd="pagina.colunas|duas"]'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300);
  await p.screenshot({ path: `${PASTA}/depois-pc-claro-colunas.png` }); await c.close(); }
await nav.close(); SA.fechar(); SD.fechar(); console.log('ok');
