/* v0.6.287 (L-201): digitar sem nenhuma pausa com o processador 6 vezes mais lento não perde letra nem para o React (erro 185). Mede também
   quantos desenhos ficam na fila depois de cada letra (tem de ser perto de zero). CEL=1 no celular. Uso: PORTA=8794 node scripts/_rodar.mjs testar-digitar-lento */
import { comecar } from './ferramentas/base.mjs';
const { p, BASE, ctx, diz, passo, abrir, ir, valor, fim } = await comecar({ w: 1280, h: 800 }), w = (n) => p.waitForTimeout(n);
await p.addInitScript(() => { window.__L = []; window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = { renderers: new Map(), supportsFiber: true, inject() { return 1; }, onScheduleFiberRoot() {}, onCommitFiberUnmount() {}, onCommitFiberRoot(id, r) { window.__L.push(r.pendingLanes & 42 ? 1 : 0); }, onPostCommitFiberRoot(id, r) { window.__L.push(r.pendingLanes & 42 ? 'p' : 0); } }; });
await p.reload(); await w(1500); await abrir('testes/amostras/amostra-retorno265.xlsx', '.pl-cv', 900);
const cd = await ctx.newCDPSession(p); await cd.send('Emulation.setCPUThrottlingRate', { rate: 6 });
const T = 'texto inventado bem comprido para digitar sem parar nenhuma vez e ver se alguma letra se perde no caminho 12345', F = '=SE(SOMA(A1:A9;B1:B9)>10;"certo certo certo";"errado errado")&"fim do texto comprido inventado para digitar"';
const mede = async (n, texto, lido) => { await p.evaluate(() => { window.__L = []; }); await p.keyboard.type(texto); const L = await p.evaluate(() => window.__L), t = (await lido()).replace(/\u00a0/g, ' ').trim(); diz(n + ': nenhuma letra se perde', t.toLowerCase() === texto.toLowerCase(), t); const s = L.filter((x) => x === 'p').length; diz(n + ': nada fica na fila a cada letra', s <= 12, s + ' de ' + texto.length); };
const ativo = () => p.evaluate(() => document.activeElement.value ?? document.activeElement.innerText);
await passo('fórmula', async () => { await ir('E3'); await w(400); await mede('fórmula na célula', F, ativo); await p.keyboard.press('Enter'); await w(500); diz('a fórmula entra inteira', /certo certo certo.*inventado para digitar/.test(await valor('E3')), await valor('E3')); });
await passo('texto', async () => { await ir('E4'); await w(400); await mede('texto na célula', T, ativo); await p.keyboard.press('Enter'); await w(300); });
await passo('busca', async () => { await p.keyboard.press('Alt+q'); await w(600); await mede('busca', T, ativo); await p.keyboard.press('Escape'); await w(300); });
const novo = async (n) => { await p.goto(BASE + '#/inicio'); await w(1200); await p.keyboard.press('Alt+q'); await p.locator('.paleta input').fill(n); await w(800); await p.keyboard.press('Enter'); await w(3500); };
await passo('documento', async () => { await novo('Novo documento'); await p.locator('.ProseMirror').click(); await w(500); await mede('documento', T, () => p.evaluate(() => document.querySelector('.ProseMirror').innerText)); });
await passo('post-it', async () => { await novo('Novo quadro de post-its'); await p.keyboard.press('Escape'); await p.keyboard.press('Alt+q'); await p.locator('.paleta input').fill('Post-it'); await w(700); await p.keyboard.press('Enter'); await w(1500); await mede('post-it', T, ativo); });
await cd.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await fim();
