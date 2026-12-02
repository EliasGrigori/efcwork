/* Vértice Docs v0.6.100 — pendência 3 do pacote de 01/12: a mensagem 'arquivo' quando o Cwork abre um documento (#/abrir) com
   várias abas do Vértice. Simula a página do Cwork (em /efcwork/, mesmo site), põe pedidos 'abrir' na caixa de troca e confere,
   aba por aba, o último aviso 'arquivo' que chegou. Passa no publicado (v0.6.96) e no novo: o Vértice já mandava desde a v0.6.76;
   este teste fica para não deixar quebrar. Uso: node scripts/testar-arquivo-abrir.mjs <endereço>. Dados inventados. */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const xlsx = readFileSync(new URL('../testes/amostras/amostra-qualidade.xlsx', import.meta.url)).toString('base64');
const nav = await chromium.launch({ executablePath: CHROME });
const erros = [];
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const ctx = await nav.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
await ctx.route('**/efcwork/teste-abrir.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><title>Cwork (teste)</title><body style="margin:0"><script>
window.__m = []; addEventListener('message', (e) => { if (e.data && e.data.de === 'vertice') { const i = [...document.querySelectorAll('iframe')].findIndex((f) => f.contentWindow === e.source); window.__m.push({ aba: i, ...e.data }); } });
window.porAbrir = (nome) => new Promise((ok, no) => { const r = indexedDB.open('efd-ponte', 1); r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); };
  r.onsuccess = () => { const b = Uint8Array.from(atob('${xlsx}'), (c) => c.charCodeAt(0)).buffer, pid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10), t = r.result.transaction('caixa', 'readwrite');
    t.objectStore('caixa').put({ v: 1, pid, de: 'efcwork', para: 'docs', tipo: 'abrir', criadoEm: new Date().toISOString(), docId: 'd' + pid, nomeArquivo: nome, original: b }); t.oncomplete = () => { r.result.close(); ok(pid); }; t.onerror = () => no(t.error); }; });
window.aba = (rota) => { const f = document.createElement('iframe'); f.src = '${BASE}?em=cwork' + rota; f.style = 'width:680px;height:780px;border:0'; document.body.appendChild(f); };
window.ultimo = (i) => { const l = window.__m.filter((m) => m.aba === i && m.tipo === 'arquivo'); return l.length ? l[l.length - 1] : null; };
</script></body>` }));
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
await p.goto(new URL('/efcwork/teste-abrir.html', BASE).href);
const nomeDaAba = (i, nome) => p.waitForFunction(([i, n]) => { const u = window.ultimo(i); return u && u.nome === n; }, [i, nome]).then(() => true, () => false);

await caso('aba do Vértice vazia e já carregada recebe o #/abrir: avisa o Cwork com o nome do arquivo', async () => {
  await p.evaluate(() => window.aba('#/')); await p.waitForFunction(() => window.__m.some((m) => m.aba === 0 && m.tipo === 'pronto'));
  const pid = await p.evaluate(() => window.porAbrir('Ficha A de teste.xlsx'));
  await p.evaluate(([pid, b]) => document.querySelectorAll('iframe')[0].contentWindow.location.replace(b + '?em=cwork#/abrir/' + pid), [pid, BASE]);
  certo(await nomeDaAba(0, 'Ficha A de teste'), 'último aviso da aba 1: ' + JSON.stringify(await p.evaluate(() => window.ultimo(0))));
  return 'aba 1: "Ficha A de teste"';
});
await caso('aba nova aberta já no #/abrir: avisa o nome dela', async () => {
  const pid = await p.evaluate(() => window.porAbrir('Ficha B de teste.xlsx'));
  await p.evaluate((pid) => window.aba('#/abrir/' + pid), pid);
  certo(await nomeDaAba(1, 'Ficha B de teste'), 'último aviso da aba 2: ' + JSON.stringify(await p.evaluate(() => window.ultimo(1))));
  return 'aba 2: "Ficha B de teste"';
});
await caso('com duas abas abertas, cada uma continua com o nome do seu arquivo', async () => {
  const [a, b] = await p.evaluate(() => [window.ultimo(0), window.ultimo(1)]);
  certo(a && a.nome === 'Ficha A de teste' && b && b.nome === 'Ficha B de teste', JSON.stringify({ a, b }));
  certo(a.tipoArquivo === 'planilha' && b.tipoArquivo === 'planilha', 'tipo: ' + a.tipoArquivo + ' / ' + b.tipoArquivo);
});
await caso('arquivo que o Vértice ainda não edita (.docx): a aba avisa que não tem arquivo', async () => {
  const pid = await p.evaluate(() => window.porAbrir('Relatório de teste.docx'));
  await p.evaluate((pid) => window.aba('#/abrir/' + pid), pid);
  await p.waitForFunction(() => { try { return document.querySelectorAll('iframe')[2].contentWindow.location.hash === '#/'; } catch { return false; } });
  const u = await p.evaluate(() => window.ultimo(2));
  certo(u && u.nome === null, 'último aviso da aba 3: ' + JSON.stringify(u));
});
await caso('sem erro na página', async () => { certo(erros.length === 0, erros.join(' | ')); });
await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da mensagem 'arquivo' passaram.`);
process.exit(falhas ? 1 : 0);
