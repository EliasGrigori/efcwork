/* EFCwork · teste da v0.6.54 — Coletas › Água: a FILA do rodízio (aguafila.js). Só no simulador (?demo=1), bebedouros B-TESTE.
   Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0654.js   (CEL=1 celular; ESCURO=1; EFC_DIST=<pasta> testa outro app, ex.: o no ar, para provar o antes)
   Regras do Elias de 28/11/2026 (dossiê). */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist');
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', CEL = !!process.env.CEL, TELAS = process.env.TELAS || '';
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome) => { if (TELAS) { fs.mkdirSync(TELAS, { recursive: true }); await p.screenshot({ path: path.join(TELAS, nome + (CEL ? '-cel' : '') + '.png') }); } };

/* B-TESTE 1..5, criados há tempo; 2 por vez; histórico: (B1, B2) há 30 dias, (B3, B4) há 15, tudo conforme.
   B2 deu não conforme há 200 dias (desempate: o não conforme mais recente vai primeiro). */
const semear = (p, extra) => p.evaluate(async extra => {
  const C = Data.col.bind(Data), hoje = hojeISO(), d = n => addDias(hoje, n), velho = '2026-01-01T08:00:00.000Z';
  for (let i = 1; i <= 5; i++) await C('sv2_bebs').set('t' + i, { codigo: 'B-TESTE ' + i, local: 'Simulador', situacao: 'ativo', descricao: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' });
  await C('sv2_analises').set('an1', { tipo: 'AGUA', nome: 'MICROBIOLÓGICA', sigla: 'MIC', lab: 'Aqualab', valor: 85, rev: 0, ativo: true });
  const base = { hora: '08:00', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, coletor: 'Teste', lab: 'Aqualab', envio: '', os: '', resultado: 'CONFORME', obs: '', situacao: 'ativa', valor: 85, agente: [], gravidade: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' };
  const add = (id, x) => C('sv2_aguacol').set(id, Object.assign({}, base, x));
  const rod = (id, b, n, r, res) => add(id, { data: d(n), tipoColeta: 'rodizio', rodada: r, pontoRef: 'beb:' + b, pontoNome: 'B-TESTE ' + b.slice(1), bebIds: [b], laudoEm: d(n + 5), resultado: res || 'CONFORME' });
  await add('h0', { data: d(-205), tipoColeta: 'avulsa', pontoRef: 'beb:t2', pontoNome: 'B-TESTE 2', bebIds: ['t2'], resultado: 'NÃO CONFORME', laudoEm: d(-200) });
  await add('h0r', { data: d(-198), tipoColeta: 'avulsa', pontoRef: 'beb:t2', pontoNome: 'B-TESTE 2', bebIds: ['t2'], recoletaDe: 'h0', laudoEm: d(-195) });
  await rod('r1a', 't1', -30, 'R1'); await rod('r1b', 't2', -30, 'R1'); await rod('r2a', 't3', -15, 'R2'); await rod('r2b', 't4', -15, 'R2');
  if (extra === 'mesclada') await add('m1', { data: d(-5), tipoColeta: 'mesclada', rodada: 'R3', pontoRef: 'mesclada', pontoNome: 'Mesclada', bebIds: ['t1', 't2', 't3', 't4', 't5'], laudoEm: d(-1) });
  return true;
}, extra || '');
async function abre(b, extra) {
  const w = CEL ? 390 : 1280, p = await (await b.newContext({ viewport: { width: w, height: 860 }, hasTouch: CEL, isMobile: CEL, colorScheme: process.env.ESCURO ? 'dark' : 'light' })).newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await esp(p, 400);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 700);
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 300); await semear(p, extra); await esp(p, 700);
  return p;
}
const novo = !process.env.EFC_DIST || fs.existsSync(path.join(DIST, 'index.html')) && /aguafila\.js/.test(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'));
const pl = p => p.evaluate(() => { const x = agPlano(); return { tipo: x.tipo, bebs: (x.bebs || []).map(b => b.codigo).join(', ') }; });
const fila = p => p.evaluate(() => typeof afFila === 'function' ? afFila(4).map(it => ({ oc: it.oc, tipo: it.tipo, bebs: it.bebs.map(b => b.codigo).join(', '), junto: it.junto.map(b => b.codigo).join(', '), troca: it.troca.length })) : []);

(async () => {
  const b = await chromium.launch();
  console.log('Fila (' + (CEL ? 'celular' : 'PC') + (novo ? '' : ', APP ANTIGO: prova do antes') + '):');
  let p = await abre(b);
  let x = await pl(p);
  conf(x.tipo === 'rodizio' && x.bebs === 'B-TESTE 5, B-TESTE 2', 'ímpar: o que nunca foi coletado (B5) + o mais antigo; empate B1/B2 → o não conforme mais recente (B2) [' + x.tipo + ': ' + x.bebs + ']');
  if (novo) {
    const f = await fila(p);
    conf(f.length === 4, 'a fila mostra as próximas 4 coletas');
    conf(f[1] && f[1].tipo === 'mesclada', 'a mesclada vem depois que todos passaram (2ª coleta) [' + (f[1] || {}).tipo + ']');
    conf(f[2] && f[2].tipo === 'rodizio' && f[2].bebs === 'B-TESTE 1, B-TESTE 3', 'depois da mesclada a fila continua: B1 (o mais antigo) + B3 [' + (f[2] || {}).bebs + ']');
    conf(f[3] && f[3].bebs === 'B-TESTE 4, B-TESTE 2', 'a 4ª segue a ordem (B4 + B2, que foi na 1ª) [' + (f[3] || {}).bebs + ']');
    conf(await p.evaluate(n => { const o = { a: '', b: '' }, e = {}, nc = { a: { ult: '2026-01-01', n: 1 }, b: { ult: '2026-01-01', n: 3 } }; return afOrdena([{ id: 'a', codigo: 'A' }, { id: 'b', codigo: 'B' }], o, e, nc).map(x => x.id).join(); }) === 'b,a', 'empate também no não conforme mais recente → o que mais deu não conforme na história');
    /* gaveta do projeto */
    await p.evaluate(() => pjAbre('legado')); await esp(p, 500);
    const gv = await p.textContent('#gv');
    conf(/Próximas coletas/.test(gv) && (await p.$$('#gv .af-i')).length === 4, 'a gaveta do Rodízio dos bebedouros mostra "Próximas coletas" com 4 linhas');
    conf(/a mesclada depois que todos passaram/.test(gv), 'o "Como" do projeto diz que a mesclada vem depois que todos passaram');
    await foto(p, 'v0654-fila');
    await p.keyboard.press('Escape'); await esp(p, 300);
  }
  await p.close();

  console.log('A mesclada não mexe na fila:');
  p = await abre(b, 'mesclada'); x = await pl(p);
  conf(x.tipo === 'rodizio' && x.bebs === 'B-TESTE 5, B-TESTE 2', 'depois de uma mesclada, a fila continua de onde parou (B5 + B2), não recomeça em B1 [' + x.tipo + ': ' + x.bebs + ']');
  if (!novo) { await b.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0); }
  await p.close();

  console.log('Confirmar guarda a lista; tirar do rodízio troca pelo próximo:');
  p = await abre(b);
  const oc1 = (await fila(p))[0].oc;
  await p.evaluate(() => pjAbre('legado')); await esp(p, 500);
  await p.evaluate(() => { const bt = document.querySelector('#gv [data-act="pj-conf"]'); if (bt) bt.click(); }); await esp(p, 700);
  const cf = await p.evaluate(oc => (pjLegado().confirmadas || {})[oc] || null, oc1);
  conf(cf && cf.tipo === 'rodizio' && (cf.bebIds || []).join() === 't5,t2', 'Confirmar guarda o tipo e a lista da coleta (B5, B2) [' + JSON.stringify(cf && cf.bebIds) + ']');
  await p.keyboard.press('Escape'); await esp(p, 300);
  await p.evaluate(() => { location.hash = '#/coletas/cadastros'; }); await esp(p, 600);
  await p.evaluate(() => { S.ccVista = 'pontos'; render(); }); await esp(p, 500);
  const linhas = await p.evaluate(() => [...document.querySelectorAll('.tb-t tbody tr')].map(r => r.textContent));
  conf(linhas.filter(t => /B-TESTE/.test(t)).length === 5 && linhas.every(t => !/B-TESTE/.test(t) || /No rodízio/.test(t)), 'Pontos de água lista os 5 bebedouros, todos "No rodízio"');
  await foto(p, 'v0654-pontos');
  await p.evaluate(() => { const r = [...document.querySelectorAll('.tb-t tbody tr')].find(r => /B-TESTE 5/.test(r.textContent)); r.click(); }); await esp(p, 500);
  conf(/Tirar do rodízio da água/.test(await p.textContent('#gv')), 'tocar no bebedouro abre "Tirar do rodízio da água"');
  await foto(p, 'v0654-tirar');
  await p.click('#gv [data-act="af-mx-ok"]'); await esp(p, 300);
  conf(/motivo/i.test(await p.textContent('#gv')), 'sem motivo não tira');
  await p.fill('#gv [data-fm="motivo"]', 'Bebedouro quebrado na hora da coleta'); await p.click('#gv [data-act="af-mx-ok"]'); await esp(p, 700);
  let f = await fila(p);
  conf(f[0].oc === oc1 && f[0].bebs === 'B-TESTE 2, B-TESTE 1' && f[0].troca === 1, 'na coleta confirmada, B5 saiu e o próximo da fila (B1) entrou no lugar [' + f[0].bebs + ']');
  conf(/Fora do rodízio/.test(await p.evaluate(() => [...document.querySelectorAll('.tb-t tbody tr')].find(r => /B-TESTE 5/.test(r.textContent)).textContent)), 'a linha do B5 diz "Fora do rodízio"');
  console.log('Voltar ao rodízio: primeiro na próxima não confirmada:');
  await p.evaluate(() => { const r = [...document.querySelectorAll('.tb-t tbody tr')].find(r => /B-TESTE 5/.test(r.textContent)); r.click(); }); await esp(p, 500);
  conf(/Voltar ao rodízio da água/.test(await p.textContent('#gv')), 'o B5 fora abre "Voltar ao rodízio da água"');
  await p.fill('#gv [data-fm="motivo"]', 'Consertado pela manutenção'); await p.click('#gv [data-act="af-mx-ok"]'); await esp(p, 700);
  f = await fila(p);
  conf(f[0].bebs === 'B-TESTE 2, B-TESTE 1' && /^B-TESTE 5/.test(f[1].bebs), 'a confirmada não muda; o B5 vai primeiro na seguinte [' + f[1].tipo + ': ' + f[1].bebs + ']');
  conf(await p.evaluate(() => { const L = pjLegado(); return !!(L.entradas || {}).t5 && !!(L.saidas || {}).t5 && (L.pontos || []).indexOf('beb:t5') >= 0; }), 'o projeto guarda a saída e a volta (com motivo) e o B5 de novo nos pontos');
  await p.close();

  console.log('Não conforme: recoleta só do ponto + o próximo da fila:');
  p = await abre(b);
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('r2a', { resultado: 'NÃO CONFORME', agente: ['coliformes'], gravidade: 'leve' }); }); await esp(p, 600);
  f = await fila(p);
  conf(f[0].tipo === 'recoleta' && f[0].bebs === 'B-TESTE 3, B-TESTE 5' && f[0].junto === 'B-TESTE 5', 'a próxima é a recoleta do B3 com o próximo da fila (B5) [' + f[0].tipo + ': ' + f[0].bebs + ']');
  conf(f[1].tipo === 'mesclada', 'depois da recoleta todos já passaram: vem a mesclada (o rodízio esperou a recoleta) [' + f[1].tipo + ']');
  await p.evaluate(() => { const bt = document.querySelector('.ag-box [data-act="ag-nova"]'); bt.click(); }); await esp(p, 600);
  const fm = await p.evaluate(() => ({ tipo: S.fm.tipo, recs: Object.keys(S.fm.recs).filter(k => S.fm.recs[k]), bebs: Object.keys(S.fm.jt || {}).filter(k => S.fm.jt[k]) }));
  conf(fm.tipo === 'recoleta' && fm.recs.join() === 'r2a' && fm.bebs.join() === 't5', '"Lançar esta coleta" abre a Recoleta com o B3 e, junto, o B5 marcado');
  conf(/Junto, da fila do rodízio/.test(await p.textContent('#gv')), 'o formulário mostra "Junto, da fila do rodízio"');
  await foto(p, 'v0654-recoleta');
  await p.click('#gv [data-act="ag-ck"][data-g="jt"][data-id="t2"]'); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 900);
  const nv = await p.evaluate(() => S.aguacol.filter(c => c.criadoPor !== 'x').map(c => c.tipoColeta + ':' + c.bebIds.join() + ':' + (c.recoletaDe || '') + ':' + (c.projetoId || '')).sort());
  conf(nv.length === 3 && nv.indexOf('recoleta:t3:r2a:legado') >= 0 && nv.indexOf('rodizio:t5::legado') >= 0 && nv.indexOf('rodizio:t2::legado') >= 0, 'marcou mais um (B2): lançou a recoleta do B3 e o rodízio de B5 e B2, na vez da coleta do calendário [' + nv.join(' | ') + ']');
  f = await fila(p);
  conf(f[0].tipo === 'mesclada' && f[1].tipo === 'rodizio' && f[1].bebs === 'B-TESTE 1, B-TESTE 4', 'a seguinte é a mesclada e depois volta a 2 e se organiza: B1 + B4 [' + f[0].tipo + ' → ' + f[1].bebs + ']');
  await p.close();

  console.log('Cenários do revisor:');
  p = await abre(b);
  /* 1: coleta atrasada e o B5 que voltou hoje não aparece duas vezes seguidas */
  await p.evaluate(async () => { const ini = addDias(hojeISO(), -12);
    await Data.col('sv2_aguaproj').set('legado', { legado: true, nome: 'Rodízio dos bebedouros', pontos: ['t1', 't2', 't3', 't4', 't5'].map(x => 'beb:' + x), porVez: 2, mesclada: true, analiseId: 'an1', cadaSemanas: 2, dia: pjDow(ini), hora: '08:00', inicio: ini, confirmadas: {}, remarcadas: {}, puladas: {}, ativo: true, atualizadoEm: '2026-01-02T00:00:00Z', entradas: { t5: nowISO() }, saidas: { t5: { ts: addDias(hojeISO(), -20) + 'T10:00:00Z', motivo: 'teste' } } }); });
  await esp(p, 600); f = await fila(p);
  conf(f[0].oc < (await p.evaluate(() => hojeISO())) && /B-TESTE 5/.test(f[0].bebs) && (f[1].tipo === 'mesclada' || !/B-TESTE 5/.test(f[1].bebs)), 'coleta atrasada: o B5 que voltou vai nela e não de novo num rodízio seguido [' + f[0].bebs + ' | ' + f[1].tipo + ']');
  /* 2: quem está guardado numa confirmada mais adiante não entra na solta de antes */
  await p.evaluate(async () => { const x = afFila(4); await pjMarca('legado', x[1].oc, 'confirmadas', Object.assign({ porId: 'u', porNome: 'u', ts: nowISO() }, afCongela(x[1].oc)), 'teste'); }); await esp(p, 400);
  await p.evaluate(async () => { const L = pjLegado(); await Data.col('sv2_aguaproj').update('legado', { pontos: L.pontos.filter(r => r !== 'beb:t5'), saidas: Object.assign({}, L.saidas, { t5: { ts: nowISO(), motivo: 'teste' } }), atualizadoEm: nowISO() }); }); await esp(p, 500);
  f = await fila(p);
  const rep = f.slice(0, 3).some((x, k) => k && x.tipo === 'rodizio' && f[k - 1].tipo === 'rodizio' && x.bebs.split(', ').some(c => f[k - 1].bebs.split(', ').indexOf(c) >= 0)), duasM = f.slice(1).some((x, k) => x.tipo === 'mesclada' && f[k].tipo === 'mesclada');
  conf(!rep && !duasM && !f.some(x => x.tipo !== 'mesclada' && /B-TESTE 5/.test(x.bebs)), 'tirar o B5: ninguém em dois rodízios seguidos e sem duas mescladas seguidas [' + f.map(x => x.tipo === 'mesclada' ? 'M' : x.bebs).join(' | ') + ']');
  /* 4: confirmar além das 4 próximas guarda a lista */
  const c6 = await p.evaluate(() => { const l = pjPendentes(pjLegado(), 6), oc = l[5].oc; return { it: !!afItem(oc), cg: afCongela(oc) }; });
  conf(c6.it && (c6.cg.bebIds || []).length >= 1, 'a 6ª coleta do calendário também tem lista para guardar ao confirmar (' + JSON.stringify(c6.cg.bebIds) + ')');
  await p.close();
  p = await abre(b);
  /* 3 e 5: recoleta lançada pelo Acompanhamento vai na vez dela; a caixa d'água não ocupa o rodízio */
  await p.evaluate(async () => { const x = afFila(4); await pjMarca('legado', x[0].oc, 'confirmadas', Object.assign({ porId: 'u', porNome: 'u', ts: nowISO() }, afCongela(x[0].oc)), 'teste'); }); await esp(p, 400);
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('r2a', { resultado: 'NÃO CONFORME', laudoEm: addDias(hojeISO(), -1) });
    await Data.col('sv2_aguacol').set('cx1', { data: addDias(hojeISO(), -10), hora: '08:00', tipoColeta: 'avulsa', pontoRef: 'caixa:x1', pontoNome: 'CX-TESTE', bebIds: [], resultado: 'NÃO CONFORME', laudoEm: addDias(hojeISO(), -5), situacao: 'ativa', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, criadoEm: '2026-01-01T08:00:00.000Z', criadoPor: 'x' }); }); await esp(p, 500);
  f = await fila(p);
  const r3 = await p.evaluate(async () => { lcAbrir(agNovoEstado('recoleta', '', ''), null); const st = { oc: S.fm.oc, jt: Object.keys(S.fm.jt).filter(k => S.fm.jt[k]) };
    await agNovaOk(); await new Promise(r => setTimeout(r, 600)); return { st, novos: S.aguacol.filter(c => c.criadoPor !== 'x').map(c => c.tipoColeta + ':' + c.pontoRef + ':' + (c.ocorrencia || '-')) }; });
  conf(r3.st.oc === f[1].oc && r3.st.jt.length === 1, 'Acompanhamento › Lançar: a recoleta vai na vez dela (' + r3.st.oc + '), com o próximo marcado, e não na confirmada');
  conf(r3.novos.some(x => /^recoleta:caixa:x1:-$/.test(x)) && r3.novos.some(x => x === 'recoleta:beb:t3:' + f[1].oc), 'a recoleta da caixa d\'água não ocupa o rodízio; a do B3 ocupa a vez dela [' + r3.novos.join(' | ') + ']');
  f = await fila(p);
  conf(f[0].tipo === 'rodizio' && f[0].troca === 0 && f[0].bebs === 'B-TESTE 5, B-TESTE 2', 'a confirmada continua com a lista dela (B5, B2) [' + f[0].bebs + ']');
  await p.close();
  p = await abre(b);
  /* 6: recoleta confirmada cuja pendência sumiu vira rodízio */
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('r2a', { resultado: 'NÃO CONFORME', laudoEm: addDias(hojeISO(), -1) }); }); await esp(p, 400);
  await p.evaluate(async () => { const x = afFila(4); await pjMarca('legado', x[0].oc, 'confirmadas', Object.assign({ porId: 'u', porNome: 'u', ts: nowISO() }, afCongela(x[0].oc)), 'teste'); }); await esp(p, 400);
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('r2a', { resultado: 'CONFORME' }); }); await esp(p, 400);
  f = await fila(p);
  conf(f[0].tipo === 'rodizio' && !f[0].junto, 'recoleta confirmada que deixou de existir (resultado corrigido) vira rodízio [' + f[0].tipo + ': ' + f[0].bebs + ']');
  /* 7: trocar o tipo para Recoleta marca o próximo */
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('r2b', { resultado: 'NÃO CONFORME', laudoEm: addDias(hojeISO(), -1) }); }); await esp(p, 400);
  const j7 = await p.evaluate(() => { lcAbrir(agNovoEstado('rodizio', '', ''), null); DD_AO.ag('tipo', 'recoleta'); return Object.keys(S.fm.jt).filter(k => S.fm.jt[k]); });
  conf(j7.length === 1 && j7[0] !== 't4', 'trocar o tipo para Recoleta já marca o próximo da fila (' + j7.join() + ')');
  await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); }
  /* 8: o nome da situação do Cloro */
  await p.evaluate(async () => { await Data.col('sv2_bebs').update('t1', { situacao: 'sem_verificacao' }); }); await esp(p, 400);
  conf(await p.evaluate(() => afBebSit(S.bebs.find(x => x.id === 't1'))[0] === 'Sem verificação no Cloro'), 'bebedouro "Sem verificação" no Cloro aparece com esse nome');
  /* 10: rapidez com 30 bebedouros e 1000 coletas */
  const ms = await p.evaluate(async () => { for (let i = 6; i <= 30; i++) await Data.col('sv2_bebs').set('t' + i, { codigo: 'B-TESTE ' + i, local: 'Simulador', situacao: 'ativo', criadoEm: '2026-01-01T08:00:00.000Z' });
    const extra = []; for (let i = 0; i < 1000; i++) extra.push({ id: 'z' + i, data: addDias(hojeISO(), -1 - (i % 700)), tipoColeta: 'rodizio', bebIds: ['t' + (1 + i % 30)], resultado: i % 37 ? 'CONFORME' : 'NÃO CONFORME', situacao: 'ativa', recoletaDe: '' });
    S.aguacol = S.aguacol.concat(extra); await new Promise(r => setTimeout(r, 0)); const t0 = performance.now(); pjAbre('legado'); const t1 = performance.now(); gvFechar(); return Math.round(t1 - t0); });
  conf(ms < 120, 'gaveta do projeto com 30 bebedouros e 1000 coletas abre em ' + ms + ' ms (meta: < 120 no PC)');
  await p.close();

  console.log('Mesclada não conforme: recoleta de todos, um por um:');
  p = await abre(b, 'mesclada');
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('m1', { resultado: 'NÃO CONFORME', agente: ['ecoli'] }); }); await esp(p, 600);
  const rc = await p.evaluate(() => agRecoletasPend().map(r => r.key));
  conf(rc.length === 5 && rc.every(k => /^m1:t\d$/.test(k)), 'uma recoleta por bebedouro (5)');
  f = await fila(p);
  conf(f[0].tipo === 'recoleta' && f[0].bebs.split(', ').length === 5 && !f[0].junto, 'a próxima é a recoleta dos 5 no mesmo envio [' + f[0].bebs + ']');
  await p.evaluate(() => { const bt = document.querySelector('.ag-box [data-act="ag-nova"]'); bt.click(); }); await esp(p, 600);
  await p.click('#gv [data-act="ag-ck"][data-g="recs"][data-id="m1:t4"]'); await p.click('#gv [data-act="ag-ck"][data-g="recs"][data-id="m1:t5"]'); await esp(p, 200);
  await p.click('#gv [data-act="ag-nova-ok"]'); await esp(p, 900);
  const sobra = await p.evaluate(() => agRecoletasPend().map(r => r.key).join());
  conf(sobra === 'm1:t4,m1:t5', 'tirou dois: lançou 3 recoletas (uma por bebedouro) e os outros 2 continuam pendentes [' + sobra + ']');
  conf(await p.evaluate(() => S.aguacol.filter(c => c.recoletaDe === 'm1').every(c => c.bebIds.length === 1 && /^B-TESTE/.test(c.pontoNome))), 'cada recoleta tem um bebedouro só, com o nome dele');

  console.log('Tela:');
  conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'não arrasta para o lado');
  conf(!p._er.length, 'sem erros no console' + (p._er.length ? ': ' + p._er.slice(0, 2).join(' | ') : ''));
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
