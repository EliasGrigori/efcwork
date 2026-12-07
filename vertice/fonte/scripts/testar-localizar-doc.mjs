/* Vértice Docs v0.6.160 (0.7.8b): Estrutura de Tópicos (aba, Promover, Rebaixar, Corpo de Texto, Recolher, Mostrar Nível, Mover,
   Fechar), Localização Avançada (opções, curingas, ^p, Formatar, Realce de Leitura, Localizar em, Substituir Tudo), Ir Para
   (página, título, linha, +n; F5; o Ctrl+G continua Alinhar à Direita), Selecionar Texto com Formatação Semelhante, Alt+X, F8 e Shift+F8, Shift+F5.
   Falha na v0.6.159. Dados inventados. Uso: node scripts/testar-localizar-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'localizar-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); if (await p.$('[data-janela-localizar]')) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); } } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const selecao = () => p.evaluate(() => String(getSelection()));
const pagina = () => p.$eval('.foot', (f) => Number((/Página (\d+)/.exec(f.textContent) || [])[1] || 0));
const pPrDe = (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.startsWith(t)); const v = el && el.pmViewDesc; return v && v.node ? v.node.attrs.pPr || '' : ''; }, t);
const textos = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.textContent));
async function noParagrafo(t, fim = false) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent === t || e.textContent.startsWith(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const q = el.getBoundingClientRect(); const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0; return { x: q.left + pad + 8, y: q.top + Math.min(q.height / 2, 9) }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await espera(120);
  const onde = await p.evaluate(() => { const n = getSelection().anchorNode; return n ? ((n.nodeType === 3 ? n.parentElement : n).closest('.dc-p') || {}).textContent || '' : ''; });
  if (!onde.startsWith(t)) { await espera(400); await p.mouse.click(r.x, r.y); await espera(120); }
  if (fim) await p.keyboard.press('End'); await espera(150);
}
async function abrirAvancada() { await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="localizarDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="editar.localizacaoAvancada"]'); await p.waitForSelector('[data-janela-localizar]'); }
const fechar = async () => { await p.keyboard.press('Escape'); await espera(300); };
const T = 'A recepção confere o lote, a temperatura e o lacre de cada carga antes de liberar a descarga. ';

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
const PARTES = [['Objetivo', 4], ['Escopo', 3], ['Procedimento', 8], ['Registros', 5], ['Anexos', 5]];
for (const [h, n] of PARTES) { await p.keyboard.type(h); await p.keyboard.press('Enter'); for (let i = 0; i < n; i++) { await p.keyboard.type(h === 'Registros' && i === 1 ? 'Lote 123 e lote 4567 conferidos. ' + T.repeat(4) : T.repeat(5)); await p.keyboard.press('Enter'); } }
await p.keyboard.press('Enter'); await p.keyboard.type('Fim do procedimento.'); await espera(400);
for (const [h] of PARTES) { await noParagrafo(h); await p.keyboard.press(h === 'Escopo' ? 'Control+Alt+2' : 'Control+Alt+1'); await espera(150); }
await espera(500);

await caso('a faixa: Localizar com a setinha (Localizar, Localização Avançada, Ir para); Selecionar tem Formatação Semelhante; Exibir tem Estrutura de Tópicos', async () => {
  await aba('Página Inicial'); const principal = !!(await p.$('.ribbon [data-cmd="editar.localizar"]'));
  await p.click('.ribbon [data-menu-faixa="localizarDoc"]'); await espera(250); const l = await p.$$eval('.rb-lista [data-cmd]', (x) => x.map((y) => y.getAttribute('data-cmd'))); await p.keyboard.press('Escape');
  await p.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await espera(250); const s = await p.$$eval('.rb-lista [data-cmd]', (x) => x.map((y) => y.getAttribute('data-cmd'))); await p.keyboard.press('Escape');
  await aba('Exibir'); const t = !!(await p.$('.ribbon [data-cmd="exibir.topicos"]'));
  certo(principal && l.join() === 'editar.localizar,editar.localizacaoAvancada,editar.irPara' && s.includes('editar.selecionarSemelhante') && t, JSON.stringify({ l, s, t }));
});

await caso('Localização Avançada: Mais >> mostra as opções; Diferenciar maiúsculas acha só "Lote" (1 item) e escolhe no texto', async () => {
  await noParagrafo('Objetivo'); await abrirAvancada();
  await p.fill('[data-campo="localizar"]', 'Lote'); await p.click('[data-la-mais]'); await p.click('[data-op="caso"]');
  const resumo = await p.textContent('[data-la-resumo]'); await p.click('[data-la="proxima"]'); await espera(500);
  const msg = await p.textContent('[data-la-msg]'); await fechar(); const sel = await selecao();
  certo(/Diferenciar maiúsculas/.test(resumo) && sel === 'Lote' && /1 item encontrado/.test(msg), JSON.stringify({ resumo, sel, msg }));
});

await caso('curingas: <l?te> acha as palavras lote e Lote; [0-9]{3,4} acha 123 e 4567', async () => {
  await noParagrafo('Objetivo'); await abrirAvancada(); await p.click('[data-la-mais]'); await p.click('[data-op="curinga"]');
  await p.fill('[data-campo="localizar"]', '<[Ll]?te>'); await p.click('[data-la="proxima"]'); await espera(400); const m1 = await p.textContent('[data-la-msg]');
  await p.fill('[data-campo="localizar"]', '[0-9]{3,4}'); await p.click('[data-la="proxima"]'); await espera(400); await fechar(); const s1 = await selecao();
  await abrirAvancada(); await p.click('[data-la-mais]'); await p.click('[data-op="curinga"]'); await p.fill('[data-campo="localizar"]', '[0-9]{3,4}'); await p.click('[data-la="proxima"]'); await espera(400);
  const m2 = await p.textContent('[data-la-msg]'); await fechar(); const s2 = await selecao();
  certo(/(\d+) itens encontrados/.test(m1) && Number(/(\d+) itens/.exec(m1)[1]) > 20 && s1 === '123' && s2 === '4567' && /2 itens/.test(m2), JSON.stringify({ m1, s1, s2, m2 }));
});

await caso('Realce de Leitura › Realçar Tudo pinta todos os "lacre"; Limpar Realce tira', async () => {
  await abrirAvancada(); await p.fill('[data-campo="localizar"]', 'lacre');
  await p.click('[data-la-menu="realce"]'); await p.click('[data-la-item="tudo"]'); await espera(500);
  const n = await p.$$eval('.dc-texto .dc-achado', (l) => l.length);
  await p.click('[data-la-menu="realce"]'); await p.click('[data-la-item="limpar"]'); await espera(400);
  const n2 = await p.$$eval('.dc-texto .dc-achado', (l) => l.length);
  certo(n > 20 && n2 === 0, JSON.stringify({ n, n2 }));
  await fechar();
});

await caso('Especial › Marca de Parágrafo: Substituir Tudo "^p^p" por "^p" tira o parágrafo vazio', async () => {
  const antes = (await textos()).length;
  await abrirAvancada(); await p.click('[data-la-aba="substituir"]'); await p.fill('[data-campo="localizar"]', ''); await p.click('[data-campo="localizar"]');
  await p.click('[data-la-mais]'); await p.click('[data-la-menu="especial"]'); await p.click('[data-la-item="^p"]'); await p.click('[data-la-menu="especial"]'); await p.click('[data-la-item="^p"]');
  const q = await p.inputValue('[data-campo="localizar"]'); await p.fill('[data-campo="substituir"]', '^p');
  await p.click('[data-la="substituirTudo"]'); await espera(700);
  const msg = await p.textContent('[data-la-msg]'), depois = (await textos()).length;
  certo(q === '^p^p' && /1 substituição/.test(msg) && depois === antes - 1, JSON.stringify({ q, msg, antes, depois }));
  await fechar();
});

await caso('Formatar › Negrito: só acha o texto em negrito; Sem Formatação tira a condição', async () => {
  await noParagrafo('Fim do procedimento'); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await p.keyboard.press('Control+n'); await espera(300); /* Ctrl+N = Negrito, como no Word em português */
  await noParagrafo('Objetivo'); await abrirAvancada(); await p.fill('[data-campo="localizar"]', 'procedimento');
  await p.click('[data-la-mais]'); await p.click('[data-la-menu="formatar"]'); await p.click('[data-la-item="negrito"]');
  const resumo = await p.textContent('[data-la-resumo]'); await p.click('[data-la="proxima"]'); await espera(400);
  const msg = await p.textContent('[data-la-msg]');
  await p.click('[data-la-semformato]'); const r2 = await p.$('[data-la-resumo]');
  await fechar(); const no = await p.evaluate(() => { const n = getSelection().anchorNode; return n && (n.nodeType === 3 ? n.parentElement : n).closest('.dc-p').textContent; });
  certo(/Negrito/.test(resumo) && /1 item encontrado/.test(msg) && no === 'Fim do procedimento.' && !r2, JSON.stringify({ resumo, msg, no }));
});

await caso('Localizar em › Documento Principal escolhe todos os "descarga" de uma vez; Ctrl+I deixa todos em itálico', async () => {
  await abrirAvancada(); await p.fill('[data-campo="localizar"]', 'descarga');
  await p.click('[data-la-menu="em"]'); await p.click('[data-la-item="documento"]'); await espera(500);
  const msg = await p.textContent('[data-la-msg]'), marcados = await p.$$eval('.dc-texto .dc-sel-sem', (l) => l.length);
  await fechar(); await p.keyboard.press('Control+i'); await espera(600);
  const it = await p.evaluate(() => { const tw = document.createTreeWalker(document.querySelector('.dc-texto'), 4); let n, s = 0, t = 0; while ((n = tw.nextNode())) { let i = 0; while ((i = n.data.indexOf('descarga', i)) >= 0) { t++; if (getComputedStyle(n.parentElement).fontStyle === 'italic') s++; i++; } } return [s, t]; });
  await p.keyboard.press('Control+z'); await espera(400);
  certo(/escolheu todos/.test(msg) && marcados > 20 && it[0] === it[1] && it[1] > 20, JSON.stringify({ msg, marcados, it }));
});

await caso('Ir Para: F5 abre a aba Ir Para; Página 3 vai à página 3; Título 2 vai ao segundo Título; +1 anda um', async () => {
  await noParagrafo('Objetivo'); await p.keyboard.press('F5'); await p.waitForSelector('[data-janela-localizar]');
  const sel = await p.getAttribute('[data-la-aba="irpara"]', 'aria-selected');
  await p.fill('[data-campo="numero"]', '3'); await p.click('[data-ir="proximo"]'); await espera(800); const pg = await pagina();
  const parDoCursor = () => p.evaluate(() => getSelection().anchorNode && (getSelection().anchorNode.nodeType === 3 ? getSelection().anchorNode.parentElement : getSelection().anchorNode).closest('.dc-p').textContent);
  await p.selectOption('[data-campo="alvo"]', 'titulo'); await p.fill('[data-campo="numero"]', '2'); await p.click('[data-ir="proximo"]'); await espera(600);
  await fechar(); const t2 = await parDoCursor();
  await p.keyboard.press('F5'); await p.waitForSelector('[data-janela-localizar]'); await p.selectOption('[data-campo="alvo"]', 'titulo'); await p.fill('[data-campo="numero"]', '+1'); await p.click('[data-ir="proximo"]'); await espera(600);
  const msg = await p.textContent('[data-la-msg]'); await fechar(); const t3 = await parDoCursor();
  certo(sel === 'true' && pg === 3 && t2 === 'Escopo' && t3 === 'Procedimento' && /Título 3 de 5/.test(msg), JSON.stringify({ sel, pg, t2, t3, msg }));
});

await caso('Ir Para › Linha 3 (pelo menu Localizar › Ir para)', async () => {
  await noParagrafo('Objetivo'); await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="localizarDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="editar.irPara"]'); await p.waitForSelector('[data-janela-localizar]');
  await p.selectOption('[data-campo="alvo"]', 'linha'); await p.fill('[data-campo="numero"]', '3'); await p.click('[data-ir="proximo"]'); await espera(500);
  const msg = await p.textContent('[data-la-msg]'); await fechar();
  const y = await p.evaluate(() => { const s = getSelection(), n = s.anchorNode, par = n && (n.nodeType === 3 ? n.parentElement : n).closest('.dc-p'), ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; return [ps.indexOf(par), s.anchorOffset]; });
  certo(/Linha 3/.test(msg) && y[0] === 1 && y[1] > 40, JSON.stringify({ msg, y }));
});

await caso('Selecionar Texto com Formatação Semelhante: com o cursor num Título, escolhe os 4 Títulos 1 (não o Título 2)', async () => {
  await noParagrafo('Registros'); await aba('Página Inicial'); await p.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="editar.selecionarSemelhante"]'); await espera(600);
  const sem = await p.$$eval('.dc-texto .dc-sel-sem', (l) => l.map((x) => x.textContent));
  await p.keyboard.press('ArrowRight'); await espera(300); const depois = await p.$$eval('.dc-texto .dc-sel-sem', (l) => l.length);
  certo(sem.join() === 'Objetivo,Procedimento,Registros,Anexos' && depois === 0, JSON.stringify({ sem, depois }));
});

await caso('Alt+X: 00E9 vira é e é volta a 00E9; U+2713 vira ✓', async () => {
  await noParagrafo('Fim do procedimento', true); await p.keyboard.type(' caf00E9'); await p.keyboard.press('Alt+x'); await espera(300);
  const a = (await textos()).find((t) => t.startsWith('Fim do')); await p.keyboard.press('Alt+x'); await espera(300);
  const b = (await textos()).find((t) => t.startsWith('Fim do')); await p.keyboard.press('Alt+x'); await espera(200);
  await p.keyboard.type(' U+2713'); await p.keyboard.press('Alt+x'); await espera(300); const c = (await textos()).find((t) => t.startsWith('Fim do'));
  certo(a.endsWith('café') && b.endsWith('caf00E9') && /afé ✓$/.test(c), JSON.stringify({ a, b, c })); /* a AutoCorreção põe maiúscula no começo da frase */
});

await caso('F8: liga o Modo de Extensão (as setas estendem); F8 de novo: palavra, frase, parágrafo; Shift+F8 volta à frase; Esc sai', async () => {
  await noParagrafo('Lote 123'); await p.keyboard.press('Home');
  await p.keyboard.press('F8'); await espera(200); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight'); await espera(300);
  const s1 = await selecao();
  await p.keyboard.press('F8'); await espera(200); const s2 = await selecao();
  await p.keyboard.press('F8'); await espera(200); const s3 = await selecao();
  await p.keyboard.press('F8'); await espera(200); const s4 = await selecao();
  await p.keyboard.press('Shift+F8'); await espera(200); const s5 = await selecao();
  await p.keyboard.press('Escape'); await espera(200); await p.keyboard.press('ArrowRight'); await espera(200); const s6 = await selecao();
  certo(s1 === 'Lote' && s2.trim() === 'Lote' && s3.trim() === 'Lote 123 e lote 4567 conferidos.' && s4.startsWith('Lote 123') && s4.length > 300 && s5.trim() === s3.trim() && s6 === '', JSON.stringify({ s1, s2, s3, s4: s4.slice(0, 40), s5, s6 }));
});

await caso('Shift+F5 volta ao último lugar em que se mexeu', async () => {
  await noParagrafo('Escopo', true); await p.keyboard.type(' (revisado)'); await espera(1500);
  await p.keyboard.press('Control+End'); await espera(400);
  await p.keyboard.press('Shift+F5'); await espera(700);
  const onde = await p.evaluate(() => { const n = getSelection().anchorNode; return n && (n.nodeType === 3 ? n.parentElement : n).closest('.dc-p').textContent; });
  certo(/^Escopo \(revisado\)/.test(onde || ''), String(onde));
});

await caso('Estrutura de Tópicos: a aba própria abre antes da Página Inicial; cada parágrafo com o símbolo e o recuo do nível', async () => {
  await aba('Exibir'); await p.click('.ribbon [data-cmd="exibir.topicos"]'); await espera(900);
  const abas = await p.$$eval('nav.tabs .tab', (l) => l.map((x) => x.textContent.trim())), ativa = await p.$eval('nav.tabs .tab.active', (x) => x.textContent.trim());
  const niveis = await p.$$eval('.dc-texto .dc-top', (l) => l.slice(0, 7).map((x) => x.getAttribute('data-top')));
  const pad = await p.$$eval('.dc-texto .dc-top', (l) => [l[0], l[1]].map((x) => parseFloat(getComputedStyle(x).paddingLeft)));
  const folhas = await p.$eval('.dc-folha', (f) => getComputedStyle(f).boxShadow);
  certo(abas[0] === 'Estrutura de Tópicos' && ativa === 'Estrutura de Tópicos' && niveis.join() === '1,10,10,10,10,2,10' && pad[1] > pad[0] && folhas === 'none', JSON.stringify({ abas: abas.slice(0, 3), ativa, niveis, pad }));
});

await caso('Rebaixar faz do Objetivo um Título 2; Promover volta a Título 1; Rebaixar para Corpo de Texto tira o Título; Nível 1 volta', async () => {
  await noParagrafo('Objetivo');
  await p.click('.ribbon [data-cmd="topicos.rebaixar"]'); await espera(400); const a = await pPrDe('Objetivo');
  await p.click('.ribbon [data-cmd="topicos.promover"]'); await espera(400); const b = await pPrDe('Objetivo');
  await p.click('.ribbon [data-cmd="topicos.corpo"]'); await espera(400); const c = await pPrDe('Objetivo'), cn = await p.$eval('.dc-top', (x) => x.getAttribute('data-top'));
  await p.click('.ribbon [data-menu-faixa="nivelTopicosDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="topicos.nivel|1"]'); await espera(400); const d = await pPrDe('Objetivo');
  certo(/w:val="Ttulo2"/.test(a) && /w:val="Ttulo1"/.test(b) && !/Ttulo/.test(c) && cn === '10' && /w:val="Ttulo1"/.test(d), JSON.stringify({ a: a.slice(0, 60), b: b.slice(0, 60), c: c.slice(0, 60), cn }));
});

await caso('Recolher esconde o que está embaixo do Título (sublinhado ondulado); Expandir mostra; Mostrar Nível 1 deixa só os Títulos 1', async () => {
  await noParagrafo('Procedimento'); await p.click('.ribbon [data-cmd="topicos.recolher"]'); await espera(400);
  const oc = await p.$$eval('.dc-texto .dc-top-oculto', (l) => l.length), rec = await p.$eval('.dc-top.recolhido', (x) => x.textContent);
  await p.click('.ribbon [data-cmd="topicos.expandir"]'); await espera(300); const oc2 = await p.$$eval('.dc-texto .dc-top-oculto', (l) => l.length);
  await p.click('.ribbon [data-menu-faixa="mostrarNivelDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="topicos.mostrarNivel|1"]'); await espera(400);
  const vis = await p.$$eval('.dc-texto .dc-top:not(.dc-top-oculto)', (l) => l.map((x) => x.textContent));
  await p.click('.ribbon [data-menu-faixa="mostrarNivelDoc"]'); await espera(250); await p.click('.rb-lista [data-cmd="topicos.mostrarNivel|todos"]'); await espera(300);
  certo(oc === 8 && rec === 'Procedimento' && oc2 === 0 && vis.join() === 'Objetivo,Procedimento,Registros,Anexos', JSON.stringify({ oc, rec, oc2, vis }));
});

await caso('Título recolhido Mover para Baixo leva junto o que está embaixo dele; Mostrar Formatação do Texto desliga as letras do estilo', async () => {
  await noParagrafo('Registros'); await p.click('.ribbon [data-cmd="topicos.recolher"]'); await espera(300);
  await p.click('.ribbon [data-cmd="topicos.descer"]'); await espera(500);
  const ts = (await textos()).filter((t) => t.length < 14), corpoDepois = (await textos()).findIndex((t) => t.startsWith('Lote 123')) > (await textos()).indexOf('Anexos');
  await p.click('.ribbon [data-cmd="topicos.formatacao"]'); await espera(300);
  const fonte = await p.$eval('.dc-top-n1', (x) => getComputedStyle(x.querySelector('span') || x).fontSize), lig = await p.getAttribute('.ribbon [data-cmd="topicos.formatacao"]', 'aria-pressed').catch(() => null);
  await p.click('.ribbon [data-cmd="topicos.formatacao"]'); await p.keyboard.press('Control+z'); await espera(400);
  certo(ts.indexOf('Anexos') < ts.indexOf('Registros') && corpoDepois && fonte === '14.6667px', JSON.stringify({ ts, corpoDepois, fonte, lig }));
});

await caso('Fechar Modo de Estrutura de Tópicos volta ao Layout de Impressão (as folhas e os vãos)', async () => {
  await p.click('.ribbon [data-cmd="topicos.fechar"]'); await espera(800);
  const tem = !!(await p.$('.dc-texto .dc-top')), abas = await p.$$eval('nav.tabs .tab', (l) => l.map((x) => x.textContent.trim())), sombra = await p.$eval('.dc-folha', (f) => getComputedStyle(f).boxShadow);
  certo(!tem && !abas.includes('Estrutura de Tópicos') && sombra !== 'none', JSON.stringify({ tem, abas: abas.slice(0, 3), sombra }));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
