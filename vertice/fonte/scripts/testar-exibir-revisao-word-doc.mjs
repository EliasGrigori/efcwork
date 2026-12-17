/* Vértice Docs — v0.6.205 (etapa 0.8.12, R51/R52): Revisão e Exibir do Documento com os nomes do Word; Exibir › Mostrar com
   caixas de marcar (Régua, Linhas de Grade, Painel de Navegação), que ficam com o nome mesmo com a faixa apertada.
   Uso: node scripts/testar-exibir-revisao-word-doc.mjs <endereço>. Dados inventados. Na v0.6.203 falha. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
async function abrir(w, menu) {
  const ctx = await nav.newContext({ viewport: { width: w, height: 860 }, reducedMotion: 'reduce' });
  if (menu) await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(15000); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(600);
  await p.click('.dc-texto'); await p.keyboard.type('Relatório de inspeção do pomar'); await p.waitForTimeout(300);
  const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await p.waitForTimeout(450); };
  const nomeVisivel = (id) => p.evaluate((id) => { const b = document.querySelector(`.ribbon [data-cmd="${id}"], .ribbon [data-menu-faixa="${id}"]`); const r = b && b.querySelector('.rot'); return r && r.getBoundingClientRect().width > 4 ? r.textContent.trim() : null; }, id);
  return { ctx, p, erros, aba, nomeVisivel };
}
const L = await abrir(1600);
await caso('1600: Revisão com Dicionário de Sinônimos, Contar Palavras e Ler em Voz Alta escritos', async () => {
  await L.aba('Revisão');
  const n = []; for (const id of ['revisao.sinonimos', 'revisao.contarPalavras', 'revisao.lerVoz']) n.push(await L.nomeVisivel(id));
  igual(n.join('|'), 'Dicionário de Sinônimos|Contar Palavras|Ler em Voz Alta');
});
await caso('1600: Exibir com Estrutura de Tópicos e Rascunho escritos; Mostrar com três caixas de marcar', async () => {
  await L.aba('Exibir');
  igual([await L.nomeVisivel('exibir.topicos'), await L.nomeVisivel('exibir.rascunho')].join('|'), 'Estrutura de Tópicos|Rascunho');
  const m = await L.p.$$eval('.rb-g[aria-label="Mostrar"] [data-marca]', (l) => l.map((x) => x.textContent.trim() + ':' + x.getAttribute('aria-pressed')));
  igual(m.join('|'), 'Régua:false|Linhas de Grade:false|Painel de Navegação:false');
});
await caso('Marcar Régua mostra a régua e a caixa fica marcada (sem o fundo de botão ligado); desmarcar tira', async () => {
  await L.p.click('[data-marca][data-cmd="exibir.regua"]'); await L.p.waitForSelector('[data-regua="h"]');
  igual(await L.p.getAttribute('[data-marca][data-cmd="exibir.regua"]', 'aria-pressed'), 'true'); await L.p.mouse.move(5, 500); await L.p.waitForTimeout(200);
  const fundo = await L.p.$eval('[data-marca][data-cmd="exibir.regua"]', (b) => getComputedStyle(b).backgroundColor);
  certo(fundo === 'rgba(0, 0, 0, 0)' || fundo === 'transparent', 'fundo ' + fundo);
  await L.p.mouse.move(5, 500); await L.p.click('[data-marca][data-cmd="exibir.regua"]'); await L.p.waitForTimeout(400);
  igual(await L.p.locator('[data-regua="h"]').count(), 0, 'régua some');
  igual(L.erros.length, 0, 'erros: ' + L.erros.slice(0, 2).join(' | '));
});
await L.ctx.close();
const S = await abrir(1366, true);
await caso('1366 com o menu: o Exibir aperta, mas as caixas do Mostrar continuam com o nome', async () => {
  await S.aba('Exibir');
  const w = await S.p.$$eval('.rb-g[aria-label="Mostrar"] [data-marca] .rot', (l) => l.map((x) => Math.round(x.getBoundingClientRect().width)));
  certo(w.length === 3 && w.every((x) => x > 20), 'nomes ' + w.join(','));
  igual(await S.p.locator('.rb-mais-area').count(), 0, 'nada no Mais');
});
await S.ctx.close();
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
