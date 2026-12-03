/* Vértice Docs v0.6.114 (S1 da v0.6.113): no celular, a aba Inserir do Documento não mostra "Quebra de página" preenchido como botão principal
   (só a Página Inicial e as outras abas com principal continuam). Falha na v0.6.113. Uso: node scripts/testar-principal-doc.mjs <endereço> */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0]}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const q = await c.newPage(); q.setDefaultTimeout(15000);
const erros = []; q.on('pageerror', (e) => erros.push(String(e)));
await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
await q.click('button:has-text("Abas")');
const cheios = () => q.$$eval('.ribbon button', (bs) => bs.filter((b) => { const s = getComputedStyle(b).backgroundColor; return s !== 'rgba(0, 0, 0, 0)' && s !== 'transparent' && b.hasAttribute('data-prim'); }).map((b) => b.dataset.cmd));
await caso('celular, Documento › Inserir: nenhum botão preenchido como principal ("Quebra de página" igual aos outros)', async () => {
  await q.click('.tab:has-text("Inserir")'); await q.waitForTimeout(300);
  const r = await cheios(); certo(r.length === 0, JSON.stringify(r));
});
await caso('celular, Documento › Arquivo: o Salvar como Word continua o principal (o resto do padrão não mudou)', async () => {
  await q.click('.tab:has-text("Arquivo")'); await q.waitForTimeout(300);
  const r = await cheios(); certo(JSON.stringify(r) === '["arquivo.exportarWord"]', JSON.stringify(r));
});
await caso('sem erro na página', async () => certo(!erros.length, erros.join(' | ')));
await c.close(); await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências do botão principal passaram.`);
process.exit(falhas ? 1 : 0);
