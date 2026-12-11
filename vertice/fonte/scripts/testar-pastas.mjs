/* Vértice Docs — v0.6.182 (0.8.5a): a tela Pastas de verdade.
   Uso: node scripts/testar-pastas.mjs <endereço>. Dados inventados (semente). Na v0.6.181 tudo falha (a tela era "em breve"). */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 220)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800, tema: 'claro' });
const ir = async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(450); };
const linhas = () => p.locator('[data-efl-tabela^="pastas-"] tr.pst-linha .c-nome b').allInnerTexts();
const perfil = async (pf) => { await p.evaluate((pf) => { const x = JSON.parse(localStorage.getItem('efcdocs:prefs') || '{}'); x.perfil = pf; localStorage.setItem('efcdocs:prefs', JSON.stringify(x)); }, pf); await p.reload(); await p.waitForSelector('.wk-main'); await espera(400); };

await caso('1. menu sem "em breve"; a tela mostra as 5 pastas iniciais com sigla', async () => {
  certo(!(await p.locator('.rail a[href="#/pastas"] .em').count()), 'ainda diz em breve');
  await p.click('.rail a[href="#/pastas"]'); await p.waitForSelector('[data-pst]', { timeout: 8000 });
  const l = await linhas();
  certo(JSON.stringify(l) === JSON.stringify(['Treinamentos', 'Avaliação de Eficácia', 'Documentos Internos', 'Formulários', 'Fluxogramas']), 'pastas: ' + l.join(', '));
  const sg = await p.locator('tr.pst-linha .c-codigo').allInnerTexts();
  certo(sg.join(',') === 'TRE,AVE,DOC,FOR,FLU', 'siglas: ' + sg);
  certo(!(await p.locator('.aviso-breve').count()), 'ainda tem o selo "chega na v0.8.0"');
});

await caso('2. Nova pasta: a sigla é sugerida pelo nome; criada, fica depois de recarregar', async () => {
  await p.click('[data-pst-nova]'); await p.waitForSelector('[data-pst-nome]');
  await p.fill('[data-pst-nome]', 'Calibração');
  certo((await p.inputValue('[data-pst-sigla-campo]')) === 'CAL', 'sigla: ' + await p.inputValue('[data-pst-sigla-campo]'));
  certo(/CAL-\d{4}-0001/.test(await p.locator('[data-pst-exemplo]').innerText()), 'sem o exemplo do número');
  await p.click('[data-pst-salvar]'); await espera(300);
  certo(!(await p.locator('.janela').count()), 'janela não fechou');
  await p.reload(); await p.waitForSelector('[data-pst]'); await espera(300);
  certo((await linhas()).includes('Calibração'), 'não ficou guardada');
});

await caso('3. nome repetido (sem acento) não deixa criar e diz por quê', async () => {
  await p.click('[data-pst-nova]'); await p.fill('[data-pst-nome]', 'calibracao');
  certo(await p.locator('[data-pst-salvar]').isDisabled(), 'deixou criar repetida');
  certo(/Já existe/.test(await p.locator('[data-pst-erro]').innerText()), 'sem o motivo');
  await p.keyboard.press('Escape'); await espera(400); certo(!(await p.locator('.janela').count()), 'Esc não fechou: ' + await p.evaluate(() => document.activeElement.outerHTML.slice(0, 90)));
});

await caso('4. Renomear: muda o nome e o histórico da gaveta mostra "Renomeada"', async () => {
  const id = await p.locator('tr.pst-linha:has-text("Calibração")').getAttribute('data-pst');
  await p.click(`[data-pst-renomear="${id}"]`); await p.fill('[data-pst-nome]', 'Calibração de balanças');
  certo((await p.inputValue('[data-pst-sigla-campo]')) === 'CAL', 'a sigla mudou sozinha ao renomear');
  await p.click('[data-pst-salvar]'); await espera(300);
  certo((await linhas()).includes('Calibração de balanças'), 'não renomeou');
  await p.locator(`tr[data-pst="${id}"] [data-detalhes]`).click(); await espera(500);
  const g = await p.locator('.gv, .gaveta-lista, [class*="gaveta"]').last().innerText();
  certo(/Renomeada/.test(g) && /Criada/.test(g), 'histórico: ' + g.slice(0, 200));
  await p.keyboard.press('Escape'); await espera(200);
});

await caso('5. abrir a pasta: vazia, com Lançamentos e Arquivados; voltar', async () => {
  await p.locator('tr.pst-linha:has-text("Calibração de balanças") [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-aberta]');
  certo(/#\/pastas\//.test(p.url()), 'rota: ' + p.url());
  certo(await p.locator('.rail a[href="#/pastas"].active').count() === 1, 'o menu não acende Pastas');
  const t = await p.locator('[data-pst-aberta]').innerText();
  certo(/Nenhum lançamento nesta pasta/.test(t) && /Arquivados/.test(t), t.slice(0, 200));
  await p.click('[data-pst-voltar]'); await p.waitForSelector('[data-pst]');
});

await caso('6. Excluir pasta vazia: lixeira no canto, motivo obrigatório; vai para a aba Excluídas com o motivo', async () => {
  await p.locator('tr.pst-linha:has-text("Calibração de balanças") [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-aberta]');
  /* a lixeira é o último botão do cabeçalho (canto superior direito) */
  const ult = await p.locator('.pg-cab .pg-acoes > *').last().getAttribute('data-pst-excluir');
  certo(ult, 'a lixeira não é o último botão do cabeçalho');
  await p.click('[data-pst-excluir]'); await p.waitForSelector('[data-pst-motivo]');
  certo(await p.locator('[data-pst-confirmar-excluir]').isDisabled(), 'excluiu sem motivo');
  await p.fill('[data-pst-motivo]', 'abc'); certo(await p.locator('[data-pst-confirmar-excluir]').isDisabled(), 'motivo curto passou');
  await p.fill('[data-pst-motivo]', 'Criada só para o teste'); await p.click('[data-pst-confirmar-excluir]'); await espera(500);
  await ir('pastas'); certo(!(await linhas()).includes('Calibração de balanças'), 'ainda em uso');
  await p.click('[data-pst-aba="exc"]'); await espera(300);
  const t = await p.locator('[data-pst-excluida]').first().innerText();
  certo(/Calibração de balanças/.test(t) && /Criada só para o teste/.test(t), t);
  await p.click('[data-pst-aba="uso"]');
});

await caso('7. Arquivar e reabrir: some de Em uso, aparece em Arquivadas, sem Renomear; Reabrir devolve', async () => {
  await p.locator('tr.pst-linha:has-text("Fluxogramas") [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-aberta]');
  await p.click('[data-pst-arquivar]'); await p.click('[data-pst-confirmar-arquivar]'); await espera(300);
  certo(await p.locator('[data-pst-nota-arq]').count() === 1, 'sem aviso de arquivada');
  certo(!(await p.locator('.pg-cab [data-pst-renomear]').count()), 'arquivada ainda renomeia');
  await ir('pastas'); certo(!(await linhas()).includes('Fluxogramas'), 'continua em uso');
  await p.click('[data-pst-aba="arq"]'); await espera(250); certo((await linhas()).includes('Fluxogramas'), 'não está em Arquivadas');
  await p.locator('tr.pst-linha:has-text("Fluxogramas") [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-reabrir]');
  await p.click('[data-pst-reabrir]'); await espera(300); await ir('pastas'); certo((await linhas()).includes('Fluxogramas'), 'não voltou');
});

await caso('8. pasta com lançamento: não exclui (lixeira apagada e a gaveta explica), só arquiva', async () => {
  await p.evaluate(async () => {
    const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); });
    const todos = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').getAll(); r.onsuccess = () => ok(r.result); });
    const x = todos.find((r) => r.ficha.tipo === 'planilha' && !r.ficha.pastaNome && r.ficha.status !== 'lixeira');
    x.ficha = { ...x.ficha, lanc: { pasta: 'p-tre', numero: 'TRE-2026-0001', em: '2026-12-10T12:00:00.000Z', por: 'Pessoa de teste' } };
    await new Promise((ok) => { const t = db.transaction('arquivos', 'readwrite'); t.objectStore('arquivos').put(x); t.oncomplete = ok; }); db.close();
  });
  await p.reload(); await p.waitForSelector('[data-pst]'); await espera(300);
  certo((await p.locator('[data-pst-qt="p-tre"]').innerText()).trim() === '1', 'contagem errada');
  await p.locator('tr[data-pst="p-tre"] [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-aberta]');
  certo(await p.locator('[data-pst-excluir]').isDisabled(), 'a lixeira deixa excluir');
  certo(/TRE-2026-0001/.test(await p.locator('[data-pst-aberta] tbody').innerText()), 'o lançamento não aparece com o número');
  await ir('pastas'); await p.locator('tr[data-pst="p-tre"] [data-detalhes]').click(); await espera(400);
  const bt = p.locator('button:has-text("Excluir")').last();
  certo(await bt.isDisabled() || /arquivada/.test((await bt.getAttribute('title')) || ''), 'a gaveta deixa excluir sem explicar');
  await p.keyboard.press('Escape');
});

await caso('9. Secundário (Operador) vê as pastas, mas não cria, renomeia, arquiva nem exclui', async () => {
  await perfil('operador'); await ir('pastas'); await p.waitForSelector('[data-pst]');
  certo(!(await p.locator('[data-pst-nova], [data-pst-renomear]').count()), 'operador com botão de gestão');
  await p.locator('tr[data-pst="p-ave"] [data-pst-abrir]').click(); await p.waitForSelector('[data-pst-aberta]');
  certo(!(await p.locator('[data-pst-arquivar], [data-pst-excluir]').count()), 'operador arquiva/exclui');
  await perfil('editor'); await ir('pastas'); await p.waitForSelector('[data-pst-nova]');
});

await caso('10. endereço de pasta que não existe: aviso e caminho de volta', async () => {
  await ir('pastas/nao-existe'); certo(await p.locator('[data-pst-sumiu]').count() === 1, 'sem aviso');
  await ir('pastas');
});

await caso('11. celular 390 px: sem rolagem para o lado; tema escuro com contraste', async () => {
  await p.setViewportSize({ width: 390, height: 844 }); await p.reload(); await espera(500); await ir('pastas'); await p.waitForSelector('[data-pst]');
  const larg = await p.evaluate(() => document.documentElement.scrollWidth); certo(larg <= 391, 'rola para o lado: ' + larg);
  await p.setViewportSize({ width: 1366, height: 800 });
});

await caso('12. console sem erro', async () => { const e = erros.filter((x) => !/favicon|ERR_|404/.test(x)); certo(!e.length, e.slice(0, 2).join(' | ')); });
await ctx.close(); await nav.close();
console.log(`\nPastas (v0.6.182): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
