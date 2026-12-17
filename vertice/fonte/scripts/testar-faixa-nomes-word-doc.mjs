/* Vértice Docs — v0.6.204 (etapa 0.8.12, R51/R52): a faixa do Documento com os nomes do Word. Em tela larga os botões pequenos
   mostram o nome; quando a faixa aperta, os grupos ficam só com o ícone um por vez, da direita para a esquerda (como no Word),
   sem mandar grupo para o "Mais" em 1366. Layout › Parágrafo com Recuar e Espaçamento; Sumário com Adicionar Texto e Atualizar Sumário.
   Uso: node scripts/testar-faixa-nomes-word-doc.mjs <endereço>. Dados inventados. Na v0.6.203 falha. */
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
  const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await p.waitForTimeout(450); };
  /* o nome do botão aparece (não está escondido só para o leitor de tela) */
  const nomeVisivel = (id) => p.evaluate((id) => { const b = document.querySelector(`.ribbon [data-cmd="${id}"], .ribbon [data-menu-faixa="${id}"]`); const r = b && b.querySelector('.rot'); return r && r.getBoundingClientRect().width > 4 ? r.textContent.trim() : null; }, id);
  return { ctx, p, erros, aba, nomeVisivel };
}
const ABAS = ['Página Inicial', 'Inserir', 'Design', 'Layout', 'Referências', 'Correspondências', 'Revisão', 'Exibir'];
const L = await abrir(1920);
await caso('1920: Inserir com Página em Branco, Quebra de Página, Ícones, SmartArt, Gráfico, Indicador e Referência Cruzada escritos', async () => {
  await L.aba('Inserir');
  const n = []; for (const id of ['inserir.paginaBranco', 'pagina.quebra', 'inserir.icone', 'inserir.smartArt', 'inserir.grafico', 'inserir.indicador', 'referencias.referenciaCruzada']) n.push(await L.nomeVisivel(id));
  igual(n.join('|'), 'Página em Branco|Quebra de Página|Ícones|SmartArt|Gráfico|Indicador|Referência Cruzada');
});
await caso('1920: Referências › Sumário com Adicionar Texto e Atualizar Sumário (nessa ordem)', async () => {
  await L.aba('Referências');
  const o = await L.p.$$eval('.rb-g[aria-label="Sumário"] .rb-col > *', (l) => l.map((x) => (x.querySelector('.rot') || x).textContent.trim()));
  igual(o.join('|'), 'Adicionar Texto|Atualizar Sumário');
});
await caso('1920: Layout › Parágrafo com os títulos Recuar e Espaçamento em cima das colunas', async () => {
  await L.aba('Layout');
  const t = await L.p.$$eval('.rb-g[aria-label="Parágrafo"] .rb-pcab', (l) => l.map((x) => x.textContent));
  igual(t.join('|'), 'Recuar|Espaçamento');
  const [r, e, esq, ant] = await L.p.evaluate(() => [...document.querySelectorAll('.rb-pcab'), document.querySelector('[data-num=recuoEsq]'), document.querySelector('[data-num=espAntes]')].map((x) => x.getBoundingClientRect().x));
  certo(Math.abs(r - esq) < 3 && Math.abs(e - ant) < 3, `alinhados: ${r}/${esq} ${e}/${ant}`);
  igual(Math.round(await L.p.locator('.ribbon').evaluate((x) => x.getBoundingClientRect().height)), 110, 'faixa');
});
await caso('1920: nenhuma aba do Documento encolhe grupo nem manda nada para o Mais, menos a Revisão e o Exibir, que encolhem só os da direita', async () => {
  const r = [];
  for (const a of ABAS) { await L.aba(a); r.push(a + ':' + (await L.p.evaluate(() => { const g = [...document.querySelectorAll('.ribbon > .rb-g')]; return g.map((x) => (x.hasAttribute('data-curto') ? 1 : 0)).join('') + (document.querySelector('.rb-mais-area') ? 'M' : ''); }))); }
  for (const x of r) { const [a, v] = x.split(':'); certo(!v.includes('M'), 'Mais em ' + a); certo(/^0*1*$/.test(v), 'encolhe da direita para a esquerda: ' + x); if (!['Revisão', 'Exibir'].includes(a)) certo(!v.includes('1'), 'encolheu em ' + x); }
});
await L.ctx.close();
const S = await abrir(1366, true);
await caso('1366 com o menu: em todas as abas nada vai para o Mais e a faixa continua com 110 px', async () => {
  for (const a of ABAS) { await S.aba(a); igual(await S.p.locator('.rb-mais-area').count(), 0, 'Mais em ' + a); if (a !== 'Correspondências') igual(Math.round(await S.p.locator('.ribbon').evaluate((x) => x.getBoundingClientRect().height)), 110, 'altura em ' + a); } /* Correspondências: o botão dividido Inserir Campo de Mesclagem ainda deixa a faixa mais alta (L-129) */
});
await caso('1366 com o menu: Referências encolhe primeiro os grupos da direita (o Sumário continua com os nomes)', async () => {
  await S.aba('Referências');
  certo(await S.p.locator('.rb-g[aria-label="Índice"][data-curto]').count() === 1, 'Índice encolhido');
  igual(await S.nomeVisivel('referencias.atualizarSumario'), 'Atualizar Sumário');
  igual(S.erros.length, 0, 'erros: ' + S.erros.slice(0, 2).join(' | '));
});
await S.ctx.close();
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
