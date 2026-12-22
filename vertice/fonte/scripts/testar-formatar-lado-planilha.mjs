/* Vértice Docs v0.6.220 (0.8.18a, V218-S1): no PC (1366×768), Inserir gráfico e Inserir forma em três colunas, tudo à vista
   sem rolar por dentro (gráfico: prévia e dados | tipos | opções e estilos rápidos; forma: prévia e desenho | texto |
   preenchimento, contorno e link); Formatar gráfico e Formatar forma (dois cliques no objeto) como painel ao lado da planilha,
   com a planilha à vista e as partes recolhíveis (clique ou Enter no título). No celular as janelas continuam como eram.
   Dados inventados. Falha na v0.6.219. Uso: node scripts/testar-formatar-lado-planilha.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, falhas = 0, p;
const erros = [];
const pasta = mkdtempSync(join(tmpdir(), 'formatar-lado-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0]}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await espera(200); };
async function nova(cel) {
  const ctx = await nav.newContext(cel ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' } : { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((cel) => { globalThis.EFC_MENU_FIXO = true; if (cel) globalThis.EFC_CEL_ABAS = true; }, cel);
  p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(srv.url + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-cv'); await espera(600);
  await ir('A1'); for (const l of [['Lote', 'Peso', 'Brix'], ['L-01', '12', '9'], ['L-02', '8', '11'], ['L-03', '15', '10']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }
  await ir('A1:C4');
  return ctx;
}
const inserir = async (cmd) => { await p.click('.tabs .tab:has-text("Inserir")'); await p.evaluate((c) => document.querySelector(`.ribbon [data-cmd="${c}"]`).click(), cmd); await espera(700); };
const rolagem = () => p.evaluate(() => { const j = [...document.querySelectorAll('.janela')].pop(); const c = j.querySelector('.janela-c'); return { cls: j.className, sh: c.scrollHeight, ch: c.clientHeight, r: j.getBoundingClientRect().toJSON(), titulo: j.querySelector('.janela-h h2').firstChild.textContent }; });

let ctx = await nova(false);
await caso('Inserir gráfico: três colunas, sem as abas, sem rolar por dentro, nos tipos colunas, velocímetro, rosca, carta de controle e pizza', async () => {
  await inserir('inserir.grafico');
  const cols = await p.$$eval('.janela .ge-corpo-ins > .ge-col', (l) => l.length);
  certo(cols === 3, 'colunas: ' + cols);
  certo(!(await p.locator('.janela [data-ge-aba]').count()), 'as abas aparecem ao inserir');
  const r = [];
  for (const t of ['colunas', 'velocimetro', 'rosca', 'controle', 'pizza']) {
    await p.click(`[data-gr-tipo=${t}]`); await espera(250);
    const x = await rolagem(); certo(x.sh <= x.ch + 1, `${t} rola por dentro: ${x.sh} > ${x.ch}`); r.push(`${t} ${x.sh}/${x.ch}`);
  }
  certo(await p.locator('[data-ge-estilo=escuro]').isVisible() && await p.locator('[data-gr-rotulos]').isVisible(), 'estilos rápidos e opções à vista');
  return r.join(' · ');
});
await caso('Inserir gráfico: clicar na prévia não troca nada; o aviso diz onde ficam séries, eixos, textos e fundo', async () => {
  await p.click('[data-gr-tipo=colunas]'); await espera(200);
  await p.locator('[data-gr-previa] [data-parte^="ponto:0:"]').first().click({ force: true }); await espera(200);
  certo(!(await p.locator('.janela [data-ge-aba]').count()), 'abriu outra parte');
  const t = await p.locator('.janela .ge-so-ins').innerText(); certo(/Formatar gráfico/.test(t), 'aviso: ' + t);
  await p.click('[data-gr-aplicar]'); await p.waitForSelector('.pl-obj-gr'); await espera(400);
  return t;
});
await caso('Formatar gráfico: dois cliques no gráfico abrem o painel ao lado (direita, da altura da tela, planilha à vista)', async () => {
  await p.locator('.pl-obj-gr').first().dblclick(); await p.waitForSelector('.janela.ge-lado'); await espera(400);
  const x = await rolagem();
  certo(x.titulo === 'Formatar gráfico', 'título: ' + x.titulo);
  certo(x.r.right >= 1366 - 12 && x.r.width <= 470 && x.r.height >= 768 - 24, 'lugar: ' + JSON.stringify(x.r));
  const fundo = await p.evaluate(() => getComputedStyle(document.querySelector('.janela.ge-lado').parentElement).backgroundColor);
  certo(/rgba\(0, 0, 0, 0\)|transparent/.test(fundo), 'fundo escuro: ' + fundo);
  for (const k of ['tipo', 'estilo', 'series', 'eixos', 'textos', 'fundo']) certo(await p.locator(`[data-ge-aba=${k}]`).count() === 1, 'sem a aba ' + k);
  return `${Math.round(x.r.x)},${Math.round(x.r.y)} ${Math.round(x.r.width)}×${Math.round(x.r.height)} · fundo ${fundo}`;
});
await caso('Formatar gráfico: as partes recolhem e abrem (clique e Enter no título) e a prévia fica no alto ao rolar', async () => {
  const cab = p.locator('.ge-lado .ge-s-estilos > .rg-cab[data-recolher]');
  await cab.click({ position: { x: 20, y: 8 } }); await espera(200);
  certo(await cab.getAttribute('aria-expanded') === 'false' && !(await p.locator('[data-ge-estilo=escuro]').isVisible()), 'não recolheu');
  await cab.focus(); await p.keyboard.press('Enter'); await espera(200);
  certo(await cab.getAttribute('aria-expanded') === 'true' && await p.locator('[data-ge-estilo=escuro]').isVisible(), 'Enter não abriu');
  await p.click('[data-ge-aba=series]'); await p.evaluate(() => { const c = document.querySelector('.ge-lado .janela-c'); c.scrollTop = c.scrollHeight; }); await espera(250);
  const v = await p.evaluate(() => { const c = document.querySelector('.ge-lado .janela-c').getBoundingClientRect(), pv = document.querySelector('.ge-lado .gr-previa').getBoundingClientRect(); return { topo: Math.round(pv.top - c.top), alt: Math.round(pv.height) }; });
  certo(v.topo >= -2 && v.topo < 60 && v.alt > 80, 'prévia saiu do alto: ' + JSON.stringify(v));
  await p.click('[data-ge-cancelar]'); await espera(300);
  return 'prévia ' + JSON.stringify(v);
});
await caso('Inserir forma: três colunas sem rolar por dentro, com preenchimento, contorno e link à vista', async () => {
  await ir('F8'); await inserir('inserir.formas');
  const x = await rolagem(); certo(x.sh <= x.ch + 1, `rola por dentro: ${x.sh} > ${x.ch}`);
  for (const s of ['[data-fm-des="rightArrow"]', '[data-fm-texto]', '[data-ge-op="fm-sombra:sim"]', '[data-ge-op="fm-link:aba"]']) certo(await p.locator(s).isVisible(), 'não aparece ' + s);
  await p.locator('[data-fm-texto]').fill('Lote aprovado'); await p.click('[data-fm-ok]'); await espera(500);
  return `${x.sh}/${x.ch}`;
});
await caso('Formatar forma: dois cliques na forma abrem o painel ao lado, com as partes recolhíveis', async () => {
  await p.locator('.pl-obj', { hasText: 'Lote aprovado' }).first().dblclick(); await p.waitForSelector('.janela.ge-lado'); await espera(300);
  const x = await rolagem(); certo(x.titulo === 'Formatar forma', 'título: ' + x.titulo);
  certo(x.r.right >= 1366 - 12 && x.r.width <= 470, 'lugar: ' + JSON.stringify(x.r));
  const n = await p.locator('.ge-lado .rg-cab[data-recolher]').count(); certo(n >= 5, 'partes recolhíveis: ' + n);
  await p.click('[data-ge-cancelar], .ge-lado .janela-r .btn:has-text("Cancelar")'); await espera(200);
  return `${n} partes`;
});
await ctx.close();
ctx = await nova(true);
await caso('celular: Inserir gráfico e Formatar gráfico continuam como eram (janela da tela toda)', async () => {
  await inserir('inserir.grafico'); await p.waitForSelector('[data-grafico-janela]');
  const a = await rolagem(); certo(!/ge-ins|ge-lado/.test(a.cls), 'inserir mudou: ' + a.cls);
  await p.click('[data-gr-aplicar]'); await p.waitForSelector('.pl-obj-gr'); await espera(400);
  await p.locator('.pl-obj-gr').first().dblclick(); await p.waitForSelector('[data-grafico-janela]'); await espera(300);
  const b = await rolagem(); certo(!/ge-ins|ge-lado/.test(b.cls), 'formatar mudou: ' + b.cls);
  return 'sem painel ao lado no celular';
});
await ctx.close();
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
