/* Vértice Docs v0.6.181 (0.8.4c): limites do Quadro. Agrupar como no PowerPoint (Ctrl+G, um clique escolhe o grupo, arrastar leva
   todos, outro clique escolhe só o item, Ctrl+Shift+G desagrupa), Organizar em árvore e em grade, Recolher e abrir ramo (o "+N" ao
   lado do cartão), e as abas do Quadro em 1366, 1920 e 390 px, claro e escuro, sem nada escondido e sem passar da tela.
   Dados inventados. Falha na v0.6.180. Uso: node scripts/testar-limites-quadro.mjs <pasta ou endereço> */
import { chromium } from 'playwright';
import { servir } from './servirPasta.mjs';
import { abrirQuadroGrande } from './medir-quadro-grande.mjs';
import { normalizarQuadro } from '../src/quadro/modelo.js';

const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const P = (id, x, y, texto) => ({ id, tipo: 'postit', x, y, w: 170, h: 130, z: 1, texto, cor: 'amarelo' });
const S = (id, de, para) => ({ id, de: { id: de }, para: { id: para }, rotulo: '', estilo: 'cotovelo', pontas: 'fim' });
const QUADRO = normalizarQuadro({
  itens: { r: P('r', 0, 0, 'Plano da safra'), a: P('a', 600, 400, 'Colheita'), b: P('b', 500, -260, 'Adubação'), a1: P('a1', 60, 700, 'Equipe'), a2: P('a2', 300, 760, 'Caixas'),
    g1: P('g1', 0, 1000, 'Solto 1'), g2: P('g2', 260, 1080, 'Solto 2'), g3: P('g3', 640, 990, 'Solto 3'), g4: P('g4', 900, 1110, 'Solto 4') },
  setas: { s1: S('s1', 'r', 'a'), s2: S('s2', 'r', 'b'), s3: S('s3', 'a', 'a1'), s4: S('s4', 'a', 'a2') },
});
let { ctx, p } = await abrirQuadroGrande(nav, srv.url, { conteudo: QUADRO });
const erros = [];
p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = async (nome) => { await p.click(`.tab:has-text("${nome}")`); await espera(250); };
const item = (id) => `.qd-area [data-item="${id}"]`;
const caixa = (id) => p.$eval(item(id), (e) => { const q = e.getBoundingClientRect(); return { x: Math.round(q.left), y: Math.round(q.top), w: q.width, h: q.height }; }).catch(() => null);
const escolhidos = () => p.$$eval('.qd-area .qi.sel', (l) => l.map((e) => e.dataset.item).sort());
const clicar = async (id, mods) => { const b = await caixa(id); await p.mouse.click(b.x + b.w * 0.3, b.y + b.h * 0.55, mods ? { modifiers: mods } : undefined); await espera(800); }; /* longe dos pontos de ligar (nas beiradas) */
const cmd = async (id) => { await aba('Organizar'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(600); };
const vazio = async () => { await p.keyboard.press('Escape'); await espera(700); }; /* Esc tira a escolha (dois cliques no vazio criariam um post-it) */

await p.reload(); await p.waitForSelector(item('r')); await espera(1200);
await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.ajustar"]'); await espera(800);

await caso('Agrupar (Ctrl+G): um clique num item escolhe o grupo inteiro (moldura tracejada), arrastar leva todos, outro clique escolhe só o item; Ctrl+Shift+G desagrupa', async () => {
  await clicar('g1'); await p.keyboard.down('Control'); await clicar('g2'); await p.keyboard.up('Control');
  await p.keyboard.press('Control+g'); await espera(500);
  await vazio();
  await clicar('g2');
  const sel1 = await escolhidos(), moldura = await p.$('.qd-grupo');
  const a0 = await caixa('g1'), b0 = await caixa('g2');
  await p.mouse.move(b0.x + b0.w * 0.3, b0.y + b0.h * 0.55); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(b0.x + b0.w * 0.3 + i * 10, b0.y + b0.h * 0.55 + i * 4); await p.mouse.up(); await espera(400);
  const a1 = await caixa('g1'), b1 = await caixa('g2');
  await clicar('g2');
  const sel2 = await escolhidos(), moldura2 = await p.$('.qd-grupo');
  await vazio(); await clicar('g1'); await p.keyboard.press('Control+Shift+G'); await espera(400); await vazio(); await clicar('g1');
  const sel3 = await escolhidos();
  certo(JSON.stringify(sel1) === '["g1","g2"]' && !!moldura && a1.x - a0.x > 40 && Math.abs((a1.x - a0.x) - (b1.x - b0.x)) <= 1 && JSON.stringify(sel2) === '["g2"]' && !moldura2 && JSON.stringify(sel3) === '["g1"]',
    JSON.stringify({ sel1, moldura: !!moldura, a: a1.x - a0.x, b: b1.x - b0.x, sel2, moldura2: !!moldura2, sel3 }));
});

await caso('Organizar › Organizar em árvore: escolhendo um cartão do meio do mapa, a raiz fica parada e os ramos vão à direita sem se encostar', async () => {
  await vazio(); await clicar('a2');
  const r0 = await caixa('r');
  await cmd('organizar.arvore');
  const cs = Object.fromEntries(await Promise.all(['r', 'a', 'b', 'a1', 'a2'].map(async (k) => [k, await caixa(k)])));
  const bate = (u, v) => u.x < v.x + v.w - 1 && u.x + u.w > v.x + 1 && u.y < v.y + v.h - 1 && u.y + u.h > v.y + 1;
  const pares = []; const ks = Object.keys(cs); for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (bate(cs[ks[i]], cs[ks[j]])) pares.push(ks[i] + '+' + ks[j]);
  certo(Math.abs(cs.r.x - r0.x) <= 1 && Math.abs(cs.r.y - r0.y) <= 1 && Math.abs(cs.a.x - cs.b.x) <= 1 && cs.a.x > cs.r.x + cs.r.w && Math.abs(cs.a1.x - cs.a2.x) <= 1 && cs.a1.x > cs.a.x + cs.a.w && !pares.length, JSON.stringify({ cs, pares }));
});

await caso('Organizar › Organizar em grade: quatro post-its soltos ficam em 2 linhas e 2 colunas', async () => {
  await vazio(); await clicar('g1'); for (const k of ['g2', 'g3', 'g4']) { await p.keyboard.down('Control'); await clicar(k); await p.keyboard.up('Control'); }
  await cmd('organizar.grade');
  const cs = await Promise.all(['g1', 'g2', 'g3', 'g4'].map(caixa));
  const xs = [...new Set(cs.map((c) => c.x))], ys = [...new Set(cs.map((c) => c.y))];
  certo(xs.length === 2 && ys.length === 2, JSON.stringify(cs));
});

await caso('Organizar › Recolher ramo: os cartões de baixo somem (e as setas deles), o cartão mostra +2; o clique no +2 abre de novo; nada é apagado', async () => {
  await vazio(); await clicar('a');
  const setas0 = await p.$$eval('.qd-area [data-seta]', (l) => l.length);
  await cmd('organizar.recolher');
  const some = !(await caixa('a1')) && !(await caixa('a2')), selo = await p.$eval('[data-recolhido="a"]', (e) => e.textContent).catch(() => ''), setas1 = await p.$$eval('.qd-area [data-seta]', (l) => l.length);
  const status = await p.$eval('[data-status=contagem]', (e) => e.textContent);
  await p.click('[data-recolhido="a"]'); await espera(500);
  const volta = !!(await caixa('a1')) && !!(await caixa('a2')) && !(await p.$('[data-recolhido]'));
  certo(some && selo === '+2' && setas1 === setas0 - 2 && /9 post-its/.test(status) && volta, JSON.stringify({ some, selo, setas0, setas1, status, volta }));
});

/* as abas do Quadro: nada no "Mais", nada passando da largura, nos dois temas */
async function conferirAbas(largura, escuro) {
  await ctx.close();
  ({ ctx, p } = await abrirQuadroGrande(nav, srv.url, { conteudo: QUADRO, largura, altura: largura < 500 ? 844 : 900 }));
  await p.reload(); await p.waitForSelector(item('r')); await espera(1000);
  if (escuro) { await p.click('[data-tema-botao="papel"]'); await espera(600); }
  const tema = await p.$eval('[data-tema-botao]', (e) => e.dataset.temaBotao).catch(() => '?');
  if (tema !== (escuro ? 'dark' : 'papel')) return ['o tema não trocou: ' + tema];
  const ruins = [];
  const nomes = ['Arquivo', 'Página Inicial', 'Inserir', 'Layout da Página', 'Organizar', 'Revisão', 'Exibir'];
  for (const n of nomes) {
    if (largura < 500 && !(await p.locator(`.tab:has-text("${n}")`).first().isVisible().catch(() => false))) { await p.click('button:has-text("Abas")'); await espera(300); }
    await p.click(`.tab:has-text("${n}")`); await espera(300);
    const r = await p.evaluate(() => { const rb = document.querySelector('.ribbon'); if (!rb) return { sem: true }; const q = rb.getBoundingClientRect(); return { sw: rb.scrollWidth, cw: rb.clientWidth, dir: q.right, mais: !!document.querySelector('.rb-mais-area, [data-faixa-mais]'), vw: innerWidth, doc: document.documentElement.scrollWidth }; });
    if (r.sem) continue;
    if (largura >= 1366 ? (r.sw > r.cw + 1 || r.mais) : (r.dir > r.vw + 1 || r.doc > r.vw + 1)) ruins.push(n + ' ' + JSON.stringify(r));
  }
  return ruins;
}
for (const [larg, escuro] of [[1366, false], [1366, true], [1920, false], [1920, true], [390, false], [390, true]]) {
  await caso(`abas do Quadro em ${larg} px, tema ${escuro ? 'escuro' : 'claro'}: nada escondido no "Mais" e nada passando da tela`, async () => {
    const ruins = await conferirAbas(larg, escuro);
    certo(!ruins.length, ruins.join(' | '));
  });
}

await nav.close(); srv.fechar();
if (erros.length) { falhas++; console.log('  FALHA erros no navegador: ' + erros.slice(0, 4).join(' | ')); }
console.log(`${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
