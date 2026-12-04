/* Cwork v0.6.75 · trocar o código do talhão, trocando em tudo (pedido do Elias de 03/12). Dados inventados. Na v0.6.74 tem de falhar.
   Uso: CW_DIST=<dist> NODE_PATH=$(npm root -g) node t_v0675.js   (FOTOS=<pasta>, PC=1) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.CW_DIST || path.join(RAIZ, 'dist'));
const FOTOS = process.env.FOTOS || '', PC = !!process.env.PC;
const MON = path.resolve(process.env.MON_DIR || path.join(RAIZ, '..', 'monitoramento'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
let PG = null; /* FOTOS=<pasta>: guarda claro e escuro */
const foto = async n => { if (!FOTOS) return; for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
const A = 'TX01TAI24', N = 'TX05TAI24';
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext(Object.assign({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }, PC ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
  const p = await ctx.newPage(); p._er = []; PG = p;
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[5-9]|[89]\d)$/.test(v), 'versão 0.6.75 ou mais nova (' + v + ')');
  /* dados inventados: nenhum nome, talhão ou número é da fazenda */
  const semeia = () => p.evaluate(async ([A, N]) => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], labModelo: { 'LAB TESTE': 'completa' }, fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: 7 }, { prefixo: 'UY', nome: 'Fazenda Outra', unidade: 'matriz', numero: 8 }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }, { nome: 'FRUTA VERDE', gera: ['FRUTA'] }, { nome: 'COMPOSTO', gera: ['COMPOSTO'] }] });
    await D('sv2_talhoes', 'T1', { codigo: A, ativo: true, hectares: 3, cultura: 'MAMÃO', variedade: 'TAINUNG', pivo: 'Pivô Teste' });
    await D('sv2_talhoes', 'T2', { codigo: 'TX02TAI24', ativo: true, hectares: 2, cultura: 'ACEROLA' });
    await D('sv2_talhoes', 'T3', { codigo: 'TX03TAI24', ativo: true, hectares: 1, cultura: 'ACEROLA', codigosAntes: [{ cod: 'TX09TAI24', ate: '2026-10-01T10:00:00Z' }] });
    await D('sv2_analises', 'an1', { tipo: 'SOLO', nome: 'COMPLETA', sigla: 'C', lab: 'LAB TESTE', valor: 100, ativo: true });
    const col = (id, o) => D('sv2_coletas', id, Object.assign({ situacao: 'ativa', data: '2026-11-10', semana: 46, lab: 'LAB TESTE', analiseId: 'an1', analiseNome: 'COMPLETA', valor: 100, criadoEm: '2026-11-10T09:00:00Z', historico: [] }, o));
    await col('c1', { tipo: 'SOLO', talhao: A, envio: '2026-11-11', enviado: true, os: '123' });
    await col('f1', { tipo: 'FRUTA', talhao: A, identificacao: 'MAMÃO TX01 C', rastreabilidade: '202611100701' });
    await col('f2', { tipo: 'FRUTA', talhao: A, identificacao: 'MAMÃO TX01 C', rastreabilidade: '202611100701', envio: '2026-11-11', enviado: true });
    await col('f3', { tipo: 'FRUTA', talhao: A, identificacao: 'ESCRITO A MÃO', rastreabilidade: 'MEU-NUMERO' });
    await col('o1', { tipo: 'SOLO', talhao: 'TX02TAI24' });
    await col('k1', { tipo: 'COMPOSTO', talhao: '', loteComp: A });
    await D('sv2_prog', 'p1', { tipo: 'SOLO', talhao: A, data: '2026-12-10', situacao: 'ativa' });
    await D('sv2_prog', 'p2', { tipo: 'COMPOSTO', talhao: A, data: '2026-12-10', situacao: 'ativa' });
    await D('sv2_rodizio', 'r1', { nome: 'Solo 2026', tipo: 'SOLO', freq: 'S', ano: '2026', ativo: true, areas: [A, 'TX02TAI24'], progs: { '2026-S2': { [A]: { data: '2026-12-12', coletor: 'ANA' }, 'TX02TAI24': { data: '2026-12-13' } } }, liberadas: { '2026-S2': { [A]: { motivo: 'teste', ts: '2026-07-02T00:00:00Z', porSup: true } } }, fechados: { '2026-S1': { ts: '2026-06-30T00:00:00Z', snap: [{ area: A, st: 'falta' }, { area: 'TX02TAI24', st: 'coletada' }], motivos: { [A]: 'CHUVA' } } } });
    await D('sv2_rodizio', 'r2', { nome: 'Composto 2026', tipo: 'COMPOSTO', freq: 'S', ano: '2026', ativo: true, areas: [A] });
  }, [A, N]);
  await semeia(); await esp(p, 400);
  await p.evaluate(() => { ir('coletas', 'cadastros'); }); await esp(p, 700);
  const le = (c, id) => p.evaluate(([c, id]) => Data.col(c).get(id), [c, id]);
  const abre = async id => { await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } S.fm = null; }); await p.evaluate(id => ccAbre('talhoes', id), id); await esp(p, 450); };
  const msg = () => p.evaluate(() => (document.querySelector('#gv .fm-msg') || {}).textContent || '');
  const clica = async s => { await p.evaluate(() => { const t = document.querySelector('#sn-toast'); if (t) t.remove(); }); /* o aviso de aprovação do dado de teste cobre o botão no PC */ await p.click(s); await esp(p, 500); };

  await abre('T1'); await clica('#gv [data-act="cc-editar"]');
  const tem = await p.$('#gv [data-act="tc-abre"]'); conf(!!tem, 'no Editar, ao lado do código há o botão Trocar');
  if (!tem) { await b.close(); srv.close(); console.log('\n' + (falhas) + ' FALHA(S) (sem o botão, o resto não roda)'); process.exit(1); }
  const med = await p.evaluate(() => { const i = document.querySelector('#gv .tc-qr .fm-i').getBoundingClientRect(), bt = document.querySelector('#gv .tc-qr .bt').getBoundingClientRect(); return [Math.round(i.height), Math.round(bt.height), Math.round(i.top), Math.round(bt.top)]; });
  conf(med[0] === med[1] && med[2] === med[3], 'campo e botão na mesma linha e altura (' + med + ')');
  await foto('/1-editar');
  await clica('#gv [data-act="tc-abre"]');
  const confere = async (novo, motivo) => { await p.fill('#gv [data-fm="novo"]', novo); await p.fill('#gv [data-fm="motivo"]', motivo == null ? 'código digitado errado' : motivo); await esp(p, 1300); /* v0.6.76: a troca pergunta o que acontece com o já coletado; aqui é sempre "vai para o código novo" */ if (await p.$('#gv [data-dd="tc:modo"]') && await p.evaluate(() => S.fm && S.fm.modo !== 'tudo')) { await p.click('#gv [data-dd="tc:modo"] .dd-b'); await esp(p, 200); await p.click('#gv [data-dd="tc:modo"] li[data-v="tudo"]'); await esp(p, 300); } await clica('#gv [data-act="tc-ver"], #gv [data-act="tc-ok"]'); };
  const recusa = async (novo, re, rot, motivo) => { await confere(novo, motivo); const m = await msg(); conf(re.test(m) && !(await p.$('#tc-res')), rot + ' (' + m + ')'); };
  await recusa(A, /Esse já é o código/, 'o mesmo código: recusa');
  await recusa('ZZ01TAI24', /Não há fazenda com o prefixo ZZ/, 'fazenda sem cadastro: recusa');
  await recusa('TX05.A', /só com letras, números/, 'ponto no código: recusa');
  await recusa('TX02TAI24', /Já existe o talhão/, 'código de outro talhão: recusa');
  await recusa('TX09TAI24', /já foi o código do talhão TX03TAI24/, 'código antigo de outro talhão: recusa');
  await recusa(N, /Escreva o motivo/, 'sem motivo: recusa', '');
  await p.evaluate(() => Data.col('sv2_coletas').set('z1', { tipo: 'SOLO', talhao: 'TX06TAI24', data: '2026-01-01' }));
  await recusa('TX06TAI24', /Já há registros com o código TX06TAI24 \(1 amostra/, 'código que já tem registros: recusa');
  await p.evaluate(A => Data.col('sv2_aprov').set('ap1', { status: 'pendente', tipo: 'recoleta_plano', titulo: 'Recoleta de teste', refId: 'r1:2026-S2:' + A, payload: { rid: 'r1', pk: '2026-S2', area: A }, ts: '2026-12-01T00:00:00Z' }), A);
  await recusa(N, /Decida antes o pedido que espera aprovação: Recoleta de teste/, 'pedido de aprovação esperando: recusa');
  await p.evaluate(() => Data.col('sv2_aprov').update('ap1', { status: 'aprovado' }));
  /* revisor 1: pedido que cita uma AMOSTRA do talhão (a fruta já foi ao laboratório, mas só ganha "envio" quando aprovarem) */
  await p.evaluate(() => Data.col('sv2_aprov').set('ap2', { status: 'pendente', tipo: 'envio_retro', titulo: 'Envio retroativo de teste', refTipo: 'coleta', refId: 'o1', payload: { itens: [{ id: 'o1', patch: {} }, { id: 'f1', patch: { enviado: true, envio: '2026-11-11' } }], data: '2026-11-11' }, ts: '2026-12-01T00:00:00Z' }));
  await recusa(N, /pedido que espera aprovação: Envio retroativo de teste/, 'envio retroativo esperando (amostra do talhão no meio da lista): recusa');
  await p.evaluate(() => Data.col('sv2_aprov').update('ap2', { status: 'aprovado' }));
  await p.evaluate(() => Data.col('sv2_aprov').set('ap3', { status: 'pendente', tipo: 'corrigir_os', titulo: 'Corrigir O.S de teste', refTipo: 'coleta', refId: 'o1', payload: { ids: ['o1', 'c1'], os: '999' }, ts: '2026-12-01T00:00:00Z' }));
  await recusa(N, /pedido que espera aprovação: Corrigir O\.S de teste/, 'correção de O.S esperando: recusa');
  await p.evaluate(() => Data.col('sv2_aprov').update('ap3', { status: 'aprovado' }));
  await p.evaluate(() => Data.col('sv2_aprov').set('ap4', { status: 'pendente', tipo: 'envio_retro', titulo: 'De outro talhão', refTipo: 'coleta', refId: 'o1', payload: { itens: [{ id: 'o1', patch: {} }] }, ts: '2026-12-01T00:00:00Z' }));
  await ctx.setOffline(true); await recusa(N, /Sem internet/, 'sem internet: recusa'); await ctx.setOffline(false);
  await confere(N);
  const res = await p.evaluate(() => (document.querySelector('#tc-res') || {}).innerText || '');
  conf(/Amostras\s*4/.test(res) && /Programações\s*1/.test(res) && /Planos de coleta\s*1/.test(res) && /2 amostras ainda não enviadas: se a etiqueta já foi impressa, imprima de novo \(1 de fruta muda/.test(res) && /2 amostras já enviadas/.test(res) && !/outra fazenda/.test(res), 'Conferir mostra o que vai mudar; pedido de outro talhão não atrapalha (' + res.replace(/\s+/g, ' ').slice(0, 300) + ')');
  conf((await le('sv2_talhoes', 'T1')).codigo === A, 'Conferir não grava nada');
  await foto('/2-conferir');
  /* mudou o código depois de conferir: o botão só confere de novo */
  await p.fill('#gv [data-fm="novo"]', 'TX07TAI24'); await esp(p, 1300); await clica('#gv [data-act="tc-ok"]');
  conf((await le('sv2_talhoes', 'T1')).codigo === A && /TX07TAI24/.test(await p.evaluate(() => document.querySelector('#tc-res').innerText)), 'código mudado depois da conferência: confere de novo antes de gravar');
  await confere('UY05TAI24');
  conf(/de outra fazenda \(Fazenda Outra\)/.test(await p.evaluate(() => (document.querySelector('#tc-res') || {}).innerText || '')), 'código de outra fazenda: avisa que o histórico passa a contar nela');
  await foto('/2b-outra-fazenda');
  await confere(N); /* era UY05: só confere */
  conf((await le('sv2_talhoes', 'T1')).codigo === A, 'ainda nada gravado');
  await esp(p, 1300); await clica('#gv [data-act="tc-ok"]'); await esp(p, 600);
  const t1 = await le('sv2_talhoes', 'T1'), c1 = await le('sv2_coletas', 'c1'), f1 = await le('sv2_coletas', 'f1'), f2 = await le('sv2_coletas', 'f2'), f3 = await le('sv2_coletas', 'f3'), o1 = await le('sv2_coletas', 'o1'), k1 = await le('sv2_coletas', 'k1'), p1 = await le('sv2_prog', 'p1'), p2 = await le('sv2_prog', 'p2'), r1 = await le('sv2_rodizio', 'r1'), r2 = await le('sv2_rodizio', 'r2');
  conf(t1.codigo === N && t1.codigosAntes.length === 1 && t1.codigosAntes[0].cod === A && t1.codigosAntes[0].motivo === 'código digitado errado' && !t1.trocaPendente, 'o talhão tem o código novo e o antigo no histórico');
  conf([c1, f1, f2, f3].every(c => c.talhao === N && c.talhaoAntes === A) && o1.talhao === 'TX02TAI24', 'as 4 amostras do talhão mudaram; a do outro talhão não');
  conf(f1.identificacao === 'MAMÃO TX05 C' && f1.rastreabilidade === '202611100705' && f1.historico.length === 1 && f1.historico[0].antes.identificacao === 'MAMÃO TX01 C', 'fruta ainda não enviada: identificação e rastreabilidade refeitas, com o antes no histórico (' + f1.identificacao + ', ' + f1.rastreabilidade + ')');
  conf(f2.identificacao === 'MAMÃO TX01 C' && f2.rastreabilidade === '202611100701' && !f2.historico.length, 'fruta já enviada: a identificação que foi ao laboratório fica');
  conf(c1.talhaoEnviado === A && f2.talhaoEnviado === A && !f1.talhaoEnviado && !f3.talhaoEnviado, 'o que já saiu guarda o código com que saiu');
  const papel = await p.evaluate(() => { const am = id => S.coletas.find(c => c.id === id); const fi = ptResumoEnvio('2026-11-11|LAB TESTE', {}, null);
    const todas = fi['amostras[]'] || [].concat(...((fi._folhas || []).map(f => f['amostras[]'] || [])));
    return { e2: etDados(am('f2')).talhao, e1: etDados(am('f1')).talhao, n2: remNomeAm(am('f2')), n1: remNomeAm(am('f1')), ficha: Array.from(new Set(todas.map(a => a.talhao))), ponto: fi['coleta.ponto'] }; });
  conf(papel.e2 === A && papel.n2 === A && papel.e1 === N && papel.n1 === N, 'etiqueta refeita de amostra enviada sai com o código com que foi; a não enviada, com o novo (' + [papel.e2, papel.e1] + ')');
  conf(JSON.stringify(papel.ficha) === JSON.stringify([A]), 'ficha da remessa já enviada sai com o código com que foi (' + papel.ficha + ')');
  conf(f3.identificacao === 'ESCRITO A MÃO' && f3.rastreabilidade === 'MEU-NUMERO', 'o que foi escrito à mão fica');
  conf(k1.loteComp === A && p2.talhao === A && r2.areas[0] === A, 'composto (lote, programação e plano) não é tocado');
  conf(p1.talhao === N && p1.talhaoAntes === A, 'a programação avulsa mudou');
  conf(JSON.stringify(r1.areas) === JSON.stringify(['TX02TAI24', N]) && r1.progs['2026-S2'][N].coletor === 'ANA' && !r1.progs['2026-S2'][A] && r1.progs['2026-S2'].TX02TAI24 && r1.liberadas['2026-S2'][N].motivo === 'teste' && !r1.liberadas['2026-S2'][A], 'plano: áreas, programação do período e recoleta liberada no código novo');
  conf(r1.fechados['2026-S1'].snap[0].area === N && r1.fechados['2026-S1'].motivos[N] === 'CHUVA' && !r1.fechados['2026-S1'].motivos[A], 'plano: o retrato do período encerrado também');
  const au = await p.evaluate(async () => (await Data.col('sv2_audit').all()).filter(a => a.acao === 'trocar_codigo_talhao'));
  conf(au.length === 1 && /Trocou o código do talhão TX01TAI24 para TX05TAI24 · código digitado errado · 4 amostra\(s\), 1 programação\(ões\), 1 plano\(s\)/.test(au[0].resumo) && au[0].antes.etiquetas.length === 1, 'uma linha na Auditoria com o que mudou');
  await esp(p, 600);
  const det = await p.evaluate(() => (document.querySelector('#gv') || {}).innerText || '');
  conf(/TX05TAI24/.test(det) && /Código anterior\s*TX01TAI24 \(até/.test(det) && !/Levar para o código novo/.test(det), 'volta ao detalhe, que mostra o código anterior e nenhum aviso');
  await foto('/3-detalhe');
  const mem = await p.evaluate(N => ({ am: S.coletas.filter(c => c.talhao === N).length, faz: rzDaArea('SOLO', N, '2026-12-01'), rt: typeof rtLinhas === 'function' ? rtLinhas().filter(l => l.item === N).length : -1 }), N);
  conf(mem.am === 4 && !!mem.faz && mem.rt >= 2, 'o app aberto já acompanha: amostras, plano e rateio no código novo (' + mem.am + ', ' + mem.rt + ' linhas de rateio)');
  /* busca da tabela pelo código antigo */
  const busca = await p.evaluate(A => { const l = ccTalhoes().filter(x => [x.codigo, x.pivo].concat(tcAntes(x).map(a => a.cod)).join(' ').indexOf(A) >= 0); return l.map(x => x.codigo); }, A);
  conf(JSON.stringify(busca) === '["TX05TAI24"]', 'procurar pelo código antigo acha o talhão');
  /* novo talhão não pode usar o código que já foi de outro */
  await p.evaluate(() => { gvFecharSo(); S.fm = null; S.ccVista = 'talhoes'; ccNovo(); }); await esp(p, 500);
  await p.fill('#gv [data-fm="codigo"]', A); await p.fill('#gv [data-fm="hectares"]', '2'); await esp(p, 1300); await clica('#gv [data-act="cc-ok"]');
  conf(/já foi o código do talhão TX05TAI24/.test(await msg()), 'Novo talhão com o código antigo: recusa');
  await p.evaluate(() => { S.fm = null; gvFecharSo(); });
  /* sobra que chega depois (aparelho sem internet, EFClaudian) */
  await p.evaluate(A => Data.col('sv2_coletas').set('late', { tipo: 'FRUTA', talhao: A, lab: 'LAB TESTE', data: '2026-12-02', situacao: 'ativa', identificacao: 'MAMÃO TX01 C', rastreabilidade: '202612020701', historico: [] }), A);
  /* aparelho desatualizado reprograma no plano com o código velho; o novo já tinha programação */
  await p.evaluate(async A => { const r = await Data.col('sv2_rodizio').get('r1'); await Data.col('sv2_rodizio').update('r1', { 'progs.2026-S2': Object.assign({}, r.progs['2026-S2'], { [A]: { data: '2026-12-20', coletor: 'BIA' } }) }); }, A);
  await esp(p, 300);
  await abre('T1');
  conf(/Há registros com o código antigo TX01TAI24/.test(await p.evaluate(() => document.querySelector('#gv').innerText)), 'registro que chega depois com o código antigo: o detalhe avisa');
  await foto('/4-sobra');
  const dialogo = () => p.evaluate(() => (document.querySelector('#cf') || {}).innerText || '');
  await clica('#gv [data-act="tc-retoma"]'); await esp(p, 500);
  const cf = (await dialogo()).replace(/\s+/g, ' ');
  conf(/Levar de TX01TAI24 para TX05TAI24\?/.test(cf) && /1 amostra, 0 programações e 0 planos/.test(cf) && /imprima de novo \(1 de fruta muda/.test(cf) && /1 período de plano já tem anotação no código novo/.test(cf), '"Levar" mostra o que vai mudar e pede confirmação (' + cf.slice(0, 260) + ')');
  conf((await le('sv2_coletas', 'late')).talhao === A, 'antes de confirmar nada é gravado');
  await foto('/4b-confirma');
  if (await p.$('#cf')) await clica('#cf [data-act="cf-nao"]');
  conf((await le('sv2_coletas', 'late')).identificacao === 'MAMÃO TX01 C', '"Voltar" não grava');
  await clica('#gv [data-act="tc-retoma"]'); await esp(p, 300); if (await p.$('#cf')) await clica('#cf [data-act="cf-sim"]'); await esp(p, 600);
  const late = await le('sv2_coletas', 'late'); conf(late.talhao === N && late.talhaoAntes === A && late.identificacao === 'MAMÃO TX05 C' && (await le('sv2_talhoes', 'T1')).codigosAntes.length === 1, '"Levar" leva só o que sobrou');
  const rr = await le('sv2_rodizio', 'r1');
  conf(rr.progs['2026-S2'][N].coletor === 'ANA' && rr.progs['2026-S2'][A] && rr.progs['2026-S2'][A].coletor === 'BIA', 'plano com anotação nos dois códigos: nada é apagado');
  await abre('T1');
  conf(!/código antigo/.test(await p.evaluate(() => document.querySelector('#gv').innerText)), 'depois de levar, o aviso some');
  await clica('#gv [data-act="cc-editar"]'); await clica('#gv [data-act="tc-abre"]'); await confere(A, 'teste de volta');
  conf(/O plano Solo 2026 \(2026-S2\) já tem anotação em TX05TAI24 e em TX01TAI24/.test(await msg()) && !(await p.$('#tc-res')), 'trocar com anotação nos dois códigos: recusa e diz o plano (' + (await msg()) + ')');
  await p.evaluate(async A => { const r = await Data.col('sv2_rodizio').get('r1'); const g = Object.assign({}, r.progs['2026-S2']); delete g[A]; await Data.col('sv2_rodizio').update('r1', { 'progs.2026-S2': g }); S.fm = null; gvFecharSo(); }, A);
  /* muitos registros: vários lotes; parou no meio; "Terminar a troca" */
  await p.evaluate(async N => { for (let i = 0; i < 430; i++) await Data.col('sv2_coletas').set('m' + i, { tipo: 'SOLO', talhao: N, data: '2026-09-01', situacao: 'ativa' }); }, N);
  await p.evaluate(() => { const real = Data.lote; let n = 0; window._realLote = real; Data.lote = ops => (++n === 2 ? Promise.reject(Object.assign(new Error('caiu'), { code: 'unavailable' })) : real.call(Data, ops)); });
  const troca = async novo => { await abre('T1'); await clica('#gv [data-act="cc-editar"]'); await clica('#gv [data-act="tc-abre"]'); await confere(novo, 'teste de volta'); await esp(p, 1300); await clica('#gv [data-act="tc-ok"]'); await esp(p, 1500); };
  await troca(A); /* voltar ao próprio código antigo é permitido */
  const meio = await le('sv2_talhoes', 'T1'), m1 = await p.evaluate(async N => (await Data.col('sv2_coletas').all()).filter(c => c.talhao === N).length, N);
  conf(meio.codigo === A && meio.trocaPendente && meio.trocaPendente.de === N && m1 > 0 && /parou no meio/.test(await msg()), 'segundo lote falhou: o talhão guarda a troca pendente e avisa (' + m1 + ' ficaram)');
  await p.evaluate(() => { Data.lote = window._realLote; S.fm = null; gvFecharSo(); }); await abre('T1');
  conf(/parou no meio/.test(await p.evaluate(() => document.querySelector('#gv').innerText)) && !!(await p.$('#gv [data-act="tc-retoma"]')), 'o detalhe oferece Terminar a troca');
  await clica('#gv [data-act="tc-retoma"]'); await esp(p, 600); if (await p.$('#cf')) await clica('#cf [data-act="cf-sim"]'); await esp(p, 2500);
  const fim = await le('sv2_talhoes', 'T1'), m2 = await p.evaluate(async ([N, A]) => { const l = await Data.col('sv2_coletas').all(); return [l.filter(c => c.talhao === N).length, l.filter(c => c.talhao === A).length]; }, [N, A]);
  conf(!fim.trocaPendente && m2[0] === 0 && m2[1] === 435, 'terminada: nada no código anterior e todas no código do talhão (' + m2 + ')');
  conf(fim.codigosAntes.map(x => x.cod).join(',') === A + ',' + N, 'o histórico guarda as duas trocas');
  /* revisor 5: o banco recusa o lote grande (limite de consultas das regras): vai de 10 em 10 */
  await p.evaluate(() => { const real = Data.lote; window._lotes = []; Data.lote = ops => (ops.length > 10 ? Promise.reject(Object.assign(new Error('nao'), { code: 'permission-denied' })) : (window._lotes.push(ops.length), real.call(Data, ops))); });
  await troca(N);
  const f10 = await le('sv2_talhoes', 'T1'), m3 = await p.evaluate(async A => (await Data.col('sv2_coletas').all()).filter(c => c.talhao === A).length, A), lotes = await p.evaluate(() => window._lotes.length);
  conf(f10.codigo === N && !f10.trocaPendente && m3 === 0 && lotes > 40, 'lote grande recusado pelo banco: a troca vai em lotes de 10 e termina (' + lotes + ' lotes)');
  await p.evaluate(() => { Data.lote = () => Promise.reject(Object.assign(new Error('nao'), { code: 'permission-denied' })); });
  await troca(A);
  conf((await le('sv2_talhoes', 'T1')).codigo === N && /Nada foi trocado/.test(await msg()), 'banco recusa tudo: nada muda e avisa');
  await p.evaluate(() => { Data.lote = window._realLote; S.fm = null; gvFecharSo(); });
  /* a data do código anterior é a do dia daqui, não a de Londres: 01h00 UTC de 01/10 ainda é 30/09 em Fortaleza */
  await p.evaluate(() => Data.col('sv2_talhoes').update('T3', { codigosAntes: [{ cod: 'TX09TAI24', ate: '2026-10-01T01:00:00Z' }] })); await abre('T3');
  conf(/TX09TAI24 \(até 30\/09\/2026\)/.test(await p.evaluate(() => document.querySelector('#gv').innerText)), 'data do código anterior no horário local');
  await p.evaluate(() => { S.fm = null; gvFecharSo(); });
  /* quem não é Líder nem Administrador não troca */
  const sem = await p.evaluate(() => { const pf = S.user.perfil, es = S.user.estrela; S.user.perfil = 'secundario'; S.user.estrela = false; const r = ccPode(); S.fm = { k: 'ccEd', v: 'talhoes', id: 'T1' }; tcAbre(); const k = S.fm.k; S.fm = null; S.user.perfil = pf; S.user.estrela = es; return [r, k]; });
  conf(sem[0] === false && sem[1] === 'ccEd', 'sem ser Líder ★ ou Administrador, não abre a troca');
  const larg = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  conf(larg, 'nada rola para o lado');
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\nTUDO OK (' + ok + ')'); process.exit(falhas ? 1 : 0);
})();
