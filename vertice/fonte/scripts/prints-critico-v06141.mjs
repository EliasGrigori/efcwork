/* v0.6.141 (0.7.4b): prints para o crítico visual e a página de aprovação: Arquivo com Proteger Documento, Desenvolvedor com Proteger ›
   Restringir Edição, a janela Restringir Edição (antes de proteger, com senha), o documento protegido (só campos) com o aviso e a janela
   com Parar Proteção, e a senha errada; PC 1920 e celular 390, claro e escuro; antes = a v0.6.140.
   Uso: node scripts/prints-critico-v06141.mjs <pasta antes> <pasta depois> <pasta dos prints>. */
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
async function abrir(base, op, tema) {
  const c = await nav.newContext({ reducedMotion: 'no-preference', ...op });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; try { localStorage.setItem('efcdocs-desenvolvedor', '1'); } catch { /* */ } });
  const p = await c.newPage(); p.setDefaultTimeout(30000);
  await p.goto(base + '#/docx');
  if (tema === 'escuro') { await p.click('[data-tema-botao]'); await p.waitForTimeout(400); }
  await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('REGISTRO DE LIMPEZA DA CÂMARA FRIA (modelo inventado)'); await p.keyboard.press('Enter'); await p.keyboard.type('Responsável: ');
  return { c, p };
}
const foto = (p, n) => p.screenshot({ path: `${PASTA}/${n}.png` });
for (const [disp, op] of [['pc', { viewport: { width: 1920, height: 1000 } }], ['celular', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]]) {
  for (const tema of ['claro', 'escuro']) {
    { const { c, p } = await abrir(SA.url, op, tema); await aba(p, 'Arquivo'); await foto(p, `antes-${disp}-${tema}-arquivo`); await c.close(); }
    const { c, p } = await abrir(SD.url, op, tema);
    const m = { disp, tema };
    await aba(p, 'Desenvolvedor'); await botao(p, 'dev.texto');
    await aba(p, 'Arquivo'); await verBotao(p, '[data-cmd="arquivo.proteger"]'); await foto(p, `depois-${disp}-${tema}-arquivo`);
    await aba(p, 'Desenvolvedor'); await verBotao(p, '[data-cmd="dev.restringir"]'); await foto(p, `depois-${disp}-${tema}-aba`);
    await botao(p, 'dev.restringir'); await p.waitForSelector('[data-janela-restringir]');
    await p.selectOption('[data-campo="edit"]', 'forms'); await p.fill('[data-campo="senha1"]', 'qualidade1'); await p.fill('[data-campo="senha2"]', 'qualidade1'); await p.waitForTimeout(300);
    await foto(p, `depois-${disp}-${tema}-janela`);
    m.janela = await p.$eval('[data-janela-restringir]', (d) => { const r = (d.closest('.rg-jan') || d).getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), cabe: r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1 }; });
    await p.click('[data-janela-ok]');
    await p.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 30000 }); await p.waitForTimeout(300);
    await foto(p, `depois-${disp}-${tema}-protegido`);
    await aba(p, 'Desenvolvedor'); await botao(p, 'dev.restringir'); await p.waitForSelector('[data-janela-restringir] [data-campo="senha"]');
    await p.fill('[data-campo="senha"]', 'errada'); await p.click('[data-parar]');
    await p.waitForSelector('[data-janela-restringir] [role="alert"]', { timeout: 30000 }); await p.waitForTimeout(300);
    await foto(p, `depois-${disp}-${tema}-senha-errada`);
    medidas.push(m); await c.close();
  }
}
writeFileSync(`${PASTA}/medidas.json`, JSON.stringify(medidas, null, 1));
console.log(JSON.stringify(medidas));
await nav.close(); SA.fechar(); SD.fechar();
