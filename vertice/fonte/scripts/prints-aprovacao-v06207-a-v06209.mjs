/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.13 (v0.6.207 a v0.6.209, o que falta do Word). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06207-a-v06209.mjs <depois> <antes> <pasta> */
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
    await p.click('.dc-texto'); await p.keyboard.type('Inspeção do talhão 4'); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.keyboard.type('Assinatura do responsável'); await p.waitForTimeout(300);
    const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await p.waitForTimeout(450); };
    const foto = async (nome, clip) => { await p.waitForTimeout(350); await p.screenshot({ path: `${PASTA}/fotos/${nome}-${q}.png`, ...(clip ? { clip } : {}) }); feitas++; console.log('ok: ' + nome + '-' + q); };
    const faixa = (nome) => foto(nome, { x: 0, y: 50, width: w, height: 160 });
    const arrastar = async (de, ate) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move((de.x + ate.x) / 2, (de.y + ate.y) / 2, { steps: 4 }); await p.mouse.move(ate.x, ate.y, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(500); };
    return { ctx, p, aba, foto, faixa, arrastar };
  };
  await tentar('v207 ' + q, async () => {
    const a = await abrir(); const { p } = a;
    await a.aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForTimeout(400); await a.foto('menu-tabela', { x: 200, y: 50, width: 700, height: 560 });
    await p.keyboard.press('Escape');
    await a.aba('Correspondências'); await a.faixa('correspondencias');
    if (q === 'depois') {
      await a.aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.desenhar"]'); await p.waitForTimeout(300);
      const par = await p.locator('.dc-texto .dc-p').nth(1).boundingBox();
      await a.arrastar({ x: par.x + 60, y: par.y + 4 }, { x: par.x + 420, y: par.y + 104 });
      const c = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => { const r = td.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
      await a.arrastar({ x: c.x + c.w * 0.3, y: c.y + 4 }, { x: c.x + c.w * 0.3 + 1, y: c.y + c.h - 4 });
      await a.arrastar({ x: c.x + 4, y: c.y + c.h * 0.5 }, { x: c.x + c.w - 4, y: c.y + c.h * 0.5 + 2 });
      await a.arrastar({ x: c.x + c.w * 0.75, y: c.y + 4 }, { x: c.x + c.w * 0.75 + 1, y: c.y + c.h - 4 });
      await p.mouse.move(c.x + c.w * 0.5, c.y + c.h + 40); await a.foto('tabela-desenhada', { x: c.x - 120, y: c.y - 90, width: c.w + 240, height: c.h + 180 });
    }
    await a.ctx.close();
  });
  await tentar('v208 ' + q, async () => {
    const a = await abrir(); const { p } = a;
    await a.aba('Exibir'); await a.faixa('exibir');
    if (q === 'depois') {
      await p.click('.ribbon [data-menu-faixa="macrosDoc"]'); await p.waitForTimeout(400); await a.foto('menu-macros', { x: 900, y: 50, width: 700, height: 300 });
      await p.click('.rb-lista [data-cmd="exibir.gravarMacro"]'); await p.waitForSelector('[data-janela-gravar-macro]');
      await p.click('[data-campo="novaTecla"]'); await p.keyboard.press('Control+Alt+KeyM'); await a.foto('janela-gravar');
      await p.click('[data-janela-ok]'); await p.waitForTimeout(400); await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Talhão 4 conferido');
      await a.foto('gravando', { x: 0, y: 820, width: 1600, height: 80 });
      await p.click('[data-macro-parar]'); await p.waitForTimeout(400);
      await a.aba('Exibir'); await p.click('.ribbon [data-menu-faixa="macrosDoc"]'); await p.click('.rb-lista [data-cmd="exibir.macros"]'); await p.waitForSelector('[data-janela-macros]'); await a.foto('janela-macros');
      await p.keyboard.press('Escape'); await a.aba('Arquivo'); await p.click('.ribbon [data-cmd="ferramentas.personalizarTeclado"]'); await p.waitForSelector('[data-janela-teclado]');
      await p.fill('[data-campo="buscaComando"]', 'centralizar'); await p.click('[data-alvo="cmd:formatar.centro"]'); await p.click('[data-campo="novaTecla"]'); await p.keyboard.press('Control+KeyN'); await a.foto('janela-teclado');
    }
    await a.ctx.close();
  });
  await tentar('v209 ' + q, async () => {
    const a = await abrir(); const { p } = a;
    await a.aba('Arquivo'); await a.faixa('arquivo');
    if (q === 'depois') {
      await p.click('.ribbon [data-cmd="ferramentas.personalizarFaixa"]'); await p.waitForSelector('[data-janela-faixa]');
      await p.uncheck('[data-pf-ver="desenhar"]'); await p.click('[data-pf-aba="inicio"]'); await p.click('[data-faixa-nova-guia]');
      await p.click('[data-pf-aba^="minha"]'); await p.fill('[data-campo="nomeFaixa"]', 'Inspeção'); await p.click('[data-faixa-renomear]');
      await p.click('[data-pf-grupo="Novo Grupo"]'); await p.fill('[data-campo="nomeFaixa"]', 'Campo'); await p.click('[data-faixa-renomear]');
      for (const [b, id] of [['negrito', 'formatar.negrito'], ['contar palavras', 'revisao.contarPalavras'], ['tabela', 'inserir.tabela'], ['comentário', 'revisao.novoComentario']]) { await p.fill('[data-campo="buscaFaixa"]', b); const l = p.locator(`[data-pf-cmd="${id}"]`); if (await l.count()) { await l.click(); await p.click('[data-faixa-adicionar]'); } }
      await p.fill('[data-campo="buscaFaixa"]', ''); await a.foto('janela-faixa');
      await p.click('[data-janela-ok]'); await p.waitForTimeout(500); await a.aba('Inspeção'); await a.faixa('guia-inspecao');
      await p.evaluate(() => localStorage.removeItem('vertice-faixa-docx'));
      await a.aba('Arquivo'); await p.click('.ribbon [data-menu-faixa="exportarImagemDoc"]'); await p.waitForTimeout(400); await a.foto('menu-imagem', { x: 200, y: 50, width: 800, height: 300 });
      const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('.rb-lista [data-cmd="arquivo.exportarImagemDoc|atual"]')]); await d.saveAs(`${PASTA}/fotos/pagina-exportada-depois.png`); feitas++;
    }
    await a.ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
