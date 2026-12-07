/* EFCwork · teste da v0.6.55 — o mesmo Enviar para campo e água; remessas de água em Coletas › Envio › Remessas; transporte. ?demo=1, nomes de teste.
   Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0655.js   (CEL=1, ESCURO=1, EFC_DIST=<pasta> prova o antes, TELAS=<pasta> fotos)
   Decisões do Elias de 28/11 22:4x (dossiê): água sempre em remessa separada; NF, cupom e rastreio também na água; Transporte: Correios, Carro de linha,
   Transportadora, Em mão; o rastreio só em Correios; o histórico da água continua só na aba Água. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist');
const URL = 'file://' + path.join(DIST, 'index.html') + '?demo=1', CEL = !!process.env.CEL, TELAS = process.env.TELAS || '';
let ok = 0, falhas = 0;
const conf = (c, msg) => { if (c) { ok++; console.log('  ok  ' + msg); } else { falhas++; console.log('  FALHA  ' + msg); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome, sel) => { if (!TELAS) return; fs.mkdirSync(TELAS, { recursive: true }); const f = path.join(TELAS, nome + (CEL ? '-cel' : process.env.ESCURO ? '-escuro' : '') + '.png'); if (sel) await p.locator(sel).first().screenshot({ path: f }); else await p.screenshot({ path: f }); };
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
const linhas = p => p.evaluate(() => [...document.querySelectorAll('.tb-t tbody tr')].map(r => r.textContent));

(async () => {
  const b = await chromium.launch();
  const p = await abre(b);
  console.log('Remessas (' + (CEL ? 'celular' : 'PC') + '):');
  let l = await linhas(p);
  conf(l.some(t => /Água/.test(t) && /LAB-TESTE/.test(t)), 'a remessa de água (B-TESTE 3, já enviada) aparece em Coletas › Envio › Remessas, Material "Água" [' + l.length + ' linhas]');
  conf(l.some(t => /Solo/.test(t)), 'a remessa de solo continua lá');
  if (await p.evaluate(() => typeof arRemessas === 'function')) conf(/3 não enviadas/i.test(await p.evaluate(async () => { /* v0.6.89: o contador foi para o ícone de informação ao lado do nome */ const i = document.querySelector('.cs-ph .ci-i'); if (!i) return ''; i.click(); await new Promise(r => setTimeout(r, 300)); const pn = document.querySelector('.ci-pn'), t = pn ? [...pn.children].map(d => { const v = d.querySelector('b'), r = d.querySelector('span'); return (v ? v.textContent + ' ' : '') + (r ? r.textContent : d.textContent); }).join(' | ') : ''; hpFecha(); return t; })), 'o contador "não enviadas" conta a água também (1 de solo + 2 de água), no ícone de informação');
  await foto(p, 'v0655-remessas');
  if (!(await p.evaluate(() => typeof arRemessas === 'function'))) { await b.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falhas (app antigo: prova do antes)'); process.exit(falhas ? 1 : 0); }
  await p.evaluate(() => { const r = [...document.querySelectorAll('.tb-t tbody tr')].find(r => /Água/.test(r.textContent)); r.click(); }); await esp(p, 600);
  const gv = await p.textContent('#gv');
  conf(/Remessa de água/.test(gv) && /B-TESTE 3/.test(gv), 'tocar na linha da água abre a gaveta da remessa de água');
  conf(/Envio · NF, cupom e rastreio/.test(gv) && !!(await p.$('#gv [data-act="co-anx"]')), 'a gaveta da água tem a parte de NF, cupom e rastreio e o ícone para anexar');
  await p.click('#gv [data-act="co-anx"]'); await esp(p, 500);
  conf(/Transporte/.test(await p.textContent('#gv')) && !(await p.$('#gv [data-fm="rastreio"]')), 'NF, cupom e rastreio da água: tem Transporte; sem Correios, sem o campo do rastreio');
  await p.evaluate(() => DD_AO.lc('cotr', 'linha')); await esp(p, 200);
  await p.fill('#gv [data-fm="nf"]', 'NF-TESTE 77'); await p.click('#gv [data-act="co-anx-ok"]'); await esp(p, 800);
  conf(await p.evaluate(() => { const c = S.aguacol.find(x => x.id === 'w3'); return c.transporte === 'linha' && c.nfEnvio === 'NF-TESTE 77'; }), 'guardou o Transporte (Carro de linha) e a NF na coleta de água');
  await p.keyboard.press('Escape'); await esp(p, 300); await p.keyboard.press('Escape'); await esp(p, 300);
  l = await linhas(p);
  conf(l.some(t => /Água/.test(t) && /Carro de linha/.test(t) && /NF-TESTE 77/.test(t)), 'a linha da água mostra Transporte e NF');

  console.log('Enviar:');
  await p.click('[data-act="co-env"]'); await esp(p, 600);
  let tx = await p.textContent('#gv');
  conf(/TALHÃO-TESTE 1/.test(tx) && /B-TESTE 1/.test(tx) && /B-TESTE 2/.test(tx), 'o Enviar lista a amostra de solo e as 2 coletas de água não enviadas');
  await p.click('#gv [data-act="co-ck"][data-id="s1"]'); await p.click('#gv [data-act="co-ck"][data-id="a:w1"]'); await esp(p, 300);
  conf(/a água vai em remessa separada/.test(await p.textContent('#gv')), 'solo e água marcados juntos: avisa que a água vai em remessa separada');
  await p.evaluate(() => DD_AO.lc('cotr', 'correios')); await esp(p, 200);
  conf(!!(await p.$('#gv [data-fm="rastreio"]')), 'Correios mostra o campo do rastreio');
  await foto(p, 'v0655-enviar');
  await p.evaluate(() => DD_AO.lc('cotr', 'linha')); await esp(p, 200);
  conf(!(await p.$('#gv [data-fm="rastreio"]')), 'Carro de linha esconde o rastreio');
  await p.evaluate(() => DD_AO.lc('comat', 'AGUA')); await esp(p, 200);
  tx = await p.textContent('#gv');
  conf(/B-TESTE 1/.test(tx) && !/TALHÃO-TESTE 1/.test(tx), 'o filtro Material "Água" mostra só a água');
  await p.click('#gv [data-act="co-env-ok"]'); await esp(p, 1200);
  const r = await p.evaluate(() => ({ s1: S.coletas.find(x => x.id === 's1'), w1: S.aguacol.find(x => x.id === 'w1'), w2: S.aguacol.find(x => x.id === 'w2') }));
  conf(r.s1.enviado && r.s1.transporte === 'linha' && r.w1.envio === (await p.evaluate(() => hojeISO())) && r.w1.transporte === 'linha' && !r.w1.enviado && !r.w2.envio, 'enviou o solo e o B-TESTE 1 (com o transporte); o B-TESTE 2 continua não enviado');
  conf(await p.evaluate(() => { const ks = arRemessas().map(x => x.id), kc = coRemessas().map(x => x.id); return ks.some(k => /^agua:/.test(k)) && kc.every(k => !/^agua:/.test(k)) && ks.length === 2; }), 'duas remessas: a de água separada da de solo');
  if (await p.$('[data-act="kt-pap-fecha"], #gv')) { await p.keyboard.press('Escape'); await esp(p, 300); }
  console.log('Aba Água:');
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 600);
  conf((await p.textContent('.cs-acts [data-act="co-env"][data-mat="AGUA"] .cs-bdg').catch(() => '')) === '1', 'a aba Água tem "Enviar" com 1 na bolinha (o B-TESTE 2 que falta; v0.6.88)');
  await p.evaluate(() => agAbre('w2')); await esp(p, 600);
  conf(!!(await p.$('#gv [data-act="co-env"][data-id="a:w2"]')) && !/Informar envio/.test(await p.textContent('#gv')), 'na coleta não enviada o botão é "Enviar" (o mesmo do campo)');
  await p.click('#gv [data-act="co-env"][data-id="a:w2"]'); await esp(p, 600);
  conf(await p.evaluate(() => S.fm && S.fm.k === 'coenv' && S.fm.sel['a:w2'] && S.fm.mat === 'AGUA' && S.fm.tr === 'linha'), 'abre o Enviar com ela marcada, Material Água e Carro de linha');
  await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); }
  await p.evaluate(() => agAbre('w1')); await esp(p, 600);
  conf(/Corrigir envio/.test(await p.textContent('#gv')), 'na enviada continua "Corrigir envio"');
  console.log('Cenários do revisor:');
  await p.evaluate(async () => { await Data.col('sv2_users').set('u-lider', { nome: 'Líder Teste', login: 'lider.teste', perfil: 'principal', ativo: true, atribuicoes: ['coletas'], criadoEm: '2026-01-01' }); }); await esp(p, 400);
  const viraColab = () => p.evaluate(() => { S._u0 = S.user; S.user = Object.assign({}, S.user, { perfil: 'secundario', estrela: false }); });
  const voltaAdm = () => p.evaluate(() => { S.user = S._u0; });
  for (let i = 0; i < 3 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); } }
  /* 1: água com pedido retroativo pendente não volta para o Enviar */
  await viraColab();
  const r1 = await p.evaluate(async () => { const ok0 = coPode(); lcAbrir({ k: 'coenv', sel: { 'a:w2': true }, mat: 'AGUA', tr: 'linha', data: addDias(hojeISO(), -1), lab: '', nf: '', rastreio: '', obs: '', cupom: '' }, null); await coEnvOk(); await new Promise(r => setTimeout(r, 500));
    return { ok0, ped: S.aprov.filter(a => a.tipo === 'envio_retro' && a.status === 'pendente' && a.payload.itens.some(x => x.id === 'w2' && x.col === 'sv2_aguacol')).length, lista: arNaoEnviadas().map(c => c.id), env: S.aguacol.find(c => c.id === 'w2').envio }; });
  conf(r1.ok0 && r1.ped === 1 && !r1.env && r1.lista.indexOf('w2') < 0, 'Colaborador com data de ontem: vira pedido; a coleta sai do Enviar e não pede de novo [' + JSON.stringify(r1) + ']');
  await p.evaluate(() => agAbre('w2')); await esp(p, 500);
  conf(/Envio aguardando confirmação/.test(await p.textContent('#gv')) && !(await p.$('#gv [data-act="co-env"]')), 'a coleta mostra "Envio aguardando confirmação" no lugar do Enviar');
  /* 5: Corrigir envio para trás vira pedido; apagar o envio, não pode */
  await p.evaluate(() => agAbre('w1')); await esp(p, 400); await p.click('#gv [data-act="ag-env"]'); await esp(p, 400);
  const e5 = await p.evaluate(async () => { S.fm.envio = addDias(hojeISO(), -2); S.fm.os = 'OS-TESTE-5'; await agEnvOk(); await new Promise(r => setTimeout(r, 500)); const c = S.aguacol.find(x => x.id === 'w1'); return { envio: c.envio, os: c.os, ped: S.aprov.some(a => a.status === 'pendente' && a.payload && a.payload.itens.some(x => x.id === 'w1' && x.corr)) }; });
  conf(e5.envio === (await p.evaluate(() => hojeISO())) && e5.os === 'OS-TESTE-5' && e5.ped, 'Colaborador: "Corrigir envio" para trás vira pedido (a data fica até confirmarem) e a O.S grava [' + JSON.stringify(e5) + ']');
  await p.evaluate(() => agAbre('w1')); await esp(p, 400); await p.click('#gv [data-act="ag-env"]'); await esp(p, 400);
  await p.evaluate(async () => { S.fm.envio = ''; await agEnvOk(); }); await esp(p, 300);
  conf(/Só o Líder/.test(await p.textContent('#gv')), 'Colaborador não apaga o envio');
  for (let i = 0; i < 3 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); } }
  await voltaAdm();
  await p.evaluate(async () => { for (const a of S.aprov.filter(x => x.status === 'pendente')) await Aprov.decidir(a.id, true); }); await esp(p, 600);
  const ap = await p.evaluate(() => ({ w1: S.aguacol.find(c => c.id === 'w1').envio, w2: S.aguacol.find(c => c.id === 'w2').envio, d2: addDias(hojeISO(), -2), d1: addDias(hojeISO(), -1) }));
  conf(ap.w1 === ap.d2 && ap.w2 === ap.d1, 'o Administrador confirma: os dois envios da água entram na coleção certa (' + JSON.stringify(ap) + ')');
  /* 3 e 4: água no futuro ou depois do laudo */
  await p.evaluate(async () => { const C = Data.col('sv2_aguacol'); await C.set('w4', { hora: '08:00', analiseId: 'an1', analiseNome: 'MICROBIOLÓGICA', qtd: 1, lab: 'LAB-TESTE', envio: '', resultado: 'CONFORME', laudoEm: addDias(hojeISO(), -1), situacao: 'ativa', tipoColeta: 'avulsa', data: addDias(hojeISO(), -3), pontoRef: 'beb:t1', pontoNome: 'B-TESTE 1', bebIds: ['t1'], criadoEm: '2026-01-01', criadoPor: 'x' }); }); await esp(p, 400);
  const m34 = await p.evaluate(async () => { const out = []; for (const d of [addDias(hojeISO(), 3), hojeISO()]) { lcAbrir({ k: 'coenv', sel: { 'a:w4': true }, mat: 'AGUA', tr: 'linha', data: d, lab: '', nf: '', rastreio: '', obs: '', cupom: '' }, null); await coEnvOk(); out.push((S.fm && S.fm.msg) || ''); lcFim(); } return out; });
  conf(/depois de hoje/.test(m34[0]) && /depois da data do laudo/.test(m34[1]), 'o Enviar da água recusa data no futuro e envio depois do laudo');
  /* 2: o formulário de anexos não troca o transporte sem a pessoa mexer */
  const k2 = await p.evaluate(() => arLoteK(S.aguacol.find(c => c.id === 'w3')));
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('w3', { nfEnvio: '' }); }); await esp(p, 300);
  await p.evaluate(k => { arAbreLote(k); }, k2); await esp(p, 500); await p.click('#gv [data-act="co-anx"]'); await esp(p, 400);
  conf(await p.evaluate(() => S.fm.tr === 'linha'), 'o formulário de anexos abre com o transporte do lote (Carro de linha)');
  conf(/B-TESTE 3/.test(await p.textContent('#gv')), 'o formulário de anexos mostra o nome do ponto de água');
  await p.fill('#gv [data-fm="nf"]', 'NF-TESTE 88'); await p.click('#gv [data-act="co-anx-ok"]'); await esp(p, 600);
  conf(await p.evaluate(() => { const c = S.aguacol.find(x => x.id === 'w3'); return c.transporte === 'linha' && c.nfEnvio === 'NF-TESTE 88'; }), 'guardar só a NF não apaga o transporte');
  for (let i = 0; i < 3 && await p.$('#gv'); i++) { await p.keyboard.press('Escape'); await esp(p, 300); if (await p.$('[data-act="cf-sim"]')) { await p.click('[data-act="cf-sim"]'); await esp(p, 300); } }
  /* 8: Sem rastreio só para Correios */
  conf(await p.evaluate(() => arRemessas().filter(r => !r.rastreio && (!r.tr || /Correios/.test(r.tr))).length === 0), 'filtro "Sem rastreio" não pega a remessa de água de Carro de linha');
  /* 11: o pedido pendente olha a coleção */
  conf(await p.evaluate(() => { S.aprov.push({ tipo: 'envio_retro', status: 'pendente', payload: { itens: [{ id: 's9', col: 'sv2_aguacol' }] } }); const r = !coRetroPend('s9') && coRetroPend('s9', 'sv2_aguacol'); S.aprov.pop(); return r; }), 'o pedido de água não esconde uma amostra de campo com o mesmo id');

  conf(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'não arrasta para o lado');
  conf(!p._er.length, 'sem erros no console' + (p._er.length ? ': ' + p._er.slice(0, 2).join(' | ') : ''));
  await b.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
