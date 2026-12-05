/* v0.6.140 (0.7.4a): prints para o crítico visual e a página de aprovação: Exibir com o botão Desenvolvedor, a aba Desenvolvedor,
   uma ficha com os controles preenchidos, o Modo de Design, o painel da lista, o do calendário, o da seção repetida e a janela
   Propriedades; PC 1920 e celular 390, claro e escuro; antes = a v0.6.139.
   Uso: node scripts/prints-critico-v06140.mjs <pasta antes> <pasta depois> <pasta dos prints>. */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { servir } from './servirPasta.mjs';
const [PA, PD, PASTA] = process.argv.slice(2);
mkdirSync(PASTA, { recursive: true });
const SA = await servir(PA), SD = await servir(PD);
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const medidas = [];
const abas = async (p) => { if (!(await p.$('.tab:has-text("Layout")'))) await p.click('button:has-text("Abas")'); };
const aba = async (p, n) => { await abas(p); await p.click(`.tab:has-text("${n}")`); await p.waitForTimeout(300); };
const verBotao = (p, sel) => p.evaluate((s) => { const b = document.querySelector('.ribbon ' + s); if (b) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }, sel);
const botao = async (p, id) => { await verBotao(p, `[data-cmd="${id}"]`); await p.click(`.ribbon [data-cmd="${id}"]`); await p.waitForTimeout(600); };
const fim = async (p) => { const r = await p.evaluate(() => { const l = document.querySelectorAll('.dc-texto > .dc-p'); const d = l[l.length - 1]; d.scrollIntoView({ block: 'center' }); const q = d.getBoundingClientRect(); return [q.right - 4, q.top + q.height / 2]; }); await p.mouse.click(...r); await p.keyboard.press('End'); };
const cc = async (p, tipo) => { const e = await p.$(`.dc-texto .dc-cc[data-tipo="${tipo}"], .dc-texto .dc-cc-bloco[data-tipo="${tipo}"]`); await e.scrollIntoViewIfNeeded(); await e.click(); await p.waitForTimeout(500); };
const linha = async (p, rot, id) => { await fim(p); await p.keyboard.press('Enter'); await p.keyboard.type(rot + ' '); await aba(p, 'Desenvolvedor'); await botao(p, id); };
const ok = async (p) => { await p.click('[data-painel-controle] [data-janela-ok]'); await p.waitForTimeout(500); };
async function abrir(base, op, tema) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) globalThis.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('FICHA DE RECEBIMENTO DE FRUTAS (modelo inventado)');
  return { c, p };
}
const foto = (p, n) => p.screenshot({ path: `${PASTA}/${n}.png` });
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(SA.url, op, tema); await aba(p, 'Exibir'); await foto(p, `antes-${disp}-${tema}-exibir`); await c.close(); }
    const { c, p } = await abrir(SD.url, op, tema);
    const m = { disp, tema };
    await aba(p, 'Exibir'); await verBotao(p, '[data-cmd="exibir.desenvolvedor"]'); await foto(p, `depois-${disp}-${tema}-exibir`);
    await botao(p, 'exibir.desenvolvedor'); await aba(p, 'Desenvolvedor'); await foto(p, `depois-${disp}-${tema}-aba`);
    await linha(p, 'Lote:', 'dev.texto'); await cc(p, 'texto'); await p.fill('[data-painel-controle] [data-campo="texto"]', 'L-2026-118'); await ok(p);
    await linha(p, 'Situação:', 'dev.lista');
    await botao(p, 'dev.design'); await cc(p, 'lista'); await botao(p, 'dev.propriedades'); await p.waitForSelector('[data-janela-props-controle]');
    await p.fill('[data-campo="titulo"]', 'Situação do lote'); for (const t of ['Conforme', 'Não conforme', 'Em análise']) { await p.fill('[data-campo="novoItem"]', t); await p.click('[data-adicionar]'); }
    await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-propriedades`); await p.click('[data-janela-ok]'); await p.waitForTimeout(400);
    await botao(p, 'dev.design');
    await cc(p, 'lista'); await p.waitForSelector('[data-painel-controle]'); await foto(p, `depois-${disp}-${tema}-painel-lista`); await p.click('[data-painel-controle] [data-item="1"]'); await p.waitForTimeout(400);
    await linha(p, 'Amostra coletada:', 'dev.caixa'); await cc(p, 'caixa');
    await linha(p, 'Data:', 'dev.data'); await cc(p, 'data'); await p.fill('[data-painel-controle] [data-campo="data"]', '2026-12-05'); await foto(p, `depois-${disp}-${tema}-painel-data`); await ok(p);
    await fim(p); await p.keyboard.press('Enter'); await p.keyboard.type('Participante: Ana Souza'); await aba(p, 'Desenvolvedor'); await botao(p, 'dev.repetida');
    await cc(p, 'repetida'); await p.click('[data-mais-item]'); await p.fill('[data-painel-controle] [data-campo="item1"]', 'Participante: Bruno Lima'); await foto(p, `depois-${disp}-${tema}-painel-repetida`); await ok(p);
    await fim(p); await aba(p, 'Desenvolvedor'); await botao(p, 'dev.galeria'); await cc(p, 'galeria'); await p.click('[data-painel-controle] [data-item="aprovacao"]'); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.mouse.click(5, 300); await p.waitForTimeout(300);
    await foto(p, `depois-${disp}-${tema}-ficha`);
    await aba(p, 'Desenvolvedor'); await botao(p, 'dev.design'); await p.evaluate(() => document.querySelector('.dc-folha').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await foto(p, `depois-${disp}-${tema}-design`);
    m.botoes = await p.$$eval('.ribbon [data-cmd^="dev."]', (l) => l.map((b) => { const r = b.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height)); }));
    m.cls = await p.evaluate(() => Math.round(globalThis.__cls * 1000) / 1000);
    medidas.push(m); await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close(); SA.fechar(); SD.fechar();
