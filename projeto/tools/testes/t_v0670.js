/* Cwork v0.6.70 · a porta do Monitoramento grava na nuvem (Monitoramento v0.7.2, Etapa 8; questionário de 01/12 19:5x):
   recurso 'nuvem' com lista fechada de coleções mon_*; quem tem o Monitoramento lê e grava visitas, anotações e pontos fixos;
   pragas, configuração, histórico, pivôs e estruturas só o Líder ou o Administrador; cada gravação leva porUid (e testeConta
   na conta de teste). Escrito ANTES do código: na v0.6.69 tem de falhar. Cwork no modo demonstração; dados inventados.
   Uso: python3 tools/montar.py && MON_DIR=<dist do Monitoramento v0.7.2> NODE_PATH=$(npm root -g) node tools/testes/t_v0670.js */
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
  conf(/^0\.6\.(7\d|[89]\d|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.70 ou mais nova (' + await p.evaluate(() => VERSAO) + ')');
  const pt = await p.evaluate(() => { const c = window.CworkPonteMonitoramento; return { v: c.versao, r: c.recursos.join(','), n: !!c.nuvem }; });
  conf(pt.v >= 2 && /nuvem/.test(pt.r) && pt.n, 'a porta tem o recurso nuvem (versão ' + pt.v + ', ' + pt.r + ')');
  /* troca a pessoa (como os outros testes da porta): o S.user do Cwork */
  const como = (o, f) => p.evaluate(async ([o, f]) => { const real = S.user; S.user = Object.assign({}, real, o); try { return await (new Function('return (' + f + ')()'))(); } catch (e) { return { erro: (e && (e.code || e.message)) || String(e) }; } finally { S.user = real; } }, [o, f]);
  const COLAB = { id: 'uC', perfil: 'secundario', estrela: false, atrib: { coletas: true, monitoramento: true } };
  const NV = 'window.CworkPonteMonitoramento.nuvem';
  /* ---- Administrador (Líder) */
  const a1 = await como({}, `async () => { await ${NV}.set('pragas', 'P1', { nome: 'Ácaro', srv: 'falso', porUid: 'outra' }); return Data.col('mon_pragas').get('P1'); }`);
  conf(a1 && a1.nome === 'Ácaro' && a1.porUid === (await p.evaluate(() => String(S.user.id))) && a1.srv !== 'falso', 'o Administrador grava praga em mon_pragas, com porUid de quem entrou (não o que veio do quadro)');
  const a2 = await como({}, `async () => { await ${NV}.set('estruturas', 'E1', { nome: 'Sede' }); await ${NV}.remove('estruturas', 'E1'); return Data.col('mon_estruturas').get('E1'); }`);
  conf(a2 === null, 'o Administrador apaga uma estrutura');
  /* ---- Colaborador com a atribuição */
  const c1 = await como(COLAB, `async () => { await ${NV}.set('notas', 'N1', { assunto: 'Mosca' }); return Data.col('mon_notas').get('N1'); }`);
  conf(c1 && c1.assunto === 'Mosca' && c1.porUid === 'uC' && !c1.testeConta, 'o Colaborador com Monitoramento grava anotação (porUid uC)');
  const c2 = await como(COLAB, `async () => { await ${NV}.update('notas', 'N1', { texto: 'na borda', porUid: 'hack', testeConta: true }); return Data.col('mon_notas').get('N1'); }`);
  conf(c2 && c2.texto === 'na borda' && c2.porUid === 'uC' && !c2.testeConta, 'mudar uma anotação não troca quem gravou nem a marca de teste');
  for (const col of ['pragas', 'config', 'historico', 'pivos', 'estruturas']) {
    const r = await como(COLAB, `async () => { await ${NV}.set('${col}', 'X1', { a: 1 }); return 'gravou'; }`);
    conf(r && r.erro === 'so-lider', 'o Colaborador não muda ' + col + ' (' + JSON.stringify(r) + ')');
  }
  const c3 = await como(COLAB, `async () => (await ${NV}.all('pragas')).map(x => x.id).join(',')`);
  conf(c3 === 'P1', 'o Colaborador lê o catálogo de pragas (' + c3 + ')');
  const c4 = await como(Object.assign({}, COLAB, { contaTeste: true }), `async () => { await ${NV}.set('fixos', 'F1', { tipo: 'generico', nome: 'Poste', pos: [-5.27, -38.15] }); return Data.col('mon_fixos').get('F1'); }`);
  conf(c4 && c4.testeConta === true, 'na conta de teste, a gravação leva testeConta');
  /* ---- sem acesso, coleção de fora */
  const SEM = { id: 'uS', perfil: 'secundario', estrela: false, atrib: { coletas: true } };
  const s1 = await como(SEM, `async () => { await ${NV}.set('notas', 'N2', { assunto: 'x' }); return 'gravou'; }`);
  conf(s1 && s1.erro === 'sem-acesso', 'sem a atribuição, não grava (' + JSON.stringify(s1) + ')');
  const s2 = await como(SEM, `async () => { let n = 0; const off = ${NV}.watch('notas', () => { n++; }); await new Promise(r => setTimeout(r, 300)); off(); return n; }`);
  conf(s2 === 0, 'sem a atribuição, não lê nada');
  const s3 = await como(SEM, `async () => { let cod = ''; ${NV}.watch('notas', () => {}, c => { cod = c; }); await new Promise(r => setTimeout(r, 200)); return cod; }`);
  conf(s3 === 'sem-acesso', 'revisor 10 · sem a atribuição, quem ouve recebe o erro na hora, e a tela não fica esperando (' + s3 + ')');
  const u1 = await como(COLAB, `async () => { await ${NV}.set('notas', 'N9', { assunto: 'De quem saiu' }, 'uOutro'); return 'gravou'; }`);
  conf(u1 && u1.erro === 'outra-pessoa', 'revisor 9 · gravação guardada por outra pessoa não vai com o login de quem entrou (' + JSON.stringify(u1) + ')');
  const u2 = await como(COLAB, `async () => { await ${NV}.set('notas', 'N8', { assunto: 'Minha' }, 'uC'); return (await Data.col('mon_notas').get('N8')).porUid; }`);
  conf(u2 === 'uC', 'com o mesmo login, grava normal');
  await p.evaluate(() => Data.apagarLote([{ col: 'mon_notas', id: 'N8' }])); /* limpa, para as contas abaixo */
  const f1 = await como({}, `async () => { await ${NV}.set('sv2_users', 'X', { perfil: 'principal' }); return 'gravou'; }`);
  const f2 = await como({}, `async () => { await ${NV}.set('talhoes', 'X', { a: 1 }); return 'gravou'; }`);
  conf(f1 && f1.erro && f2 && f2.erro, 'coleção fora da lista (sv2_users, talhoes) é recusada');
  const w1 = await como(COLAB, `async () => { const vistos = []; const off = ${NV}.watch('notas', l => vistos.push(l.length)); await new Promise(r => setTimeout(r, 200)); await ${NV}.set('notas', 'N3', { assunto: 'Outra' }); await new Promise(r => setTimeout(r, 300)); off(); return vistos.join(','); }`);
  conf(/^1,.*2$/.test(w1), 'quem ouve recebe a lista e a novidade (' + w1 + ')');
  /* ---- de ponta a ponta: o Monitoramento v0.7.2 dentro do Cwork */
  const it = await p.$('.cs-nav a.cs-it[href="#/monitoramento"]'); await it.click(); await esp(p, 2500);
  const fr = p.frames().find(f => f !== p.mainFrame() && /\/efcwork\/monitoramento\//.test(f.url()));
  conf(!!fr, 'o Monitoramento abre na janela do Cwork');
  if (fr) {
    await fr.waitForSelector('.tela[data-s=mapa]', { timeout: 10000 }).catch(() => {}); await esp(p, 1200);
    const st = await fr.evaluate(() => ({ nuvem: typeof Mon !== 'undefined' && !!Mon.nuvem, lider: typeof Mon !== 'undefined' && !!Mon.lider, notas: (typeof D !== 'undefined' ? D.notas : []).map(x => x.id).sort().join(','), pragas: (typeof D !== 'undefined' ? D.pragas : []).map(x => x.id).join(',') }));
    conf(st.nuvem && st.lider, 'dentro do Cwork novo, o Monitoramento grava na nuvem e sabe que é Líder (' + JSON.stringify(st) + ')');
    conf(st.notas === 'N1,N3' && st.pragas === 'P1', 'e vê as anotações e as pragas gravadas no Cwork');
    await fr.evaluate(() => { formNota(); }); await fr.waitForSelector('#n-ass'); await fr.fill('#n-ass', 'Pela tela'); await fr.evaluate(() => salvarNota()); await esp(p, 900);
    const n = await p.evaluate(async () => (await Data.col('mon_notas').all()).filter(x => x.assunto === 'Pela tela').map(x => x.porUid));
    conf(n.length === 1 && n[0] === (await p.evaluate(() => String(S.user.id))), 'a anotação feita na tela do Monitoramento chega em mon_notas do Cwork (' + JSON.stringify(n) + ')');
    conf(await fr.evaluate(async () => (await SAIDA.lista()).length) === 0, 'e sai da caixa do celular');
  }
  conf(!p._er.length, 'console sem erro (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
