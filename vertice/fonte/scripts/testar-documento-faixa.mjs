/* Vértice Docs — v0.6.94: até o editor de documento chegar (v0.7.0), o Documento mostra só a aba Arquivo, sem botões
   que parecem funcionar e não fazem nada. E confere que a bolinha dos botões que ainda não existem já se explica na dica.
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
  await caso('1. PC, Documento: só a aba Arquivo e nenhum botão de editar na faixa', async () => {
    const abas = await page.locator('.tabs .tab').allInnerTexts(); const fmt = await page.locator('[data-cmd^="formatar."], [data-cmd="editar.colar"]').count();
    certo(abas.length === 1 && /Arquivo/.test(abas[0]), 'abas: ' + abas.join(', ')); certo(fmt === 0, fmt + ' botões de editar');
  });
  /* v0.6.104: o editor chegou; o aviso "chega na v0.7.0" saiu de propósito (aprovação W-01 e "pode iniciar" de 02/12). No lugar, a folha. */
  await caso('3. PC, Documento: abre a folha do editor (o aviso "chega na v0.7.0" saiu com a v0.6.104)', async () => { await page.waitForSelector('.dc-folha', { timeout: 15000 }); certo(!/chega na v0\.7\.0/.test(await page.locator('.pagina, .wk-main, .dc-area').first().innerText()), 'o aviso antigo continua'); });
  await page.goto(BASE + '#/arq/' + await idDe(page, 'planilha')); await page.waitForSelector('.pl-cv'); await espera(500);
  await caso('4. Planilha: o botão com bolinha (ainda não existe) explica na dica quando chega', async () => {
    await page.locator('.tabs .tab:has-text("Inserir")').click(); await espera(300);
    const b = page.locator('.ribbon .futuro').first(); certo(await b.count() === 1, 'nenhum botão com bolinha');
    await b.hover(); await espera(900); const d = await page.locator('.dica-n').first().innerText().catch(() => '');
    certo(/Chega (na|depois da) v/.test(d), 'dica sem "Chega": ' + d);
  });
  await ctx.close(); }
{ const { ctx, page } = await abrirSemeado(nav, BASE, { w: 390, h: 844, tema: 'claro', toque: true }); page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(BASE + '#/arq/' + await idDe(page, 'docx')); await espera(900);
  await caso('2. Celular, Documento: a barra de baixo não mostra negrito, itálico, título nem lista', async () => { const n = await page.locator('[data-cmd^="formatar."], [data-cmd^="inserir."]').count(); certo(n === 0, n + ' botões de editar'); });
  await ctx.close(); }
await caso('5. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nDocumento e bolinha: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
