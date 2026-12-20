/* Cwork v0.6.71 · o cadastro de talhão conversa com o Monitoramento (com o Monitoramento v0.7.5; questionário de 03/12 10:3x).
   "Já está desenhado no Monitoramento?" no Novo talhão (partes livres dos pivôs de mon_pivos; preenche o pivô e os hectares;
   grava monParte); o ícone com a forma (tabela e detalhe) pergunta e abre o Monitoramento no talhão; a porta versão 3 (irPara e
   alvo). Ponta a ponta com o Monitoramento de verdade no quadro. Dados inventados (fazenda TX, PIVO 77).
   Escrito ANTES de rodar: na v0.6.70 tem de falhar.
   Uso: python3 tools/montar.py && MON_DIR=<dist do Monitoramento v0.7.5> NODE_PATH=$(npm root -g) node tools/testes/t_v0671.js */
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
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -5.27, longitude: -38.15 } }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[1-9]|[89]\d|\d{3})$/.test(v), 'versão 0.6.71 ou mais nova (' + v + ')');
  const pt = await p.evaluate(() => { const c = window.CworkPonteMonitoramento; return { v: c.versao, r: c.recursos.join(','), ir: typeof c.irPara, al: typeof c.alvo }; });
  conf(pt.v >= 3 && /irPara/.test(pt.r) && /alvo/.test(pt.r) && pt.ir === 'function' && pt.al === 'function', 'a porta versão 3 tem irPara e alvo (' + JSON.stringify(pt) + ')');
  /* dado inventado: a fazenda TX, 2 talhões do PIVO 77 e o pivô do Monitoramento com 4 partes (a 1ª é do TX0101) */
  const PV = { nome: 'PIVO 77', centro: [-5.27, -38.15], raioM: 300, n: 4, cultura: 'ACEROLA', partes: [0, 1, 2, 3].map(k => ({ k, rumo0: k * 90, rumo1: (k + 1) * 90, tal: k === 0 ? 'T1' : '' })), semTalhao: [1, 2, 3].map(k => ({ k, rumo0: k * 90, rumo1: (k + 1) * 90 })) };
  const PVV = { nome: 'PIVO 78', centro: [-5.28, -38.16], raioM: 200, n: 2, semTalhao: [{ k: 1, rumo0: 180, rumo1: 360 }] }; /* pivô da v0.7.4: só as partes em pousio */
  await p.evaluate(async ([pv, pvv]) => {
    await Data.col('sv2_cfg').set('coletas', { fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', ativo: true }], tipos: [] });
    await Data.col('sv2_talhoes').set('T1', { codigo: 'TX0101', pivo: 'PIVO 77', hectares: 7, cultura: 'ACEROLA', variedade: '', ativo: true });
    await Data.col('sv2_talhoes').set('T2', { codigo: 'TX0201', pivo: '', hectares: 3, cultura: 'GOIABA', variedade: '', ativo: true });
    await Data.col('mon_pivos').set('PV1', pv); await Data.col('mon_pivos').set('PV2', pvv);
  }, [PV, PVV]);
  await esp(p, 600);
  await p.evaluate(() => { S.ccVista = 'talhoes'; ir('coletas', 'cadastros'); }); await esp(p, 900);
  /* ---- o ícone na tabela */
  const ics = await p.evaluate(() => [...document.querySelectorAll('[data-act="ml-ir"]')].map(b => b.getAttribute('data-id') + ':' + (b.querySelector('path[fill-opacity]') ? 'forma' : 'alfinete')).join(','));
  conf(ics === 'T1:forma,T2:alfinete', 'na tabela: TX0101 com a forma da parte (o pivô sabe que é dele) e TX0201 com o alfinete (' + ics + ')');
  const mb = await p.evaluate(() => { const r = document.querySelector('[data-act="ml-ir"]').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  conf(mb[0] >= 32 && mb[1] >= 32, 'o ícone tem pelo menos 32 px no PC (' + mb.join('×') + ')');
  /* tocar no ícone pergunta, e não abre o detalhe da linha */
  await p.click('[data-act="ml-ir"][data-id="T2"]'); await esp(p, 400);
  const cf = await p.evaluate(() => ({ t: (document.querySelector('#cf-t') || {}).textContent || '', gv: !!S.gv }));
  conf(/Ir a este talhão no Monitoramento/.test(cf.t) && !cf.gv, 'tocar no ícone pergunta "Ir a este talhão no Monitoramento?" e não abre o detalhe (' + JSON.stringify(cf) + ')');
  await p.click('#cf [data-act="cf-nao"]'); await esp(p, 300);
  conf(await p.evaluate(() => !document.querySelector('.jn-fr iframe[data-j="monitoramento"]')), '"Ficar aqui" não abre o Monitoramento');
  /* ---- o detalhe também tem o ícone */
  await p.evaluate(() => ccAbre('talhoes', 'T1')); await esp(p, 400);
  conf(await p.evaluate(() => !!document.querySelector('#gv [data-act="ml-ir"][data-id="T1"] path[fill-opacity]')), 'o detalhe do TX0101 tem o ícone com a forma');
  await p.evaluate(() => { gvFecharSo && gvFecharSo(); }); await esp(p, 300);
  /* ---- Novo talhão: "Já está desenhado no Monitoramento?" */
  await p.evaluate(() => ccNovo()); await esp(p, 500);
  const op = await p.evaluate(() => [...document.querySelectorAll('[data-dd="cc:mparte"] li[data-v]')].map(li => li.getAttribute('data-v') + '=' + li.textContent.trim()));
  conf(op.length === 5 && op[0] === '=Não' && /^PV1\|1=Sim · PIVO 77 · parte 2 · 7,07 ha/.test(op[1]) && op.some(x => /^PV2\|1=Sim · PIVO 78 · parte 2/.test(x)), 'a pergunta lista Não e as 4 partes livres (3 do PIVO 77, 1 do PIVO 78 antigo) (' + op.join(' | ') + ')');
  await p.click('[data-dd="cc:mparte"] .dd-b'); await esp(p, 200); await p.click('[data-dd="cc:mparte"] li[data-v="PV1|1"]'); await esp(p, 400);
  const fm = await p.evaluate(() => ({ piv: S.fm.pivo, ha: S.fm.hectares, fixo: !!document.querySelector('#gv input[disabled][value="PIVO 77"]'), inPiv: !!document.querySelector('#gv [data-fm="pivo"]') }));
  conf(fm.piv === 'PIVO 77' && fm.ha === '7,07' && fm.fixo && !fm.inPiv, 'escolhida a parte 2: o pivô vem fixo (PIVO 77) e os hectares 7,07 (' + JSON.stringify(fm) + ')');
  await p.fill('#gv [data-fm="codigo"]', 'TX0102'); await p.fill('#gv [data-fm="cultura"]', 'ACEROLA'); await p.fill('#gv [data-fm="hectares"]', '7,1');
  /* revisor J: só o que foi digitado na tela (sem mexer no estado por fora); uma mudança no pivô da nuvem não apaga o que foi digitado */
  await p.evaluate(async () => { await Data.col('mon_pivos').update('PV2', { cultura: 'GOIABA' }); }); await esp(p, 500);
  conf(await p.evaluate(() => document.querySelector('#gv [data-fm="codigo"]').value === 'TX0102' && document.querySelector('#gv [data-fm="hectares"]').value === '7,1'), 'revisor J · a nuvem mudou um pivô com o formulário aberto: o que foi digitado continua');
  await p.click('#gv [data-act="cc-ok"]'); await esp(p, 900);
  const nv = await p.evaluate(async () => (await Data.col('sv2_talhoes').all()).find(t => t.codigo === 'TX0102') || null);
  conf(nv && nv.monParte && nv.monParte.pivoId === 'PV1' && nv.monParte.k === 1 && nv.pivo === 'PIVO 77' && nv.hectares === 7.1, 'o talhão novo grava monParte {PV1, parte 2}, o pivô e os hectares corrigidos (' + JSON.stringify(nv && { m: nv.monParte, p: nv.pivo, h: nv.hectares }) + ')');
  await esp(p, 400);
  await p.evaluate(() => { if (S.gv) gvFecharSo(); ccNovo(); }); await esp(p, 500);
  const op2 = await p.evaluate(() => [...document.querySelectorAll('[data-dd="cc:mparte"] li[data-v]')].map(li => li.getAttribute('data-v')).join(','));
  conf(op2 === ',PV1|2,PV1|3,PV2|1', 'a parte 2 saiu da lista depois de ganhar talhão (' + op2 + ')');
  /* a parte foi tomada enquanto o formulário estava aberto: não grava */
  await p.click('[data-dd="cc:mparte"] .dd-b'); await esp(p, 200); await p.click('[data-dd="cc:mparte"] li[data-v="PV1|2"]'); await esp(p, 300);
  await p.evaluate(async () => { await Data.col('sv2_talhoes').set('T9', { codigo: 'TX0109', pivo: 'PIVO 77', hectares: 7, cultura: 'ACEROLA', ativo: true, monParte: { pivoId: 'PV1', k: 2 } }); });
  await esp(p, 500);
  await p.fill('#gv [data-fm="codigo"]', 'TX0103'); await p.fill('#gv [data-fm="cultura"]', 'ACEROLA'); await p.click('#gv [data-act="cc-ok"]'); await esp(p, 600);
  const er1 = await p.evaluate(async () => ({ msg: S.fm && S.fm.msg, tem: !!(await Data.col('sv2_talhoes').all()).find(t => t.codigo === 'TX0103') }));
  conf(!er1.tem && /já ganhou um talhão/.test(String(er1.msg)), 'parte tomada enquanto o formulário estava aberto: não cadastra e explica (' + JSON.stringify(er1) + ')');
  await p.evaluate(() => { S.fm.sujo = false; if (S.gv) gvFecharSo(); S.fm = null; }); await esp(p, 300);
  /* revisor L: voltar para "Não" tira o pivô e os hectares que vieram da parte */
  await p.evaluate(() => { ccNovo(); mlEscolhe(S.fm, 'PV1|3'); mlEscolhe(S.fm, ''); });
  conf(await p.evaluate(() => S.fm.pivo === '' && S.fm.hectares === '' && S.fm.mparte === ''), 'revisor L · voltar para "Não" limpa o pivô e os hectares da parte');
  await p.evaluate(() => { S.fm.sujo = false; if (S.gv) gvFecharSo(); S.fm = null; }); await esp(p, 300);
  /* revisor E: editar o talhão e trocar o pivô tira o monParte */
  const idE = await p.evaluate(async () => (await Data.col('sv2_talhoes').all()).find(t => t.codigo === 'TX0109').id);
  await p.evaluate(id => ccEditar('talhoes|' + id), idE); await esp(p, 500);
  await p.fill('#gv [data-fm="pivo"]', 'PIVO 12'); await p.click('#gv [data-act="cc-ok"]'); await esp(p, 800);
  const e9 = await p.evaluate(async id => await Data.col('sv2_talhoes').get(id), idE);
  conf(e9 && e9.pivo === 'PIVO 12' && !e9.monParte, 'revisor E · trocou o pivô de um talhão com monParte: o monParte sai (' + JSON.stringify(e9 && e9.monParte) + ')');
  await p.evaluate(() => { if (S.fm) S.fm.sujo = false; if (S.gv) gvFecharSo(); S.fm = null; }); await esp(p, 300);
  /* ---- quem não tem o Monitoramento não vê pergunta nem ícone */
  const sem = await p.evaluate(() => { const real = S.user; S.user = Object.assign({}, real, { atrib: { coletas: true }, perfil: 'secundario', estrela: false }); try { const ok = !mlPode(); const html = mlBotao((S.talhoes || [])[0]) + mlPerguntaHTML({ id: '' }); return { ok, html }; } finally { S.user = real; } });
  conf(sem.ok && sem.html === '', 'sem o Monitoramento: nem ícone nem pergunta (' + JSON.stringify(sem) + ')');
  /* ---- tocar no ícone e "Ir ao talhão": o Monitoramento abre no talhão; o TX0102 já ganhou o desenho da parte 2 sozinho */
  await p.evaluate(() => { S.ccVista = 'talhoes'; render(); }); await esp(p, 400);
  const idN = await p.evaluate(async () => (await Data.col('sv2_talhoes').all()).find(t => t.codigo === 'TX0102').id);
  await p.click('[data-act="ml-ir"][data-id="' + idN + '"]'); await esp(p, 300); await p.click('#cf [data-act="cf-sim"]');
  let fr = null; for (let i = 0; i < 40 && !fr; i++) { await esp(p, 300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
  conf(!!fr, 'o Monitoramento abriu no Cwork');
  let alvo = null;
  for (let i = 0; i < 30 && fr; i++) { await esp(p, 400); alvo = await fr.evaluate(id => { try { const t = D.talhoes.find(x => x.id === id); const c = S.stack[S.stack.length - 1]; return { geo: !!(t && t.geo), pg: t && t.pivoGeo, tela: c && c.t, sel: typeof TS !== 'undefined' ? TS.sel : null }; } catch (e) { return null; } }, idN).catch(() => null); if (alvo && alvo.tela === 'tals' && alvo.sel === idN) break; }
  conf(alvo && alvo.geo && alvo.pg && alvo.pg.pivoId === 'PV1' && alvo.pg.rumo0 === 90, 'no Monitoramento o TX0102 ganhou sozinho o desenho da parte 2 (' + JSON.stringify(alvo && alvo.pg) + ')');
  conf(alvo && alvo.tela === 'tals' && alvo.sel === idN, 'o Monitoramento abriu em Talhões com o TX0102 marcado (' + JSON.stringify(alvo && { t: alvo.tela, s: alvo.sel }) + ')');
  /* com o Monitoramento já aberto, voltar ao Cwork e pedir outro talhão: vai direto */
  await p.evaluate(() => jnIr('efcwork')); await esp(p, 400);
  await p.evaluate(() => mnIrTalhao('T2')); await esp(p, 1500);
  const a2 = await fr.evaluate(() => { const c = S.stack[S.stack.length - 1]; return { t: c.t, id: c.p && c.p.id }; });
  conf(a2.t === 'talDet' && a2.id === 'T2' && await p.evaluate(() => S.jnAtiva === 'monitoramento'), 'segundo pedido com o Monitoramento aberto: abre o detalhe do TX0201 (sem desenho) (' + JSON.stringify(a2) + ')');
  /* revisor G: um pedido de mais de 2 minutos (o Monitoramento foi fechado antes de abrir) não vale */
  await p.evaluate(() => jnIr('efcwork')); await esp(p, 300);
  const g = await p.evaluate(() => { mnAlvoPend = { talhao: 'T1', em: Date.now() - 180000 }; mnEntregaAlvo(); return mnAlvoPend; });
  await esp(p, 800); const g2 = await fr.evaluate(() => { const c = S.stack[S.stack.length - 1]; return c.t + ':' + (c.p && c.p.id || ''); });
  conf(g === null && g2 === 'talDet:T2', 'revisor G · pedido velho é descartado e não muda a tela (' + g2 + ')');
  /* ---- irPara: o Monitoramento pede Cadastros com o pivô e a parte */
  await fr.evaluate(() => window.parent.CworkPonteMonitoramento.irPara('cadastros', { pivo: 'PIVO 77', pivoId: 'PV1', k: 3 })); await esp(p, 1200);
  const ip = await p.evaluate(() => ({ at: S.jnAtiva, rota: location.hash, fm: S.fm && { v: S.fm.v, pivo: S.fm.pivo, mp: S.fm.mparte, ha: S.fm.hectares } }));
  conf(ip.at === 'efcwork' && /coletas\/cadastros/.test(ip.rota) && ip.fm && ip.fm.v === 'talhoes' && ip.fm.pivo === 'PIVO 77' && ip.fm.mp === 'PV1|3' && ip.fm.ha === '7,07', 'irPara: o Cwork vem para a frente em Cadastros com o Novo talhão do PIVO 77, parte 4 (' + JSON.stringify(ip) + ')');
  await p.evaluate(() => { if (S.fm) S.fm.sujo = false; if (S.gv) gvFecharSo(); S.fm = null; }); await esp(p, 300);
  conf(await p.evaluate(() => window.CworkPonteMonitoramento.irPara('outro', {}) === false), 'irPara de outro lugar não faz nada');
  conf(!p._er.length, 'sem erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK (' + ok + ')'); process.exit(falhas ? 1 : 0);
})();
