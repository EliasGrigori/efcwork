/* Vértice Docs v0.6.218 (0.8.17a, revisão geral da Planilha: PC): nas janelas da Planilha, o que a varredura achou abaixo da R50
   fica com 34 px (painel de cores, Link, Inserir forma, Imprimir e PDF, Nova assinatura, Zoom e o painel Campos do Cwork), e o
   gráfico com a aba toda escolhida (Ctrl+A) usa só a parte com dados, como no Excel. Dados inventados. Falha na v0.6.217.
   Uso: node scripts/testar-revisao-geral-pc-planilha.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const CEL = process.env.CEL === '1', MIN = CEL ? 44 : 34;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext(CEL ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' } : { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
await ctx.addInitScript((cel) => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; if (cel) globalThis.EFC_CEL_ABAS = true; }, CEL);
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'revisao-geral-planilha-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0]}`); } await p.keyboard.press('Escape').catch(() => {}); await p.waitForTimeout(250); };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await espera(200); };
let abas = [];
async function abrir(cmd) {
  for (const aba of abas) {
    await p.click(`.tabs .tab:has-text("${aba}")`).catch(() => {}); await espera(200);
    const b = p.locator(`.ribbon [data-cmd="${cmd}"]`).first();
    if (await b.isVisible().catch(() => false)) { await b.click(); await espera(450); return; }
    for (const m of await p.$$eval('.ribbon [data-menu-faixa]', (l) => l.filter((x) => x.offsetParent).map((x) => x.getAttribute('data-menu-faixa')))) {
      await p.click(`.ribbon [data-menu-faixa="${m}"]`).catch(() => {}); await espera(150);
      const it = p.locator(`.rb-lista-it[data-cmd="${cmd}"]`).first();
      if (await it.isVisible().catch(() => false)) { await it.click(); await espera(450); return; }
      await p.keyboard.press('Escape'); await espera(80);
    }
  }
  throw new Error('não achei o comando ' + cmd);
}
/* as alturas dos controles visíveis que casam com o seletor, dentro da janela (ou painel) aberta */
const alturas = (raiz, sel) => p.evaluate(([raiz, sel]) => {
  const r = [...document.querySelectorAll(raiz)].find((x) => x.offsetParent); if (!r) return null;
  return [...r.querySelectorAll(sel)].filter((x) => x.offsetParent && x.getBoundingClientRect().width > 0).map((x) => [(x.getAttribute('aria-label') || x.textContent || x.placeholder || x.tagName).trim().slice(0, 18), Math.round(x.getBoundingClientRect().height), Math.round(x.getBoundingClientRect().width)]);
}, [raiz, sel]);
const pelomenos = async (raiz, sel, oque, largura) => {
  const l = await alturas(raiz, sel); certo(l && l.length, `${oque}: nada visível (${sel})`);
  const baixos = l.filter(([, h, w]) => h < MIN || (largura && w < MIN)); certo(!baixos.length, `${oque} abaixo de ${MIN} px: ${baixos.slice(0, 4).map((x) => x.join('=')).join('; ')}`);
  return `${l.length} com ${Math.min(...l.map((x) => x[1]))} px ou mais`;
};
await p.goto(srv.url + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-cv'); await espera(700);
abas = await p.$$eval('.tabs .tab', (l) => l.map((x) => x.textContent.trim()));
await ir('A1'); for (const l of [['Lote', 'Peso', 'Brix'], ['L-01', '12', '9'], ['L-02', '8', '11'], ['L-03', '15', '10']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }
await ir('A1');

await caso(`Cor da fonte: abas, Automática, amostras (${MIN} × ${MIN}) e o código da cor com ${MIN} px`, async () => {
  await abrir('formatar.corFonte');
  const a = await pelomenos('.janela', '.cr-abas button, .cr-sem', 'abas e Automática');
  const b = await pelomenos('.janela', '.cr-am', 'amostras', true);
  const c = await pelomenos('.janela', '.cr-hex input:not([type=color])', 'código da cor');
  if (CEL) { const cp = await p.$$eval('.janela .cr-cp', (l) => l.filter((x) => getComputedStyle(x).display !== 'none').length); await p.click('.janela .cr-am >> nth=0'); const cp2 = await p.$$eval('.janela .cr-cp', (l) => l.filter((x) => getComputedStyle(x).display !== 'none').length); certo(!cp && !cp2, `o botãozinho de copiar de 18 px aparece no celular (${cp}, ${cp2})`); }
  return [a, b, c].join(' · ');
});
await caso(`Link: Internet, E-mail e Esta planilha com ${MIN} px`, async () => { await abrir('inserir.link'); return pelomenos('.janela', '.rg-seg button', 'tipo de link'); });
await caso(`Inserir forma: ${CEL ? 'desenhos, ' : ''}lista do tamanho da letra, cor do texto e os seletores com ${MIN} px`, async () => {
  await abrir('inserir.formas');
  const r = [await pelomenos('.janela', 'select, .ge-cor-b, .rg-seg button', 'campos e seletores')];
  if (CEL) r.push(await pelomenos('.janela', '.fm-des', 'desenhos'));
  return r.join(' · ');
});
await caso(`Imprimir e PDF: o que imprimir, orientação, campos do cabeçalho e rodapé, + Página e as setas da prévia com ${MIN} px`, async () => {
  await abrir('impressao.cabecalho');
  return [await pelomenos('.janela', '.rg-seg button', 'seletores'), await pelomenos('.janela', '.imp-cr input', 'cabeçalho e rodapé'), await pelomenos('.janela', '.imp-campos .btn', '+ Página e os outros'), await pelomenos('.janela', '.imp-nav .iconbtn', 'setas da prévia', true)].join(' · ');
});
await caso(`Nova assinatura: Desenhar, Foto, Só a linha, Fina, Média, Grossa e as cores com ${MIN} px`, async () => { await abrir('inserir.assinatura'); return pelomenos('.janela', '.seg .chipb', 'seletores'); });
if (!CEL) await caso('Zoom: o campo do zoom personalizado com 34 px', async () => { await abrir('exibir.zoom'); return pelomenos('.janela', '.pl-zoom-pers input[type=text]', 'zoom personalizado'); });
if (!CEL) await caso('Campos do Cwork (painel): os botões Marcar com 34 px', async () => {
  await abrir('arquivo.camposCwork');
  const r = await pelomenos('.painel-campos', '.pc-linha .btn.sm', 'Marcar');
  await p.evaluate(() => { for (const b of document.querySelectorAll('.painel-campos button[aria-label^="Fechar"]')) b.click(); }); await espera(200);
  return r;
});
if (!CEL) await caso('gráfico com a aba toda escolhida (Ctrl+A): usa só A1:C4, como no Excel, e não dá "Faixa grande demais"', async () => {
  await ir('B2'); await p.keyboard.press('Control+a'); await p.keyboard.press('Control+a'); await espera(200);
  const nome = await p.inputValue('.pl-nome'); 
  await abrir('inserir.grafico');
  const t = await p.$eval('.janela', (j) => j.innerText);
  certo(!/grande demais/.test(t), 'a janela avisa faixa grande demais (seleção ' + nome + ')');
  certo(/Dados: A1:C4/.test(t), 'a janela não usa A1:C4: ' + (/Dados: \S+/.exec(t) || [''])[0]);
  const ser = (/(\d+) séries?/.exec(t) || [])[1]; certo(+ser >= 1, 'sem séries na prévia');
  return `seleção ${nome} · ${(/Dados: \S+/.exec(t) || [''])[0]} · ${ser} séries`;
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
