/* v0.6.275 (0.8.71): no Kanban, o dedo rola a coluna como antes; segurar o post-it um instante e arrastar leva para outra coluna; a alça continua valendo.
   Computador com tela de toque, e CEL=1 no celular. Uso: node scripts/_rodar.mjs testar-toque-kanban */
import { comecar } from './ferramentas/base.mjs';
const { CEL, BASE, p, diz, passo, foto, dedo, fim } = await comecar({ toque: true }), w = (n) => p.waitForTimeout(n);
await p.goto(BASE + '#/postits'); await w(700); await p.click('[data-novo=postits]'); await p.waitForSelector('.qd-vazio'); await w(400);
await p.locator('button', { hasText: 'Kanban' }).first().click(); await p.waitForSelector('.kb-col'); await w(400);
for (let i = 1; i <= 9; i++) { await p.locator('.kb-col').first().locator('[data-novo-na-coluna], .kb-novo, .kb-mais, button[aria-label*="ovo"]').first().click(); await w(150); await p.keyboard.type(`Cartão ${i} inventado, com duas linhas de texto para ocupar lugar`); await p.keyboard.press('Escape'); await w(120); }
const onde = (t) => p.evaluate((x) => { const c = [...document.querySelectorAll('.kb-card')].find((e) => e.innerText.includes(x)); return c ? [...document.querySelectorAll('.kb-col')].indexOf(c.closest('.kb-col')) : -1; }, t), caixa = async (t) => p.locator('.kb-card', { hasText: t }).first().boundingBox();
await foto('kb-antes');
const rolagem = () => p.evaluate(() => [...document.querySelectorAll('.kb, .kb-lista, .kb-col, .area, main')].reduce((a, e) => a + e.scrollTop, 0));
await passo('rolar', async () => { const c = await caixa('Cartão 4'), y0 = await rolagem(); await dedo.arrastar(c.x + 60, c.y + 40, 0, -160); const y1 = await rolagem(); diz('passar o dedo no post-it rola a tela', y1 > y0 + 40, `${y0} ${y1}`); diz('e não tira o post-it da coluna', await onde('Cartão 4') === 0); await p.evaluate(() => document.querySelectorAll('.kb, .kb-lista').forEach((e) => { e.scrollTop = 0; })); await w(300); });
await passo('segurar', async () => {
  const c = await caixa('Cartão 2'), d = await p.locator('.kb-col').nth(1).boundingBox(), alvo = CEL ? 340 : d.x + d.width / 2; let subiu = 0;
  await dedo.arrastar(c.x + 60, c.y + 40, alvo - c.x - 60, 20, { seg: 450, meio: async () => { subiu = await p.locator('.kb-fantasma').count(); await foto('kb-segurar'); await w(CEL ? 900 : 100); } }); await w(700);
  diz('segurar levanta o post-it', subiu === 1, subiu); diz('e arrastar leva para outra coluna', await onde('Cartão 2') > 0, await onde('Cartão 2')); await p.locator('.kb').evaluate((e) => { e.scrollLeft = 0; }).catch(() => {}); await w(300); });
await passo('segurar e soltar', async () => { const c = await caixa('Cartão 3'); await dedo.segurar(c.x + 60, c.y + 40); await w(600); diz('segurar e soltar sem andar não muda nada', await onde('Cartão 3') === 0 && await p.locator('.kb-fantasma').count() === 0); });
await passo('alça', async () => { const a = await p.locator('.kb-card', { hasText: 'Cartão 5' }).first().locator('.kb-alca').boundingBox(), d = await p.locator('.kb-col').nth(1).boundingBox(); await dedo.arrastar(a.x + a.width / 2, a.y + a.height / 2, (CEL ? 350 : d.x + d.width / 2) - a.x, 10, { meio: () => w(CEL ? 900 : 60) }); await w(700); diz('a alça ainda arrasta na hora', await onde('Cartão 5') > 0, await onde('Cartão 5')); });
await passo('dois toques', async () => { await p.locator('.kb').evaluate((e) => { e.scrollLeft = 0; }).catch(() => {}); await w(300); const c = await caixa('Cartão 1'); await dedo.tocar(c.x + 60, c.y + 40, 2); diz('dois toques escrevem no post-it', await p.locator('.kb-card textarea').count() === 1); await p.keyboard.press('Escape'); });
await fim();
