/* Fotos da página de aprovação da v0.6.86 (ITENS 756 a 761): HOJE (o app no ar) e PROPOSTA (a nova), com o caso do Elias
   (rodízio quinzenal às terças, coleta na terça 01/12, realinho antigo de 15 dias). Uso: node cap.js <dist> <saida> <prefixo> */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const [DIST, OUT, PRE] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const semear = p => p.evaluate(async () => {
  const C = Data.col.bind(Data), hoje = hojeISO(), velho = '2026-01-01T08:00:00.000Z';
  let T = addDias(hoje, -4); while (new Date(T + 'T12:00:00').getDay() !== 2) T = addDias(T, -1);
  const nomes = ['BR 01 · Packing', 'BR 02 · Refeitório', 'BR 03 · Oficina', 'BR 04 · Escritório'];
  for (let i = 1; i <= 4; i++) await C('sv2_bebs').set('t' + i, { codigo: 'BR 0' + i, local: nomes[i - 1].split(' · ')[1], situacao: 'ativo', descricao: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' });
  await C('sv2_analises').set('an1', { tipo: 'AGUA', nome: 'MICROBIOLÓGICA', sigla: 'MIC', lab: 'Laboratório de teste', valor: 85, rev: 0, ativo: true });
  await C('sv2_aguaproj').set('legado', { legado: true, nome: 'Rodízio dos bebedouros', pontos: ['beb:t1', 'beb:t2', 'beb:t3', 'beb:t4'], porVez: 2, mesclada: true, analiseId: 'an1', analiseIds: ['an1'], lab: '',
    cadaSemanas: 2, dia: 2, hora: '08:00', inicio: addDias(T, -28), confirmadas: {}, remarcadas: { [addDias(T, -14)]: { data: addDias(T, -14), hora: '09:00', motivo: 'sem transporte', porNome: 'Teste', ts: velho } }, puladas: {},
    realinhos: [{ oc: addDias(T, -14), data: addDias(T, -14), passo: 15, modo: 'todas', motivo: 'sem transporte', porNome: 'Teste', ts: velho }], fixas: [], ativo: true, criadoEm: velho, atualizadoEm: velho });
  const base = { hora: '08:00', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, coletor: 'Teste', lab: 'Laboratório de teste', envio: '', os: '', resultado: 'CONFORME', obs: '', situacao: 'ativa', valor: 85, agente: [], gravidade: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x', projetoId: 'legado', tipoColeta: 'rodizio' };
  const add = (id, d, oc, b) => C('sv2_aguacol').set(id, Object.assign({}, base, { data: d, ocorrencia: oc, rodada: 'R', pontoRef: 'beb:' + b, pontoNome: 'BR 0' + b.slice(1), bebIds: [b], laudoEm: addDias(d, 5) }));
  await add('cA', addDias(T, -28), addDias(T, -28), 't3'); await add('cB', addDias(T, -28), addDias(T, -28), 't4');
  await add('c0', addDias(T, -14), addDias(T, -14), 't1'); await add('c0b', addDias(T, -14), addDias(T, -14), 't2');
  await add('c1', T, addDias(T, 1), 't3'); await add('c2', T, addDias(T, 1), 't4');
});
(async () => {
  const b = await chromium.launch();
  for (const [vp, w, h] of [['cel', 390, 844], ['pc', 1280, 820]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: vp === 'cel', isMobile: vp === 'cel', deviceScaleFactor: vp === 'cel' ? 2 : 1 });
    const p = await ctx.newPage(); await p.route(/gstatic|fonts\.g/, r => r.abort());
    await p.goto('file://' + path.resolve(DIST, 'index.html') + '?demo=1'); await esp(p, 500);
    await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
    await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 400); await semear(p); await esp(p, 1000);
    const caixa = await p.$('.ag-box[data-id="legado"]'); if (caixa) await caixa.screenshot({ path: path.join(OUT, PRE + '-caixa-' + vp + '.png') });
    await p.click('.ag-box[data-id="legado"] .ag-bq'); await esp(p, 700);
    await p.screenshot({ path: path.join(OUT, PRE + '-projeto-' + vp + '.png') });
    const fila = await p.$('#gv .af-l'); if (fila) { await fila.scrollIntoViewIfNeeded(); await esp(p, 300); await p.screenshot({ path: path.join(OUT, PRE + '-fila-' + vp + '.png') }); }
    if (await p.$('#gv [data-act="pj-rem"]')) { await p.click('#gv [data-act="pj-rem"]'); await esp(p, 600); await p.fill('#gv [data-fm="motivo"]', 'Sem transporte na terça'); await esp(p, 200); await p.screenshot({ path: path.join(OUT, PRE + '-remarcar-' + vp + '.png') }); }
    await p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await esp(p, 500);
    if (await p.$('.ag-box[data-id="legado"] .ag-bq')) { await p.click('.ag-box[data-id="legado"] .ag-bq'); await esp(p, 600); }
    if (await p.$('#gv [data-act="pj-ed"]')) { await p.click('#gv [data-act="pj-ed"]'); await esp(p, 700);
      const alvo = await p.$('#gv [data-dd="pj:dia"] .dd-b'); if (alvo) { await alvo.scrollIntoViewIfNeeded(); await alvo.click(); await esp(p, 500); }
      const ul = await p.$('#gv [data-dd="pj:dia"] .dd-l'); if (ul && vp === 'cel') { await p.evaluate(u => { u.scrollTop = u.scrollHeight; }, ul); await esp(p, 300); await ul.screenshot({ path: path.join(OUT, PRE + '-dialista-cel.png') }); }
      await p.screenshot({ path: path.join(OUT, PRE + '-dia-' + vp + '.png') }); }
    await p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await esp(p, 500);
    await p.evaluate(() => { location.hash = '#/inicio'; }); await esp(p, 800);
    const li = await p.$('.ini-li[href="#/relatorios"]'); if (li) { await li.scrollIntoViewIfNeeded(); await esp(p, 200); await li.screenshot({ path: path.join(OUT, PRE + '-relat-' + vp + '.png') }); }
    await ctx.close();
  }
  await b.close();
})();
