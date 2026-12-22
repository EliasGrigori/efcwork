/* Vértice Docs v0.6.222 (0.8.19, revisão geral do Quadro): o que a varredura achou abaixo da R50 fica com 34 px no PC e 44 no
   celular (CEL=1): Nova assinatura, Inserir Gráfico, Imprimir e PDF e Zoom do Quadro, e no Kanban o nome da coluna, os botões
   da coluna, o título e o "+ Post-it". Dados inventados. Falha na v0.6.221. Uso: node scripts/testar-revisao-geral-quadro.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'revisao-geral-quadro-'));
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
await p.goto(srv.url + '#/postits'); await p.click('[data-novo=postits]'); await p.waitForSelector('.qd-mundo'); await espera(700);
abas = await p.$$eval('.tabs .tab', (l) => l.map((x) => x.textContent.trim()));

await caso(`Nova assinatura: Desenhar, Foto, Só a linha, Fina, Média, Grossa e as cores com ${MIN} px`, async () => { await abrir('inserir.assinatura'); return pelomenos('.janela', '.seg .chipb', 'seletores'); });
await caso(`Inserir Gráfico: os tipos, Tabelinha/Planilha/Post-its e as casas da tabelinha com ${MIN} px`, async () => {
  await abrir('inserir.grafico|colunas');
  return [await pelomenos('.janela', '.qg-tipos button', 'tipos'), await pelomenos('.janela', '.rg-seg button', 'de onde vêm os dados'), await pelomenos('.janela', '.qg-grade input', 'casas da tabelinha')].join(' · ');
});
await caso(`Imprimir e PDF: o que imprimir, orientação e as setas da prévia com ${MIN} px`, async () => {
  await abrir('impressao.margens');
  const r = [await pelomenos('.janela', '.rg-seg button', 'seletores')];
  if (!CEL) r.push(await pelomenos('.janela', '.imp-nav .iconbtn', 'setas da prévia', true));
  return r.join(' · ');
});
await caso(`Zoom: 50%, 75%, 100%, 125%, 150% e 200% com ${MIN} px`, async () => { await abrir('exibir.zoom'); return pelomenos('.janela', '.chips .chipb', 'zoom'); });
await caso(`Kanban: o nome da coluna e os botões da coluna${CEL ? ', o título e o + Post-it' : ''} com ${MIN} px`, async () => {
  await p.locator('.qd-vistas button:has-text("Kanban")').first().click(); await p.waitForSelector('.kb-h'); await espera(500);
  const r = [await pelomenos('.sup-postits', '.kb-h .kb-nome', 'nome da coluna')];
  await p.locator('.kb-h').first().hover(); await espera(200);
  r.push(await pelomenos('.sup-postits', '.kb-acoes .rbi', 'botões da coluna', true));
  if (CEL) r.push(await pelomenos('.sup-postits', '.kb-titulo, .kb-novo', 'título e + Post-it'));
  return r.join(' · ');
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
