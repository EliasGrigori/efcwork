/* Vértice Docs v0.6.104 (1ª parte da v0.7.0): o Documento de verdade. Falha na v0.6.103 (o Documento era "em breve").
   Novo documento, escrever, Enter, Tab, desfazer, guardar no aparelho, folhas novas quando o texto passa da página,
   abrir do Word (POP de teste) e Salvar como Word com as ilhas intactas. Dados inventados. Uso: node scripts/testar-documento.mjs <endereço> */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { lerDocx } from '../src/documento/docx/lerDocx.js';
import { corpoXml } from '../src/documento/docx/gravarDocx.js';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const POP = new URL('../testes/amostras/pop-teste-documento.docx', import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(20000);
const erros = [], pedidos = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
p.on('request', (r) => pedidos.push(r.url()));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const textos = () => p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => x.textContent));
const espera = (ms) => p.waitForTimeout(ms);

await p.goto(BASE + '#/docx');
await p.waitForSelector('[data-novo=docx]');
const antesDeAbrir = pedidos.length;
await caso('o editor só baixa ao abrir um Documento (a lista não baixa o ProseMirror)', async () => {
  const js = pedidos.filter((u) => /\/assets\/parte-/.test(u));
  const temPm = [];
  for (const u of js) { const t = await (await p.request.get(u)).text(); if (/prosemirror|ProseMirror-/.test(t)) temPm.push(u); }
  certo(!temPm.length, 'baixou antes: ' + temPm.join(', '));
});
await caso('Novo documento: abre uma folha A4 com o cursor no texto', async () => {
  await p.click('[data-novo=docx]');
  await p.waitForSelector('.dc-texto[contenteditable=true]');
  certo(await p.$$eval('.dc-folha', (f) => f.length) === 1, 'folhas: ' + await p.$$eval('.dc-folha', (f) => f.length));
  const baixou = pedidos.slice(antesDeAbrir).filter((u) => /\/assets\/parte-/.test(u)).length;
  certo(baixou > 0, 'não baixou a parte do editor');
});
await caso('escrever, Enter e Tab', async () => {
  await p.click('.dc-texto');
  await p.keyboard.type('Objetivo do teste');
  await p.keyboard.press('Enter');
  await p.keyboard.press('Tab');
  await p.keyboard.type('recuado com tab');
  const t = await textos();
  certo(t.length === 2 && t[0] === 'Objetivo do teste' && t[1] === '\tRecuado com tab' /* V155-09 A (06/12): a AutoCorreção põe a maiúscula depois do Tab, como o Word */, JSON.stringify(t));
});
await caso('o rodapé conta páginas e palavras', async () => {
  await espera(200);
  const s = await p.textContent('[data-dc-status]');
  certo(/Página 1 de 1/.test(s) && /6 palavras/.test(s), s);
  return s;
});
await caso('Ctrl+Z desfaz o que acabou de escrever', async () => {
  await espera(700); /* como no Word, o que se digita de uma vez se desfaz de uma vez: espera para ' XYZ' ser um passo à parte */
  await p.keyboard.type(' XYZ');
  await p.keyboard.press('Control+z');
  const t = await textos();
  certo(!t.join('').includes('XYZ') && t[1] === '\tRecuado com tab', JSON.stringify(t));
});
await caso('fica guardado no aparelho: recarregar mostra o mesmo texto', async () => {
  await p.waitForFunction(() => /Desfazer: Texto/.test(document.querySelector('.foot-desfazer')?.textContent || '') && !/Salvando/.test(document.querySelector('.foot-salvo')?.textContent || ''));
  await espera(500);
  await p.reload(); await p.waitForSelector('.dc-texto .dc-p');
  await espera(300);
  const t = await textos();
  certo(t[0] === 'Objetivo do teste' && t[1] === '\tRecuado com tab', JSON.stringify(t));
});
await caso('passou da página: nasce a folha 2 e o texto continua no alto dela', async () => {
  await p.locator('.dc-texto .dc-p').last().click(); await p.keyboard.press('End');
  for (let i = 1; i <= 50; i++) { await p.keyboard.press('Enter'); await p.keyboard.insertText('Linha de teste número ' + i + ' para encher a página do documento.'); }
  await espera(400);
  const r = await p.evaluate(() => {
    const folhas = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect());
    const ed = document.querySelector('[data-dc-editor]').getBoundingClientRect();
    const ps = [...document.querySelectorAll('.dc-texto .dc-p')];
    /* a 1ª linha que aparece dentro da folha 2 */
    const r2 = document.createRange();
    let primeira = null;
    for (const pp of ps) { r2.selectNodeContents(pp); for (const q of r2.getClientRects()) if (q.height && q.top >= folhas[1].top && (!primeira || q.top < primeira)) primeira = q.top; }
    const vazou = ps.some((pp) => { r2.selectNodeContents(pp); return [...r2.getClientRects()].some((q) => q.height && folhas.every((f) => q.top < f.top || q.bottom > f.bottom - 60)); });
    return { n: folhas.length, alto: primeira - folhas[1].top, margem: ed.top - folhas[0].top, vazou };
  });
  certo(r.n === 2, 'folhas: ' + r.n);
  certo(Math.abs(r.alto - r.margem) < 6, `1ª linha da folha 2 a ${r.alto.toFixed(1)} px do alto; margem ${r.margem.toFixed(1)} px`);
  certo(!r.vazou, 'alguma linha caiu fora do corpo de uma folha');
  return `2 folhas; a folha 2 começa a ${r.alto.toFixed(0)} px do alto (margem ${r.margem.toFixed(0)} px)`;
});
await caso('Abrir do Word: o POP de teste abre com 4 folhas, cabeçalho, link, tabela e campos', async () => {
  await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  await p.setInputFiles('[data-word-arquivo]', POP);
  await p.waitForSelector('.dc-texto .dc-p'); await espera(800);
  const r = await p.evaluate(() => ({ n: document.querySelectorAll('.dc-folha').length, cab: document.querySelector('.dc-folha').textContent, texto: document.querySelector('.dc-texto').textContent, tabela: !!document.querySelector('.dc-texto table') }));
  certo(r.n === 4, 'folhas: ' + r.n);
  certo(r.cab.includes('POP-TESTE-02') && r.cab.includes('Página 1'), 'cabeçalho/rodapé: ' + r.cab.slice(0, 80));
  for (const t of ['o objetivo', 'Bloco de campo para preencher.', 'texto inserido com controle', 'Passo 30']) certo(r.texto.includes(t), 'falta ' + t);
  certo(r.tabela, 'sem a tabela');
  return '4 folhas, como no LibreOffice';
});
await caso('editar e Salvar como Word: o texto novo vai e as ilhas voltam iguais', async () => {
  const alvo = p.locator('.dc-texto .dc-p', { hasText: 'Definir a limpeza' });
  await alvo.click({ position: { x: 2, y: 6 } }); await p.keyboard.press('Home');
  await p.keyboard.type('(revisado) ');
  await espera(900);
  await p.click('.tab:has-text("Arquivo")'); /* v0.6.105: o Documento tem outras abas; o Salvar como Word fica na Arquivo */
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-cmd="arquivo.exportarWord"]')]);
  const bytes = new Uint8Array(readFileSync(await dl.path()));
  const novo = await lerDocx(bytes), orig = await lerDocx(new Uint8Array(readFileSync(POP)));
  const xn = corpoXml(novo.corpo), xo = corpoXml(orig.corpo);
  certo(xn.includes('(revisado) Definir a limpeza'), 'sem o texto novo');
  const ilhas = orig.corpo.blocos.flatMap((b) => (b.tipo === 'p' ? b.itens.filter((i) => i.tipo === 'ilha').map((i) => i.bruto) : [b.bruto]));
  for (const il of ilhas) certo(xn.split(il).length === xo.split(il).length, 'ilha mudou: ' + il.slice(0, 50));
  certo(dl.suggestedFilename().endsWith('.docx'), dl.suggestedFilename());
  return dl.suggestedFilename();
});
await caso('sem erro na página', async () => { certo(!erros.length, erros.join(' | ')); });
await p.screenshot({ path: '/tmp/testar-documento.png' });
await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências do Documento passaram.`);
process.exit(falhas ? 1 : 0);
