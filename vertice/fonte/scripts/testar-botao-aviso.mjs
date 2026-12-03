/* Vértice Docs v0.6.111 (S1 da v0.6.110): o botão do aviso ("Ver o que veio" ao abrir um Excel) tem 28 px no PC
   e 44 px no toque, e o aviso não fica mais alto. Falha na v0.6.110 (21 px). Amostra inventada.
   Uso: node scripts/testar-botao-aviso.mjs <endereço> */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const amostra = new URL('../testes/amostras/amostra-qualidade.xlsx', import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: CHROME });
let ok = 0, falhas = 0;
async function medir(nome, opcoes, minimo) {
  const ctx = await nav.newContext({ reducedMotion: 'reduce', ...opcoes });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
  await p.goto(BASE + '#/');
  await p.click('[data-abrir-excel]');
  await p.setInputFiles('[data-excel-arquivo]', amostra);
  await p.click('[data-excel-abrir]', { timeout: 30000 });
  const bt = await p.waitForSelector('.toast button');
  const m = await bt.evaluate((b) => { const r = b.getBoundingClientRect(), t = b.closest('.toast').getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), toast: Math.round(t.height), texto: b.textContent }; });
  const certo = m.h >= minimo && m.w >= minimo && !erros.length;
  console.log(`  ${certo ? 'ok   ' : 'FALHA'} ${nome}: "${m.texto}" ${m.w}x${m.h} px (mínimo ${minimo}), aviso ${m.toast} px${erros.length ? ', erros: ' + erros[0] : ''}`);
  certo ? ok++ : falhas++;
  if (certo) {
    await bt.click();
    await p.waitForSelector('.janela', { timeout: 5000 }).then(() => { ok++; console.log('  ok    o botão ainda abre o que veio do Excel'); }).catch(() => { falhas++; console.log('  FALHA o botão não abriu o relatório'); });
  }
  await ctx.close();
  return m.toast;
}
const pc = await medir('PC (mouse)', { viewport: { width: 1366, height: 860 } }, 28);
const cel = await medir('celular (toque)', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, 44);
console.log(`\n${ok} de ${ok + falhas} conferências do botão do aviso passaram. (altura do aviso: PC ${pc} px, celular ${cel} px)`);
await nav.close();
process.exit(falhas ? 1 : 0);
