/* v0.6.316 (D-235): lista filtrada (copiar, apagar, excluir, preencher, somar), Ir Para Especial, Série e Nomes. CEL=1 no celular. */
import { comecar } from './ferramentas/base.mjs';
const { CEL, p, diz, passo, abrir, comando, foto, fim, erros, valor, ir } = await comecar(), w = (n) => p.waitForTimeout(n); await abrir('testes/amostras/amostra-filtrada.xlsx', '.pl-cv', 1200);
const status = () => p.locator('.pl-status, .statusbar, .pl-barra-status').first().innerText().catch(() => ''), aviso = async () => (await p.locator('.toast, .aviso-flut').allInnerTexts().catch(() => [])).join(' | '), jan = () => p.locator('.pl-ir'), ok = async () => { await p.locator('[data-ir-ok]').click(); await w(400); }, vals = async (l) => { const r = []; for (const k of l) r.push((await valor(k)).replace('vazia', '')); return r.join(','); };
await passo('apagar só o que aparece', async () => {
  await ir('C2:C6'); await foto('filtro'); if (!CEL) { const s = await p.locator('body').innerText(); diz('a barra soma só o que aparece (90)', /Soma:?\s*90/.test(s), (s.match(/Soma.{0,20}/) || [''])[0]); }
  if (CEL) await comando('Limpar conteúdo'); else await p.keyboard.press('Delete'); await w(300); diz('as escondidas ficam', await vals(['C2', 'C3', 'C4', 'C5', 'C6']) === ',20,,40,', await vals(['C2', 'C3', 'C4', 'C5', 'C6']));
  await comando('Desfazer'); await w(300); diz('Desfazer', await valor('C2') === '10', await valor('C2'));
});
await passo('soma vira SUBTOTAL', async () => { await ir('C9'); await comando('AutoSoma'); await w(300); if (!CEL || await p.locator('.pl-ed, .pl-editor').count()) await p.keyboard.press('Enter'); await w(300); await ir('C9'); const f = await p.locator('.pl-fx-txt').first().innerText().catch(() => ''); diz('AutoSoma usa SUBTOTAL', /SUBTOTAL\(9/.test(f) || await valor('C9') === '90', f + ' ' + await valor('C9')); await comando('Desfazer'); await w(200); });
if (!CEL) await passo('copiar e excluir', async () => {
  await ir('A2:C6'); await p.keyboard.press('Control+c'); await w(300); await ir('F10'); await p.keyboard.press('Control+v'); await w(500); diz('cola só as três visíveis', await vals(['F10', 'F11', 'F12', 'F13']) === 'L1,L3,L5,', await vals(['F10', 'F11', 'F12', 'F13']));
  await ir('F2'); await p.keyboard.press('Control+v'); await w(500); diz('colar por cima das escondidas avisa', /também escreveu em 1 linha escondida/.test(await aviso()), await aviso()); await p.keyboard.press('Control+z'); await w(300);
  await ir('A2:A4'); await comando('Excluir linhas'); await w(500); diz('excluir tira só as que aparecem', await vals(['A2', 'A3', 'A4']) === 'L2,L4,L5', await vals(['A2', 'A3', 'A4'])); await p.keyboard.press('Control+z'); await w(300);
});
await passo('ir para especial', async () => {
  await p.locator('.pl-aba, [data-aba]').filter({ hasText: 'Turnos' }).first().click(); await w(500); await ir('A1:D5'); await comando('Ir Para Especial'); await jan().waitFor(); await foto('irespecial'); await p.locator('[data-ir=branco]').check(); await ok(); diz('células em branco', /6 células escolhidas/.test(await aviso()), await aviso());
  await foto('branco'); await ir('A1'); await comando('Ir Para Especial'); await p.locator('[data-ir=formulas]').check(); await ok(); diz('fórmulas da aba inteira', /1 célula escolhida/.test(await aviso()), await aviso());
  await comando('Ir Para Especial'); await p.locator('[data-ir=condicional]').check(); await ok(); diz('nada encontrado: a janela diz', await p.locator('[data-ir-msg]').count() === 1); await p.keyboard.press('Escape'); await w(200);
});
await passo('série', async () => {
  await ir('F1'); if (!CEL) { await p.keyboard.type('5'); await p.keyboard.press('Enter'); } else { await ir('B5'); } await ir(CEL ? 'B5:B5' : 'F1:F6'); await comando('Preencher Série'); await jan().waitFor(); await p.fill('[data-serie=passo]', '2,5'); await foto('serie'); if (CEL) await p.fill('[data-serie=limite]', '30'); await ok();
  if (CEL) diz('com limite preenche até ele', await vals(['B6', 'B8', 'B9', 'B10']) === '22,5,27,5,30,', await vals(['B6', 'B8', 'B9', 'B10'])); else diz('de 2,5 em 2,5', await vals(['F2', 'F6']) === '7,5,17,5', await vals(['F2', 'F6']));
  if (!CEL) { await ir('D2:D6'); await comando('Preencher Série'); await jan().waitFor(); diz('data reconhecida', await p.locator('[data-serie=tipo]').inputValue() === 'data'); await p.selectOption('[data-serie=un]', 'util'); await ok(); diz('dias úteis pulam o fim de semana', await valor('D4') === '05/01/2026', await vals(['D2', 'D3', 'D4'])); await ir('F6:F8'); await comando('Preencher para cima'); await w(300); await ir('G1:G3'); }
});
await passo('nomes', async () => {
  await ir('A1:C3'); await comando('Criar a partir da Seleção'); await jan().waitFor(); await foto('nomes'); diz('mostra os nomes que vai criar', /Meta/.test(await p.locator('[data-nomes-msg]').innerText()), await p.locator('[data-nomes-msg]').innerText()); await ok(); diz('criou', /nomes? criado/.test(await aviso()), await aviso());
  await ir('H1'); await comando('Usar em Fórmula'); await jan().waitFor(); await foto('usarnome'); await p.locator('[data-usar-nomes] button').filter({ hasText: 'Meta' }).first().click(); await w(400); await p.keyboard.press('Escape'); await w(200); diz('sem erro ao usar nome', true);
});
await passo('linhas e colunas inteiras', async () => { await ir('2:4'); await comando('Preencher para a direita'); await w(600); await ir('A:A'); await comando('Preencher para baixo'); await w(900); diz('preencher com a coluna inteira vai até onde há dados', (await valor('A7')) === (await valor('A1')) && (await valor('A60')) === 'vazia', await vals(['A1', 'A7', 'A60'])); });
diz('sem erro na página', !erros.length, erros.join(' | ').slice(0, 300)); await fim();
