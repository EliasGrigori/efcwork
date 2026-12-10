/* Cwork v0.6.96 · Relatórios › Monitoramento: o resumo do dia do monitoramento de pragas (ideia 892; pedido de 09/12 11:33 e questionário
   de 10/12). Escrito ANTES: na v0.6.95 tem de falhar. Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0696.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.CW_DIST || path.join(RAIZ, 'dist'));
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
/* dados inventados: dois talhões de teste, duas pragas com limites e três visitas no mesmo dia (duas no mesmo talhão: entram juntas) */
const DIA = '2026-12-08', OUTRO = '2026-12-05';
const PRAGAS = [
  { id: 'pA', nome: 'Praga teste A', categoria: 'Inseto', indicadores: [{ id: 'iA', nome: 'Folhas', tipo: 'media', mapa: true, limites: { padrao: { c: 1, d: 3 } } }] },
  { id: 'pB', nome: 'Praga teste B', categoria: 'Doença', indicadores: [{ id: 'iB', nome: 'Frutos', tipo: 'media', mapa: true, limites: { padrao: { c: 2, d: 5 } } }] },
  { id: 'pC', nome: 'Inimigo teste', categoria: 'Inimigo natural', indicadores: [{ id: 'iC', nome: 'Adultos', tipo: 'media', mapa: true, limites: { padrao: { c: 1, d: 2 } } }] }];
const pts = (a, b, c) => [{ v: { iA: a, iB: b, iC: c } }, { v: { iA: a, iB: b, iC: c } }];
const VISITAS = [
  ['v1', { areaId: 'T1', data: DIA, executor: 'Pessoa Teste Um', minutos: 50, inicio: DIA + 'T07:00:00', pontos: pts(4, 0, 5) }],   /* T1: A em Dano */
  ['v2', { areaId: 'T1', data: DIA, executor: 'Pessoa Teste Dois', minutos: 25, inicio: DIA + 'T08:00:00', pontos: pts(2, 2, 5) }], /* junta com a v1: A média 3 → Dano; B 1 → Equilíbrio */
  ['v3', { areaId: 'T2', data: DIA, executor: 'Pessoa Teste Um', minutos: 70, inicio: DIA + 'T10:00:00', pontos: pts(0, 3, 0).concat(pts(0, 3, 0)) }], /* T2: B em Controle */
  ['v4', { areaId: 'T2', data: OUTRO, executor: 'Pessoa Teste Dois', minutos: 30, pontos: pts(0, 0, 0) }]];
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  for (const cel of [false, true]) { const q = cel ? ' (celular)' : ' (PC)';
    const ctx = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: cel, hasTouch: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage(); p._er = [];
    p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p._er.push(m.text()); });
    await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
    await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    if (!cel) conf(/^0\.6\.(9[6-9]|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.96 ou mais nova (' + await p.evaluate(() => VERSAO) + ')');
    await p.evaluate(async ([P, V]) => {
      await Data.col('sv2_talhoes').set('T1', { codigo: 'TST-01', cultura: 'ACEROLA', ativo: true }); await Data.col('sv2_talhoes').set('T2', { codigo: 'TST-02', cultura: 'GOIABA', ativo: true });
      for (const g of P) await Data.col('mon_pragas').set(g.id, g); for (const [id, v] of V) await Data.col('mon_visitas').set(id, v);
    }, [PRAGAS, VISITAS]); await esp(p, 400);
    /* a aba existe para quem tem o Monitoramento */
    const abas = await p.evaluate(() => { const a = csArea('relatorios'); return a.abas.filter(x => !x.negada).map(x => x.id); });
    conf(abas.indexOf('monitoramento') >= 0, 'Relatórios tem a aba Monitoramento (' + abas.join(', ') + ')' + q);
    await p.evaluate(() => { location.hash = '#/relatorios/monitoramento'; }); await esp(p, 900);
    const tela = await p.evaluate(() => ({ h1: (document.querySelector('.cs-ph h1') || {}).textContent, txt: (document.getElementById('mr-txt') || {}).textContent, dd: (document.querySelector('[data-dd="mr:dia"] .dd-b span') || {}).textContent, bts: [...document.querySelectorAll('.mr-bts .bt')].map(x => ({ t: x.textContent.trim(), h: Math.round(x.getBoundingClientRect().height), y: Math.round(x.getBoundingClientRect().top), w: Math.round(x.getBoundingClientRect().width) })), lat: document.documentElement.scrollWidth > innerWidth }));
    conf(tela.h1 === 'Resumo do dia do monitoramento', 'o título da página (' + tela.h1 + ')' + q);
    conf(/ter, 08\/12\/2026 · 2 talhões/.test(tela.dd || ''), 'o dia começa no mais novo com visita, com quantos talhões (' + tela.dd + ')' + q);
    const esperado = ['Monitoramento de pragas', 'ter, 08/12/2026', '', 'Talhões visitados: 2 (TST-01, TST-02)', 'Pontos: 8', 'Tempo: 2 h 25 min', 'Em Dano: TST-01', 'Acima do limite:', '- Praga teste A: TST-01 (Dano)', '- Praga teste B: TST-02 (Controle)', '', 'Quem foi: Pessoa Teste Um, Pessoa Teste Dois'];
    const linhas = String(tela.txt || '').split('\n'); linhas[0] = linhas[0].replace(/ · .*/, '');
    conf(JSON.stringify(linhas) === JSON.stringify(esperado), 'o texto do resumo: talhões, pontos, tempo, Dano, pragas acima do limite (o inimigo natural não entra) e quem foi' + q + (JSON.stringify(linhas) === JSON.stringify(esperado) ? '' : '\n' + JSON.stringify(linhas)));
    conf(tela.bts.length === 2 && tela.bts[0].t === 'Copiar' && tela.bts[1].t === 'Compartilhar' && tela.bts[0].h === tela.bts[1].h && tela.bts[0].y === tela.bts[1].y && tela.bts[0].h >= (cel ? 44 : 28), 'Copiar e Compartilhar lado a lado, mesma altura (' + tela.bts.map(x => x.t + ' ' + x.h + 'px').join(', ') + ')' + q);
    conf(!tela.lat, 'sem rolagem para o lado' + q);
    /* trocar o dia */
    await p.click('[data-dd="mr:dia"] .dd-b'); await esp(p, 300); await p.click('[data-dd="mr:dia"] li[data-v="' + OUTRO + '"]'); await esp(p, 400);
    const t2 = await p.evaluate(() => document.getElementById('mr-txt').textContent);
    conf(/sáb, 05\/12\/2026/.test(t2) && /Talhões visitados: 1 \(TST-02\)/.test(t2) && /Em Dano: nenhum/.test(t2) && /Acima do limite: nenhuma praga/.test(t2), 'escolher outro dia troca o resumo' + q);
    /* Copiar */
    await p.click('[data-act="mr-copia"]'); await esp(p, 400);
    const cl = await p.evaluate(() => navigator.clipboard.readText().catch(() => ''));
    conf(cl === t2, 'Copiar põe o texto inteiro na área de transferência' + q);
    /* Compartilhar: com a lista do aparelho, manda o texto; sem ela, copia */
    await p.evaluate(() => { window._comp = null; navigator.share = o => { window._comp = o; return Promise.resolve(); }; }); await p.click('[data-act="mr-comp"]'); await esp(p, 300);
    conf(await p.evaluate(t => window._comp && window._comp.text === t, t2), 'Compartilhar abre a lista do aparelho com o texto' + q);
    /* revisor A1: sem o cadastro de Coletas carregado (quem tem só o Monitoramento), os nomes vêm da escuta da própria aba */
    const a1 = await p.evaluate(async () => { const g = S.talhoes; S.talhoes = []; S.mr.dia = '2026-12-08'; render(); await new Promise(r => setTimeout(r, 200)); const t = document.getElementById('mr-txt').textContent; S.talhoes = g; return t; });
    conf(/Talhões visitados: 2 \(TST-01, TST-02\)/.test(a1), 'sem o cadastro de Coletas carregado, o resumo ainda mostra o código do talhão (revisor A1)' + q);
    /* revisor A7: visita sem talhão não conta */
    const a7 = await p.evaluate(async () => { await Data.col('mon_visitas').set('vX', { data: '2026-12-01', executor: 'X', pontos: [] }); await new Promise(r => setTimeout(r, 200)); return [...document.querySelectorAll('[data-dd="mr:dia"] li')].map(x => x.dataset.v).join(); });
    conf(a7.indexOf('2026-12-01') < 0, 'visita sem talhão não cria dia na lista (revisor A7)' + q);
    /* revisor A3: saiu da aba, a escuta desliga; voltou, liga de novo */
    await p.evaluate(() => { location.hash = '#/relatorios/apontamentos'; }); await esp(p, 600);
    const a3 = await p.evaluate(() => ({ ouv: !!S.mr.ouv, vis: S.mr.vis }));
    await p.evaluate(() => { location.hash = '#/relatorios/monitoramento'; }); await esp(p, 700);
    const a3b = await p.evaluate(() => ({ ouv: !!S.mr.ouv, txt: !!document.getElementById('mr-txt') }));
    conf(!a3.ouv && a3.vis === null && a3b.ouv && a3b.txt, 'fora da aba a escuta desliga; ao voltar, liga e mostra o resumo (revisor A3)' + q);
    /* revisor A2: a nuvem recusa: avisa; volta a tentar sozinha e, aceitando, mostra o resumo */
    const a2 = await p.evaluate(async () => { const orig = Data.col; let recusa = true;
      Data.col = n => { const c = orig(n); if (n !== 'mon_pragas') return c; return Object.assign({}, c, { watch(cb, o) { if (recusa) { setTimeout(() => o && o.onError && o.onError({ code: 'permission-denied' }), 0); return () => {}; } return c.watch(cb, o); } }); };
      const st = window.setTimeout; window.setTimeout = (f, ms) => st(f, ms === 15000 ? 300 : ms);
      S.mr.ouv && S.mr.ouv(); render(); await new Promise(r => st(r, 150)); const t1 = (document.querySelector('.pn .vazio b') || {}).textContent || '';
      recusa = false; await new Promise(r => st(r, 700)); const t2 = !!document.getElementById('mr-txt'); Data.col = orig; window.setTimeout = st; return { t1, t2 }; });
    conf(/recusou/.test(a2.t1) && a2.t2, 'a nuvem recusou: avisa e, quando aceita, o resumo aparece sem recarregar (revisor A2) (' + a2.t1 + ')' + q);
    /* quem não tem o Monitoramento não vê a aba; o Colaborador com Monitoramento vê (mesmo sem as outras abas) */
    const ve = await p.evaluate(() => { const real = S.user, r = {};
      S.user = Object.assign({}, real, { id: 'uS', perfil: 'secundario', estrela: false, atrib: { coletas: true } }); r.sem = !!csArea('relatorios').negada || !!csArea('relatorios').abas.find(x => x.id === 'monitoramento').negada; r.semTela = TELAS.relatorios('monitoramento') === '';
      S.user = Object.assign({}, real, { id: 'uC', perfil: 'secundario', estrela: false, atrib: { coletas: true, monitoramento: true } }); r.col = !csArea('relatorios').negada && !csArea('relatorios').abas.find(x => x.id === 'monitoramento').negada;
      r.colOutras = csArea('relatorios').abas.filter(x => !x.negada).map(x => x.id).join(',');
      S.user = real; return r; });
    conf(ve.sem && ve.semTela, 'sem o Monitoramento: nem a aba nem a tela' + q);
    conf(ve.col, 'o Colaborador com o Monitoramento vê a aba (abas dele: ' + ve.colOutras + ')' + q);
    /* a regra é a mesma do Monitoramento */
    conf(!p._er.length, 'console sem erro' + q + (p._er.length ? ' · ' + p._er.join(' | ') : ''));
    await ctx.close(); }
  /* monsev.js é a cópia exata do sev.js do Monitoramento (fora o cabeçalho) */
  const sevMon = process.env.SEV_MON; if (!sevMon || !fs.existsSync(sevMon)) console.log('  (pulado: SEV_MON não aponta para o sev.js do Monitoramento; a comparação monsev × sev não rodou)'); /* revisor A10 */
  if (sevMon && fs.existsSync(sevMon)) {
    const a = fs.readFileSync(path.join(RAIZ, 'src', 'monsev.js'), 'utf8').split('\n').slice(3).join('\n'), bb = fs.readFileSync(sevMon, 'utf8').split('\n').slice(1).filter(l => !/^if \(typeof module/.test(l)).join('\n');
    conf(a.trim() === bb.trim(), 'monsev.js é igual ao sev.js do Monitoramento');
  }
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falhas'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
