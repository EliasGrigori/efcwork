/* Vértice Docs v0.6.296: Comparar com uma versão mostra o que mudou dentro das tabelas (valor trocado, linha nova, linha que saiu); Aceitar tudo dá o
   de agora e Rejeitar tudo dá o de antes. E a imagem apagada volta ao restaurar a versão. Dados inventados. CEL=1: celular. */
import { comecar } from './ferramentas/base.mjs';
const { CEL, p, diz, passo, abrir, comando, foto, fim } = await comecar(), w = (n) => p.waitForTimeout(n);
const tab = () => p.locator('.dc-texto table').first().evaluate((t) => [...t.rows].map((r) => [...r.cells].map((c) => c.innerText.replace(/[\u200b\n]/g, '').trim()).join('|'))), imgs = () => p.locator('.dc-texto .dc-img-sel').count();
const cel = async (l, c) => { await p.locator('.dc-texto table').first().locator('tr').nth(l).locator('td').nth(c).locator('.dc-p').last().click(); await w(150); await p.keyboard.press('End'); };
let antes = null, depois = null;
await passo('mudar', async () => {
  await abrir('testes/amostras/doc-rico-teste.docx', '.dc-texto .dc-p', 2000); antes = await tab(); await comando('Histórico de Versões'); await p.locator('[data-ver-salvar]').click(); await w(500); await comando('Histórico de Versões'); await w(300);
  await cel(1, 1); await p.keyboard.type(' trocado'); await cel(0, 0); await comando('Inserir Abaixo'); await w(400); await cel(1, 0); await p.keyboard.type('Linha nova'); if (!CEL) { const n = (await tab()).length; await cel(n - 1, 0); await p.click('.tab:has-text("Layout da Tabela")'); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.excluir|linhas"]'); await w(400); }
  await p.locator('.dc-texto .dc-img-sel').first().scrollIntoViewIfNeeded(); await p.locator('.dc-texto .dc-img-sel').first().click(); await w(300); await p.keyboard.press('Delete'); await w(1200); depois = await tab(); diz('a tabela mudou e a imagem saiu', depois.join() !== antes.join() && await imgs() === 0, JSON.stringify([antes, depois]));
});
await passo('comparar', async () => {
  await comando('Histórico de Versões'); await w(500); await p.locator('[data-ver-comparar]').last().click(); await w(2500); await p.waitForSelector('.dc-texto table'); await w(1200); await p.locator('.dc-texto table').first().scrollIntoViewIfNeeded(); await foto('1-comparado');
  const t = p.locator('.dc-texto table').first(), m = await t.evaluate((e) => [...e.querySelectorAll('*')].filter((x) => /line-through|underline/.test(getComputedStyle(x).textDecorationLine) && !x.children.length).map((x) => x.innerText)); diz('o valor trocado, a linha nova e a que saiu aparecem marcados na tabela', m.some((x) => /trocado/.test(x)) && m.some((x) => /Linha nova/.test(x)) && m.length >= (CEL ? 2 : 3) && (await tab()).length === antes.length + 1, JSON.stringify(m)); });
await passo('aceitar e rejeitar', async () => {
  await comando('Aceitar Todas as Alterações', 'revisao.aceitarTodas'); await w(700); diz('Aceitar tudo: a tabela de agora, sem a linha que saiu', (await tab()).join('/') === depois.join('/'), JSON.stringify(await tab())); await foto('2-aceito');
  await p.locator('.dc-texto').first().evaluate((e) => e.focus()); await p.keyboard.press('Control+z'); await w(600); diz('um Desfazer devolve as marcas', (await tab()).length === antes.length + 1); await comando('Rejeitar Todas as Alterações', 'revisao.rejeitarTodas'); await w(700); diz('Rejeitar tudo: a tabela de antes', (await tab()).join('/') === antes.join('/'), JSON.stringify(await tab()));
});
await passo('imagem volta', async () => {
  await abrir('testes/amostras/doc-rico-teste.docx', '.dc-texto .dc-p', 2000); await comando('Histórico de Versões'); await p.locator('[data-ver-salvar]').click(); await w(500); await comando('Histórico de Versões'); await p.locator('.dc-texto .dc-img-sel').first().click(); await w(300); await p.keyboard.press('Delete'); await w(1500);
  await p.reload(); await p.waitForSelector('.dc-texto .dc-p'); await w(1800); const n = await imgs(); await comando('Histórico de Versões'); await w(400); await p.locator('[data-ver-restaurar]').last().click(); await w(1500); diz('a imagem apagada depois da versão volta ao restaurar', n === 0 && await imgs() === 1 && await p.locator('.dc-texto .dc-img-sel img:not(.ProseMirror-separator)').first().evaluate((i) => i.naturalWidth > 0));
});
await fim();
