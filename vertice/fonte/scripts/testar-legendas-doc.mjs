/* Vértice Docs v0.6.150 (0.7.6b): Referências › Legendas (Inserir Legenda, Índice de Ilustrações, Atualizar Tabela, Referência Cruzada),
   Inserir › Indicador e Atualizar Campos (F9), como no Word (W242 a W247 e W111 a W113); o .docx (SEQ, REF, PAGEREF, indicadores, estilo Legenda);
   e o aviso de janela para o Cwork escurecer a faixa das abas. Falha na v0.6.149. Uso: node scripts/testar-legendas-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'legendas-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.textContent.replace(/​/g, '')));
async function cursorNoFim(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, u.data.length - 1); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function legenda(depoisDe, o) {
  await cursorNoFim(depoisDe); await botao('referencias.legenda'); await p.waitForSelector('[data-janela-legenda]');
  if (o.texto) await p.fill('[data-campo="texto"]', o.texto);
  if (o.rotulo) await p.selectOption('[data-campo="rotulo"]', o.rotulo);
  if (o.posicao) await p.selectOption('[data-campo="posicao"]', o.posicao);
  await p.click('[data-janela-ok]'); await espera(700);
}

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.press('Control+Alt+1'); await p.keyboard.type('Resultados'); await p.keyboard.press('Enter');
await aba('Página Inicial'); await p.click((await p.locator('[data-gal-mais]').isVisible()) ? '[data-gal-mais]' : '[data-gal-botao]'); await p.waitForSelector('[data-gal-tudo]'); await p.click('.rb-lista [data-cmd="formatar.estilo|normal"]'); /* v0.6.202 (aprovado pelo Elias em 14/12, R52): o estilo é escolhido pela galeria de Estilos (Mais ou o botão Estilos, com a faixa apertada) */ await espera(300); await p.evaluate(() => document.querySelector('.dc-texto').focus());
await p.keyboard.type('Gráfico do pH por talhão.'); await p.keyboard.press('Enter');
await p.keyboard.type('Mapa dos pontos de coleta.'); await p.keyboard.press('Enter');
await p.keyboard.type('Quadro dos resultados do laboratório.'); await p.keyboard.press('Enter');
await p.keyboard.type('Conclusão: o ponto três ficou dentro do limite.'); await espera(500);
await aba('Referências');

await caso('a aba Referências tem o grupo Legendas e o Inserir tem Indicador e Referência Cruzada', async () => {
  const r = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  await aba('Inserir'); const i = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd'))); await aba('Referências');
  const quer = ['referencias.legenda', 'referencias.indiceIlustracoes', 'referencias.atualizarIndice', 'referencias.referenciaCruzada'];
  certo(quer.every((q) => r.includes(q)) && i.includes('inserir.indicador') && i.includes('referencias.referenciaCruzada'), JSON.stringify({ r: quer.filter((q) => !r.includes(q)), i }));
});

await caso('Inserir Legenda: "Figura 1 – pH por talhão" abaixo do parágrafo, no estilo Legenda', async () => {
  await legenda('Gráfico do pH', { texto: 'pH por talhão' });
  const t = await paras();
  const i = t.findIndex((x) => /Gráfico do pH/.test(x));
  const est = await p.evaluate(() => { const e = [...document.querySelectorAll('.dc-texto > .dc-p')].find((x) => /^Figura 1/.test(x.textContent)); return e ? getComputedStyle(e).fontStyle : ''; });
  certo(t[i + 1] === 'Figura 1 – pH por talhão' && est === 'italic', JSON.stringify({ seg: t[i + 1], est }));
});

await caso('a segunda legenda acima de um parágrafo de cima renumera: a nova vira Figura 1 e a antiga Figura 2', async () => {
  await legenda('Mapa dos pontos', { texto: 'Mapa da coleta' });
  await legenda('Gráfico do pH', { texto: 'Visão geral', posicao: 'acima' });
  const t = (await paras()).filter((x) => /^Figura \d/.test(x));
  certo(JSON.stringify(t) === JSON.stringify(['Figura 1 – Visão geral', 'Figura 2 – pH por talhão', 'Figura 3 – Mapa da coleta']), JSON.stringify(t));
});

await caso('rótulo Tabela tem contagem própria (Tabela 1)', async () => {
  await legenda('Quadro dos resultados', { texto: 'Resultados', rotulo: 'Tabela' });
  certo((await paras()).includes('Tabela 1 – Resultados'), JSON.stringify(await paras()));
});

await caso('Índice de Ilustrações (Figura): as três figuras com pontinhos e número da página', async () => {
  await cursorNoFim('Resultados'); await p.keyboard.press('Home'); await p.keyboard.press('Enter'); await p.keyboard.press('ArrowUp');
  await botao('referencias.indiceIlustracoes'); await p.waitForSelector('[data-janela-indice]'); await p.click('[data-janela-ok]'); await espera(1200);
  const l = await p.$$eval('.dc-sumario [data-ancora]', (x) => x.map((e) => ({ t: e.textContent.replace(/​/g, ''), lid: !!e.querySelector('[data-lider="dot"]') })));
  certo(l.length === 3 && /^Figura 1 – Visão geral/.test(l[0].t) && /1$/.test(l[0].t) && l.every((x) => x.lid), JSON.stringify(l));
});

await caso('Indicador: criar no texto escolhido e aparecer na lista com o nome sugerido', async () => {
  await p.evaluate(() => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => /Conclusão/.test(e.textContent)); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf('ponto três'); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 10); const s = getSelection(); s.removeAllRanges(); s.addRange(g); el.closest('.dc-texto').focus(); return; } } });
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(150);
  await aba('Inserir'); await botao('inserir.indicador'); await p.waitForSelector('[data-janela-indicador]');
  const sug = await p.inputValue('[data-campo="nome"]');
  await p.click('[data-janela-ok]'); await espera(500);
  await botao('inserir.indicador'); await p.waitForSelector('[data-janela-indicador]');
  const lista = await p.$$eval('[data-indicador]', (l) => l.map((e) => e.getAttribute('data-indicador')));
  await p.keyboard.press('Escape'); await espera(300);
  certo(/ponto_tr/.test(sug) && lista.length === 1 && lista[0] === sug, JSON.stringify({ sug, lista }));
});

await caso('Referência Cruzada para a Figura 3 (rótulo e número) e para a página de um título', async () => {
  await cursorNoFim('dentro do limite.'); await p.keyboard.type(' Ver a ');
  await aba('Referências'); await botao('referencias.referenciaCruzada'); await p.waitForSelector('[data-janela-referencia]');
  await p.selectOption('[data-campo="tipo"]', 'l:Figura'); await espera(200);
  const itens = await p.$$eval('[data-ref-alvo]', (l) => l.map((e) => e.parentElement.textContent.trim()));
  await p.click('[data-ref-alvo]:nth-of-type(1) >> nth=2'); await p.click('[data-janela-ok]'); await espera(500);
  await p.keyboard.type(', na página '); await botao('referencias.referenciaCruzada'); await p.waitForSelector('[data-janela-referencia]');
  await p.selectOption('[data-campo="como"]', 'pagina'); await p.click('[data-ref-alvo] >> nth=0'); await p.click('[data-janela-ok]'); await espera(500);
  const t = (await paras()).find((x) => /Conclusão/.test(x));
  certo(itens.length === 3 && /Ver a Figura 3, na página 1/.test(t), JSON.stringify({ itens, t }));
});

await caso('legenda nova antes da Figura 3 + Atualizar Campos (F9): a referência passa a dizer Figura 4', async () => {
  await legenda('Mapa dos pontos', { texto: 'Detalhe', posicao: 'acima' });
  await cursorNoFim('dentro do limite'); await p.keyboard.press('F9'); await espera(600);
  const t = (await paras()).find((x) => /Conclusão/.test(x)), f = (await paras()).filter((x) => /^Figura \d/.test(x));
  certo(/Ver a Figura 4,/.test(t) && f.length === 4 && f[3] === 'Figura 4 – Mapa da coleta', JSON.stringify({ t, f }));
});

await caso('Atualizar Tabela do índice: passa a ter as 4 figuras', async () => {
  await botao('referencias.atualizarIndice'); await espera(1000);
  const l = await p.$$eval('.dc-sumario [data-ancora]', (x) => x.length);
  certo(l === 4, 'linhas: ' + l);
});

let arq;
await caso('Salvar como Word: SEQ, REF, PAGEREF, indicadores, estilo Legenda e o índice (TOC \\c)', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'legendas.docx'); await d.saveAs(arq); await aba('Referências');
  const x = xmlDe(arq, 'word/document.xml'), e = xmlDe(arq, 'word/styles.xml');
  const seq = (x.match(/SEQ Figura/g) || []).length;
  certo(seq === 4 && /SEQ Tabela/.test(x) && /w:instr=" REF _Ref\d+ \\h "/.test(x) && /w:instr=" PAGEREF _Ref\d+ \\h "/.test(x) && /w:name="ponto_tr/.test(x) && /<w:name w:val="caption"\/>/.test(e) && /TOC \\h \\z \\c "Figura"/.test(x), JSON.stringify({ seq }));
});

await caso('o LibreOffice abre: as legendas numeradas e a referência estão no PDF', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('Figura 4' in t and 'Tabela 1' in t and 'Ver a Figura 4' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('abrir o Word salvo: as legendas e o índice voltam', async () => {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1800); await p.waitForSelector('.dc-sumario');
  const f = (await paras()).filter((x) => /^Figura \d/.test(x)), l = await p.$$eval('.dc-sumario [data-ancora]', (x) => x.length);
  certo(f.length === 4 && l === 4, JSON.stringify({ f, l }));
});

await caso('Indicador: Ir para leva o cursor ao lugar e a lixeira exclui', async () => {
  await aba('Inserir'); await botao('inserir.indicador'); await p.waitForSelector('[data-janela-indicador]');
  const nome = await p.getAttribute('[data-indicador]', 'data-indicador');
  await p.click(`[data-indicador-ir="${nome}"]`); await espera(400);
  const em = await p.evaluate(() => { const s = getSelection(); const e = s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement); return e && e.closest('.dc-p') ? e.closest('.dc-p').textContent : ''; });
  await botao('inserir.indicador'); await p.waitForSelector('[data-janela-indicador]');
  await p.click(`[data-indicador-excluir="${nome}"]`); await espera(300);
  const vazio = (await p.$$('[data-indicador]')).length === 0;
  await p.keyboard.press('Escape'); await espera(300); await aba('Referências');
  certo(/Conclusão/.test(em) && vazio, JSON.stringify({ em: em.slice(0, 60), vazio }));
});

await caso('dentro do Cwork: abrir uma janela avisa { tipo: janela, aberta } e o pedido de fechar (toque na faixa) fecha a janela', async () => {
  await ctx.route('**/efcwork/moldura.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><meta charset="utf-8"><body style="margin:0"><script>window.__m=[];addEventListener('message',e=>{if(e.data&&e.data.de==='vertice')window.__m.push(e.data)});</script><iframe id="v" src="${BASE}#/docx" style="width:1366px;height:860px;border:0"></iframe></body>` }));
  const m = await ctx.newPage(); await m.goto(BASE.replace(/\/?$/, '/') + 'efcwork/moldura.html').catch(() => {});
  const url = new URL(BASE); await m.goto(url.origin + '/efcwork/moldura.html');
  const fr = () => m.frames().find((f) => f !== m.mainFrame());
  await m.waitForTimeout(1500); await fr().click('[data-novo=docx]'); await fr().waitForSelector('.dc-texto');
  await fr().click('.tab:has-text("Referências")'); await fr().click('.ribbon [data-cmd="referencias.legenda"]'); await fr().waitForSelector('[data-janela-legenda]'); await m.waitForTimeout(300);
  const a = await m.evaluate(() => window.__m.filter((x) => x.tipo === 'janela').map((x) => x.aberta));
  await m.evaluate(() => document.getElementById('v').contentWindow.postMessage({ de: 'efcwork', tipo: 'fecharJanela' }, location.origin)); await m.waitForTimeout(500);
  const fechou = !(await fr().$('[data-janela-legenda]'));
  const b = await m.evaluate(() => window.__m.filter((x) => x.tipo === 'janela').map((x) => x.aberta));
  await m.close();
  certo(JSON.stringify(a) === '[true]' && fechou && JSON.stringify(b) === '[true,false]', JSON.stringify({ a, fechou, b }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
