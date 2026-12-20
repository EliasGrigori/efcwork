/* Vértice Docs v0.6.208 (0.8.13b): Macros e Personalizar Teclado, como no Word (W340, W341, W521). Grava comandos e o texto digitado,
   para pelo quadradinho da barra de baixo, roda pela janela Macros e pelo atalho dado na gravação; Personalizar Teclado dá, mostra,
   tira e redefine atalhos. Tudo fica no aparelho (vale depois de abrir de novo). Dados inventados.
   Uso: node scripts/testar-macros-teclado-doc.mjs <endereço>. Na v0.6.207 falha. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1600, height: 900 }, reducedMotion: 'reduce' });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = async (n) => { await p.click(`.tabs .tab:has-text("${n}")`); await espera(300); };
const pars = () => p.$$eval('.dc-texto .dc-p', (l) => l.map((x) => x.textContent));
const menuMacros = async (id) => { await aba('Exibir'); await p.click('.ribbon [data-menu-faixa="macrosDoc"]'); await p.waitForSelector('.rb-lista'); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(400); };
const abrir = async () => { await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600); await p.click('.dc-texto'); };
await abrir();

await caso('Exibir tem o grupo Macros com Exibir Macros e Gravar Macro…', async () => {
  await aba('Exibir'); await p.click('.ribbon [data-menu-faixa="macrosDoc"]'); await p.waitForSelector('.rb-lista');
  const l = await p.$$eval('.rb-lista [data-cmd]', (x) => x.map((b) => b.textContent.trim()));
  certo(l.join('|') === 'Exibir Macros|Gravar Macro…', l.join('|')); await p.keyboard.press('Escape');
});
await caso('Gravar Macro: nome Macro1, tecla Ctrl+Alt+M (sem dona), e a barra de baixo mostra "Gravando: Macro1"', async () => {
  await menuMacros('exibir.gravarMacro'); await p.waitForSelector('[data-janela-gravar-macro]');
  certo(await p.inputValue('[data-campo="nomeMacro"]') === 'Macro1', 'nome');
  await p.click('[data-campo="novaTecla"]'); await p.keyboard.press('Control+Alt+KeyM');
  certo(await p.inputValue('[data-campo="novaTecla"]') === 'Ctrl+Alt+M', await p.inputValue('[data-campo="novaTecla"]'));
  certo((await p.textContent('[data-tecla-atual]')).includes('[sem atribuição]'), await p.textContent('[data-tecla-atual]'));
  await p.click('[data-janela-ok]'); await espera(400);
  certo((await p.textContent('[data-macro-parar]')).includes('Gravando: Macro1'), await p.textContent('[data-macro-parar]'));
});
await caso('Gravando: o texto digitado, o Enter e o Negrito da faixa entram; parar pelo quadradinho guarda a macro', async () => {
  await p.click('.dc-texto'); await p.keyboard.type('Talhão 4 conferido'); await p.keyboard.press('Enter');
  await aba('Página Inicial'); await p.click('.ribbon [data-cmd="formatar.negrito"]'); await p.click('.dc-texto .dc-p >> nth=1'); await p.keyboard.type('ok');
  await p.click('[data-macro-parar]'); await espera(400);
  certo(await p.locator('[data-macro-parar]').count() === 0, 'parou');
  const m = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-macros-docx'))[0]);
  certo(m.nome === 'Macro1' && m.passos.some((x) => x.t === 'cmd' && x.id === 'formatar.negrito') && m.passos.some((x) => x.t === 'tecla' && x.key === 'Enter') && m.passos.some((x) => x.t === 'txt' && x.s === 'Talhão 4 conferido'), JSON.stringify(m.passos));
  return m.passos.length + ' passos';
});
await caso('Janela Macros: a lista com o resumo; Executar repete tudo (o "ok" sai em negrito)', async () => {
  await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await menuMacros('exibir.macros'); await p.waitForSelector('[data-janela-macros]');
  certo((await p.textContent('[data-macro="Macro1"]')).includes('Ctrl+Alt+M'), await p.textContent('[data-macro="Macro1"]'));
  await p.click('[data-macro-executar]'); await espera(800);
  const t = await pars(); certo(t.filter((x) => x.includes('Talhão 4 conferido')).length === 2, t.join(' / '));
  const neg = await p.$$eval('.dc-texto .dc-p', (l) => l.filter((x) => x.textContent === 'ok' && [...x.querySelectorAll('*')].some((e) => Number(getComputedStyle(e).fontWeight) >= 600)).length); certo(neg >= 1, 'o ok repetido sai em negrito: ' + neg);
});
await caso('O atalho Ctrl+Alt+M roda a macro', async () => {
  await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+Alt+KeyM'); await espera(800);
  const t = await pars(); certo(t.filter((x) => x.includes('Talhão 4 conferido')).length === 3, t.join(' / '));
});
await caso('Renomear e Excluir (lixeira no canto) na janela Macros', async () => {
  await menuMacros('exibir.macros'); await p.fill('[data-campo="renomear"]', 'Conferencia'); await p.click('[data-macro-renomear]'); await espera(200);
  certo(await p.locator('[data-macro="Conferencia"]').count() === 1, 'renomeou');
  const a = await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-atalhos-docx'))); certo(a['Ctrl+Alt+M'] === 'macro:Conferencia', JSON.stringify(a));
  await p.click('[data-macro-excluir]'); await espera(200);
  certo(await p.locator('[data-macro]').count() === 0, 'excluiu');
  certo(!(await p.evaluate(() => JSON.parse(localStorage.getItem('vertice-atalhos-docx'))))['Ctrl+Alt+M'], 'o atalho saiu junto');
  await p.keyboard.press('Escape');
});
await caso('Personalizar Teclado (Arquivo › Opções): Centralizar com Ctrl+E de fábrica; Atribuir Ctrl+Shift+J', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="ferramentas.personalizarTeclado"]'); await p.waitForSelector('[data-janela-teclado]');
  await p.fill('[data-campo="buscaComando"]', 'centralizar'); await p.click('[data-alvo="cmd:formatar.centro"]');
  certo(await p.locator('[data-teclas-atuais] [data-tecla="Ctrl+E"]').count() === 1, 'Ctrl+E de fábrica');
  await p.click('[data-campo="novaTecla"]'); await p.keyboard.press('Control+KeyN');
  certo((await p.textContent('[data-tecla-atual]')).includes('Negrito'), 'Ctrl+N é do Negrito: ' + await p.textContent('[data-tecla-atual]'));
  await p.click('[data-campo="novaTecla"]'); await p.keyboard.press('Control+Shift+KeyJ');
  await p.click('[data-teclado-atribuir]'); await espera(200);
  certo(await p.locator('[data-teclas-atuais] [data-tecla="Ctrl+Shift+J"]').count() === 1, 'atribuída');
  await p.click('[data-janela-ok]'); await espera(300);
});
await caso('Ctrl+Shift+J centraliza o parágrafo; depois de abrir de novo o atalho continua', async () => {
  await p.click('.dc-texto .dc-p >> nth=0'); await p.keyboard.press('Control+Shift+KeyJ'); await espera(300);
  certo(await p.$eval('.dc-texto .dc-p', (x) => getComputedStyle(x).textAlign) === 'center', 'centro');
  await abrir(); await p.keyboard.type('Relatório'); await p.keyboard.press('Control+Shift+KeyJ'); await espera(300);
  certo(await p.$eval('.dc-texto .dc-p', (x) => getComputedStyle(x).textAlign) === 'center', 'centro depois de abrir de novo');
});
await caso('Remover tira a tecla de fábrica (Ctrl+E não centraliza mais); Redefinir Tudo volta tudo', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="ferramentas.personalizarTeclado"]'); await p.fill('[data-campo="buscaComando"]', 'centralizar'); await p.click('[data-alvo="cmd:formatar.centro"]');
  await p.click('[data-tecla="Ctrl+E"]'); await p.click('[data-teclado-remover]'); await p.click('[data-janela-ok]'); await espera(300);
  await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Sem centro'); await aba('Página Inicial'); await p.click('.ribbon [data-cmd="formatar.esquerda"]'); await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('Control+KeyE'); await espera(300);
  const al = await p.$$eval('.dc-texto .dc-p', (l) => getComputedStyle(l[l.length - 1]).textAlign); certo(al !== 'center', 'Ctrl+E tirado: ' + al);
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="ferramentas.personalizarTeclado"]'); await p.click('[data-teclado-redefinir]'); await p.click('[data-janela-ok]'); await espera(300);
  await p.click('.dc-texto .dc-p >> nth=-1'); await p.keyboard.press('Control+KeyE'); await espera(300);
  const al2 = await p.$$eval('.dc-texto .dc-p', (l) => getComputedStyle(l[l.length - 1]).textAlign); certo(al2 === 'center', 'Ctrl+E voltou: ' + al2);
  certo(await p.evaluate(() => localStorage.getItem('vertice-atalhos-docx')) === '{}', 'sem atalhos da pessoa');
});
await caso('sem erro na página', async () => { certo(erros.length === 0, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
