/* Vértice Docs — v0.6.200 (etapa 0.8.10, R51): Layout da Página na tela (folhas com margens, cabeçalho e rodapé), Próximo e
   Anterior Comentário passando pelas abas, e a linha que cresce ao digitar numa célula com texto girado.
   Uso: node scripts/testar-layout-pagina-excel.mjs <endereço>. Dados inventados. Na v0.6.197 falha. */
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
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(250); };
const escrever = async (r, t) => { await ir(r); await p.keyboard.type(t); await p.keyboard.press('Enter'); await espera(150); };
const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(300); };
const b = (id) => p.locator(`.ribbon [data-cmd="${id}"]`).first();
const onde = () => p.locator('.pl-nome').inputValue();
const alturaDa = async (r) => { await ir(r); await aba('Página Inicial'); await p.click('[data-menu-faixa=formatar]'); await espera(250); await p.click('.rb-lista [data-cmd="planilha.alturaLinha"]'); await espera(300); const v = await p.evaluate(() => (document.querySelector('.janela input') || {}).value); await p.keyboard.press('Escape'); await espera(200); return Number(v); };

await ir('A1'); for (const l of [['Lote', 'Peso'], ['L-01', '12'], ['L-02', '9'], ['L-03', '14']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }

await caso('Exibir › Layout da Página mostra as folhas na tela, com o botão da faixa e o da barra de baixo marcados', async () => {
  await aba('Exibir'); await b('exibir.vistaLayout').click(); await espera(500);
  certo(await p.locator('[data-layout-pagina] [data-lp-folha]').count() >= 1, 'sem folha');
  igual(await b('exibir.vistaLayout').getAttribute('aria-pressed'), 'true');
  igual(await p.locator('[data-vista=pagina]').getAttribute('aria-pressed'), 'true');
  const f = await p.locator('[data-lp-folha="1"]').boundingBox(); certo(Math.abs(f.width / f.height - 595.28 / 841.89) < 0.01, 'folha A4 em pé ' + JSON.stringify(f));
});
await caso('Clique numa célula da folha volta ao Normal com ela escolhida', async () => {
  const f = await p.locator('[data-lp-folha="1"]').boundingBox();
  await p.mouse.click(f.x + 68 + 80 + 20, f.y + 72 + 22 + 8); await espera(500);
  igual(await p.locator('[data-layout-pagina]').count(), 0, 'saiu do Layout'); igual(await onde(), 'B2');
});
await caso('Clique no alto da folha abre Cabeçalho e Rodapé', async () => {
  await aba('Exibir'); await b('exibir.vistaLayout').click(); await espera(500);
  const f = await p.locator('[data-lp-folha="1"]').boundingBox(); await p.mouse.click(f.x + f.width / 2, f.y + 20); await p.waitForSelector('.janela'); await espera(300);
  certo(/Cabeçalho/i.test(await p.locator('.janela').first().innerText()), 'janela do cabeçalho');
  await p.keyboard.press('Escape'); await espera(300); await b('exibir.vistaNormal').click(); await espera(300);
});
await caso('Próximo Comentário passa para a outra aba quando acaba nesta', async () => {
  await ir('B2'); await aba('Revisão'); await b('editar.comentar').click(); await p.waitForSelector('[data-com-texto]'); await p.locator('[data-com-texto]').fill('Conferir'); await p.locator('[data-com-salvar]').click(); await espera(300);
  await p.locator('.pl-aba-nova').click(); await espera(500);
  await ir('C4'); await aba('Revisão'); await b('editar.comentar').click(); await p.waitForSelector('[data-com-texto]'); await p.locator('[data-com-texto]').fill('Outra aba'); await p.locator('[data-com-salvar]').click(); await espera(300);
  await ir('A1'); await b('revisao.comentarioProximo').click(); await espera(400); igual(await onde(), 'C4');
  await b('revisao.comentarioProximo').click(); await espera(600); igual(await onde(), 'B2', 'foi para a primeira aba');
  igual(await p.locator('.pl-aba.on, .pl-aba[aria-selected=true]').first().innerText().then((t) => t.trim()).catch(() => ''), 'Planilha1');
  await b('revisao.comentarioAnterior').click(); await espera(600); igual(await onde(), 'C4', 'Anterior volta para a outra aba');
});
await caso('Texto girado: digitar depois numa célula já girada aumenta a linha', async () => {
  await p.locator('.pl-aba').first().click(); await espera(400);
  await ir('F12'); await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa=orientacaoPl]'); await espera(250); await p.click('.rb-lista [data-cmd="formatar.orientacao|90"]'); await espera(300);
  const antes = await alturaDa('F12');
  await escrever('F12', 'Temperatura da câmara fria');
  const depois = await alturaDa('F12');
  certo(depois > antes + 60, `altura ${antes} e depois ${depois}`);
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
