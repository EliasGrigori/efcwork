/* v0.6.334: Exibir › Dividir (duas vistas da mesma aba). Uso: node scripts/_rodar.mjs testar-dividir (e -cel) */
import { comecar } from './ferramentas/base.mjs';
const { p, diz, passo, abrir, comando, ir, valor, foto, fim, CEL } = await comecar(), w = (n) => p.waitForTimeout(n); await abrir('testes/amostras/amostra-dividir.xlsx', '.pl-cv', 1000);
const nome = () => p.locator('.pl-nome input, input.pl-nome').first().inputValue(), caixa = (s) => p.locator(s).boundingBox(), toca = async (s, x, y) => { const b = await caixa(s); if (CEL) await p.touchscreen.tap(b.x + x, b.y + y); else await p.mouse.click(b.x + x, b.y + y); await w(300); }, rola = (s, y, x = 0) => p.locator(s).evaluate((e, [x, y]) => { e.scrollTop = y; e.scrollLeft = x; }, [x, y]);
await passo('em cima e embaixo', async () => {
  await ir('A3'); await comando('Dividir'); await w(700); diz('aparece a segunda vista', await p.locator('[data-pl-div="cima"]').count() === 1); await rola('.pl-rol', 4000); await w(400); await foto('dividir'); diz('cada uma com a rolagem dela', await p.locator('.pl-div-rol').evaluate((e) => e.scrollTop) === 0 && await p.locator('.pl-rol').evaluate((e) => e.scrollTop) > 2000); diz('o gráfico também aparece em cima', await p.locator('.pl-div-figs img').count() === 1 || CEL);
  await toca('.pl-div-cv', 60, 50); const a = await nome(); diz('clicar na de cima escolhe a célula', /^A[23]$/.test(a), a); diz('e a de baixo não sai do lugar', await p.locator('.pl-rol').evaluate((e) => e.scrollTop) > 2000); const s0 = await p.locator('.pl-div-rol').evaluate((e) => e.scrollHeight - e.clientHeight); diz('a de cima rola até o fim', s0 > 2000, s0); await rola('.pl-div-rol', 600); await w(300); await toca('.pl-div-cv', 60, 50); const b = await nome(); diz('rolada, o clique acerta a linha', +b.slice(1) > 25, b);
});
if (!CEL) await passo('apontar numa conta pela outra vista', async () => {
  await rola('.pl-div-rol', 0); await ir('G210'); await w(300); await p.keyboard.type('='); await w(200); await toca('.pl-div-cv', 140, 54); await p.keyboard.press('Enter'); await w(300); const v = await valor('G210'); diz('a referência entra na conta', /^\D*[1-3]$/.test(String(v).trim()), v);
});
await passo('a divisória', async () => {
  const b = await caixa('[data-pl-divisor]'), h0 = (await caixa('.pl-div-v')).height; if (!CEL) { await p.mouse.move(b.x + b.width / 2, b.y + 3); await p.mouse.down(); await p.mouse.move(b.x + b.width / 2, b.y - 60, { steps: 4 }); await p.mouse.up(); await w(300); const h1 = (await caixa('.pl-div-v')).height; diz('arrastar muda o tamanho', Math.abs(h0 - h1 - 63) < 6, `${h0} ${h1}`); }
  await p.locator('[data-pl-divisor]').focus(); await p.keyboard.press('ArrowDown'); await w(200); diz('pelo teclado também', (await caixa('.pl-div-v')).height !== h0 || CEL); await p.locator('[data-pl-divisor]').dblclick(); await w(300); diz('dois cliques tiram', await p.locator('.pl-div').count() === 0); const r = await caixa('.pl-area'); diz('a grade volta a ocupar tudo', r.height > h0 * 1.6, `${r.height} ${h0}`);
});
await passo('lado a lado', async () => {
  await ir('C1'); await comando('Dividir'); await w(700); diz('na linha 1, divide ao lado', await p.locator('[data-pl-div="lado"]').count() === 1); await rola('.pl-rol', 1500); await w(400); await foto('dividir-lado'); await toca('.pl-div-cv', 60, 60); const a = await nome(); diz('as linhas andam juntas', /^A(6|7|8)\d$|^A\d\d$/.test(a) && +a.slice(1) > 50, a); await comando('Dividir'); await w(400); diz('o botão tira a divisão', await p.locator('.pl-div').count() === 0); diz('sem sobra na margem', (await p.locator('.pl-area').evaluate((e) => getComputedStyle(e).marginLeft)) === '0px');
});
await fim();
