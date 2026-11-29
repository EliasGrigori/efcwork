/* Fotos da página de aprovação da v0.6.55 (remessas de água junto das outras), do app de verdade em ?demo=1, nomes de teste.
   Uso: NODE_PATH=$(npm root -g) node tools/visual/v0655/fotos.js <pasta-do-app> h|p   (CEL=1, ESCURO=1) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const DIST = path.resolve(process.argv[2]), PRE = process.argv[3] || 'p', CEL = !!process.env.CEL;
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', OUT = path.join(__dirname, 'fotos'); fs.mkdirSync(OUT, { recursive: true });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const nome = n => PRE + '-' + (CEL ? 'cel' : process.env.ESCURO ? 'pc-escuro' : 'pc') + '-' + n + '.png';
const tira = (p, n) => p.screenshot({ path: path.join(OUT, nome(n)) });
const semear = p => p.evaluate(async () => {
  const C = Data.col.bind(Data), hoje = hojeISO(), d = n => addDias(hoje, n), velho = '2026-01-01T08:00:00.000Z';
  for (let i = 1; i <= 3; i++) await C('sv2_bebs').set('t' + i, { codigo: 'B-TESTE ' + i, local: 'Simulador', situacao: 'ativo', criadoEm: velho });
  await C('sv2_analises').set('an1', { tipo: 'AGUA', nome: 'MICROBIOLÓGICA', sigla: 'MIC', lab: 'LAB-TESTE', valor: 85, rev: 0, ativo: true });
  await C('sv2_cfg').set('coletas', { labs: ['LAB-TESTE', 'LAB-TESTE 2'], labAtivo: {}, labPrazo: {} });
  const ag = { hora: '08:00', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, coletor: 'Teste', lab: 'LAB-TESTE', envio: '', os: '', resultado: 'PENDENTE', obs: '', situacao: 'ativa', valor: 85, agente: [], tipoColeta: 'rodizio', criadoEm: velho, criadoPor: 'x' };
  await C('sv2_aguacol').set('w1', Object.assign({}, ag, { data: d(-3), pontoRef: 'beb:t1', pontoNome: 'B-TESTE 1', bebIds: ['t1'] }));
  await C('sv2_aguacol').set('w2', Object.assign({}, ag, { data: d(-3), pontoRef: 'beb:t2', pontoNome: 'B-TESTE 2', bebIds: ['t2'] }));
  await C('sv2_aguacol').set('w3', Object.assign({}, ag, { data: d(-20), envio: d(-19), os: 'OS-TESTE-9', resultado: 'CONFORME', laudoEm: d(-14), pontoRef: 'beb:t3', pontoNome: 'B-TESTE 3', bebIds: ['t3'] }));
  const co = { tipo: 'SOLO', analiseNome: 'QUÍMICA', sigla: 'QUI', lab: 'LAB-TESTE', situacao: 'ativa', enviado: false, envio: '', criadoEm: velho, criadoPor: 'x' };
  await C('sv2_coletas').set('s1', Object.assign({}, co, { data: hoje, talhao: 'TALHÃO-TESTE 1' }));
  await C('sv2_coletas').set('s2', Object.assign({}, co, { data: d(-30), talhao: 'TALHÃO-TESTE 2', enviado: true, envio: d(-29), os: 'OS-TESTE-1', nfEnvio: '123', rastreio: 'AB123456789BR' }));
});
async function abre(b) {
  const p = await (await b.newContext({ viewport: { width: CEL ? 390 : 1280, height: CEL ? 844 : 860 }, hasTouch: CEL, isMobile: CEL, colorScheme: process.env.ESCURO ? 'dark' : 'light' })).newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await esp(p, 400);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 700);
  await p.evaluate(() => { location.hash = '#/coletas/envio'; }); await esp(p, 300); await semear(p); await esp(p, 800);
  return p;
}

(async () => {
  const b = await chromium.launch(); const p = await abre(b), novo = await p.evaluate(() => typeof arRemessas === 'function');
  await tira(p, '1-remessas');
  await p.evaluate(() => { const k = arLoteK(S.aguacol.find(c => c.id === 'w3')); arAbreLote(k); }); await esp(p, 700); await tira(p, '2-gaveta-agua');
  if (novo) { await p.click('#gv [data-act="co-anx"]'); await esp(p, 500); await p.evaluate(() => DD_AO.lc('cotr', 'linha')); await esp(p, 300); await tira(p, '3-anexos-agua'); }
  for (let i = 0; i < 3 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); } }
  await p.evaluate(() => { location.hash = '#/coletas/envio'; }); await esp(p, 500);
  await p.evaluate(() => { const b = document.querySelector('[data-act="co-env"]'); if (b) b.click(); }); await esp(p, 700);
  if (novo) { await p.click('#gv [data-act="co-ck"][data-id="s1"]'); await p.click('#gv [data-act="co-ck"][data-id="a:w1"]'); await esp(p, 400); } else { const s = await p.$('#gv [data-act="co-ck"][data-id="s1"]'); if (s) { await s.click(); await esp(p, 300); } }
  await tira(p, '4-enviar');
  if (novo) { await p.evaluate(() => { const l = document.querySelector('#gv [data-dd="lc:cotr"], #gv .dd[data-dd="lc:cotr"]'); if (l) l.scrollIntoView({ block: 'center' }); }); await esp(p, 300); await tira(p, '5-transporte'); }
  for (let i = 0; i < 3 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); } }
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 600); await p.evaluate(() => agAbre('w1')); await esp(p, 700); await tira(p, '6-coleta-agua');
  await b.close(); console.log('fotos ' + PRE);
})().catch(e => { console.error(e); process.exit(2); });
