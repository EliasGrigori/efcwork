/* Fotos da página de aprovação da v0.6.54 (fila do rodízio), do app de verdade em ?demo=1 com os bebedouros B-TESTE (só no simulador).
   Uso: NODE_PATH=$(npm root -g) node tools/visual/v0654/fotos.js <pasta-do-app> <prefixo h|p> [CEL=1] [ESCURO=1]
   h = HOJE (o app no ar, pasta = raiz do repositório), p = PROPOSTA (projeto/dist). Fotos em tools/visual/v0654/fotos. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const DIST = path.resolve(process.argv[2]), PRE = process.argv[3] || 'p', CEL = !!process.env.CEL, ESC = !!process.env.ESCURO;
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', OUT = path.join(__dirname, 'fotos'); fs.mkdirSync(OUT, { recursive: true });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const nome = n => PRE + '-' + (CEL ? 'cel' : ESC ? 'pc-escuro' : 'pc') + '-' + n + '.png';
const semear = (p, extra) => p.evaluate(async extra => {
  const C = Data.col.bind(Data), hoje = hojeISO(), d = n => addDias(hoje, n), velho = '2026-01-01T08:00:00.000Z';
  for (let i = 1; i <= 5; i++) await C('sv2_bebs').set('t' + i, { codigo: 'B-TESTE ' + i, local: 'Simulador', situacao: 'ativo', descricao: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' });
  await C('sv2_analises').set('an1', { tipo: 'AGUA', nome: 'MICROBIOLÓGICA', sigla: 'MIC', lab: 'Aqualab', valor: 85, rev: 0, ativo: true });
  const base = { hora: '08:00', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, coletor: 'Teste', lab: 'Aqualab', envio: '', os: '', resultado: 'CONFORME', obs: '', situacao: 'ativa', valor: 85, agente: [], gravidade: '', criadoEm: velho, criadoPor: 'x', criadoPorNome: 'x' };
  const add = (id, x) => C('sv2_aguacol').set(id, Object.assign({}, base, x));
  const rod = (id, b, n, r) => add(id, { data: d(n), tipoColeta: 'rodizio', rodada: r, pontoRef: 'beb:' + b, pontoNome: 'B-TESTE ' + b.slice(1), bebIds: [b], laudoEm: d(n + 5) });
  await add('h0', { data: d(-205), tipoColeta: 'avulsa', pontoRef: 'beb:t2', pontoNome: 'B-TESTE 2', bebIds: ['t2'], resultado: 'NÃO CONFORME', laudoEm: d(-200) });
  await add('h0r', { data: d(-198), tipoColeta: 'avulsa', pontoRef: 'beb:t2', pontoNome: 'B-TESTE 2', bebIds: ['t2'], recoletaDe: 'h0', laudoEm: d(-195) });
  await rod('r1a', 't1', -30, 'R1'); await rod('r1b', 't2', -30, 'R1'); await rod('r2a', 't3', -15, 'R2'); await rod('r2b', 't4', -15, 'R2');
  if (/mesclada/.test(extra)) await add('m1', { data: d(-5), tipoColeta: 'mesclada', rodada: 'R3', pontoRef: 'mesclada', pontoNome: 'Mesclada · B-TESTE 1 + B-TESTE 2 + B-TESTE 3 + B-TESTE 4 + B-TESTE 5', bebIds: ['t1', 't2', 't3', 't4', 't5'], laudoEm: d(-1), resultado: extra === 'mesclada-nc' ? 'NÃO CONFORME' : 'CONFORME', agente: extra === 'mesclada-nc' ? ['ecoli'] : [] });
  if (extra === 'nc') await C('sv2_aguacol').update('r2a', { resultado: 'NÃO CONFORME', agente: ['coliformes'], gravidade: 'leve' });
}, extra || '');
async function abre(b, extra) {
  const p = await (await b.newContext({ viewport: { width: CEL ? 390 : 1280, height: CEL ? 844 : 860 }, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: CEL ? 2 : 1, colorScheme: ESC ? 'dark' : 'light' })).newPage();
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(URL); await esp(p);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 700);
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p); await semear(p, extra); await esp(p, 800);
  return p;
}
const tira = (p, n, sel) => sel ? p.locator(sel).first().screenshot({ path: path.join(OUT, nome(n)) }) : p.screenshot({ path: path.join(OUT, nome(n)) });
const gaveta = async (p, rola) => { await p.evaluate(() => pjAbre('legado')); await esp(p, 700); if (rola) { await p.evaluate(() => { const l = document.querySelector('#gv .af-l'); if (l && l.previousElementSibling) l.previousElementSibling.scrollIntoView({ block: 'start' }); }); await esp(p, 500); } };
const novo = /aguafila\.js/.test(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'));
const motivo = async (p, t) => { await p.fill('#gv [data-fm="motivo"]', t); await p.click('#gv [data-act="af-mx-ok"]'); await esp(p, 800); };
const linhaBeb = (p, cod) => p.evaluate(cod => { const r = [...document.querySelectorAll('.tb-t tbody tr')].find(r => r.textContent.indexOf(cod) >= 0); if (r) r.click(); }, cod);

(async () => {
  const b = await chromium.launch();
  let p = await abre(b);
  await tira(p, '1-caixa', '.ag-boxes');
  await gaveta(p); await tira(p, '2-gaveta'); if (novo) { await gaveta(p, 1); await tira(p, '2b-fila'); }
  await p.keyboard.press('Escape'); await esp(p);
  await p.evaluate(() => { location.hash = '#/coletas/cadastros'; }); await esp(p, 600); await p.evaluate(() => { S.ccVista = 'pontos'; render(); }); await esp(p, 600);
  await tira(p, '4-pontos');
  if (novo) {
    await linhaBeb(p, 'B-TESTE 5'); await esp(p, 600); await tira(p, '5-tirar');
    await p.keyboard.press('Escape'); await esp(p); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p); }
    /* confirmada + tirar B5 + voltar */
    await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 500); await gaveta(p);
    await p.evaluate(() => { const bt = document.querySelector('#gv [data-act="pj-conf"]'); if (bt) bt.click(); }); await esp(p, 800);
    await p.keyboard.press('Escape'); await esp(p);
    await p.evaluate(() => { location.hash = '#/coletas/cadastros'; }); await esp(p, 600); await p.evaluate(() => { S.ccVista = 'pontos'; render(); }); await esp(p, 600);
    await linhaBeb(p, 'B-TESTE 5'); await esp(p, 500); await motivo(p, 'Bebedouro quebrado na hora da coleta'); await esp(p, 3500);
    await tira(p, '6-fora');
    await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 500); await gaveta(p, 1); await tira(p, '7-troca');
    await p.keyboard.press('Escape'); await esp(p);
    await p.evaluate(() => { location.hash = '#/coletas/cadastros'; }); await esp(p, 600); await p.evaluate(() => { S.ccVista = 'pontos'; render(); }); await esp(p, 600);
    await linhaBeb(p, 'B-TESTE 5'); await esp(p, 500); await motivo(p, 'Consertado pela manutenção'); await esp(p, 3500);
    await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 500); await gaveta(p, 1); await tira(p, '8-voltou');
  }
  await p.close();
  p = await abre(b, 'mesclada'); await tira(p, '3-caixa-mesclada', '.ag-boxes'); await p.close();
  p = await abre(b, 'nc');
  await p.evaluate(() => { const bt = document.querySelector('.ag-box [data-act="ag-nova"]'); if (bt) bt.click(); }); await esp(p, 700);
  if (!novo) await p.evaluate(() => { if (S.fm && S.fm.tipo !== 'recoleta' && typeof DD_AO !== 'undefined') DD_AO.ag('tipo', 'recoleta'); }); await esp(p, 400);
  await tira(p, '9-recoleta'); await p.close();
  p = await abre(b, 'mesclada-nc');
  await p.evaluate(() => { const bt = document.querySelector('.ag-box [data-act="ag-nova"]'); if (bt) bt.click(); }); await esp(p, 700);
  if (!novo) await p.evaluate(() => { if (S.fm && S.fm.tipo !== 'recoleta') DD_AO.ag('tipo', 'recoleta'); }); await esp(p, 400);
  await tira(p, '10-recoleta-mesclada'); await p.close();
  await b.close(); console.log('fotos ' + PRE + (CEL ? ' celular' : ESC ? ' escuro' : ' PC') + ' em ' + OUT);
})().catch(e => { console.error(e); process.exit(2); });
