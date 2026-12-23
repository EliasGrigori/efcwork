/* Vértice Docs v0.6.229 (0.8.26, revisão geral dentro do Cwork): o Vértice dentro do Cwork DE VERDADE (demonstração dele, sem nuvem).
   Dados inventados. Uso: node scripts/testar-dentro-cwork.mjs [endereço, ignorado]   VERTICE_DIR=<dist> testa outra build; CEL=1 no celular. Na v0.6.228 falham 1 a 5, 7, 9 e 10. */
import { abrirNoCwork, quadros } from './layout/cwork.mjs';
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0]); } };
{ /* ---------- PC ---------- */
  const c = await abrirNoCwork({ w: 1366, h: 768 }), { p } = c; let g = c.f; const w = (ms) => p.waitForTimeout(ms);
  const ir = async (h) => { await g.evaluate((x) => { location.hash = x; }, h); await w(500); };
  const novo = async (t) => { await ir('#/' + t); await g.locator(`[data-novo="${t}"]`).first().click(); await w(1500); };
  const reabre = async () => { await ir('#/'); await g.locator('.arq').first().click(); await w(400); if (!/arq\//.test(g.url())) await g.locator('.arq').first().dblclick(); await w(1500); };
  const naFrente = () => p.evaluate(() => (document.querySelector('#jn .jn-aw.on') || {}).textContent);
  const SAIDAS = { 'pela lista': async () => { await g.locator('a:has-text("Início"), button:has-text("Início")').first().click(); }, 'pelo Voltar': async () => { await p.evaluate(() => history.back()); },
    'fechando a aba do Cwork': async () => { await p.locator('#jn .jn-x').last().click(); await w(400); await p.locator('[role=dialog] button, [role=alertdialog] button').filter({ hasText: /^Fechar$/ }).last().click(); await w(800); g = await c.abrir('#/'); }, recarregando: async () => { await p.reload(); await w(2500); g = await c.abrir('#/'); } };
  for (const [t, nome, digita, le] of [
    ['planilha', 'Planilha', async () => { await g.locator('.pl-cv').click({ position: { x: 100, y: 36 } }); await p.keyboard.type('guardar'); }, async () => { await g.locator('.pl-nome').fill('A1'); await g.locator('.pl-nome').press('Enter'); await w(200); return (await g.locator('.pl-fx-campo').innerText()).includes('guardar'); }],
    ['docx', 'Documento', async () => { await p.keyboard.type('guardar'); }, async () => (await g.locator('.dc-texto').first().innerText()).includes('guardar')],
    ['postits', 'Quadro', async () => { await g.locator('button:has-text("Post-it")').last().click(); await w(700); await p.keyboard.type('guardar'); }, async () => (await g.locator('.wk-main').innerText()).includes('guardar')]]) await passo(nome, async () => {
    const falhou = []; for (const [n, f] of Object.entries(SAIDAS)) { await novo(t); await digita(); await w(120); await f(); await w(900); await reabre(); if (!await le()) falhou.push(n); }
    diz(`${nome}: o que se está digitando não se perde ao sair (lista, Voltar, fechar a aba, recarregar)`, !falhou.length, falhou.join(', '));
  });
  await passo('voltar', async () => { await novo('planilha'); const u = g.url(); await g.locator('.pl-cv').click({ position: { x: 100, y: 60 } }); await p.keyboard.press('Control+1'); await w(500); const abriu = await g.locator('.janela').count(); await p.evaluate(() => history.back()); await w(600);
    diz('Voltar com uma janela aberta fecha a janela e fica no arquivo', abriu === 1 && !await g.locator('.janela').count() && g.url() === u, g.url());
    await p.keyboard.press('Control+1'); await w(500); await p.keyboard.press('Escape'); await w(400); await p.evaluate(() => history.back()); await w(800); diz('janela fechada pelo Esc: um Voltar só já sai do arquivo', /#\/planilha/.test(g.url()), g.url()); });
  await passo('tema', async () => { const t = () => p.evaluate(() => document.documentElement.dataset.tema), v = () => g.evaluate(() => document.body.dataset.theme), a = await t(); await g.locator('[data-tema-botao]').first().click(); await w(700); const b = await t(), vb = await v(); await g.locator('[data-tema-botao]').first().click(); await w(700);
    diz('o botão de tema do Vértice troca o tema do Cwork e do Vértice juntos', a !== b && vb === (b === 'escuro' ? 'dark' : 'papel') && await t() === a, [a, b, vb].join()); });
  await passo('compartilhar', async () => { await novo('planilha'); await g.locator('.pl-cv').click({ position: { x: 100, y: 36 } }); await p.keyboard.type('Lote'); await p.keyboard.press('Enter'); const ab = () => g.locator('.tabs .tab:has-text("Arquivo")').first().click(); await ab(); await w(300);
    await g.locator('[data-cmd="arquivo.interno"]').first().click(); await w(500); await g.locator('.janela .btn.primary').last().click(); await w(900); await g.locator('[data-cmd="arquivo.compartilharCwork"]').first().click(); await w(1800); const av = (await g.locator('.toast').allInnerTexts()).join(' ');
    diz('Compartilhar dentro do Cwork diz que foi, sem mandar abrir o Cwork', /foi para o Cwork/.test(av) && !/Abra o EFCwork/.test(av), av); });
  await passo('folha', async () => { await novo('docx'); const foco = () => g.evaluate(() => !!document.activeElement.closest('.dc-texto')); diz('documento em branco abre com o cursor na folha', await foco());
    const r = await g.locator('.dc-folha').first().boundingBox(); let bom = true; for (const [x, y] of [[r.x + r.width / 2, r.y + 420], [r.x + 20, r.y + 300]]) { await g.evaluate(() => document.activeElement.blur()); await p.mouse.click(x, y); await w(300); bom = bom && await foco(); } await p.keyboard.type('Oi'); await w(200);
    diz('clicar no branco da folha põe o cursor no texto', bom && /Oi/.test(await g.locator('.dc-texto').first().innerText())); });
  await passo('rodapé', async () => { const f = async (t) => { await novo(t); return g.evaluate(() => { const F = document.querySelector('.foot').getBoundingClientRect(), m = F.top + F.height / 2; return [...document.querySelectorAll('.foot .sts > span:not(:has(button))')].filter((e) => e.offsetParent).map((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return Math.round(Math.abs(b.top + b.height / 2 - m)); }); }); }; const l = [...await f('planilha'), ...await f('docx'), ...await f('postits')]; diz('textos da barra de baixo na mesma altura', l.length && l.every((x) => x <= 2), l.join()); });
  diz('a aba do Cwork mostra o nome do arquivo', /sem título/.test(await naFrente())); diz('PC sem erro no console', !c.erros.length, c.erros.slice(0, 2).join(' | ')); await c.fechar();
}
{ /* ---------- celular em pé e deitado ---------- */
  const c = await abrirNoCwork({ w: 390, h: 844, toque: true }), { p, f } = c; const w = (ms) => p.waitForTimeout(ms);
  await passo('gaveta', async () => { await f.locator('button[aria-label*="menu"], button[aria-label*="Menu"]').first().tap(); await w(500); const a = await f.locator('.gav-fundo').count(); await p.evaluate(() => history.back()); await w(700); diz('celular: Voltar com o menu aberto fecha o menu e fica no Vértice', a === 1 && !await f.locator('.gav-fundo').count() && await p.evaluate(() => S.jnAtiva === 'docs'), String(a));
    await p.evaluate(() => history.back()); await w(800); diz('celular: na primeira tela, Voltar volta para o Cwork', await p.evaluate(() => S.jnAtiva === 'efcwork')); });
  await c.fechar();
  const d = await abrirNoCwork({ w: 844, h: 390, toque: true }), q = d.f; await passo('deitado', async () => { await q.evaluate(() => { location.hash = '#/planilha'; }); await d.p.waitForTimeout(500); await q.locator('[data-novo="planilha"]').first().tap(); await d.p.waitForTimeout(1500); await q.locator('button:has-text("Abas")').first().tap(); await d.p.waitForTimeout(300); await q.locator('.tabs .tab:has-text("Fórmulas")').first().tap(); await d.p.waitForTimeout(200); await q.locator('[data-cmd="formula.autosoma"]').first().tap(); await d.p.waitForTimeout(500);
    const m = await q.evaluate(() => { const a = document.querySelector('.pl-ajuda').getBoundingClientRect(), t = document.querySelector('.pl-cv').getBoundingClientRect(); return [Math.round(a.top - t.top), Math.round(a.height)]; }); diz('celular deitado: a ajuda da fórmula não cobre todas as células', m[0] >= 44 && m[1] <= 48, m.join()); if (process.env.FOTOS) await d.p.screenshot({ path: process.env.FOTOS + '/deitado.png' }); });
  await d.fechar();
}
console.log(`Dentro do Cwork: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
