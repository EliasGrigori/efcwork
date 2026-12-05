/* EFCwork · teste da v0.6.86 — sequência de 05/12 (Elias): (1) rodízio dos bebedouros fixo no dia da semana (sem realinho de 15 dias);
   (2) Relatórios sem "Coletas em aberto"; (4) detalhes da tela de restaurar. ?demo=1
   Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0686.js   (EFC_DIST=<pasta> testa outro app, ex.: o no ar, para provar o antes; CEL=1 celular) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist');
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', CEL = !!process.env.CEL, TELAS = process.env.TELAS || '';
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome) => { if (TELAS) { fs.mkdirSync(TELAS, { recursive: true }); await p.screenshot({ path: path.join(TELAS, nome + (CEL ? '-cel' : '') + '.png') }); } };
async function abre(b) {
  const w = CEL ? 390 : 1280, p = await (await b.newContext({ viewport: { width: w, height: 860 }, hasTouch: CEL, isMobile: CEL })).newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await esp(p, 400);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 700);
  return p;
}
/* O caso do Elias: rodízio quinzenal às terças; um realinho antigo (gravado pela v0.6.85) a cada 15 dias, partindo de uma terça;
   a coleta foi feita na terça T (como 01/12) e ficou ligada à data do calendário antigo T+1 (quarta). Na v0.6.85 a próxima saía em T+16 (quinta, "dia 17"). */
const semear = p => p.evaluate(async () => {
  const C = Data.col.bind(Data), hoje = hojeISO(), velho = '2026-01-01T08:00:00.000Z';
  let T = addDias(hoje, -4); while (new Date(T + 'T12:00:00').getDay() !== 2) T = addDias(T, -1);
  for (let i = 1; i <= 4; i++) await C('sv2_bebs').set('t' + i, { codigo: 'B-TESTE ' + i, local: 'Simulador', situacao: 'ativo', descricao: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' });
  await C('sv2_analises').set('an1', { tipo: 'AGUA', nome: 'MICROBIOLÓGICA', sigla: 'MIC', lab: 'Aqualab', valor: 85, rev: 0, ativo: true });
  await C('sv2_aguaproj').set('legado', { legado: true, nome: 'Rodízio dos bebedouros', pontos: ['beb:t1', 'beb:t2', 'beb:t3', 'beb:t4'], porVez: 2, mesclada: true, analiseId: 'an1', analiseIds: ['an1'], lab: '',
    cadaSemanas: 2, dia: 2, hora: '08:00', inicio: addDias(T, -28), confirmadas: {}, remarcadas: { [addDias(T, -14)]: { data: addDias(T, -14), hora: '09:00', motivo: 'teste antigo', porNome: 'x', ts: velho } }, puladas: {},
    realinhos: [{ oc: addDias(T, -14), data: addDias(T, -14), passo: 15, modo: 'todas', motivo: 'teste antigo', porNome: 'x', ts: velho }], fixas: [], ativo: true, criadoEm: velho, atualizadoEm: velho });
  const base = { hora: '08:00', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, coletor: 'Teste', lab: 'Aqualab', envio: '', os: '', resultado: 'CONFORME', obs: '', situacao: 'ativa', valor: 85, agente: [], gravidade: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x', projetoId: 'legado', tipoColeta: 'rodizio' };
  await C('sv2_aguacol').set('c1', Object.assign({}, base, { data: T, ocorrencia: addDias(T, 1), rodada: 'R1', pontoRef: 'beb:t1', pontoNome: 'B-TESTE 1', bebIds: ['t1'] }));
  await C('sv2_aguacol').set('c2', Object.assign({}, base, { data: T, ocorrencia: addDias(T, 1), rodada: 'R1', pontoRef: 'beb:t2', pontoNome: 'B-TESTE 2', bebIds: ['t2'] }));
  await C('sv2_aguacol').set('cA', Object.assign({}, base, { data: addDias(T, -28), ocorrencia: addDias(T, -28), rodada: 'RA', pontoRef: 'beb:t4', pontoNome: 'B-TESTE 4', bebIds: ['t4'] }));
  await C('sv2_aguacol').set('c0', Object.assign({}, base, { data: addDias(T, -14), ocorrencia: addDias(T, -14), rodada: 'R0', pontoRef: 'beb:t3', pontoNome: 'B-TESTE 3', bebIds: ['t3'] }));
  return T;
});
const dow = iso => new Date(iso + 'T12:00:00').getDay();
(async () => {
  const b = await chromium.launch();
  const p = await abre(b);
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 300);
  const T = await semear(p); await esp(p, 900);
  console.log('Rodízio dos bebedouros fixo na terça (caso do Elias, coleta na terça ' + T + '):');
  const r = await p.evaluate(T => { const L = pjDe('legado'), x = pjProxima(L), l = pjPendentes(L, 4); return { prox: x && x.data, sit: x && x.sit, lista: l.map(y => y.data), atrasadas: l.filter(y => y.sit === 'atrasada').map(y => y.data), fila: typeof afFila === 'function' ? afFila(3).map(it => it.data || it.oc) : [] }; }, T);
  const somaD = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  console.log('    próxima: ' + r.prox + ' (' + ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][dow(r.prox)] + ') · próximas: ' + r.lista.join(', '));
  conf(r.prox === somaD(T, 14), 'a próxima é a terça duas semanas depois da coleta (' + somaD(T, 14) + '), não a quinta ' + somaD(T, 16));
  conf(r.lista.length === 4 && r.lista.every(d => dow(d) === 2), 'as 4 próximas caem todas na terça');
  conf(!r.atrasadas.length, 'a terça da coleta feita não aparece atrasada (a coleta ligada à data antiga a cobre)');
  conf(r.fila.length && r.fila.every(d => dow(d) === 2), 'Próximas coletas do rodízio (fila) também na terça');
  /* remarcar: só aquela data */
  await p.click('.ag-box[data-id="legado"] .ag-bq'); await esp(p, 600);
  const txtGv = await p.textContent('#gv');
  conf(!/Realinhado/.test(txtGv), 'o detalhe do projeto não mostra mais "Realinhado"');
  await foto(p, 'v0686-rodizio-detalhe');
  const ocL = await p.evaluate(() => pjProxima(pjDe('legado')).oc);
  await p.click('#gv [data-act="pj-rem"]'); await esp(p, 400);
  conf(/Só esta data muda/.test(await p.textContent('#gv')), 'Remarcar avisa: só esta data muda');
  await p.evaluate(() => { S.fm.data = addDias(pjProxima(pjDe('legado')).data, 2); gvDesenha(true); }); await p.fill('#gv [data-fm="motivo"]', 'Sem transporte na terça'); await foto(p, 'v0686-rodizio-remarcar');
  await p.click('#gv [data-act="pj-rem-ok"]'); await esp(p, 800);
  const d2 = await p.evaluate(oc => { const L = pjDe('legado'), l = pjPendentes(L, 3); return { n: (L.realinhos || []).length, rem: (L.remarcadas || {})[oc], l: l.map(y => ({ oc: y.oc, data: y.data })) }; }, ocL);
  conf(d2.rem && d2.n === 1, 'remarcou só esta data e não gravou realinho novo');
  conf(d2.l[0] && d2.l[0].data === somaD(ocL, 2) && d2.l.slice(1).every(y => dow(y.data) === 2), 'a remarcada fica na quinta; as seguintes continuam na terça');
  /* domingo no editor */
  const dias = await p.evaluate(() => typeof PJ_DIAS_UT !== 'undefined' ? PJ_DIAS_UT.slice() : []);
  conf(dias.indexOf(0) >= 0 && dias.length === 7, 'o "Dia" do projeto vai de segunda a domingo');
  await p.keyboard.press('Escape'); await esp(p, 300); await p.keyboard.press('Escape'); await esp(p, 300);

  console.log('Relatórios sem "Coletas em aberto":');
  const txt = await p.evaluate(() => JSON.stringify(typeof AR_PLANO !== 'undefined' ? AR_PLANO : {}) + ' ' + (AREAS.find(a => a.id === 'relatorios') || {}).parcial);
  conf(!/Coletas em aberto/i.test(txt), 'nenhum texto promete "Coletas em aberto"');

  conf(!p._er.length, 'sem erros no console' + (p._er.length ? ': ' + p._er.slice(0, 2).join(' | ') : ''));
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
