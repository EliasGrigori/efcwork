/* Vértice Docs — fotos da página de aprovação da v0.6.185 (aviso do pedido de impressão). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06185.mjs <endereço> <rótulo antes|depois> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const [BASE, ROT, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page: p } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 }); await p.setViewportSize({ width: 390, height: 844 });
await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('efd-ponte', 1); r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); };
  r.onsuccess = () => { const t = r.result.transaction('caixa', 'readwrite'); t.objectStore('caixa').put({ v: 1, pid: 'pfotopedido01', de: 'efcwork', para: 'docs', tipo: 'pedido', criadoEm: new Date().toISOString(), copias: 1, docId: 'dsem0017', soMarcados: true, dados: {} }); t.oncomplete = () => { r.result.close(); ok(); }; }; }));
const abrir = async () => { await p.goto('about:blank'); await p.goto(BASE + '#/'); await espera(1900); };
await abrir(); await p.screenshot({ path: `${PASTA}/fotos/pedido-1a-abertura-${ROT}.png` }); console.log('ok: 1a');
await abrir(); await p.screenshot({ path: `${PASTA}/fotos/pedido-2a-abertura-${ROT}.png` }); console.log('ok: 2a');
await ctx.close(); await nav.close();
console.log('2 fotos: ok, 0 falha(s)');
