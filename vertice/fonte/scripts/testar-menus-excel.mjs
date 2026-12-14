/* Vértice Docs — v0.6.194 (etapa 0.8.8, R51): botão direito, menus e faixa como no Excel 365.
   Menu da célula com a minibarra, os nomes e a ordem do Excel, submenus e que cabe na tela; Opções de Colagem (Transpor e
   Colar Vínculo funcionam); menus do cabeçalho e da aba com os nomes do Excel; faixa com Orientação, Recuo, Estilos de
   Célula e Localizar e Selecionar, e a grade desenhando o recuo, o texto girado e o estilo Bom.
   Uso: node scripts/testar-menus-excel.mjs <endereço>. Dados inventados. Na v0.6.191 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
const X = (c) => 30 + 80 * c, Y = (l) => 24 + 22 * l;

const { page: p } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
const cap = async (r) => { await ir(r); return ((await p.locator('.pl-cap').getAttribute('aria-label')) || '').replace(/^Célula [A-Z]+\d+: /, '').replace(/^vazia$/, ''); };
const fx = async (r) => { await ir(r); return (await p.locator('.pl-fx-campo').innerText()).trim(); };
const cv = await p.locator('.pl-cv').boundingBox();
const direito = async (x, y) => { await p.mouse.click(cv.x + x, cv.y + y, { button: 'right' }); await p.waitForSelector('.pl-menu'); await espera(300); };
const textos = () => p.locator('.pl-menu:not(.pl-menu-sub) .pl-menu-l > button, .pl-menu:not(.pl-menu-sub) .pl-menu-rot').allInnerTexts().then((l) => l.map((t) => t.split('\n')[0].trim()));
const fechar = async () => { await p.keyboard.press('Escape'); await espera(200); };
const px = (x, y) => p.evaluate(([x, y]) => [...document.querySelector('.pl-cv').getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3), [x, y]);
await ir('A1'); for (const l of [['Lote', '10'], ['Peso', '20']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }

await caso('menu da célula: os nomes e a ordem do Excel 365', async () => {
  await ir('A1'); await direito(X(0) + 30, Y(0) + 10);
  const t = await textos();
  const esperado = ['Recortar', 'Copiar', 'Opções de Colagem:', 'Inserir', 'Excluir', 'Limpar Conteúdo', 'Filtrar', 'Classificar', 'Novo Comentário', 'Formatar Células…', 'Definir Nome…', 'Link'];
  igual(t.slice(0, esperado.length).join('|'), esperado.join('|'));
});
await caso('a minibarra de formatação fica em cima do menu e o Negrito dela funciona', async () => {
  certo(await p.locator('.pl-minibarra [role=toolbar]').count() === 1, 'minibarra');
  const mb = await p.locator('.pl-minibarra').boundingBox(), m = await p.locator('.pl-menu').first().boundingBox();
  certo(mb.y + mb.height <= m.y + 2, 'em cima do menu');
  await p.locator('.pl-minibarra [data-mini="formatar.negrito"]').click(); await espera(300);
  igual(await p.locator('.pl-menu').count(), 0, 'o menu fecha');
  await ir('A1'); igual(await p.locator('.ribbon [data-cmd="formatar.negrito"]').first().getAttribute('aria-pressed'), 'true', 'A1 em negrito');
});
await caso('submenu Inserir abre ao lado; o menu inteiro cabe na tela (mesmo clicando embaixo)', async () => {
  await ir('C20'); await direito(X(2) + 30, Y(19) + 10);
  const m = await p.locator('.pl-menu').first().boundingBox();
  certo(m.y >= 0 && m.y + m.height <= 800 + 1, `menu de ${m.y} a ${m.y + m.height}`);
  await p.locator('.pl-menu-l > button:has-text("Inserir")').first().hover(); await espera(300);
  certo(await p.locator('.pl-menu-sub button:has-text("Linha Inteira")').count() === 1, 'submenu com Linha Inteira');
  await fechar();
});
await caso('Opções de Colagem: Transpor vira linha em coluna e Colar Vínculo põe a fórmula que aponta para a origem', async () => {
  await ir('A1:B1'); await p.keyboard.press('Control+c'); await espera(200);
  await ir('E1'); await direito(X(4) + 30, Y(0) + 10);
  for (const k of ['tudo', 'valores', 'formulas', 'transpor', 'formatos', 'vinculo']) certo(await p.locator(`.pl-menu [data-colar="${k}"]`).count() === 1, 'ícone ' + k);
  await p.locator('.pl-menu [data-colar="transpor"]').click(); await espera(400);
  igual(await cap('E1'), 'Lote'); igual(await cap('E2'), '10');
  await ir('A1:B1'); await p.keyboard.press('Control+c'); await espera(200);
  await ir('G5'); await direito(X(6) + 30, Y(4) + 10);
  await p.locator('.pl-menu [data-colar="vinculo"]').click(); await espera(400);
  igual(await fx('G5'), '=A1'); igual(await fx('H5'), '=B1'); igual(await cap('H5'), '10');
});
await caso('menu do cabeçalho da coluna com os nomes do Excel', async () => {
  await p.keyboard.press('Escape');
  await direito(X(2) + 40, 10);
  const t = await textos();
  igual(t.slice(0, 10).join('|'), 'Recortar|Copiar|Opções de Colagem:|Inserir|Excluir|Limpar Conteúdo|Formatar Células…|Largura da Coluna…|Ocultar|Reexibir');
  await fechar();
});
await caso('menu da aba com os nomes do Excel', async () => {
  await p.locator('.pl-aba').first().click({ button: 'right' }); await p.waitForSelector('.pl-menu'); await espera(250);
  igual((await textos()).join('|'), 'Inserir|Excluir|Renomear|Mover ou Copiar|Cor da Guia|Ocultar|Reexibir');
  await fechar();
});
await caso('faixa: Página Inicial com Orientação, Recuo, Estilos de Célula e Localizar e Selecionar (nomes do Excel)', async () => {
  for (const s of ['[data-menu-faixa=orientacaoPl]', '[data-cmd="formatar.diminuirRecuo"]', '[data-cmd="formatar.aumentarRecuo"]', '[data-menu-faixa=estilosCelula]', '[data-menu-faixa=localizarSelecionar]', '[data-menu-faixa=mesclarPl]'])
    certo(await p.locator('.ribbon ' + s).count() > 0, 'falta ' + s);
  const dq = await p.locator('.ribbon [data-cmd="formatar.quebrar"]').first().getAttribute('aria-label') || await p.locator('.ribbon [data-cmd="formatar.quebrar"]').first().getAttribute('title') || '';
  certo(/Quebrar Texto Automaticamente/.test(dq + (await p.locator('.ribbon [data-cmd="formatar.quebrar"]').first().innerText())), 'Quebrar Texto Automaticamente: ' + dq);
  await p.locator('.ribbon [data-menu-faixa=localizarSelecionar]').click(); await espera(250);
  certo(await p.locator('.rb-lista button:has-text("Ir para")').count() === 1, 'Ir para na lista'); await fechar();
});
await caso('Recuo: o texto anda para a direita na grade', async () => {
  await ir('C3'); await p.keyboard.type('Recuo'); await p.keyboard.press('Enter');
  const borda = async () => { for (let x = X(2) + 2; x < X(3); x++) { const c = await px(x, Y(2) + 13); if (c[0] < 120) return x; } return -1; };
  const antes = await borda(); await ir('C3');
  await p.locator('.ribbon [data-cmd="formatar.aumentarRecuo"]').click(); await p.locator('.ribbon [data-cmd="formatar.aumentarRecuo"]').click(); await espera(300);
  const depois = await borda();
  certo(antes > 0 && depois - antes >= 15, `de ${antes} para ${depois}`);
});
await caso('Orientação: inclinar marca a opção e o texto fica girado na grade', async () => {
  await ir('C5'); await p.keyboard.type('Girado'); await p.keyboard.press('Enter'); await ir('C5');
  const linha = async () => { let n = 0; for (let x = X(2) + 2; x < X(3); x++) { const c = await px(x, Y(4) + 13); if (c[0] < 120) n++; } return n; };
  const antes = await linha();
  await p.locator('.ribbon [data-menu-faixa=orientacaoPl]').click(); await espera(250);
  await p.locator('[data-cmd="formatar.orientacao|90"]').click(); await espera(300);
  const depois = await linha();
  certo(antes > 8 && depois < antes / 2, `pontos escuros na linha do meio: ${antes} antes, ${depois} depois`);
  await p.locator('.ribbon [data-menu-faixa=orientacaoPl]').click(); await espera(250);
  igual(await p.locator('[data-cmd="formatar.orientacao|90"]').getAttribute('aria-checked'), 'true', 'opção marcada'); await fechar();
});
await caso('Estilos de Célula: Bom pinta o fundo de verde-claro do Excel', async () => {
  await ir('E8'); await p.keyboard.type('Ok'); await p.keyboard.press('Enter'); await ir('E8');
  await p.locator('.ribbon [data-menu-faixa=estilosCelula]').click(); await espera(250);
  await p.locator('[data-cmd="formatar.estiloCelula|bom"]').click(); await espera(300);
  await ir('A12');
  /* v0.6.197 (aprovado pelo Elias em 13/12): a linha 5 cresce com o texto girado do caso de cima; a E8 desce junto, então procura o topo dela descendo a coluna */
  const verde = (c) => Math.abs(c[0] - 198) < 6 && Math.abs(c[1] - 239) < 6 && Math.abs(c[2] - 206) < 6;
  let c = await px(X(4) + 60, Y(7) + 5); for (let d = 0; d <= 240 && !verde(c); d += 4) c = await px(X(4) + 60, Y(7) + 5 + d);
  certo(Math.abs(c[0] - 198) < 6 && Math.abs(c[1] - 239) < 6 && Math.abs(c[2] - 206) < 6, 'fundo ' + c);
});
await caso('Formatar Células (Ctrl+1) com as abas Número, Alinhamento e Fonte; o Alinhamento grava', async () => {
  await ir('F10'); await p.keyboard.type('Vertical'); await p.keyboard.press('Enter'); await ir('F10');
  await p.keyboard.press('Control+1'); await p.waitForSelector('.pl-jfc'); await espera(200);
  igual((await p.locator('.pl-jfc [data-jf-aba]').allInnerTexts()).join('|'), 'Número|Alinhamento|Fonte');
  await p.locator('[data-jf-aba=alinhamento]').click(); await espera(150);
  await p.locator('[data-jf=al]').selectOption('c'); await p.locator('[data-jf=vertical]').check(); await p.locator('[data-jf-aba=fonte]').click(); await p.locator('[data-jf=b]').check();
  await p.locator('[data-jf-ok]').click(); await espera(300);
  igual(await p.locator('.ribbon [data-cmd="formatar.centro"]').first().getAttribute('aria-pressed'), 'true', 'centralizado');
  igual(await p.locator('.ribbon [data-cmd="formatar.negrito"]').first().getAttribute('aria-pressed'), 'true', 'negrito');
  await p.locator('.ribbon [data-menu-faixa=orientacaoPl]').click(); await espera(250);
  igual(await p.locator('[data-cmd="formatar.orientacao|255"]').getAttribute('aria-checked'), 'true', 'texto vertical');
  await p.locator('[data-cmd="formatar.formatoNumero|alinhamento"]').click(); await p.waitForSelector('.pl-jfc');
  igual(await p.locator('[data-jf-aba=alinhamento]').getAttribute('aria-selected'), 'true', 'abre na aba Alinhamento');
  await fechar();
});
await nav.close();
console.log(`Menus e faixa como no Excel (v0.6.194): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
