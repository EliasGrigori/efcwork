/* Vértice Docs v0.6.223 (0.8.20, revisão geral da tela inicial e das Pastas): o que a varredura achou e foi consertado, no PC (1366 e 1024 px)
   e no celular (CEL=1). Dados inventados. Falha na v0.6.222. Uso: node scripts/testar-revisao-geral-inicio.mjs <endereço> */
import { chromium } from 'playwright';
import { abrirCheio } from './layout/encher.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', CEL = process.env.CEL === '1', MIN = CEL ? 44 : 34;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { page: p, erros, ir } = await abrirCheio(nav, BASE, { cel: CEL });
let ok = 0, falhas = 0; const espera = (ms) => p.waitForTimeout(ms), certo = (c, m) => { if (!c) throw new Error(m); };
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ': ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0].slice(0, 240)}`); } await p.keyboard.press('Escape').catch(() => {}); await espera(300); };
const medidas = (sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((x) => x.getBoundingClientRect().width > 0).map((x) => { const b = x.getBoundingClientRect(); return [(x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 22), Math.round(b.width), Math.round(b.height)]; }), sel);
const alvo = async (sel, oque, larg) => { const l = await medidas(sel); certo(l.length, oque + ': nada à vista'); const r = l.filter(([, w, h]) => h < MIN || (larg && w < MIN)); certo(!r.length, `${oque} abaixo de ${MIN}: ${r.slice(0, 3).map((x) => x.join(' ')).join('; ')}`); return `${l.length} ${oque}`; };
const topo = () => p.locator('.topbar .tb-tit').innerText();
const px = (r) => p.setViewportSize({ width: r, height: 768 });

await caso('Pasta aberta: o nome da pasta na barra de cima, e muda ao renomear', async () => {
  await ir('pastas/p-tre'); certo(/Treinamentos/.test(await topo()), 'na barra: ' + await topo());
  if (!CEL) certo(/Organizar \/ Pastas \/ Treinamentos/.test((await topo()).replace(/\s+/g, ' ')), await topo());
  await p.click('[data-pst-renomear="p-tre"]'); await p.fill('[data-pst-nome]', 'Treinamentos da equipe'); await p.click('[data-pst-salvar]'); await espera(400);
  certo(/Treinamentos da equipe/.test(await topo()), 'não mudou: ' + await topo());
});
await caso(`Menu da coluna: busca, limpar e campos com ${MIN} px; coluna sem valor diz isso`, async () => {
  await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await espera(200);
  const r = [await alvo('th .col-hm', 'setinhas', true)]; await p.click('[data-col-menu=validade]'); await espera(400);
  r.push(await alvo('.col-limpa, .col-bs, .col-nr label', 'campos'));
  if (!CEL) r.push(await alvo('.col-bs input, .col-nr input', 'áreas de digitar'));
  certo(/clique|toque/.test(await p.locator('.col-op em').innerText()) && (await p.locator('.col-op em').innerText()).startsWith(CEL ? 'toque' : 'clique'), await p.locator('.col-op em').innerText());
  await p.keyboard.press('Escape'); await espera(200); await p.click('[data-ext-sub="Fluxogramas"]'); await espera(200); await p.click('[data-col-menu=nome]'); await espera(300);
  const t = await p.locator('.col-nd').innerText(); certo(/Nenhum valor nesta coluna/.test(t), t); return r.join(', ');
});
if (CEL) {
  await caso('Pasta aberta: voltar, renomear, arquivar e excluir com 44 px, na mesma linha', async () => {
    await ir('pastas/p-tre'); const i = await alvo('.pst-voltar-cel, .pst-aberta .pg-acoes button', 'botões', true);
    const y = await p.evaluate(() => [...document.querySelectorAll('.pst-voltar-cel, .pst-aberta .pg-acoes button')].map((x) => { const b = x.getBoundingClientRect(); return Math.round(b.top + b.height / 2); })); certo(Math.max(...y) - Math.min(...y) < 6, 'em linhas diferentes: ' + y);
    await p.click('[data-pst-voltar-cel]'); await p.waitForSelector('[data-pst]'); return i;
  });
  await caso('Documentos externos: nome inteiro e a validade embaixo dele', async () => {
    await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await espera(300);
    const l = await p.evaluate(() => [...document.querySelectorAll('.externos tr.arq')].map((t) => { const b = t.querySelector('.txt b'); return [b.textContent, b.scrollWidth > b.clientWidth + 1, t.querySelector('.so-cel').textContent]; }));
    certo(l.length === 4 && l.every((x) => !x[1] && /[Vv]ence|Vencido|Válido/.test(x[2])), JSON.stringify(l));
  });
  await caso('Janela do PDF: os botões do rodapé numa linha só', async () => {
    await p.locator('[data-ext-ver]').first().click(); await p.waitForSelector('.ext-ver .janela-r'); await espera(500);
    const y = await p.evaluate(() => [...document.querySelectorAll('.ext-ver .janela-r button')].map((x) => Math.round(x.getBoundingClientRect().top + x.getBoundingClientRect().height / 2))); certo(y.length === 4 && Math.max(...y) - Math.min(...y) < 4, 'linhas: ' + y);
  });
  await caso('Lixeira: tipo e data inteiros', async () => {
    await ir('lixeira'); certo(await p.locator('.pg-lixeira .so-cel').count(), 'lixeira vazia'); const c = await p.evaluate(() => [...document.querySelectorAll('.pg-lixeira .so-cel')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent)); certo(!c.length, 'cortado: ' + c[0]);
  });
  await caso('Pastas excluídas: ícone com folga e a data à vista', async () => {
    await ir('pastas'); await p.click('[data-pst-aba=exc]'); await espera(300);
    const r = await p.evaluate(() => { const t = document.querySelector('[data-pst-excluida]'), i = t.querySelector('.ri').getBoundingClientRect(), s = t.querySelector('.so-cel'); return [i.left - t.getBoundingClientRect().left, s && s.offsetParent ? s.textContent : '']; });
    certo(r[0] >= 8 && /\d\d\/\d\d\/\d{4}/.test(r[1]), JSON.stringify(r));
  });
  await caso('Menu lateral e "O que você quer fazer?" com 44 px', async () => {
    await ir(''); await p.click('.navcel button'); await espera(400); const r = [await alvo('.gaveta .rn', 'itens do menu')]; await p.click('.gaveta [aria-label="Fechar menu"]'); await espera(400);
    await p.click('.topbar [aria-label="O que você quer fazer?"]'); await espera(400); r.push(await alvo('.paleta li button, .paleta input', 'itens da busca')); return r.join(', ');
  });
} else {
  await caso('Botão dourado continua dourado com o mouse em cima (tema claro)', async () => {
    await ir(''); await p.hover('.novo-drive-b'); await espera(400); const bg = await p.locator('.novo-drive-b').evaluate((x) => getComputedStyle(x).backgroundImage); certo(/gradient/.test(bg), 'fundo: ' + bg + ' ' + await p.locator('.novo-drive-b').evaluate((x) => getComputedStyle(x).backgroundColor));
  });
  await caso('Menu lateral: cada nome numa linha só e os números com folga', async () => {
    const r = await p.evaluate(() => [...document.querySelectorAll('.rail .rn')].map((x) => [x.textContent, Math.round(x.querySelector('span').getBoundingClientRect().height), x.querySelector('.qt') ? Math.round(x.querySelector('.qt').getBoundingClientRect().width) : 99, x.scrollWidth > x.clientWidth + 1]));
    const ruim = r.filter((x) => x[1] > 26 || x[2] < 20 || x[3]); certo(!ruim.length, JSON.stringify(ruim));
    await ir('externos'); const at = await p.locator('.rail .rn.active').evaluate((x) => [x.querySelector('span').getBoundingClientRect().height, x.scrollWidth > x.clientWidth + 1]); certo(at[0] < 27 && !at[1], 'item aceso: ' + at);
  });
  await caso('Gaveta de detalhes e aviso "foi para a lixeira": botões com 34 px', async () => {
    await ir('planilha'); await p.locator('[data-detalhes]').first().click(); await espera(400); const r = [await alvo('.gv-lista .efl-gv-acoes button', 'botões da gaveta', true)]; await p.keyboard.press('Escape'); await espera(300);
    await p.locator('[aria-label^="Mandar para a lixeira"]').first().click(); await espera(400); r.push(await alvo('.toast button', 'botões do aviso', true)); return r.join(', ');
  });
  await caso('Janela de 1024 px: "Código" e o número do registro inteiros; cabeçalho da lista vazia até o fim', async () => {
    await px(1024); await ir('externos'); await p.click('[data-ext-sub="Formulários"]'); await espera(300);
    const c = await p.locator('[data-col-menu=codigo]').evaluate((x) => [x.scrollWidth, x.clientWidth]); certo(c[0] <= c[1], 'Código cortado ' + c);
    await p.click('[data-ext-sub="Fluxogramas"]'); await espera(300);
    const v = await p.evaluate(() => { const t = document.querySelector('.tb-arq'), th = [...t.querySelectorAll('thead th')].filter((x) => getComputedStyle(x).display !== 'none').pop(); return [Math.round(t.getBoundingClientRect().right), Math.round(th.getBoundingClientRect().right)]; }); certo(Math.abs(v[0] - v[1]) <= 2, 'tabela até ' + v[0] + ', cabeçalho até ' + v[1]);
    await ir('pastas/p-tre'); const n = await p.evaluate(() => [...document.querySelectorAll('.lc-linha .c-codigo')].filter((x) => x.scrollWidth > x.clientWidth + 1).map((x) => x.textContent)); certo(!n.length, 'cortado: ' + n[0]); await px(1366);
  });
  await caso('Tema escuro: a janela da validade usa o calendário claro', async () => {
    await p.click('[data-tema-botao]'); await ir('externos'); await p.click('[data-ext-importar]'); await espera(300); const c = await p.locator('[data-ext-ate]').evaluate((x) => getComputedStyle(x).colorScheme); certo(c === 'dark', c);
  });
}
/* por último: na v0.6.222 este endereço deixa o app em branco */
await caso('Endereço quebrado de pasta avisa e leva para as pastas', async () => {
  await ir('pastas/%'); certo(await p.locator('[data-pst-sumiu]').isVisible(), 'sem o aviso'); certo(/Pastas/.test(await topo()), await topo());
  const i = await alvo('.pst-link', 'botão Ver as pastas'); await p.click('.pst-link'); await p.waitForSelector('[data-pst]'); return i;
});
await caso('sem erros no console', async () => { const l = erros.filter((x) => !/serviceWorker/.test(x)); certo(!l.length, l.slice(0, 2).join(' | ')); });
await nav.close(); console.log(`\n${ok} ok, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
