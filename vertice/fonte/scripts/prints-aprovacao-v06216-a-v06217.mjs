/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.16 (v0.6.216 e v0.6.217, revisão geral do Documento). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06216-a-v06217.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let feitas = 0;
const tentar = async (nome, f) => { try { await f(); } catch (e) { console.log('FALHOU ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 200)); } };
async function cenas(BASE, q) {
  const abrir = async (w = 1600, h = 900) => {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, acceptDownloads: true, reducedMotion: 'reduce' });
    const p = await ctx.newPage(); p.setDefaultTimeout(15000);
    await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(700);
    await p.click('.dc-texto'); await p.keyboard.type('Inspeção do talhão 4'); await p.keyboard.press('Enter'); await p.keyboard.type('Lote 2026 com 1234 caixas conferidas.'); await p.keyboard.press('Enter'); await p.keyboard.type('Assinatura do responsável'); await p.waitForTimeout(300);
    const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await p.waitForTimeout(450); };
    const foto = async (nome, clip) => { await p.waitForTimeout(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
    const faixa = (nome) => foto(nome, { x: 0, y: 50, width: w, height: 160 });
    const arrastar = async (de, ate) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move((de.x + ate.x) / 2, (de.y + ate.y) / 2, { steps: 4 }); await p.mouse.move(ate.x, ate.y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500); };
    return { ctx, p, aba, foto, faixa, arrastar };
  };
  const ex = (p, id) => p.evaluate((id) => document.querySelector(`.ribbon [data-cmd="${id}"]`)?.click(), id);
  const jan = (p) => p.evaluate(() => { const j = [...document.querySelectorAll('.janela')].find((x) => x.offsetParent); if (!j) return null; const r = j.getBoundingClientRect(); return { x: Math.max(0, r.x - 6), y: Math.max(0, r.y - 6), width: Math.min(innerWidth - Math.max(0, r.x - 6), r.width + 12), height: Math.min(innerHeight - Math.max(0, r.y - 6), r.height + 12) }; });
  await tentar('v216 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.type('Coletar a amostra'); await p.keyboard.press('Enter'); await p.keyboard.type('Lacrar o frasco');
    await p.keyboard.press('Shift+ArrowUp'); await p.keyboard.press('Shift+Home');
    await a.aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="numeradaDoc"]'); await p.waitForTimeout(250); await p.click('.rb-lista-it[data-cmd="formatar.numerada|decimal|%1)"]'); await p.waitForTimeout(500);
    await p.mouse.click(1200, 600); await a.foto('numeracao', { x: 280, y: 200, width: 820, height: 260 });
    await p.click('[data-tema-botao]'); await p.waitForTimeout(400); await a.aba('Revisão'); await ex(p, 'revisao.acessibilidade'); await p.waitForTimeout(700); await a.foto('acessibilidade-escuro', { x: 900, y: 190, width: 466, height: 300 });
    await p.click('[data-tema-botao]'); await p.waitForTimeout(300);
    for (const [ab, c, m, nome] of [['Arquivo', 'ferramentas.personalizarFaixa', null, 'personalizar-faixa'], ['Layout', 'pagina.maisColunas', 'colunasDoc', 'colunas'], ['Inserir', 'inserir.dataHora', null, 'data-hora'], ['Inserir', 'inserir.icone', null, 'icones']]) {
      for (let i = 0; i < 3 && (await p.$('.janela')); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(200); }
      await a.aba(ab); if (m) { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.waitForTimeout(200); await p.click(`.rb-lista-it[data-cmd="${c}"]`); } else await ex(p, c);
      await p.waitForTimeout(600); const r = await jan(p); await a.foto(nome, r || undefined);
    }
    await a.ctx.close();
  });
  await tentar('v217 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await p.click('.dc-texto'); await p.keyboard.press('Control+Home'); await p.evaluate(() => document.querySelector('[data-cmd="formatar.estilo|t1"]')?.click()); await p.waitForTimeout(200);
    await a.aba('Página Inicial'); await p.click('.rb-g[aria-label="Estilos"] .rb-lanca'); await p.waitForTimeout(500); await a.aba('Exibir'); await ex(p, 'exibir.navegacao'); await p.waitForTimeout(700);
    await a.foto('paineis-pc');
    await a.ctx.close();
    const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
    await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.EFC_CEL_ABAS = true; });
    const c = await ctx.newPage(); c.setDefaultTimeout(12000);
    await c.goto(BASE + '#/docx'); await c.click('[data-novo=docx]'); await c.waitForSelector('.dc-texto[contenteditable=true]'); await c.waitForTimeout(800);
    await c.click('.dc-texto'); await c.keyboard.type('Relatório do talhão 4'); await c.keyboard.press('Shift+Home');
    const fc = async (n) => { await c.waitForTimeout(400); await c.screenshot({ path: `${PASTA}/fotos/${n}-${q}.png` }); feitas++; console.log('ok: ' + n + '-' + q); };
    const ab = async (n) => { await c.click(`.tabs .tab:has-text("${n}")`); await c.waitForTimeout(300); };
    await ab('Página Inicial'); await c.evaluate(() => document.querySelector('.ribbon [data-cmd="formatar.janelaFonte"]').click()); await c.waitForTimeout(600); await fc('cel-fonte');
    for (let i = 0; i < 2; i++) await c.keyboard.press('Escape');
    await ab('Layout'); await c.click('.ribbon [data-menu-faixa="numerosLinhaDoc"]'); await c.waitForTimeout(250); await c.click('.rb-lista-it[data-cmd="pagina.opcoesNumerosLinha"]'); await c.waitForTimeout(600); await fc('cel-numeros-linha');
    await c.keyboard.press('Escape'); await c.waitForTimeout(300);
    await ab('Revisão'); await c.evaluate(() => document.querySelector('.ribbon [data-cmd="editar.comentar"]').click()); await c.waitForTimeout(700); await fc('cel-comentario');
    for (let i = 0; i < 2; i++) await c.keyboard.press('Escape');
    await ab('Inserir'); await Promise.all([c.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null), c.evaluate(() => document.querySelector('.ribbon [data-cmd="inserir.textoArquivo"]').click())]); await c.waitForTimeout(300);
    await c.evaluate(() => { for (const i of document.querySelectorAll('input[data-texto-arquivo]')) i.dispatchEvent(new Event('cancel')); }); await c.waitForTimeout(300); await fc('cel-texto-arquivo');
    await ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
