/* Vértice Docs — v0.6.186 a v0.6.188 (0.8.6, F159): Gráfico no Quadro.
   Inserir › Gráfico (12 tipos, os da qualidade com a tabelinha deles), dois cliques editam, desfazer, mover, PNG com o gráfico,
   ligado a uma Planilha (atualiza ao abrir o quadro e quando a Planilha é salva em outra janela; sumiu = últimos dados e aviso),
   contado dos post-its (muda sozinho), aba Design do Gráfico, celular e tema escuro.
   Uso: node scripts/testar-grafico-quadro.mjs <endereço>. Dados inventados. Na v0.6.185 tudo falha (o gráfico era "em breve"). */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'grafico-quadro-'));
const certo = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 240)); } }
const ir = async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(900); };
const aba = async (nome) => { await p.locator(`.tabs .tab:has-text("${nome}")`).first().click(); await espera(250); };
const graficos = () => p.locator('.qd-area .qi-grafico');
const svgDo = (i = 0) => graficos().nth(i).locator('.qi-graf').innerHTML();
const toasts = () => p.evaluate(() => [...document.querySelectorAll('.toast')].map((t) => t.textContent).join(' | '));
const inserirTipo = async (tipo) => { await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await espera(250); await p.click(`[data-cmd="inserir.grafico|${tipo}"]`); await p.waitForSelector('[data-janela-grafico-q]'); };
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();

/* uma planilha com dados inventados para ligar (digitados pela tela) */
await ir('arq/dsem0001'); await p.waitForSelector('.wk-main'); await espera(800);
for (const [a, b] of [['Mês', 'Coletas'], ['Jan', '10'], ['Fev', '14'], ['Mar', '9']]) { await p.keyboard.type(a); await p.keyboard.press('Tab'); await p.keyboard.type(b); await p.keyboard.press('Enter'); await espera(120); }
await espera(1500);
const QUADRO = 'dsem0021';

await caso('1. Inserir › Gráfico mostra os 12 tipos; Pareto abre com a tabelinha de causas; OK põe o gráfico no quadro', async () => {
  await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area'); await espera(600);
  const antes = await graficos().count();
  await inserirTipo('pareto');
  const tipos = await p.locator('[data-qg-tipo]').count(); certo(tipos === 12, 'tipos: ' + tipos);
  certo((await p.inputValue('[data-qg-cel="1:0"]')) === 'Falta de treinamento', 'a tabelinha do Pareto não veio');
  certo(/<svg/.test(await p.locator('[data-qg-previa]').innerHTML()), 'sem prévia');
  await p.fill('[data-qg-titulo]', 'Causas das não conformidades');
  await p.click('[data-qg-ok]'); await espera(500);
  certo((await graficos().count()) === antes + 1, 'o gráfico não entrou');
  certo(/Causas das não conformidades/.test(await svgDo(antes)), 'sem o título no desenho');
});

await caso('2. dois cliques abrem "Editar Gráfico"; mudar um número muda o desenho; Ctrl+Z volta', async () => {
  const g = graficos().last(); const antes = await g.locator('.qi-graf').innerHTML();
  await g.dblclick(); await p.waitForSelector('[data-janela-grafico-q]');
  certo(/Editar Gráfico/.test(await p.locator('.janela').innerText()), 'não é a janela de editar');
  await p.fill('[data-qg-cel="1:1"]', '40'); await p.click('[data-qg-ok]'); await espera(400);
  const depois = await g.locator('.qi-graf').innerHTML(); certo(depois !== antes, 'o desenho não mudou');
  await p.keyboard.press('Control+z'); await espera(400);
  certo((await g.locator('.qi-graf').innerHTML()) === antes, 'o Ctrl+Z não voltou');
});

await caso('3. a aba Design do Gráfico aparece com o gráfico escolhido; trocar o tipo para Colunas e a legenda', async () => {
  await graficos().last().click(); await espera(300);
  certo(await p.locator('.tabs .tab:has-text("Design do Gráfico")').count() === 1, 'sem a aba Design do Gráfico');
  await aba('Design do Gráfico');
  await p.click('.ribbon [data-menu-faixa="tipoGrafQ"]'); await espera(200); await p.click('[data-cmd="grafQ.tipo|colunas"]'); await espera(400);
  certo(/Colunas/.test(await graficos().last().locator('.qi-graf').getAttribute('aria-label') || '') || /Colunas/.test(await graficos().last().locator('.qi-graf').innerHTML()), 'o tipo não mudou');
  await p.click('.qd-area', { position: { x: 30, y: 400 } }); await espera(300);
  certo(!(await p.locator('.tabs .tab:has-text("Design do Gráfico")').count()), 'a aba ficou sem gráfico escolhido');
});

await caso('4. ligado a uma Planilha: escolhe a planilha, a aba e a faixa (sugerida); o gráfico mostra os números dela', async () => {
  await inserirTipo('colunas');
  await p.click('[data-qg-origem="planilha"]'); await espera(300);
  await p.selectOption('[data-qg-planilha]', 'dsem0001'); await espera(800);
  certo((await p.inputValue('[data-qg-faixa]')) === 'A1:B4', 'faixa sugerida: ' + await p.inputValue('[data-qg-faixa]'));
  certo(/4 linhas lidas/.test(await p.locator('.qg-plan').innerText()), 'não leu a planilha');
  await p.click('[data-qg-ok]'); await espera(500);
  const g = graficos().last();
  certo(await g.locator('[data-graf-lig="ok"]').count() === 1, 'sem a marca de ligado');
  certo(/Jan/.test(await g.locator('.qi-graf').innerHTML()), 'sem as categorias da planilha');
});

await caso('5. a planilha muda e é salva em OUTRA janela: o gráfico do quadro aberto se atualiza sozinho', async () => {
  const antes = await graficos().last().locator('.qi-graf').innerHTML();
  const p2 = await ctx.newPage(); await p2.goto(BASE + '#/arq/dsem0001'); await p2.waitForSelector('.wk-main'); await espera(1200);
  await p2.keyboard.press('Control+Home'); await p2.keyboard.press('ArrowDown'); await p2.keyboard.press('ArrowDown'); await p2.keyboard.press('ArrowRight');
  await p2.keyboard.type('77'); await p2.keyboard.press('Enter'); await espera(2500);
  await p2.close(); await espera(1500);
  const depois = await graficos().last().locator('.qi-graf').innerHTML();
  certo(depois !== antes, 'o gráfico não mudou');
  const grade = await p.evaluate(async () => { const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); }); const x = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').get('dsem0021'); r.onsuccess = () => ok(r.result); }); db.close(); return JSON.stringify(x.conteudo || x.pacote || '').length; });
  certo(grade > 0, 'o quadro não gravou');
});

await caso('6. Atualizar da Planilha avisa; Usar Dados Próprios desliga (sem a marca)', async () => {
  await graficos().last().click(); await espera(250); await aba('Design do Gráfico');
  await p.click('.ribbon [data-cmd="grafQ.atualizar"]'); await espera(900);
  certo(/planilha/.test(await toasts()), 'sem aviso: ' + await toasts());
  await p.click('.ribbon [data-cmd="grafQ.desligar"]'); await espera(500);
  certo(!(await graficos().last().locator('[data-graf-lig]').count()), 'continua ligado');
  await p.keyboard.press('Control+z'); await espera(400);
});

await caso('7. planilha que sumiu (lixeira): ao abrir o quadro, o gráfico fica com os últimos dados e avisa', async () => {
  await p.evaluate(async () => {
    const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); });
    const x = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').get('dsem0001'); r.onsuccess = () => ok(r.result); });
    x.ficha = { ...x.ficha, status: 'lixeira', lixeiraEm: new Date().toISOString() };
    await new Promise((ok) => { const t = db.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put(x); t.oncomplete = ok; }); db.close();
  });
  await ir('planilha'); await ir('arq/' + QUADRO); await p.waitForSelector('.qd-area .qi-grafico'); await espera(1500);
  certo(await p.locator('[data-graf-lig="sumiu"]').count() >= 1, 'sem a marca de que sumiu');
  certo(/não está mais aqui/.test(await toasts()), 'sem aviso: ' + await toasts());
  certo(/Jan/.test(await graficos().last().locator('.qi-graf').innerHTML()), 'perdeu os últimos dados');
});

await caso('8. contado dos post-its por coluna do Kanban: muda sozinho quando um post-it entra', async () => {
  await inserirTipo('colunas'); await p.click('[data-qg-origem="postits"]'); await espera(200);
  await p.selectOption('[data-qg-conta]', 'coluna'); await p.click('[data-qg-ok]'); await espera(500);
  const g = graficos().last(); const antes = await g.locator('.qi-graf').innerHTML();
  certo(await g.locator('[data-graf-lig="postits"]').count() === 1, 'sem a marca de post-its');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.postit"]'); await espera(300); await p.keyboard.press('Escape'); await espera(400);
  certo((await g.locator('.qi-graf').innerHTML()) !== antes, 'o gráfico não mudou com o post-it novo');
});

await caso('9. Exportar PNG: o gráfico sai no desenho (há tinta das barras no PNG)', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('.ribbon [data-cmd="arquivo.exportarImagem"]')]);
  const arq = join(pasta, 'quadro.png'); await d.saveAs(arq);
  /* cor da 1ª série da paleta (#0f6e8c) aparece no PNG */
  const n = py(`
from PIL import Image
import sys
im = Image.open(sys.argv[1]).convert('RGB'); w, h = im.size; px = im.load(); n = 0
for y in range(0, h, 2):
  for x in range(0, w, 2):
    r, g, b = px[x, y]
    if abs(r - 15) < 30 and abs(g - 110) < 30 and abs(b - 140) < 30: n += 1
print(n)`, arq);
  certo(Number(n) > 50, 'sem as barras do gráfico no PNG: ' + n);
});

await caso('10. .vquadro: o gráfico vai e volta (tipo, título, dados)', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.click('.ribbon [data-cmd="arquivo.exportarQuadro"]')]);
  const arq = join(pasta, 'q.vquadro'); await d.saveAs(arq);
  const n = py(`
import json, sys
d = json.load(open(sys.argv[1], encoding='utf-8'))
q = d.get('quadro', d).get('conteudo', d.get('quadro', d))
it = [i for i in (q['itens'].values() if isinstance(q['itens'], dict) else q['itens']) if i.get('tipo') == 'grafico']
print(len(it), sum(1 for i in it if i.get('gr', {}).get('titulo') == 'Causas das não conformidades'))`, arq);
  certo(/^[1-9]\d* [1-9]/.test(n), 'no arquivo: ' + n);
});

await caso('11. celular (390 px): a janela do gráfico cabe e a prévia fica em cima', async () => {
  await p.setViewportSize({ width: 390, height: 844 }); await espera(500); await p.keyboard.press('Escape'); await espera(200);
  await graficos().first().click(); await espera(300); await p.locator('.qd-barra [data-b="editar"], .qd-barra button[title^="Editar gráfico"], .qd-cc-editar').first().click(); await p.waitForSelector('[data-janela-grafico-q]'); await espera(300);
  const m = await p.evaluate(() => { const j = document.querySelector('.janela'); const r = j.getBoundingClientRect(); const pv = document.querySelector('[data-qg-previa]').getBoundingClientRect(), gr = document.querySelector('.qg-dados').getBoundingClientRect(); return { l: r.left, r: r.right, pv: pv.top, gr: gr.top, sw: document.documentElement.scrollWidth }; });
  certo(m.l >= 0 && m.r <= 391 && m.sw <= 391, 'a janela sai da tela: ' + JSON.stringify(m)); certo(m.pv < m.gr, 'a prévia não está em cima');
  await p.keyboard.press('Escape'); await p.setViewportSize({ width: 1366, height: 800 }); await espera(300);
});

await caso('12. console sem erro', async () => { const e = erros.filter((x) => !/favicon|ERR_|404/.test(x)); certo(!e.length, e.slice(0, 2).join(' | ')); });
await ctx.close(); await nav.close();
console.log(`\nGráfico no Quadro (v0.6.186 a v0.6.188): ${ok} ok, ${falhas} falha(s)${falhas ? ' (prints em ' + pasta + ')' : ''}`);
process.exit(falhas ? 1 : 0);
