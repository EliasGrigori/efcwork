/* Vértice Docs — v0.6.183 (0.8.5b): Lançar na pasta, Cancelar com motivo e Nova revisão (F044 a F049), na Planilha, no Documento e no Quadro.
   Uso: node scripts/testar-lancamentos.mjs <endereço>. Dados inventados (semente). Na v0.6.182 tudo falha (os comandos eram "em breve"). */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 220)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800, tema: 'claro' });
const ANO = new Date().getFullYear();
const ir = async (r) => { await p.evaluate((r) => { location.hash = '#/' + r; }, r); await espera(600); };
const abrir = async (id) => { await ir('arq/' + id); await p.waitForSelector('.wk-main'); await espera(900); };
const abaArquivo = async () => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await espera(250); };
const avisos = () => p.locator('.avisos, [role=status], .aviso').allInnerTexts().then((l) => l.join(' | '));
const perfil = async (pf) => { await p.evaluate((pf) => { const x = JSON.parse(localStorage.getItem('efcdocs:prefs') || '{}'); x.perfil = pf; localStorage.setItem('efcdocs:prefs', JSON.stringify(x)); }, pf); await p.reload(); await p.waitForSelector('.wk-main'); await espera(500); };
const lancarNa = async (pastaId) => {
  await abaArquivo(); const b = p.locator('[data-cmd="arquivo.lancar"]').first();
  certo(await b.isVisible(), 'Lançar na pasta não aparece na aba Arquivo (1366 px)'); certo(!(await b.isDisabled()), 'Lançar na pasta apagado: ' + await b.getAttribute('title'));
  await b.click(); await p.waitForSelector('[data-lc-pasta]'); await p.selectOption('[data-lc-pasta]', pastaId); await espera(150);
  const n = (await p.locator('[data-lc-numero]').innerText()).replace(/\s+/g, ' ');
  await p.click('[data-lc-confirmar]'); await espera(900); return n;
};

await caso('1. Planilha: Arquivo › Lançar na pasta dá o número TRE-ANO-0001 e a planilha vira registro só para ler', async () => {
  await abrir('dsem0008'); /* Treinamentos de 2026 */
  const n = await lancarNa('p-tre');
  certo(n.includes(`TRE-${ANO}-0001`), 'número: ' + n);
  certo(await p.locator('[data-lc-faixa="lancado"]').count() === 1, 'sem a faixa do registro');
  certo(/TRE-\d{4}-0001 · Treinamentos · lançado por/.test(await p.locator('[data-lc-faixa]').innerText()), 'selo sem número, pasta ou quem');
  await p.locator('.pl-cv').first().click({ position: { x: 160, y: 60 } }); await p.keyboard.type('9'); await espera(400);
  certo(/Registro lançado/.test(await p.locator('body').innerText()), 'digitar no registro não avisou');
  certo(await p.locator('.pl-leitura').count() === 1 && /Registro lançado/.test(await p.locator('.pl-leitura').innerText()), 'sem a marca "Registro lançado: só para ler"');
});

await caso('2. o registro some de Planilhas, aparece na pasta com número e situação; abrir de novo continua só para ler', async () => {
  await ir('planilha'); certo(!(await p.locator('tr[data-id="dsem0008"]').count()), 'continua nas Planilhas');
  await ir('pastas/p-tre'); await p.waitForSelector('[data-pst-aberta]');
  certo(await p.locator(`[data-lc="TRE-${ANO}-0001"]`).count() === 1, 'não está na pasta');
  certo((await p.locator(`[data-lc-sit="TRE-${ANO}-0001"]`).innerText()).trim() === 'Lançado', 'situação');
  await p.reload(); await abrir('dsem0008'); certo(await p.locator('[data-lc-faixa="lancado"]').count() === 1, 'reabriu editável');
});

await caso('3. registro não vai para a lixeira: botão apagado com o motivo', async () => {
  await abaArquivo(); const b = p.locator('[data-cmd="arquivo.lixeira"]').first();
  certo(await b.isDisabled(), 'lixeira ligada no registro'); certo(/registro lançado/i.test((await b.getAttribute('data-nota')) || ''), 'sem o motivo: ' + await b.getAttribute('data-nota'));
});

await caso('4. Nova revisão: cópia editável (Rev. 01); lançada, fica com o mesmo número e a anterior vira Obsoleta', async () => {
  await p.click('[data-lc-revisao]'); await espera(1200);
  const id = p.url().split('#/arq/')[1]; certo(id && id !== 'dsem0008', 'não abriu a cópia: ' + p.url());
  certo(!(await p.locator('[data-lc-faixa]').count()), 'a revisão abriu só para ler');
  const n = await lancarNa('p-tre');
  certo(n.includes(`TRE-${ANO}-0001`) && n.includes('Rev. 01'), 'número da revisão: ' + n);
  await ir('pastas/p-tre'); await p.waitForSelector('[data-pst-aberta]');
  certo(/Rev\. 01/.test(await p.locator('[data-pst-aberta] tbody').innerText()), 'a Rev. 01 não está em Lançamentos');
  await p.click('[data-pst-sub="arq"]'); await espera(300);
  certo(/Obsoleto/.test(await p.locator('[data-pst-aberta] tbody').innerText()), 'a anterior não ficou Obsoleta nos Arquivados');
  await p.click('[data-pst-sub="lanc"]');
});

await caso('5. Cancelar com motivo: motivo obrigatório; vai para Arquivados como Cancelado, com o motivo na gaveta', async () => {
  await p.locator('tr.lc-linha.lc-lancado .abre').first().click(); await espera(1000);
  await p.click('[data-lc-cancelar]'); await p.waitForSelector('[data-lc-motivo]');
  certo(await p.locator('[data-lc-confirmar-cancelar]').isDisabled(), 'cancelou sem motivo');
  await p.fill('[data-lc-motivo]', 'Lista lançada antes de todos assinarem'); await p.click('[data-lc-confirmar-cancelar]'); await espera(900);
  certo(await p.locator('[data-lc-faixa="cancelado"]').count() === 1, 'a faixa não mostra Cancelado');
  await ir('pastas/p-tre'); await p.click('[data-pst-sub="arq"]'); await espera(300);
  const linha = p.locator('tr.lc-linha.lc-cancelado'); certo(await linha.count() === 1, 'o cancelado não está nos Arquivados');
  await linha.locator('[data-detalhes]').click(); await espera(500);
  certo(/Lista lançada antes de todos assinarem/.test(await p.locator('body').innerText()), 'o motivo não aparece na gaveta');
  await p.keyboard.press('Escape');
});

await caso('6. Documento interno (modelo do Cwork): lançar faz uma cópia; o modelo continua em Documentos internos', async () => {
  await abrir('dsem0028'); /* FOR-021 Registro de inspeção */
  const n = await lancarNa('p-for'); certo(n.includes(`FOR-${ANO}-0001`), n);
  certo(!(await p.locator('[data-lc-faixa]').count()), 'o modelo ficou só para ler');
  await ir('internos'); await p.click('[data-int-sub="Formulários"]'); await espera(300); certo(/Registro de inspeção/.test(await p.locator('.pagina').innerText()), 'o modelo saiu dos Documentos internos');
  await ir('pastas/p-for'); await p.waitForSelector('[data-pst-aberta]'); certo(await p.locator(`[data-lc="FOR-${ANO}-0001"]`).count() === 1, 'a cópia não está na pasta');
});

await caso('7. Documento (F045): lançado, o texto não aceita digitação', async () => {
  await abrir('dsem0017'); /* Ata da reunião de segurança */
  const n = await lancarNa('p-ave'); certo(n.includes(`AVE-${ANO}-0001`), n);
  const ed = await p.evaluate(() => { const e = document.querySelector('.ProseMirror'); return e ? e.getAttribute('contenteditable') : 'sem editor'; });
  certo(ed === 'false', 'contenteditable: ' + ed);
});

await caso('8. Quadro (F046): lançado, fica "Registro lançado: só para ler"', async () => {
  await abrir('dsem0024'); /* Mapa de riscos */
  const n = await lancarNa('p-flu'); certo(n.includes(`FLU-${ANO}-0001`), n);
  certo(/Registro lançado/.test(await p.locator('.qd-modo.leitura').innerText()), 'quadro sem a marca de leitura');
});

await caso('9. Secundário (Operador) lança, mas não cancela; Visitante (Leitor) nem lança', async () => {
  await perfil('operador'); await abrir('dsem0017');
  certo(await p.locator('[data-lc-faixa]').count() === 1 && !(await p.locator('[data-lc-cancelar]').count()), 'operador com Cancelar');
  await abrir('dsem0002'); await abaArquivo(); certo(!(await p.locator('[data-cmd="arquivo.lancar"]').first().isDisabled()), 'operador não lança');
  await perfil('leitor'); await abrir('dsem0002'); await abaArquivo(); certo(await p.locator('[data-cmd="arquivo.lancar"]').first().isDisabled(), 'leitor lança');
  await perfil('admin');
});

await caso('10. pasta arquivada não aparece na escolha da janela Lançar', async () => {
  await ir('pastas/p-doc'); await p.click('[data-pst-arquivar]'); await p.click('[data-pst-confirmar-arquivar]'); await espera(300);
  await abrir('dsem0003'); await abaArquivo(); await p.click('[data-cmd="arquivo.lancar"]'); await p.waitForSelector('[data-lc-pasta]');
  const op = await p.locator('[data-lc-pasta] option').allInnerTexts(); await p.keyboard.press('Escape');
  certo(!op.some((o) => /Documentos Internos/.test(o)), 'opções: ' + op.join(', '));
  await ir('pastas/p-doc'); await p.click('[data-pst-reabrir]'); await espera(300);
});

await caso('11. coluna Ano e mês (subpastas por ano e mês) com o filtro do cabeçalho', async () => {
  await ir('pastas/p-tre'); await p.waitForSelector('[data-pst-aberta]'); await p.click('[data-pst-sub="arq"]'); await espera(300);
  const mes = await p.locator('tr.lc-linha .c-mes').first().innerText();
  certo(new RegExp(`de ${ANO}$`).test(mes.trim()), 'mês: ' + mes);
  certo(await p.locator('th[data-col="mes"].col-th').count() === 1, 'coluna sem menu de filtro');
});

await caso('12. console sem erro', async () => { const e = erros.filter((x) => !/favicon|ERR_|404/.test(x)); certo(!e.length, e.slice(0, 2).join(' | ')); });
void avisos;
await ctx.close(); await nav.close();
console.log(`\nLançamentos (v0.6.183): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
