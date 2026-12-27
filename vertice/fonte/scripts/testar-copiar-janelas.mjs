/* v0.6.288: copiar numa janela (ou aba) e colar em outra, no Quadro (post-it, gráfico) e na Planilha (com fórmula e formato); grupo com item travado anda junto (181.O2);
   tabela inserida no fim do Documento (E-C2). Uso: PORTA=8794 node scripts/_rodar.mjs testar-copiar-janelas */
import { comecar } from './ferramentas/base.mjs';
const { p, BASE, ctx, erros, diz, passo, abrir, fim } = await comecar({ w: 1366, h: 800 }), w = (n) => p.waitForTimeout(n);
const vigia = (pg) => { pg.setDefaultTimeout(15000); pg.on('pageerror', (e) => erros.push(String(e))); };
const cmd = async (pg, n) => { await pg.keyboard.press('Alt+q'); await pg.locator('.paleta input').fill(n); await w(700); await pg.keyboard.press('Enter'); await w(900); };
const novo = async (pg, n) => { await pg.goto(BASE + '#/inicio'); await w(1200); await cmd(pg, n); await w(2200); };
const nota = async (pg, t) => { await cmd(pg, 'Post-it'); await w(400); await pg.keyboard.type(t); await pg.keyboard.press('Control+Enter'); await pg.keyboard.press('Escape'); await w(700); };
const itens = (pg) => pg.locator('.qd-area [data-item]').evaluateAll((l) => l.map((x) => [x.dataset.tipo, x.innerText.replace(/\s+/g, ' ').trim().slice(0, 40)].join(':')));
let q;
await passo('quadro para outro quadro em outra aba', async () => {
  await novo(p, 'Novo quadro de post-its'); await p.keyboard.press('Escape'); await nota(p, 'primeira nota');
  q = await ctx.newPage(); vigia(q); await novo(q, 'Novo quadro de post-its'); await q.keyboard.press('Escape'); await nota(q, 'nota da outra aba');
  await q.keyboard.press('Control+a'); await q.keyboard.press('Control+c'); await w(300); /* a cópia velha desta aba */
  await p.bringToFront(); await p.keyboard.press('Control+a'); await p.keyboard.press('Control+c'); await w(400);
  await q.bringToFront(); await q.keyboard.press('Control+v'); await w(900); const l = await itens(q);
  diz('o post-it copiado na outra aba entra (e não a cópia velha daqui)', l.length === 2 && l.some((x) => /primeira nota/.test(x)), l.join(' | '));
});
await passo('gráfico em outro quadro, mesmo com texto antigo na área de transferência', async () => {
  await p.bringToFront(); await p.evaluate(() => navigator.clipboard.writeText('Colunas, texto velho').catch(() => {}));
  await p.click('.tab:has-text("Inserir")'); await w(300); await p.click('.ribbon [data-menu-faixa="inserirGrafQ"]'); await w(300); await p.click('[data-cmd^="inserir.grafico|"]'); await p.waitForSelector('[data-janela-grafico-q]'); await w(500); await p.click('[data-qg-ok]'); await w(1200);
  const g = p.locator('.qd-area .qi-grafico').first(); await g.click({ position: { x: 12, y: 12 } }); await w(300); await p.keyboard.press('Control+c'); await w(500);
  await q.bringToFront(); await q.keyboard.press('Control+v'); await w(1500); diz('186.O2: o gráfico entra como gráfico', await q.locator('.qd-area .qi-grafico').count() === 1, (await itens(q)).join(' | '));
  await q.reload(); await w(2500); await q.keyboard.press('Control+v'); await w(1500); diz('186.O2: depois de recarregar a página também', await q.locator('.qd-area .qi-grafico').count() === 2, (await itens(q)).join(' | ')); await q.close();
});
await passo('grupo com item travado', async () => {
  await novo(p, 'Novo quadro de post-its'); await p.keyboard.press('Escape'); for (const t of ['Solto 1', 'Solto 2', 'Solto 3']) await nota(p, t);
  await p.keyboard.press('Control+a'); await cmd(p, 'Agrupar'); const it = (t) => p.locator('.qd-area [data-item]', { hasText: t }).first(), cx = async (t) => { const b = await it(t).boundingBox(); return [b.x, b.y, b.width, b.height]; };
  const fora = async () => { await p.keyboard.press('Escape'); const a = await p.locator('.qd-area').boundingBox(); await p.mouse.click(a.x + a.width - 60, a.y + a.height - 120); await w(300); };
  const clica = async (t) => { const [x, y, , h] = await cx(t); await p.mouse.click(x + 12, y + h * 0.3); await w(800); }, sel = () => p.locator('.qd-area .qi.sel').count();
  await fora(); await clica('Solto 2'); await clica('Solto 2'); await cmd(p, 'Travar item'); await fora(); await clica('Solto 1'); console.log('   escolhidos com um clique:', await sel());
  const a1 = await cx('Solto 1'), a2 = await cx('Solto 2'), a3 = await cx('Solto 3'); await p.mouse.move(a1[0] + 12, a1[1] + a1[3] * 0.3); await p.mouse.down(); await p.mouse.move(a1[0] + 60, a1[1] + a1[3] + 60, { steps: 6 }); await p.mouse.move(a1[0] + 92, a1[1] + a1[3] + 96, { steps: 4 }); await p.mouse.up(); await w(700);
  const b1 = await cx('Solto 1'), b2 = await cx('Solto 2'), b3 = await cx('Solto 3');
  diz('181.O2: arrastar um item leva o grupo; só o travado fica', b1[0] - a1[0] > 40 && Math.abs((b3[0] - a3[0]) - (b1[0] - a1[0])) < 3 && Math.abs(b2[0] - a2[0]) < 1, [b1[0] - a1[0], b2[0] - a2[0], b3[0] - a3[0]].join());
});
await passo('planilha', async () => {
  await abrir('testes/amostras/amostra-retorno265.xlsx', '.pl-cv', 900); const nome = async (pg, r) => { await pg.locator('input.pl-nome').fill(r); await pg.keyboard.press('Enter'); await w(200); }, val = async (pg, r) => { await nome(pg, r); return pg.evaluate(() => [document.querySelector('.pl-cap').getAttribute('aria-label'), (document.querySelector('.pl-fx-txt') || {}).textContent].join(' · ')); };
  await nome(p, 'H20'); await p.locator('.pl-cap').focus(); await p.keyboard.type('5'); await p.keyboard.press('Enter'); await p.keyboard.type('=H20*2'); await p.keyboard.press('Enter'); await w(500); await nome(p, 'H20:H21'); await p.locator('.pl-cap').focus(); await p.keyboard.press('Control+n'); await w(300);
  await p.keyboard.press('Alt+q'); await p.locator('.paleta input').fill('Nova Janela'); await w(700); const [r] = await Promise.all([ctx.waitForEvent('page'), p.keyboard.press('Enter')]); vigia(r); await r.waitForSelector('.pl-cv'); await w(1800);
  await p.bringToFront(); await nome(p, 'H20:H21'); await p.locator('.pl-cap').focus(); await p.keyboard.press('Control+c'); await w(500);
  await r.bringToFront(); await nome(r, 'K30'); await r.locator('.pl-cap').focus(); await r.keyboard.press('Control+v'); await w(1800); const v = await val(r, 'K31');
  diz('a conta copiada numa janela entra como conta na outra', /: 10 · =K30\*2/.test(v), v); diz('a primeira janela mostra a colagem', /: 5 /.test(await val(p, 'K30')), await val(p, 'K30'));
  await p.bringToFront(); await nome(p, 'K30:K31'); await p.locator('.pl-cap').focus(); await p.keyboard.press('Control+x'); await w(1500); await r.bringToFront(); await nome(r, 'M30'); await r.locator('.pl-cap').focus(); await r.keyboard.press('Control+v'); await w(1800);
  diz('recortar numa e colar na outra move', /: 10 · =M30\*2/.test(await val(r, 'M31')) && /vazia/.test(await val(r, 'K30')), await val(r, 'M31') + ' | ' + await val(r, 'K30')); await r.close();
});
await passo('tabela no fim do Documento', async () => {
  await novo(p, 'Novo documento'); await p.locator('.dc-texto').click(); await p.keyboard.type('Titulo inventado'); await p.keyboard.press('Enter'); await cmd(p, 'Sumário'); await w(900); await p.keyboard.press('Escape'); await p.locator('.dc-texto').focus(); await p.keyboard.press('Control+End'); await p.keyboard.type('Texto do fim'); await p.keyboard.press('Enter');
  await p.click('.tab:has-text("Inserir")'); await w(400); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.locator('[data-grade-tabela] button').nth(12).click(); await w(1200);
  const o = await p.evaluate(() => { const d = document.querySelector('.dc-texto'), t = d.querySelector('table'); if (!t) return 'sem tabela'; const r = document.createRange(); r.setStart(d, 0); r.setEndBefore(t); return r.toString(); }); diz('E-C2: a tabela entra depois do texto do fim', /Texto do fim/.test(o), o);
});
await fim();
