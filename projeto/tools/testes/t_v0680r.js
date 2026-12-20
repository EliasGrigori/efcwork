/* Cwork v0.6.80 + Monitoramento v0.7.17 · consertos do revisor novo da etapa 1: marca de coleta anterior, ponto que mudou,
   troca de código, coleta avulsa no plano, quem não tem o Monitoramento e celular sem espaço.
   Dados inventados. Na versão que o revisor leu tem de falhar. Uso: CW_DIST=<dist> MON_DIR=<dist do Monitoramento> NODE_PATH=$(npm root -g) node t_v0680r.js */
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
let PG = null;
const foto = async n => { if (!FOTOS) return; for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
const GEO = '~}bmH~ahkgA?_cB_cB??~bB';
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext(Object.assign({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -4.9, longitude: -37.9, accuracy: 5 } }, PC ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
  const p = await ctx.newPage(); p._er = []; PG = p;
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  try {
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.([89]\d|\d{3})$/.test(v), 'versão 0.6.80 ou mais nova (' + v + ')');
  await p.evaluate(async GEO => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }, { nome: 'SOLO+RAIZ', gera: ['SOLO', 'NEMATOIDE'], pontosPorHa: 4, profundidades: ['0-20'] }, { nome: 'COMPOSTO', gera: ['COMPOSTO'] }] });
    await D('sv2_analises', 'a1', { nome: 'Solo completo', tipo: 'SOLO', lab: 'LAB TESTE', sigla: 'SC', valor: 10, ativo: true, criadoEm: '2026-01-01' });
    await D('sv2_analises', 'a2', { nome: 'Nematoide', tipo: 'NEMATOIDE', lab: 'LAB TESTE', sigla: 'NE', valor: 10, ativo: true, criadoEm: '2026-01-01' });
    await D('sv2_talhoes', 'T1', { codigo: 'TX01TAI24', ativo: true, hectares: 3, cultura: 'MAMÃO', geo: GEO, geoFonte: 'cantos', geoHa: 3.1 });
    await D('sv2_talhoes', 'T2', { codigo: 'TX02TAI24', ativo: true, hectares: 2, cultura: 'ACEROLA' });
    const pg = (id, o) => D('sv2_prog', id, Object.assign({ data: '2026-12-04', situacao: 'ativa', criadoEm: '2026-12-01T10:00:00Z', prof: '0-20' }, o));
    await pg('p1', { tipo: 'SOLO+RAIZ', talhao: 'TX01TAI24', pontos: 6 }); await pg('p2', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 4 });
    await pg('p3', { tipo: 'SOLO', talhao: 'TX02TAI24', pontos: 8 }); await pg('p4', { tipo: 'SOLO', talhao: 'TX01TAI24', pontos: 5 });
  }, GEO);
  await esp(p, 600); await p.evaluate(() => ir('coletas', 'programacao')); await esp(p, 600);
  const uid = await p.evaluate(() => S.user.id);
  const abrePontos = async id => {
    await p.evaluate(id => { if (S.gv) gvFecharSo(); pgAbre('p|' + id + '|'); }, id); await esp(p, 500);
    await p.click('#gv [data-act="pg-pontos"]'); await esp(p, 2000);
    let f = null; for (let i = 0; i < 20 && !f; i++) { const c = p.frames().find(f => /\/monitoramento\//.test(f.url())); if (c && await c.evaluate(id => !!document.querySelector('.tela[data-s=pontos]') && typeof PT !== 'undefined' && PT.p && PT.p.prog === id, id).catch(() => false)) f = c; else await esp(p, 500); }
    return f;
  };
  const marca = async (f, k) => {
    const pos = await f.evaluate(k => PT.pts.find(q => q.k === k).pos, k);
    await ctx.setGeolocation({ latitude: pos[0], longitude: pos[1], accuracy: 4 });
    await f.waitForFunction(pos => PT.pos && Math.abs(PT.pos[0] - pos[0]) < 1e-6 && Math.abs(PT.pos[1] - pos[1]) < 1e-6, pos, { timeout: 5000 });
    await f.evaluate(k => ptToca(k), k); await esp(p, 150);
  };
  const volta = async () => { await p.evaluate(() => { jnIr('efcwork'); if (S.gv) gvFecharSo(); }); await esp(p, 400); };
  const entrada = id => p.evaluate(([id, uid]) => { const g = JSON.parse(localStorage.getItem('monitoramento-pontos:cwork-' + uid.replace(/[^\w-]/g, '')) || '{}'); return g[id] || null; }, [id, uid]);

  const lanca = async id => { await p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await esp(p, 500); await p.evaluate(() => ir('coletas', 'programacao')); await esp(p, 500); await p.evaluate(id => pgAbre('p|' + id + '|'), id); await esp(p, 600); await p.click('#gv [data-act="pg-cd"]'); await esp(p, 600); };

  const form = () => p.evaluate(() => ({ l: (document.querySelector('#gv .ptc-l') || {}).textContent || '', just: !!document.querySelector('#gv [data-fm="ptcJust"]'), max: (document.querySelector('#gv [data-fm="ptcJust"]') || {}).maxLength }));
  const pe = f => f.evaluate(() => (document.querySelector('#pt-n') || {}).textContent || '');
  const fecha = async () => { await p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await esp(p, 500); };

  /* 1 · coleta cancelada: as marcas dela não valem para a coleta nova */
  let f = await abrePontos('p1'); for (let k = 1; k <= 6; k++) await marca(f, k); await volta();
  await lanca('p1'); await p.click('#gv [data-act="pg-cd-ok"]'); await esp(p, 1400);
  await p.evaluate(async () => { const ts = new Date().toISOString(); for (const c of S.coletas.filter(c => c.progId === 'p1')) await Data.col('sv2_coletas').update(c.id, { situacao: 'cancelada', canceladaEm: ts }); await Data.col('sv2_prog').update('p1', { coletadaEm: '', coletadaDesfeita: { em: ts, por: 'x', motivo: 'teste' } }); });
  await esp(p, 1200); await lanca('p1'); let x = await form();
  conf(/0 de 6 pontos/.test(x.l) && x.just, 'depois de cancelar, a coleta nova não herda as marcas (' + x.l.replace(/\s+/g, ' ') + ')');
  conf(x.max === 300, 'a justificativa para em 300 letras na própria caixa');
  conf(/outro celular ou com outro login/.test(await p.evaluate(() => document.querySelector('#gv').textContent)), 'avisa que marcas de outro celular ou login não vêm');
  await fecha();
  f = await abrePontos('p1'); let t = await pe(f); conf(/^0 de 6/.test(t), 'o mapa também mostra os pontos como não coletados (' + t + ')');
  await marca(f, 1); t = await pe(f); conf(/^1 de 6/.test(t), 'marcar de novo vale (' + t + ')'); await volta();
  await lanca('p1'); x = await form(); conf(/1 de 6 pontos/.test(x.l) && /marcados em \d\d\/\d\d/.test(x.l), 'o formulário diz o dia das marcas (' + x.l.replace(/\s+/g, ' ') + ')'); await fecha();

  /* 2 · a quantidade de pontos mudou */
  f = await abrePontos('p2'); await marca(f, 1); await marca(f, 2); await volta();
  await p.evaluate(() => Data.col('sv2_prog').update('p2', { pontos: 10 })); await esp(p, 900);
  await lanca('p2'); x = await form(); conf(/0 de 10 pontos/.test(x.l) && /a quantidade mudou/.test(x.l), 'de 4 para 10 pontos: não mostra a lista antiga como completa (' + x.l.replace(/\s+/g, ' ') + ')'); await fecha();
  f = await abrePontos('p2'); t = await pe(f); conf(/^0 de 10/.test(t), 'marca do ponto antigo não passa para o ponto novo de mesmo número (' + t + ')'); await volta();

  /* 3 · celular sem espaço: não diz "coletado" */
  f = await abrePontos('p4');
  await f.evaluate(() => { window._si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (/monitoramento-pontos/.test(k)) throw new Error('cheio'); return window._si.call(this, k, v); }; });
  await marca(f, 1); const aviso4 = await f.evaluate(() => document.body.innerText);
  conf(/libere espaço/.test(aviso4) && !/Ponto 1 coletado/.test(aviso4), 'sem espaço: avisa e não diz "Ponto 1 coletado"');
  await f.evaluate(() => { Storage.prototype.setItem = window._si; }); await volta();

  /* 4 · troca de código do talhão (plano), 5 · coleta avulsa no plano, 6 · quem não tem o Monitoramento */
  const r = await p.evaluate(async () => {
    const out = {};
    await Data.col('sv2_rodizio').set('R1', { nome: 'Plano solo', tipo: 'SOLO', freq: 'U', ano: '2026', areas: ['TX01TAI24'], inicio: '2026-01-01', prazo: '2026-12-31', ativo: true, fechados: {}, liberadas: {}, progs: { '2026-U': { TX01TAI24: { data: '2026-12-04', em: '2026-12-01T10:00:00Z', pontos: 4 } } }, criadoEm: '2026-01-01T10:00:00Z' });
    await new Promise(r => setTimeout(r, 900));
    out.plano = pgPendentes().filter(q => q._rz).length;
    out.avulsa = typeof ptcAvulsaBarra === 'function' ? ptcAvulsaBarra('SOLO', 'TX01TAI24', '2026-12-04') : '';
    out.avulsaOutro = typeof ptcAvulsaBarra === 'function' ? ptcAvulsaBarra('FOLHA', 'TX01TAI24', '2026-12-04') + ptcAvulsaBarra('SOLO', 'TX02TAI24', '2026-12-04') : 'x';
    const t1 = S.talhoes.find(q => q.id === 'T1'), antes = t1.codigo; t1.codigosAntes = [{ cod: 'TX01VELHO' }];
    const ch = 'monitoramento-pontos:cwork-' + String(S.user.id).replace(/[^\w-]/g, ''), g = JSON.parse(localStorage.getItem(ch) || '{}');
    g['rz~R1~2026-U~TX01VELHO'] = { alvo: [{ k: 1, pos: [-4.9, -37.9] }], ped: 1, feitos: { 1: { em: new Date().toISOString(), alvo: [-4.9, -37.9], pos: [-4.9, -37.9] } } }; localStorage.setItem(ch, JSON.stringify(g));
    const pr = { id: 'rz~R1~2026-U~TX01TAI24', talhao: 'TX01TAI24', tipo: 'SOLO', pontos: 1 };
    out.codigo = ptcDe(pr).ok; delete t1.codigosAntes;
    const u = S.user; S.user = Object.assign({}, u, { bloqueado: true }); out.semMon = !mlPode() && ptcPrecisa(pgPendentes().find(q => q.id === 'p2')); S.user = u;
    return out;
  });
  conf(r.codigo === 1, 'plano: marca feita com o código antigo do talhão continua valendo (' + r.codigo + ')');
  conf(r.plano === 1 && /botão Coletado/.test(r.avulsa), 'coleta avulsa não conclui área programada do plano sem as marcas (' + r.avulsa + ')');
  conf(r.avulsaOutro === '', 'outro material ou outro talhão: a avulsa segue livre');
  conf(r.semMon === true, 'quem não tem o Monitoramento também precisa justificar');
  conf(p._er.length === 0, 'nenhum erro no console (' + p._er.join(' | ') + ')');
  } catch (e) { conf(false, 'o teste parou: ' + String(e.message || e).split('\n')[0]); }
  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
