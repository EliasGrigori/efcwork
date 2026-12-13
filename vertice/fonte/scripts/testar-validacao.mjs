/* Vértice Docs — v0.6.190 (etapa 0.8.7, F197): Validação de dados completa.
   A janela mostra a regra numa frase (e a frase muda junto com o que se escolhe); apagar a regra é a lixeira no canto
   de cima (regra do Elias), não um botão de texto no rodapé; a lista da célula abre no estilo do app (nada da caixa do
   navegador), escolhe e grava; digitar fora da regra mostra o alerta; Circular dados inválidos marca; no celular os
   itens da lista têm 44 px. Uso: node scripts/testar-validacao.mjs <endereço>. Dados inventados. Na v0.6.188 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 220)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

async function rodada(nome, { w, h, cel }) {
  const { ctx, page: p } = await abrirSemeado(nav, BASE, { w, h, toque: cel });
  if (cel) { await ctx.addInitScript(() => { globalThis.EFC_CEL_ABAS = true; }); await p.reload(); await espera(800); }
  await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(700);
  const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
  const valor = async (r) => { await ir(r); await espera(80); return ((await p.locator('.pl-cap').getAttribute('aria-label')) || '').replace(/^Célula [A-Z]+\d+: /, '').replace(/^vazia$/, ''); };
  const abrirJanela = async () => { await p.locator('.tabs .tab:has-text("Dados")').first().click(); await espera(200); await p.locator('[data-cmd="dados.validacao"]').first().click(); await p.waitForSelector('[data-validacao]'); await espera(200); };
  const frase = () => p.locator('[data-val-frase]').innerText();

  await caso(`${nome} · a janela mostra a regra numa frase, e ela muda junto`, async () => {
    await ir('H2:H8'); await abrirJanela();
    igual(await p.locator('[data-val-frase]').count(), 1, 'caixa da frase');
    await p.locator('[data-val-itens]').fill('Conforme\nNão conforme\nNão se aplica'); await espera(150);
    igual((await frase()).replace(/\s+/g, ' ').trim(), 'Só aceita um destes itens: Conforme, Não conforme ou Não se aplica. A célula vazia também vale. Se digitarem outra coisa, o valor não entra.');
    await p.locator('[data-val-tipo]').selectOption('whole'); await espera(100);
    await p.locator('[data-val-f1]').fill('1'); await p.locator('[data-val-f2]').fill('10'); await espera(100);
    certo((await frase()).includes('Só aceita número inteiro entre 1 e 10.'), await frase());
    await p.locator('[data-val-tipo]').selectOption('list'); await espera(100);
    certo((await frase()).includes('Não se aplica'), 'volta para a lista com os itens');
  });
  await caso(`${nome} · sem regra ainda, não há lixeira; o rodapé não tem botão de apagar com texto`, async () => {
    igual(await p.locator('.janela-h [data-val-limpar]').count(), 0);
    igual(await p.locator('.janela-r button:has-text("Limpar")').count(), 0);
    await p.locator('[data-val-aplicar]').click(); await espera(300);
    igual(await p.locator('[data-validacao]').count(), 0, 'a janela fecha ao aplicar');
  });
  await caso(`${nome} · a lista da célula abre no estilo do app, escolhe e grava`, async () => {
    await ir('H3'); await espera(150);
    igual(await p.locator('[data-lista-seta]').count(), 1, 'seta na célula');
    if (cel) { /* no celular, a setinha fica por cima da bolinha de esticar a seleção: o toque nela abre a lista */
      const b = await p.locator('[data-lista-seta]').boundingBox();
      igual(await p.evaluate(({ x, y }) => !!document.elementFromPoint(x, y).closest('[data-lista-seta]'), { x: b.x + b.width / 2, y: b.y + b.height / 2 }), true, 'nada cobre a setinha');
      await p.locator('[data-lista-seta]').tap();
    } else await p.locator('[data-lista-seta]').click();
    await p.waitForSelector('[data-lista]', { timeout: 5000 }); await espera(350); /* espera a animação de abrir */
    igual(await p.locator('[data-lista] select, select[data-lista]').count(), 0, 'nada da caixa do navegador');
    igual((await p.locator('[data-lista-item]').allInnerTexts()).join('|'), 'Conforme|Não conforme|Não se aplica');
    const st = await p.locator('[data-lista]').evaluate((e) => { const c = getComputedStyle(e); return [c.borderTopLeftRadius, c.boxShadow !== 'none'].join(' '); });
    igual(st, '10px true', 'canto de 10 px e sombra (Camadas)');
    if (cel) { const hs = await p.locator('[data-lista-item]').evaluateAll((l) => l.map((e) => Math.round(e.getBoundingClientRect().height))); certo(hs.every((x) => x >= 44), 'itens com 44 px no celular: ' + hs.join(',')); }
    await p.locator('[data-lista-item]:has-text("Não conforme")').click(); await espera(250);
    igual(await p.locator('[data-lista]').count(), 0, 'a lista fecha');
    igual(await valor('H3'), 'Não conforme');
  });
  await caso(`${nome} · digitar fora da regra mostra o alerta e o valor não entra`, async () => {
    await ir('H4'); await p.keyboard.type('Talvez'); await p.keyboard.press('Enter'); await espera(300);
    const al = p.locator('.janela.rg-alerta, .rg-alerta');
    igual(await al.count() > 0, true, 'alerta aparece');
    await p.keyboard.press('Escape'); await espera(200); await p.keyboard.press('Escape'); await espera(200);
    igual(await valor('H4'), '', 'o valor não entrou');
  });
  await caso(`${nome} · reabrir com regra: a lixeira fica no canto de cima e apaga a regra`, async () => {
    await ir('H2:H8'); await abrirJanela();
    const lx = p.locator('.janela-h [data-val-limpar]');
    igual(await lx.count(), 1, 'lixeira no cabeçalho');
    const [rl, rx] = await Promise.all([lx.boundingBox(), p.locator('.janela-h [aria-label="Fechar"]').boundingBox()]);
    certo(rl.x < rx.x && Math.abs(rl.y - rx.y) < 4, 'ao lado do X');
    igual(await lx.locator('svg').count(), 1, 'é um ícone');
    certo((await frase()).includes('Conforme, Não conforme ou Não se aplica'), 'a frase vem com a regra que já existe');
    await lx.click(); await espera(300);
    igual(await p.locator('[data-validacao]').count(), 0);
    await ir('H3'); igual(await p.locator('[data-lista-seta]').count(), 0, 'sem regra, sem seta');
  });
  if (!cel) await caso(`${nome} · Circular dados inválidos marca o valor que não cabe na regra`, async () => {
    await ir('J2'); await p.keyboard.type('15'); await p.keyboard.press('Enter'); await espera(200);
    await ir('J2:J4'); await abrirJanela();
    await p.locator('[data-val-tipo]').selectOption('whole'); await p.locator('[data-val-f1]').fill('1'); await p.locator('[data-val-f2]').fill('10');
    await p.locator('[data-val-aplicar]').click(); await espera(300);
    await p.locator('.tabs .tab:has-text("Dados")').first().click(); await espera(150);
    const b = p.locator('[data-cmd="dados.circular"]');
    if (!(await b.count()) || !(await b.first().isVisible())) { await p.locator('[data-menu-faixa*="valid"], [data-menu-faixa*="Valid"]').first().click(); await espera(200); }
    await p.locator('[data-cmd="dados.circular"]').first().click(); await espera(300);
    await p.waitForFunction(() => /1 célula fora da validação/.test(document.body.innerText), null, { timeout: 4000 });
  });
  await ctx.close();
}

await rodada('PC', { w: 1366, h: 800, cel: false });
await rodada('Celular', { w: 390, h: 844, cel: true });
await nav.close();
console.log(`Validação de dados (v0.6.190): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
