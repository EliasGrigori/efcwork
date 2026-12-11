/* Vértice Docs v0.6.179 (0.8.4a): mede o Quadro grande (gerado por gerar-quadro-grande.mjs, dados inventados).
   Põe o quadro direto no aparelho (IndexedDB do app) e mede: abrir, rolar a tela, zoom, arrastar um post-it, escrever num
   post-it, desfazer, gravar no aparelho, abrir o Kanban e arrastar um cartão. "Quadro" = o tempo entre dois desenhos da tela
   durante o gesto (16,7 ms = liso; 100 ms = travando). FREIO=4 deixa o processador 4 vezes mais lento.
   Uso: node scripts/medir-quadro-grande.mjs <pasta ou endereço> [post-its=1000] */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';

const ARG = process.argv[2] || 'dist', N = Number(process.argv[3] || 1000), FREIO = Number(process.env.FREIO || 1);
const pasta = mkdtempSync(join(tmpdir(), 'quadro-grande-'));
const arqJson = join(pasta, 'quadro.json');
execFileSync('node', [new URL('./gerar-quadro-grande.mjs', import.meta.url).pathname, arqJson, String(Number.isFinite(N) && N > 0 ? N : 1000)]);
const CONTEUDO = readFileSync(arqJson, 'utf8');

export async function abrirQuadroGrande(nav, url, { largura = 1366, altura = 860, conteudo = CONTEUDO } = {}) { /* v0.6.180: também com outro conteúdo (o quadro de tudo junto) */
  const ctx = await nav.newContext({ viewport: { width: largura, height: altura }, acceptDownloads: true });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(60000);
  await p.goto(url + '#/postits'); await p.click('[data-novo=postits]'); await p.waitForSelector('.qd-vazio');
  await p.waitForTimeout(1500);
  /* o conteúdo novo entra no registro do quadro que acabou de ser criado */
  const id = await p.evaluate(async (dados) => {
    const nomes = (await indexedDB.databases()).map((d) => d.name).filter((n) => /^efcdocs/.test(n));
    for (const nome of nomes) {
      const db = await new Promise((ok, erro) => { const r = indexedDB.open(nome); r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
      if (!db.objectStoreNames.contains('arquivos')) continue;
      const todos = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').getAll(); r.onsuccess = () => ok(r.result); });
      const q = todos.filter((r) => r.ficha && /postit|quadro/.test(r.ficha.mod || r.ficha.tipo || '')).sort((a, b) => String(b.ficha.criadoEm || '').localeCompare(String(a.ficha.criadoEm || '')))[0];
      if (!q) continue;
      q.pacote = { fmt: 'json', dados, bytesOriginal: dados.length, bytesFinal: dados.length }; q.marca = 'grande-' + Date.now();
      await new Promise((ok) => { const t = db.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put(q); t.oncomplete = ok; });
      return q.id;
    }
    return null;
  }, typeof conteudo === 'string' ? conteudo : JSON.stringify(conteudo));
  if (!id) throw new Error('não achei o quadro novo no aparelho');
  return { ctx, p, id };
}

/* quadros desenhados enquanto a função roda: mediana e o maior intervalo */
async function quadros(p, fazer) {
  await p.evaluate(() => { window.__q = []; let ult = performance.now(); window.__qOn = true; const f = (t) => { window.__q.push(t - ult); ult = t; if (window.__qOn) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const t0 = Date.now(); await fazer(); const total = Date.now() - t0;
  await p.waitForTimeout(400);
  const l = await p.evaluate(() => { window.__qOn = false; return window.__q.slice(1); });
  const s = [...l].sort((a, b) => a - b);
  return { mediana: +(s[Math.floor(s.length / 2)] || 0).toFixed(1), maior: +(s[s.length - 1] || 0).toFixed(0), total };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
  const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const { ctx, p } = await abrirQuadroGrande(nav, srv.url);
  if (FREIO > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: FREIO }); }
  const r = {};
  /* abrir: recarrega com o quadro grande e espera todos os post-its na tela */
  let t0 = Date.now(); await p.reload(); await p.waitForFunction((n) => document.querySelectorAll('.qi-postit').length >= n, N, { timeout: 120000 }); r.abrir = Date.now() - t0;
  await p.waitForTimeout(1500);
  const area = await p.$eval('.qd-area', (e) => { const q = e.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
  await p.mouse.move(area.x + area.w / 2, area.y + area.h / 2);
  r.rolar = await quadros(p, async () => { for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(16); } });
  r.zoom = await quadros(p, async () => { await p.keyboard.down('Control'); for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, i < 6 ? 100 : -100); await p.waitForTimeout(16); } await p.keyboard.up('Control'); });
  /* arrastar um post-it à vista */
  const alvo = await p.evaluate(() => { const a = document.querySelector('.qd-area').getBoundingClientRect(); const l = [...document.querySelectorAll('.qi-postit')].map((e) => e.getBoundingClientRect()).filter((q) => q.left > a.left + 40 && q.top > a.top + 40 && q.right < a.right - 300 && q.bottom < a.bottom - 200); const q = l[0]; return q ? { x: q.left + q.width / 2, y: q.top + q.height / 2 } : null; });
  if (alvo) {
    r.arrastar = await quadros(p, async () => { await p.mouse.move(alvo.x, alvo.y); await p.mouse.down(); for (let i = 1; i <= 30; i++) { await p.mouse.move(alvo.x + i * 6, alvo.y + i * 3); await p.waitForTimeout(16); } await p.mouse.up(); });
    t0 = Date.now(); await p.keyboard.press('Control+z'); await p.waitForTimeout(50); r.desfazer = Date.now() - t0;
    /* escrever: abre a edição do post-it e digita */
    await p.mouse.dblclick(alvo.x, alvo.y); await p.waitForSelector('textarea.qd-edita');
    r.escrever = await quadros(p, async () => { await p.keyboard.press('End'); await p.keyboard.type(' com nota nova', { delay: 30 }); });
    t0 = Date.now(); await p.keyboard.press('Control+Enter'); await p.waitForSelector('textarea.qd-edita', { state: 'detached' }); r.terminar = Date.now() - t0;
    t0 = Date.now(); await p.waitForFunction(() => !/Salvando/.test(document.body.innerText), null, { timeout: 60000 }); r.gravar = Date.now() - t0;
  }
  /* Kanban */
  t0 = Date.now(); await p.click('button[role=tab]:has-text("Kanban")'); await p.waitForSelector('.kb-col'); await p.waitForFunction(() => document.querySelectorAll('.kb-col .kb-card').length > 50, null, { timeout: 60000 }).catch(() => {}); r.kanban = Date.now() - t0;
  const cartao = await p.evaluate(() => { const e = document.querySelector('.kb-col .kb-card .kb-alca') || document.querySelector('.kb-col .kb-card'); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + Math.min(20, q.width / 2), y: q.top + Math.min(12, q.height / 2) }; });
  if (cartao) r.arrastarCartao = await quadros(p, async () => { await p.mouse.move(cartao.x, cartao.y); await p.mouse.down(); for (let i = 1; i <= 25; i++) { await p.mouse.move(cartao.x + i * 14, cartao.y + i * 4); await p.waitForTimeout(16); } await p.mouse.up(); });
  await p.screenshot({ path: join(pasta, 'fim.png') }); console.error('fotos em ' + pasta);
  r.memoriaMB = await p.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null));
  console.log(JSON.stringify({ N, FREIO, ...r }, null, 1));
  await nav.close(); srv.fechar();
}
