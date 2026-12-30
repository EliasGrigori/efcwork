/* v0.6.288: Nova Janela nos três editores com as duas janelas valendo. A que recebe o clique ou a tecla edita; a outra acompanha; o que é digitado sem pausa
   durante a troca não se perde; o desfazer é um só; com três janelas, fechar a que edita passa a vez para uma só. Uso: PORTA=8794 node scripts/_rodar.mjs testar-duas-janelas */
import { comecar } from './ferramentas/base.mjs';
const { p, BASE, ctx, erros, diz, passo, abrir, ir, valor, fim } = await comecar({ w: 1280, h: 800 }), w = (n) => p.waitForTimeout(n);
const vigia = (pg) => { pg.setDefaultTimeout(15000); pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); }); };
const ate = async (f, ms = 8000) => { const t0 = Date.now(); for (;;) { const r = await f().catch(() => false); if (r) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await w(40); } };
const novo = async (n) => { await p.goto(BASE + '#/inicio'); await w(1200); await p.keyboard.press('Alt+q'); await p.locator('.paleta input').fill(n); await w(800); await p.keyboard.press('Enter'); await w(3000); };
const janela = async (de = p) => { await de.keyboard.press('Alt+q'); await de.locator('.paleta input').fill('Nova Janela'); await w(700); const [q] = await Promise.all([ctx.waitForEvent('page'), de.keyboard.press('Enter')]); vigia(q); await q.waitForSelector('.dc-texto, .pl-cv, .qd-area'); await w(1800); return q; };
const txt = (pg) => pg.evaluate(() => (document.querySelector('.dc-texto') || {}).innerText || ''), lendo = (pg) => pg.locator('.faixa-aviso.trava').count();
const irEm = async (pg, r) => { await pg.locator('.pl-caixa-nome input, input.pl-nome, [aria-label="Caixa de nome"]').first().fill(r); await pg.keyboard.press('Enter'); await w(200); };
const val = async (pg, r) => { await irEm(pg, r); return pg.evaluate(() => document.querySelector('.pl-cap').getAttribute('aria-label')); };
const F1 = ' primeira janela escrevendo sem parar 123', F2 = ' segunda janela escrevendo sem parar 456', F3 = ' de novo na primeira 789';

await passo('documento', async () => {
  await novo('Novo documento'); await p.locator('.dc-texto').click(); await p.keyboard.type('Inicio'); await w(1200);
  const q = await janela(); diz('documento: a segunda janela abre com o texto', /Inicio/.test(await txt(q)));
  await q.bringToFront(); await q.locator('.dc-texto p').first().click(); await q.keyboard.press('End'); await q.keyboard.type(F2);
  let t = await ate(async () => (await txt(q)).includes('Inicio' + F2)); diz('documento: clicar e digitar sem esperar não perde letra', t >= 0, await txt(q));
  t = await ate(async () => (await txt(p)).includes(F2)); diz('documento: a primeira acompanha', t >= 0 && t < 4000, t + ' ms');
  await p.bringToFront(); await p.locator('.dc-texto p').first().click(); await p.keyboard.press('End'); await p.keyboard.type(F3);
  t = await ate(async () => (await txt(p)).includes('Inicio' + F2 + F3)); diz('documento: voltar para a primeira e digitar sem esperar não perde letra', t >= 0, await txt(p));
  t = await ate(async () => (await txt(q)).includes(F3)); diz('documento: a segunda acompanha', t >= 0 && t < 4000, t + ' ms');
  /* v0.6.291: o Desfazer é um só: na segunda, volta até o começo o que foi feito nas duas */
  await q.bringToFront(); await q.locator('.dc-texto p').first().click(); await w(600); for (let i = 0; i < 3; i++) { await q.keyboard.press('Control+z'); await w(500); } diz('documento: Ctrl+Z na segunda desfaz o que as duas escreveram', (await txt(q)).trim() === '', await txt(q));
  for (let i = 0; i < 4; i++) { await q.keyboard.press('Control+y'); await w(400); } diz('documento: e o Refazer traz de volta', (await txt(q)).includes('Inicio' + F2 + F3), await txt(q));
  await q.close();
});
await passo('planilha', async () => {
  await abrir('testes/amostras/amostra-retorno265.xlsx', '.pl-cv', 900); await irEm(p, 'H20');
  const q = await janela(); diz('planilha: a segunda janela abre só acompanhando', await lendo(q) === 1); diz('planilha: o nome da janela tem o número', /:2 · /.test(await q.title()) && /:1 · /.test(await p.title()), await q.title() + ' | ' + await p.title());
  await p.bringToFront(); await irEm(p, 'H20'); await p.keyboard.type('10'); await p.keyboard.press('Enter'); await w(900); await p.keyboard.type('=H20*3'); await p.keyboard.press('Enter');
  await w(700); diz('planilha: a segunda mostra o valor e a conta', /: 10$/.test(await val(q, 'H20')) && /: 30$/.test(await val(q, 'H21')), await val(q, 'H21'));
  await q.bringToFront(); await irEm(q, 'H20'); await q.locator('.pl-cap').focus(); await q.keyboard.type('abcdefghij 25'); await q.keyboard.press('Enter'); await q.keyboard.type('sem pausa'); await q.keyboard.press('Enter'); await w(1500);
  diz('planilha: digitar na segunda, sem clicar em nada, já edita e não perde letra', /: abcdefghij 25$/.test(await val(q, 'H20')) && /: sem pausa$/.test(await val(q, 'H21')), await val(q, 'H20') + ' | ' + await val(q, 'H21'));
  diz('planilha: a primeira passa a acompanhar', await lendo(p) === 1 && await lendo(q) === 0 && /: sem pausa$/.test(await val(p, 'H21')));
  await q.locator('.pl-cap').focus(); for (let i = 0; i < 3; i++) await q.keyboard.press('Control+z'); await w(900);
  diz('planilha: o desfazer continua o da outra janela', /: 10$/.test(await val(q, 'H20')) && /vazia/.test(await val(q, 'H21')), await val(q, 'H20') + ' | ' + await val(q, 'H21'));
  diz('planilha: a primeira mostra o desfeito', /vazia/.test(await val(p, 'H21')), await val(p, 'H21'));
  await p.bringToFront(); await irEm(p, 'H20'); await p.keyboard.press('Alt+q'); await p.locator('.paleta input').fill('Negrito'); await w(700); await p.keyboard.press('Enter'); await w(1500);
  diz('planilha: um botão da faixa passa a edição e vale', await lendo(p) === 0 && await p.evaluate(() => !!document.querySelector('.ribbon [data-cmd="formatar.negrito"][aria-pressed="true"]') || !document.querySelector('.ribbon [data-cmd="formatar.negrito"]')));
  /* três janelas */
  const r = await janela(); await p.bringToFront(); await irEm(p, 'J3'); await p.locator('.pl-cap').focus(); await p.keyboard.type('77'); await p.keyboard.press('Enter'); await w(1200);
  diz('planilha: com três janelas, só uma edita', await lendo(p) === 0 && await lendo(q) === 1 && await lendo(r) === 1);
  diz('planilha: as duas outras acompanham', /: 77$/.test(await val(q, 'J3')) && /: 77$/.test(await val(r, 'J3')));
  const casa = p; await casa.evaluate(() => { location.hash = '#/inicio'; }); await w(2500);
  diz('planilha: quem editava fechou o arquivo e só uma das outras assume', await lendo(q) + await lendo(r) === 1, [await lendo(q), await lendo(r)].join());
  await q.bringToFront(); await irEm(q, 'J4'); await q.locator('.pl-cap').focus(); await q.keyboard.type('88'); await q.keyboard.press('Enter'); await w(1500);
  await r.bringToFront(); await irEm(r, 'J5'); await r.locator('.pl-cap').focus(); await r.keyboard.type('99'); await r.keyboard.press('Enter'); await w(1500);
  diz('planilha: as duas que ficaram editam uma de cada vez, sem aviso de conflito', /: 99$/.test(await val(q, 'J5')) && /: 88$/.test(await val(r, 'J4')) && !/Outra aba gravou/.test(await q.locator('body').innerText() + await r.locator('body').innerText()), [await val(q, 'J5'), await val(r, 'J4'), await val(q, 'J4'), await val(r, 'J5'), await lendo(q), await lendo(r)].join(' | '));
  await q.close(); await r.close();
});
await passo('quadro', async () => {
  await novo('Novo quadro de post-its'); await p.keyboard.press('Escape'); const conta = (pg) => pg.locator('[data-item]').count(), n0 = await conta(p);
  const q = await janela(); diz('quadro: a segunda abre igual', await conta(q) === n0);
  const nota = async (pg, t) => { await pg.keyboard.press('Alt+q'); await pg.locator('.paleta input').fill('Post-it'); await w(700); await pg.keyboard.press('Enter'); await w(1500); await pg.keyboard.type(t); await pg.keyboard.press('Control+Enter'); await pg.keyboard.press('Escape'); await w(900); };
  await p.bringToFront(); await nota(p, 'nota da primeira'); diz('quadro: a segunda mostra o post-it novo', await conta(q) === n0 + 1 && (await q.locator('.qd-area').innerText()).includes('nota da primeira'), await conta(q));
  await q.bringToFront(); await nota(q, 'nota da segunda'); diz('quadro: criar na segunda passa a edição', await conta(q) === n0 + 2 && await lendo(q) === 0, await conta(q));
  diz('quadro: a primeira mostra', await conta(p) === n0 + 2 && (await p.locator('.qd-area').innerText()).includes('nota da segunda'), await conta(p));
  /* v0.6.291: o primeiro gesto já arrasta, também depressa */
  for (const [a, b, n] of [[p, q, 'na primeira'], [q, p, 'na segunda']]) {
    await a.bringToFront(); const it = a.locator('.qd-area [data-item]', { hasText: 'nota da primeira' }).first(), k = await it.boundingBox(); await a.mouse.move(k.x + k.width / 2, k.y + 40); await a.mouse.down(); await a.mouse.move(k.x + k.width / 2 + 40, k.y + 80, { steps: 4 }); await w(n === 'na segunda' ? 0 : 400); await a.mouse.move(k.x + k.width / 2 + 90, k.y + 126, { steps: 5 }); await a.mouse.up(); await w(1500);
    const d = await it.boundingBox(), l = await b.locator('.qd-area [data-item]', { hasText: 'nota da primeira' }).first().getAttribute('style'); diz('quadro: o primeiro gesto ' + n + ' já arrasta', Math.abs(d.x - k.x - 90) < 14 && Math.abs(d.y - k.y - 86) < 14, [d.x - k.x, d.y - k.y].join()); diz('quadro: a outra mostra o lugar novo (' + n + ')', l === await it.getAttribute('style'), l);
  }
  await q.close({ runBeforeUnload: true }); await w(1500); diz('quadro: fechou a segunda, a primeira volta a editar', await lendo(p) === 0, await p.locator('.faixa-aviso').allInnerTexts());
});
await fim();
