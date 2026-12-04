/* Vértice Docs v0.6.127 (S1 da v0.6.126): o código da edição do cabeçalho (cabecalhoVista.js e cabecalhoRodape.js) não vem ao abrir
   o Documento; vem só na hora de abrir o cabeçalho, e a edição funciona igual. Falha na v0.6.126 (vinha junto com o editor).
   Uso: node scripts/testar-carga-cabecalho-doc.mjs <endereço> */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await nav.newPage({ viewport: { width: 1366, height: 900 } });
await p.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
const cargas = [], lendo = []; p.on('response', (r) => { if (/assets\/parte-[^/]+\.js/.test(r.url())) lendo.push(r.text().then((texto) => cargas.push({ url: r.url(), texto })).catch(() => {})); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const MARCA = 'dc-cr-texto'; /* a classe do editor do cabeçalho: só existe no código da edição (texto ASCII: o montador troca acentos por \\x) */
const temCab = async () => { await Promise.all(lendo); return cargas.some((c) => c.texto.includes(MARCA)); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(1200);
await caso('ao abrir o Documento, o código da edição do cabeçalho ainda não veio', async () => { const junto = await temCab(); certo(cargas.length > 0 && !junto, `${cargas.length} partes; cabeçalho junto: ${junto}`); return cargas.length + ' partes'; });
await caso('Inserir › Cabeçalho › Em branco: o código vem nessa hora e a edição abre', async () => {
  await p.click('.tab:has-text("Inserir")'); await p.click('.ribbon [data-menu-faixa="cabecalhoDoc"]'); await p.click('.rb-lista [data-cmd="inserir.cabecalho|branco"]');
  await p.waitForSelector('.dc-cr-edicao', { timeout: 5000 });
  await p.waitForTimeout(300); certo(await temCab(), 'o código não veio');
});
await caso('escrever e fechar grava o cabeçalho em todas as folhas', async () => {
  await p.keyboard.type('Fazenda Exemplo'); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  const t = await p.$eval('.dc-folha[data-folha="1"] .dc-cab', (e) => e.innerText.trim());
  certo(/Fazenda Exemplo/.test(t) && !(await p.$('.dc-cr-edicao')), t);
});
await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da carga do cabeçalho passaram.`);
process.exit(falhas ? 1 : 0);
