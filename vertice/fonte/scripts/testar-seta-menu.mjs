/* Vértice Docs v0.6.116 (S1 da v0.6.115): no celular (faixa só com ícones), os botões que abrem menu mostram uma setinha no canto;
   os outros não. Vale no app inteiro (Documento, Planilha). Falha na v0.6.115. Uso: node scripts/testar-seta-menu.mjs <endereço> */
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
/** botões da faixa visível: { menu: [tem seta?], comum: [tem seta?] } */
const setas = () => q.$$eval('.ribbon .rbb, .ribbon .rbs', (bs) => {
  /* a seta conta se dá para ver: a do ::after, ou a .rb-seta que está mesmo na tela (não escondida dentro do nome recortado) */
  const naTela = (s) => { const r = s.getBoundingClientRect(); if (r.width < 4) return false; const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!(e && (e === s || s.contains(e))); };
  const tem = (b) => { const a = getComputedStyle(b, '::after'); const s = b.querySelector('.rb-seta'); return (a.content !== 'none' && a.content !== 'normal' && parseFloat(a.borderTopWidth) > 0) || !!(s && getComputedStyle(s).display !== 'none' && naTela(s)); };
  const vis = bs.filter((b) => b.getBoundingClientRect().width > 0);
  return { menu: vis.filter((b) => b.classList.contains('rb-abre')).map(tem), comum: vis.filter((b) => !b.classList.contains('rb-abre') && b.dataset.cmd).map(tem) };
});
const abas = async () => { if (!(await q.$('.tab:has-text("Inserir")'))) await q.click('button:has-text("Abas")'); };
await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
await abas();
await caso('celular, Documento › Layout: Margens, Orientação, Tamanho e Colunas (menus) com setinha; botão comum sem', async () => {
  await q.click('.tab:has-text("Layout")'); await q.waitForTimeout(300);
  const r = await setas(); certo(r.menu.length >= 3 && r.menu.every(Boolean) && !r.comum.some(Boolean), JSON.stringify(r));
  return `${r.menu.length} menus`;
});
await caso('celular, Documento › Layout da Tabela: todos os botões de menu com setinha (Selecionar, Excluir e, desde a v0.6.119, AutoAjuste e Alinhamento); Inserir e Mesclar sem', async () => { /* v0.6.119: contagem trocada com o aprovado do Elias (V119-04) */
  await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(400);
  await abas(); await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const r = await setas(); certo(r.menu.length >= 2 && r.menu.every(Boolean) && r.comum.length >= 5 && !r.comum.some(Boolean), JSON.stringify(r));
});
await caso('celular, Planilha › Página Inicial: os botões com menu também têm a setinha', async () => {
  await q.goto(BASE + '#/planilha'); await q.click('[data-novo=planilha]').catch(() => {}); await q.waitForTimeout(800);
  if (!(await q.$('.tab:has-text("Página Inicial")'))) await q.click('button:has-text("Abas")');
  await q.click('.tab:has-text("Página Inicial")'); await q.waitForTimeout(300);
  const r = await setas(); certo(r.menu.length >= 1 && r.menu.every(Boolean), JSON.stringify(r));
  return `${r.menu.length} menus`;
});
await caso('PC (faixa com nomes): nada muda, a seta continua ao lado do nome', async () => {
  const p = await (await nav.newContext({ viewport: { width: 1366, height: 860 } })).newPage();
  await p.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto'); await p.click('.tab:has-text("Layout")'); await p.waitForTimeout(300);
  const r = await p.$$eval('.ribbon .rb-abre', (bs) => bs.filter((b) => b.getBoundingClientRect().width > 0 && b.querySelector('.rot') && b.querySelector('.rot').getBoundingClientRect().width > 4).map((b) => getComputedStyle(b, '::after').content)); /* v0.6.235: só os que mostram o nome (os apertados, só com o ícone, levam a setinha no canto) */
  certo(r.length >= 6 && r.every((x) => x === 'none' || x === 'normal'), JSON.stringify(r));
});
await caso('sem erro na página', async () => certo(!erros.length, erros.join(' | ')));
await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da setinha de menu passaram.`);
process.exit(falhas ? 1 : 0);
