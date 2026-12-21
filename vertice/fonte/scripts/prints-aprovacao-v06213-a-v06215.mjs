/* Vértice Docs — fotos das páginas de aprovação da etapa 0.8.15 (v0.6.213 a v0.6.215, Documento igual ao Word, parte 4). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06213-a-v06215.mjs <depois> <antes> <pasta> */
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
  const comentar = async (p, t, texto) => {
    await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); const g = document.createRange(); g.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(g); }, t); await p.waitForTimeout(250);
    await p.click('.ribbon [data-cmd="editar.comentar"]'); await p.waitForTimeout(400); const n = await p.$('[data-com-nome]'); if (n) await n.fill('Bia Teste'); await p.click('[data-com-texto]'); await p.keyboard.type(texto); await p.keyboard.press('Control+Enter'); await p.waitForTimeout(500);
  };
  if (!process.env.SO215) await tentar('v213 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await a.aba('Revisão'); await comentar(p, 'Lote 2026', 'Conferir a contagem das caixas.'); await comentar(p, 'Assinatura', 'Falta o carimbo.');
    await p.mouse.click(700, 600); await a.faixa('revisao'); await a.foto('comentarios-contextual');
    if (q === 'depois') {
      await p.click('.ribbon [data-menu-faixa="mostrarComDoc"]'); await p.waitForTimeout(300); await a.foto('menu-mostrar', { x: 400, y: 50, width: 600, height: 300 });
      await p.click('.rb-lista-it[data-cmd="revisao.comentariosVista|lista"]'); await p.waitForTimeout(700); await a.foto('comentarios-lista');
      await p.click('.rb-lista-it', { timeout: 500 }).catch(() => {});
      await p.click('[data-coms-fechar]'); await p.waitForTimeout(300);
      await p.evaluate(() => localStorage.setItem('vertice-comentarios-vista', 'contextual'));
    }
    await p.click('[data-tema-botao]'); await p.waitForTimeout(500); await a.aba('Exibir'); await a.faixa('exibir-escuro');
    if (q === 'depois') { await p.click('.ribbon [data-cmd="exibir.alternarModos"]'); await p.waitForTimeout(500); await a.foto('folha-escura'); await p.click('.ribbon [data-cmd="exibir.alternarModos"]'); }
    await p.click('[data-tema-botao]'); await p.waitForTimeout(300);
    await a.ctx.close();
  });
  if (!process.env.SO215) await tentar('v214 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await a.aba('Arquivo'); await a.faixa('arquivo');
    if (q === 'depois') {
      await p.click('.ribbon [data-cmd="arquivo.novo"]'); await p.waitForSelector('[data-janela-novo]'); await p.waitForTimeout(400); await a.foto('novo'); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
      await p.click('.ribbon [data-cmd="ferramentas.opcoesDoc"]'); await p.waitForSelector('[data-janela-opcoes-doc]'); await p.waitForTimeout(300); await a.foto('opcoes-geral');
      await p.click('[data-op-cat="revisao"]'); await p.waitForTimeout(200); await a.foto('opcoes-revisao');
    } else {
      await p.click('.ribbon [data-cmd="arquivo.novoModelo"]'); await p.waitForSelector('[data-janela-modelos]'); await p.waitForTimeout(400); await a.foto('novo');
    }
    await a.ctx.close();
  });
  await tentar('v215 ' + q, async () => {
    const a = await abrir(1366, 768); const { p } = a;
    await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
    await a.aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.assinatura"]'); await p.waitForSelector('[data-janela-assinatura]');
    await p.fill('[data-campo="signatario"]', 'Ana Exemplo'); await p.fill('[data-campo="cargo"]', 'Analista de Qualidade');
    if (q === 'depois') await p.check('[data-campo="comentarios"]');
    await p.waitForTimeout(300); await a.foto('config-assinatura');
    await p.click('.janela:has([data-janela-assinatura]) [data-janela-ok]'); await p.waitForTimeout(800);
    const b = await p.locator('.dc-texto img').first().boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForTimeout(200); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' }); await p.waitForTimeout(500);
    await a.foto('menu-linha');
    if (q === 'depois') {
      await p.click('[role=menu] :is([role=menuitem], button):has-text("Assinar")'); await p.waitForSelector('[data-janela-assinar]'); await p.waitForTimeout(300);
      const c = await p.locator('.asn-corpo canvas').first().boundingBox();
      await p.mouse.move(c.x + 30, c.y + c.height * 0.6); await p.mouse.down(); for (let i = 0; i < 18; i++) await p.mouse.move(c.x + 30 + i * 12, c.y + c.height * 0.55 + Math.sin(i / 1.6) * 24, { steps: 2 }); await p.mouse.up();
      await p.fill('[data-assinar-comentario]', 'Aprovo o laudo'); await p.waitForTimeout(300); await a.foto('assinar');
      await p.click('[data-asn="pronto"]'); await p.waitForTimeout(1200); await p.mouse.click(1000, 600); await p.waitForTimeout(300); await a.foto('linha-assinada');
    } else { await p.keyboard.press('Escape'); await p.mouse.click(1000, 600); await p.waitForTimeout(300); await a.foto('linha-assinada'); }
    await a.ctx.close();
  });
}
await cenas(ANTES, 'antes');
await cenas(DEPOIS, 'depois');
await nav.close();
console.log(`fotos: ${feitas}`);
