/* v0.6.289: depois de imprimir (ou cancelar), o teclado volta para a tela: Esc fecha a janela e Ctrl+Z desfaz sem precisar clicar. Uso: PORTA=8794 node scripts/_rodar.mjs testar-teclado-imprimir */
import { comecar } from './ferramentas/base.mjs';
const { p, BASE, diz, passo, abrir, ir, valor, fim } = await comecar({ w: 1366, h: 800 }), w = (n) => p.waitForTimeout(n), foco = () => p.evaluate(() => document.activeElement.tagName + '.' + document.activeElement.className);
const cmd = async (n) => { await p.keyboard.press('Alt+q'); await p.locator('.paleta input').fill(n); await w(700); await p.keyboard.press('Enter'); await w(900); };
await passo('quadro', async () => {
  await p.goto(BASE + '#/inicio'); await w(1000); await cmd('Novo quadro de post-its'); await w(2000); await p.keyboard.press('Escape'); await cmd('Post-it'); await p.keyboard.type('nota'); await p.keyboard.press('Control+Enter'); await p.keyboard.press('Escape'); await w(600);
  await cmd('Configurar página'); await p.locator('.janela button', { hasText: /^Imprimir$/ }).click(); await w(3500); diz('quadro: o teclado não fica na moldura', !/IFRAME/.test(await foco()), await foco());
  await p.keyboard.press('Escape'); await w(500); diz('quadro: Esc fecha a janela', await p.locator('.janela').count() === 0); await p.keyboard.press('Control+z'); await w(700); diz('quadro: Ctrl+Z desfaz', await p.locator('.qd-area [data-item]').count() === 0);
});
await passo('planilha', async () => {
  await abrir('testes/amostras/amostra-retorno265.xlsx', '.pl-cv', 900); await ir('K3'); await p.keyboard.type('9'); await p.keyboard.press('Enter'); await w(400); await p.keyboard.press('Control+p'); await w(1500);
  await p.locator('[data-imprimir], .janela button, .imp-lado button', { hasText: /^Imprimir$/ }).first().click(); await w(4500); diz('planilha: o teclado não fica na moldura', !/IFRAME/.test(await foco()), await foco());
  await p.keyboard.press('Escape'); await w(700); await p.keyboard.press('Control+z'); await w(700); diz('planilha: Esc e Ctrl+Z valem', await valor('K3') === 'vazia', await valor('K3'));
});
await fim();
