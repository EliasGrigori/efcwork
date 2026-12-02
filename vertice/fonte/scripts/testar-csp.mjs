/* Vértice Docs v0.6.101 — regra de segurança (CSP) na página, no navegador. Falha na v0.6.100 (sem a regra) e passa na v0.6.101.
   Confere que o que o Vértice usa continua funcionando sem nenhum bloqueio (abrir sozinho e dentro do Cwork, abrir Excel pelo
   trabalhador em blob:, PDF em moldura blob:, imagem e leitura de data:) e que script de fora e eval ficam barrados.
   Uso: node scripts/testar-csp.mjs <endereço>. Dados inventados. */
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
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.__bloqueios = []; document.addEventListener('securitypolicyviolation', (e) => window.__bloqueios.push(e.violatedDirective + ' ' + (e.blockedURI || 'inline'))); });
await ctx.route('**/efcwork/teste-csp.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0"><script>
window.porAbrir = (nome) => new Promise((ok, no) => { const r = indexedDB.open('efd-ponte', 1); r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); };
  r.onsuccess = () => { const b = Uint8Array.from(atob('${xlsx}'), (c) => c.charCodeAt(0)).buffer, pid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10), t = r.result.transaction('caixa', 'readwrite');
    t.objectStore('caixa').put({ v: 1, pid, de: 'efcwork', para: 'docs', tipo: 'abrir', criadoEm: new Date().toISOString(), docId: 'd' + pid, nomeArquivo: nome, original: b }); t.oncomplete = () => { r.result.close(); ok(pid); }; t.onerror = () => no(t.error); }; });
</script><iframe id="v" style="width:1366px;height:780px;border:0"></iframe></body>` }));
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/Content Security Policy|Refused to/.test(m.text())) erros.push(m.text()); });
const bloqueios = (fr = p) => fr.evaluate(() => window.__bloqueios.slice());

await caso('a página traz a regra de segurança (script só do próprio site, sem eval, sem <base>)', async () => {
  await p.goto(BASE + '#/'); await p.waitForSelector('.rail');
  const r = await p.evaluate(() => { const m = document.querySelector('meta[http-equiv="Content-Security-Policy"]'); return m ? m.content : ''; });
  certo(r, 'sem a regra');
  certo(/script-src 'self' 'sha256-/.test(r) && !/unsafe-eval/.test(r) && /base-uri 'none'/.test(r), r.slice(0, 160));
});
await caso('sozinho: abre a lista e uma planilha nova sem nenhum bloqueio', async () => {
  await p.goto(BASE + '#/planilha'); await p.click('[data-novo=planilha]'); await p.waitForSelector('canvas.pl-cv');
  const b = await bloqueios(); certo(!b.length, b.join(' | '));
});
await caso('o que o Vértice usa passa: trabalhador em blob:, PDF em moldura blob:, imagem e leitura de data:', async () => {
  const r = await p.evaluate(async () => {
    const w = await new Promise((ok) => { try { const u = URL.createObjectURL(new Blob(['postMessage(2)'], { type: 'text/javascript' })); const t = new Worker(u); t.onmessage = (e) => ok(e.data === 2); t.onerror = () => ok(false); } catch { ok(false); } });
    const img = await new Promise((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='; });
    const dados = await fetch('data:text/plain,ok').then((x) => x.text()).catch(() => '');
    const f = document.createElement('iframe'); f.src = URL.createObjectURL(new Blob(['%PDF-1.4\n%%EOF'], { type: 'application/pdf' })); document.body.appendChild(f);
    await new Promise((ok) => setTimeout(ok, 600)); f.remove();
    return { w, img, dados, b: window.__bloqueios.slice() };
  });
  certo(r.w && r.img && r.dados === 'ok', JSON.stringify(r)); certo(!r.b.length, r.b.join(' | '));
});
await caso('barra o que vem de fora: script de outro site, script escrito sem o resumo e script no atributo onclick', async () => {
  const r = await p.evaluate(async () => {
    const antes = window.__bloqueios.length;
    const bt = document.createElement('button'); bt.setAttribute('onclick', 'window.__clique = 1'); document.body.appendChild(bt); bt.click(); bt.remove();
    const s = document.createElement('script'); s.textContent = 'window.__injetado = 1'; document.head.appendChild(s);
    await new Promise((ok) => { const x = document.createElement('script'); x.src = 'https://exemplo.invalid/x.js'; x.onerror = ok; x.onload = ok; document.head.appendChild(x); setTimeout(ok, 1500); });
    await new Promise((ok) => setTimeout(ok, 200));
    return { clique: window.__clique === 1, injetado: window.__injetado === 1, novos: window.__bloqueios.length - antes };
  });
  certo(!r.clique && !r.injetado && r.novos >= 3, JSON.stringify(r));
  await p.evaluate(() => { window.__bloqueios.length = 0; });
});
await caso('dentro do Cwork: o script de dentro roda (tira a abertura) e abrir pelo #/abrir lê o Excel sem bloqueio', async () => {
  await p.goto(new URL('/efcwork/teste-csp.html', BASE).href);
  const pid = await p.evaluate(() => window.porAbrir('Ficha de teste CSP.xlsx'));
  await p.evaluate(([pid, b]) => { document.getElementById('v').src = b + '?em=cwork#/abrir/' + pid; }, [pid, BASE]);
  const fr = await (await p.waitForSelector('#v')).contentFrame();
  await fr.waitForFunction(() => /^#\/documento\//.test(location.hash), null, { timeout: 20000 });
  await fr.waitForSelector('.md', { timeout: 15000 });
  const r = await fr.evaluate(() => ({ ab: !!document.getElementById('ab'), b: window.__bloqueios.slice() }));
  certo(!r.ab, 'a abertura continua dentro do Cwork (o script de dentro foi barrado?)'); certo(!r.b.length, r.b.join(' | '));
});
await caso('sem erro na página', async () => { certo(erros.length === 0, erros.join(' | ')); });
await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da regra de segurança passaram.`);
process.exit(falhas ? 1 : 0);
