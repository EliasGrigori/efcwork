/* Vértice Docs — v0.6.189 (0.8.7a, F307): tamanho de tudo que se toca (regra R50 do Elias, 13/12/2026).
   No celular, 44 px em tudo. No PC, 34 px fora da faixa e 28 px dentro da faixa (estilo Excel).
   A caixinha de marcar (e a bolinha) dentro do texto dela vale pela linha toda (caixinha + texto).
   Uso: node scripts/testar-alvos.mjs <endereço> [--lista]. Dados inventados. Na v0.6.188 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
const LISTA = process.argv.includes('--lista');
const AMOSTRA = 'testes/amostras/amostra-v0692.xlsx';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });

/* mede o que se toca na tela; devolve os pequenos */
const medir = (cel) => {
  const W = innerWidth, H = innerHeight, peq = [];
  const vis = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity !== 0; };
  for (const el of document.querySelectorAll('button, [role=button], [role=tab], [role=menuitem], select, input:not([type=hidden]):not([type=file]), textarea, a[href]')) {
    if (!vis(el)) continue;
    if (el.closest('.pl-grade, .pl-cv, .qd-mundo, .ProseMirror, .dc-folha, [data-alvo-livre]')) continue; /* a grade, o quadro e o texto não são botões */
    let alvo = el;
    if (el.matches('input[type=checkbox], input[type=radio]')) { const lb = el.closest('label') || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)); if (lb) alvo = lb; }
    const r = alvo.getBoundingClientRect();
    const naFaixa = !!el.closest('.ribbon, .rb-lista, .rb-menu, [role=menu]'), marcar = alvo !== el;
    const min = cel ? 44 : naFaixa || marcar ? 28 : 34; /* no PC, a linha da caixinha de marcar com 28 px, como a faixa */
    if (Math.round(r.height) < min) peq.push(`${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : ''} "${(el.getAttribute('aria-label') || el.title || el.textContent || '').trim().slice(0, 24)}" ${Math.round(r.width)}×${Math.round(r.height)} (mín. ${min})`);
  }
  return peq;
};

async function rodar(nome, { w, h, cel }) {
  const { ctx, page: p } = await abrirSemeado(nav, BASE, { w, h, toque: cel });
  await ctx.addInitScript(() => { globalThis.EFC_CEL_ABAS = true; }); await p.reload(); await espera(800); /* no celular, as abas da faixa à vista (como na auditoria) */
  const ir = async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(700); };
  const tela = async (t, f) => {
    try { if (f) await f(); await espera(350); const peq = await p.evaluate(medir, cel);
      if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/${nome}-${t.replace(/[^A-Za-zÀ-ú0-9]+/g, '-')}.png` }); /* fotos para conferir e para a página de aprovação */
      if (peq.length) { falhas++; console.log(`  FALHA ${nome} · ${t}: ${peq.length} pequenos` + (LISTA ? '\n      ' + peq.join('\n      ') : ' — ' + peq.slice(0, 3).join(' | '))); }
      else { ok++; console.log(`  ok   ${nome} · ${t}`); }
    } catch (e) { falhas++; console.log(`  FALHA ${nome} · ${t}: ${String(e.message).split('\n')[0].slice(0, 160)}`); }
  };
  const faixa = async (n) => { await ir2('A1:C6'); await p.locator('.tabs .tab:has-text("' + n + '")').first().click(); await espera(200); };
  const ir2 = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
  const esc = async () => { for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await espera(120); } };
  await tela('Início', () => ir(''));
  await tela('Lista de planilhas', () => ir('planilha'));
  await tela('Pastas', () => ir('pastas'));
  await tela('Documentos externos', () => ir('externos'));
  await tela('Planilha · Página Inicial', async () => { await ir('arq/dsem0002'); await p.waitForSelector('.wk-main'); await espera(600); });
  for (const aba of ['Inserir', 'Fórmulas', 'Dados']) await tela('Planilha · ' + aba, async () => { await p.locator(`.tabs .tab:has-text("${aba}")`).first().click(); });
  await tela('Janela Formatar células', async () => { await ir2('B2'); await p.keyboard.press('Control+1'); await p.waitForSelector('.janela'); });
  await esc();
  await tela('Janela Validação de dados', async () => { await faixa('Dados'); await p.locator('[data-cmd="dados.validacao"]').first().click(); await p.waitForSelector('.janela'); });
  await esc();
  await tela('Janela Formatar como tabela', async () => { await faixa('Inserir'); await p.locator('[data-cmd="inserir.tabela"]').first().click(); await p.waitForSelector('.janela'); });
  await esc();
  await tela('Quadro', async () => { await ir('arq/dsem0021'); await p.waitForSelector('.qd-area'); });
  await tela('Documento', async () => { await ir('arq/dsem0017'); await p.waitForSelector('.wk-main'); await espera(800); });
  await tela('Opções', async () => { await ir(''); await p.locator('[data-cmd="app.opcoes"], [aria-label="Opções"], [title="Opções"]').first().click(); await espera(600); });
  await esc();
  await tela('Abrir Excel (relatório)', async () => { await ir(''); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', AMOSTRA); await p.waitForSelector('[data-excel-abrir]'); await espera(400); });
  await ctx.close();
}
await rodar('PC', { w: 1366, h: 800, cel: false });
await rodar('Celular', { w: 390, h: 844, cel: true });
await nav.close();
console.log(`\nTamanho do que se toca (v0.6.189): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
