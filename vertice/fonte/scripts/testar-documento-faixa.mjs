/* Vértice Docs — v0.6.94: o Documento não mostra botões que parecem funcionar e não fazem nada (até a v0.6.104, só a aba Arquivo;
   desde a v0.6.105, as abas do Word só com o que funciona). E confere que a bolinha dos botões que ainda não existem já se explica na dica.
   Uso: node scripts/testar-documento-faixa.mjs <endereço>. Dados inventados (semente). Na v0.6.93 os casos 1 e 2 falham. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const idDe = (page, tipo) => page.evaluate(async (tp) => { const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); }); const t = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').getAll(); r.onsuccess = () => ok(r.result); }); return (t.find((x) => x.ficha.tipo === tp && !x.ficha.pastaNome && x.ficha.status !== 'lixeira') || {}).id; }, tipo);
{ const { ctx, page } = await abrirSemeado(nav, BASE, { w: 1366, h: 768, tema: 'claro' }); page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(BASE + '#/arq/' + await idDe(page, 'docx')); await espera(900);
  /* v0.6.105: a regra da v0.6.94 ("até o editor chegar, só a aba Arquivo") venceu com a formatação do Documento (2ª parte da v0.7.0).
     Fica a ideia dela: no Documento, nenhum botão que parece funcionar e não faz nada (nenhum botão com bolinha). */
  await caso('1. PC, Documento: as abas do Word e nenhum botão que ainda não funciona (sem bolinha)', async () => {
    const abas = await page.locator('.tabs .tab').allInnerTexts();
    certo(['Arquivo', 'Página Inicial', 'Inserir', 'Layout', 'Exibir'].every((a) => abas.some((x) => x.includes(a))), 'abas: ' + abas.join(', '));
    for (const a of ['Página Inicial', 'Inserir', 'Layout', 'Exibir']) {
      await page.locator(`.tabs .tab:has-text("${a}")`).click(); await espera(200);
      const fut = await page.locator('.ribbon .futuro').count(); certo(fut === 0, fut + ' botões com bolinha em ' + a);
    }
  });
  /* v0.6.104: o editor chegou; o aviso "chega na v0.7.0" saiu de propósito (aprovação W-01 e "pode iniciar" de 02/12). No lugar, a folha. */
  await caso('3. PC, Documento: abre a folha do editor (o aviso "chega na v0.7.0" saiu com a v0.6.104)', async () => { await page.waitForSelector('.dc-folha', { timeout: 15000 }); certo(!/chega na v0\.7\.0/.test(await page.locator('.pagina, .wk-main, .dc-area').first().innerText()), 'o aviso antigo continua'); });
  await page.goto(BASE + '#/arq/' + await idDe(page, 'planilha')); await page.waitForSelector('.pl-cv'); await espera(500);
  /* v0.6.232: o último botão com bolinha (Foto na célula) chegou; agora nenhuma aba da Planilha pode ter um */
  await caso('4. Planilha: nenhum botão com bolinha (tudo o que estava prometido já chegou)', async () => {
    for (const a of ['Página Inicial', 'Inserir', 'Layout da Página', 'Fórmulas', 'Dados', 'Revisão', 'Exibir']) { await page.locator(`.tabs .tab:has-text("${a}")`).first().click(); await espera(250); certo(await page.locator('.ribbon [data-cmd]').count() > 3, a + ': faixa vazia'); const n = await page.locator('.ribbon .futuro').count(); certo(n === 0, `${a}: ${n} botões com bolinha`); }
  });
  await ctx.close(); }
{ const { ctx, page } = await abrirSemeado(nav, BASE, { w: 390, h: 844, tema: 'claro', toque: true }); page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(BASE + '#/arq/' + await idDe(page, 'docx')); await espera(900);
  /* v0.6.105: a barra do celular volta com o editor, só com o que funciona */
  await caso('2. Celular, Documento: a barra de baixo tem negrito, itálico e lista, e nenhum botão com bolinha', async () => {
    for (const id of ['formatar.negrito', 'formatar.italico', 'formatar.lista']) certo(await page.locator(`[data-cmd="${id}"]`).count() > 0, 'falta ' + id);
    const fut = await page.locator('.futuro').count(); certo(fut === 0, fut + ' botões com bolinha');
  });
  await ctx.close(); }
await caso('5. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nDocumento e bolinha: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
