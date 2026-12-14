/* Vértice Docs — v0.6.197 (etapa 0.8.9, R51): Revisão e Exibir com os grupos e nomes do Excel 365.
   Revisão: Estatísticas da Pasta de Trabalho; Comentários com Novo, Excluir, Anterior, Próximo e Mostrar.
   Exibir: Modos de Exibição de Pasta de Trabalho (Normal, Quebra de Página, Layout da Página), Mostrar com Títulos,
   Zoom na Seleção. E o texto girado (Orientação) aumenta a altura da linha sozinho.
   Uso: node scripts/testar-revisao-exibir-excel.mjs <endereço>. Dados inventados. Na v0.6.194 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

const { page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
const onde = () => p.locator('.pl-nome').inputValue();
const escrever = async (r, t) => { await ir(r); await p.keyboard.type(t); await p.keyboard.press('Enter'); await espera(200); };
const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(300); };
const grupos = () => p.evaluate(() => [...document.querySelectorAll('.ribbon .rb-g')].map((g) => g.getAttribute('aria-label')).join('|'));
const botao = (id) => p.locator(`.ribbon [data-cmd="${id}"]`).first();
const comentar = async (r, t) => { await ir(r); await botao('editar.comentar').click(); await p.waitForSelector('[data-com-texto]'); await p.locator('[data-com-texto]').fill(t); await p.locator('[data-com-salvar]').click(); await espera(300); };
const est = async () => { await botao('revisao.estatisticas').click(); await p.waitForSelector('.pl-jestat'); const r = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.pl-jestat [data-est]')].map((d) => [d.dataset.est, Object.fromEntries([...d.querySelectorAll('[data-est-item]')].map((i) => [i.dataset.estItem, i.querySelector('dd').textContent]))]))); await p.keyboard.press('Escape'); await espera(250); return r; };
const zoom = async () => parseInt(await p.locator('.pl-zpct').innerText(), 10);
const alturaDa = async (r) => { await ir(r); await aba('Página Inicial'); await p.click('[data-menu-faixa=formatar]'); await espera(250); await p.click('.rb-lista [data-cmd="planilha.alturaLinha"]'); await espera(300); const v = await p.evaluate(() => (document.querySelector('.janela input') || {}).value); await p.keyboard.press('Escape'); await espera(200); return Number(v); };

await escrever('C3', '5'); await escrever('D3', '7'); await escrever('E3', '=C3+D3*2');

await caso('Revisão: os grupos do Excel 365 (Revisão de Texto, Comentários, Proteger) e o que é do Vértice no fim', async () => {
  await aba('Revisão');
  igual(await grupos(), 'Revisão de Texto|Comentários|Proteger|Do Vértice');
  for (const s of ['revisao.ortografia', 'revisao.estatisticas', 'editar.comentar', 'revisao.excluirComentario', 'revisao.comentarioAnterior', 'revisao.comentarioProximo', 'revisao.comentarios', 'revisao.travar']) certo(await p.locator(`.ribbon [data-cmd="${s}"]`).count() > 0, 'falta ' + s);
  igual(Math.round(await p.locator('.ribbon').evaluate((e) => e.getBoundingClientRect().height)), 110, 'altura da faixa');
});
await caso('Estatísticas da Pasta de Trabalho: fim da planilha, células com dados e fórmulas', async () => {
  const r = await est();
  igual(r.atual.fim, 'E3'); igual(r.atual.dados, '3'); igual(r.atual.formulas, '1');
  certo(Number(r.pasta.planilhas) >= 1 && Number(r.pasta.dados) >= 3, JSON.stringify(r.pasta));
});
await caso('Comentários: Próximo e Anterior andam linha por linha, voltam ao começo e mostram o comentário', async () => {
  await comentar('B2', 'Conferir a contagem'); await comentar('D5', 'Pedir mais caixas'); await aba('Revisão');
  await ir('A1'); await botao('revisao.comentarioProximo').click(); await espera(250); igual(await onde(), 'B2');
  await botao('revisao.comentarioProximo').click(); await espera(250); igual(await onde(), 'D5');
  await botao('revisao.comentarioProximo').click(); await espera(250); igual(await onde(), 'B2', 'volta ao primeiro');
  await botao('revisao.comentarioAnterior').click(); await espera(250); igual(await onde(), 'D5', 'do primeiro vai ao último');
  certo(await p.locator('.pl-balao').count() > 0, 'o comentário aparece');
  await ir('H12'); certo(await p.locator('.pl-balao').count() === 0, 'saindo da célula o balão some');
});
await caso('Excluir apaga o comentário da célula escolhida (as Estatísticas contam um a menos)', async () => {
  await ir('D5'); await botao('revisao.excluirComentario').click(); await espera(300);
  igual((await est()).atual.comentarios, '1');
});
await caso('Exibir: os grupos do Excel 365 e a faixa da mesma altura', async () => {
  await aba('Exibir');
  igual(await grupos(), 'Modos de Exibição de Pasta de Trabalho|Mostrar|Zoom|Janela|Do Vértice');
  igual(Math.round(await p.locator('.ribbon').evaluate((e) => e.getBoundingClientRect().height)), 110, 'altura da faixa');
  certo(await p.locator('.ribbon [data-cmd="exibir.titulos"]').count() === 1, 'Títulos em Mostrar');
});
await caso('Modos de Exibição: Quebra de Página e Normal mudam junto com os botões da barra de baixo', async () => {
  await botao('exibir.vistaQuebra').click(); await espera(300);
  igual(await botao('exibir.vistaQuebra').getAttribute('aria-pressed'), 'true');
  igual(await p.locator('.pl-vista[data-vista=quebra]').getAttribute('aria-pressed'), 'true');
  await botao('exibir.vistaNormal').click(); await espera(300);
  igual(await botao('exibir.vistaNormal').getAttribute('aria-pressed'), 'true');
  igual(await p.locator('.pl-vista[data-vista=normal]').getAttribute('aria-pressed'), 'true');
});
await caso('Zoom na Seleção: poucas células aumentam o zoom; muitas diminuem', async () => {
  await ir('B2:C4'); await aba('Exibir'); await botao('exibir.zoomSelecao').click(); await espera(400);
  const z1 = await zoom(); certo(z1 > 150, 'zoom ' + z1);
  await ir('A1:Z90'); await aba('Exibir'); await botao('exibir.zoomSelecao').click(); await espera(400);
  const z2 = await zoom(); certo(z2 < 100, 'zoom ' + z2);
  await botao('exibir.zoom100').click(); await espera(300);
});
await caso('Texto girado a 90 graus aumenta a altura da linha sozinho (e o Desfazer volta tudo junto)', async () => {
  await escrever('G10', 'Temperatura da câmara fria'); const antes = await alturaDa('G10');
  await ir('G10'); await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa=orientacaoPl]'); await espera(250); await p.click('.rb-lista [data-cmd="formatar.orientacao|90"]'); await espera(350);
  const depois = await alturaDa('G10');
  certo(depois > antes + 60, `altura ${antes} e depois ${depois}`);
  await p.locator('.pl-cv').click({ position: { x: 700, y: 400 } }); await espera(200); await p.keyboard.press('Control+z'); await espera(350);
  igual(await alturaDa('G10'), antes, 'Desfazer');
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
