/* Vértice Docs — v0.6.185: o aviso "O Cwork pediu para imprimir" aparece uma vez só neste aparelho (defeito mostrado pelo Elias em 12/12:
   voltava a cada vez que o app abria, porque o pedido fica até 30 dias na caixa de troca).
   Uso: node scripts/testar-aviso-pedido.mjs <endereço>. Dados inventados. Na v0.6.184 os casos 2, 3 e 4 falham (o defeito aparece). */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 220)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
/* põe um pedido na caixa como o Cwork põe (contrato efd-ponte) */
const porPedido = (docId) => p.evaluate((docId) => new Promise((ok, no) => {
  const r = indexedDB.open('efd-ponte', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); };
  r.onsuccess = () => { const pid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); const t = r.result.transaction('caixa', 'readwrite'); t.objectStore('caixa').put({ v: 1, pid, de: 'efcwork', para: 'docs', tipo: 'pedido', criadoEm: new Date().toISOString(), copias: 1, docId, soMarcados: true, dados: {} }); t.oncomplete = () => { r.result.close(); ok(pid); }; t.onerror = () => no(t.error); };
}), docId);
const limparCaixa = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('efd-ponte', 1); r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); }; r.onsuccess = () => { const t = r.result.transaction('caixa', 'readwrite'); t.objectStore('caixa').clear(); t.oncomplete = () => { r.result.close(); ok(); }; }; }));
const temAviso = async () => (await p.$$eval('.toast', (l) => l.map((e) => e.textContent))).some((x) => /pediu para imprimir/.test(x));
const abrirApp = async (hash = '#/') => { await p.goto('about:blank'); await p.goto(BASE + hash); await p.waitForLoadState('domcontentloaded'); await espera(1800); };

await caso('1. pedido novo na caixa: ao abrir o app, o aviso aparece', async () => {
  await limparCaixa(); await porPedido('dsem0017');
  await abrirApp(); certo(await temAviso(), 'o aviso não apareceu');
});

await caso('2. o mesmo pedido continua na caixa: fechar e abrir o app de novo NÃO repete o aviso', async () => {
  await p.reload(); await espera(1800); certo(!(await temAviso()), 'o aviso voltou ao abrir de novo');
  await p.goto('about:blank'); await abrirApp(); certo(!(await temAviso()), 'o aviso voltou depois de sair e entrar');
});

await caso('3. pedido aberto direto pelo Cwork (#/pedido/...): depois, no Início, o aviso não aparece', async () => {
  const pid = await porPedido('dsem0017');
  await abrirApp('#/pedido/' + pid); await espera(500);
  await abrirApp('#/'); certo(!(await temAviso()), 'o aviso apareceu no Início para um pedido que já foi aberto');
});

await caso('4. outro pedido novo ainda avisa (uma vez)', async () => {
  await porPedido('dsem0017'); await abrirApp(); certo(await temAviso(), 'pedido novo não avisou');
  await p.reload(); await espera(1800); certo(!(await temAviso()), 'repetiu');
});

await caso('5. console sem erro', async () => { const e = erros.filter((x) => !/favicon|ERR_|404/.test(x)); certo(!e.length, e.slice(0, 2).join(' | ')); });
await ctx.close(); await nav.close();
console.log(`\nAviso do pedido (v0.6.185): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
