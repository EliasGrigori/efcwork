/* Cwork v0.6.97 · a porta do Monitoramento aceita as leituras das armadilhas (mon_moscas; Monitoramento v0.7.34, ITEM 952), como a chuva.
   Feito a partir do t_v0695 (aplicações e chuva, Monitoramento v0.7.30, ITENS 930 e 931,
   aprovados em 08/12): quem tem o Monitoramento grava a sua (com porUid) e lê a de todos; não é só do Líder; sem a atribuição, nada.
   Escrito ANTES: na v0.6.96 tem de falhar. Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0697.js */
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
  conf(/^0\.6\.(9[7-9]|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.97 ou mais nova (' + await p.evaluate(() => VERSAO) + ')');
  const pt = await p.evaluate(() => { const c = window.CworkPonteMonitoramento; return { v: c.versao, r: c.recursos.join(','), n: !!c.nuvem }; });
  conf(pt.v >= 2 && /nuvem/.test(pt.r) && pt.n, 'a porta tem o recurso nuvem (versão ' + pt.v + ', ' + pt.r + ')');
  /* troca a pessoa (como os outros testes da porta): o S.user do Cwork */
  const como = (o, f) => p.evaluate(async ([o, f]) => { const real = S.user; S.user = Object.assign({}, real, o); try { return await (new Function('return (' + f + ')()'))(); } catch (e) { return { erro: (e && (e.code || e.message)) || String(e) }; } finally { S.user = real; } }, [o, f]);
  const COLAB = { id: 'uC', perfil: 'secundario', estrela: false, atrib: { coletas: true, monitoramento: true } };
  const SEM = { id: 'uS', perfil: 'secundario', estrela: false, atrib: { coletas: true } };
  const NV = 'window.CworkPonteMonitoramento.nuvem';
  const pc = await p.evaluate(() => { const n = window.CworkPonteMonitoramento.nuvem; return ['moscas'].map(c => n.colecoes.indexOf(c) >= 0 && n.soLider.indexOf(c) < 0); });
  conf(pc[0], 'a porta tem a coleção moscas, e não é só do Líder');
  const c1 = await como(COLAB, `async () => { await ${NV}.set('aplicacoes', 'AP1', { areaId: 'T1', data: '2026-12-05', produto: 'Produto teste A', alvo: 'Ácaro', porUid: 'hack' }); return Data.col('mon_aplicacoes').get('AP1'); }`);
  conf(c1 && c1.produto === 'Produto teste A' && c1.porUid === 'uC', 'o Colaborador com Monitoramento marca a aplicação em mon_aplicacoes, com o porUid dele');
  const c2 = await como(COLAB, `async () => { await ${NV}.set('moscas', 'MS1', { fixoId: 'f3', data: '2026-12-05', moscas: 9, dias: 7, mad: 1.29 }); return Data.col('mon_moscas').get('MS1'); }`);
  conf(c2 && c2.moscas === 9 && c2.porUid === 'uC', 'o Colaborador com Monitoramento anota a leitura da armadilha em mon_moscas, com o porUid dele');
  const u1 = await como(COLAB, `async () => { await ${NV}.update('aplicacoes', 'AP1', { apagado: true, porUid: 'hack' }); return Data.col('mon_aplicacoes').get('AP1'); }`);
  conf(u1 && u1.apagado === true && u1.porUid === 'uC', 'tirar do gráfico grava apagado (o porUid não muda)');
  const g1 = await como(Object.assign({}, COLAB, { id: 'uD' }), `async () => (await ${NV}.all('aplicacoes')).length + ':' + (await ${NV}.all('moscas')).length`);
  conf(g1 === '1:1', 'outra pessoa com o Monitoramento lê as aplicações e as leituras das armadilhas (' + g1 + ')');
  const s1 = await como(SEM, `async () => { await ${NV}.set('aplicacoes', 'AP2', { produto: 'x' }); return 'gravou'; }`);
  conf(s1 && s1.erro === 'sem-acesso', 'sem a atribuição, não marca aplicação');
  const r1 = fs.readFileSync(path.join(RAIZ, 'docs', 'REGRAS-FIRESTORE-EFCwork-v0.6.97-PROPOSTA.txt'), 'utf8');
  conf(['aplicacoes', 'chuva', 'moscas'].every(c => new RegExp('match /mon_' + c + '/\\{id\\}[^\\n]*allow read: if monAcesso\\(\\)[^\\n]*monMeuNovo\\(\\)[^\\n]*monMeuAntes\\(\\)[^\\n]*allow delete: if monTesteAdm\\(\\)').test(r1)), 'as regras propostas têm mon_aplicacoes e mon_chuva como as anotações (lê quem tem acesso, grava e muda o seu, só a limpeza de teste apaga)');
  conf(/match \/mon_notas\//.test(r1) && /\[R12\]/.test(r1), 'e o arquivo novo leva tudo da v0.6.74');
  /* ---- ponta a ponta: o Monitoramento de verdade (v0.7.30) dentro do Cwork marca a aplicação pela caixa de saída */
  await p.evaluate(() => jnAbrir('monitoramento')); let fr = null; for (let i = 0; i < 40 && !fr; i++) { await esp(p, 300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
  for (let i = 0; i < 40 && fr; i++) { await esp(p, 300); if (await fr.evaluate(() => typeof arSalva !== 'undefined' && !!SAIDA && Mon.nuvem).catch(() => false)) break; }
  const e2e = fr ? await fr.evaluate(async () => { await nvGrava('moscas', { fixoId: 'fT', data: '2026-12-06', moscas: 5, dias: 7, mad: 0.71, autor: 'x' }, 'Leitura teste'); await SAIDA.reenviar(); await new Promise(r => setTimeout(r, 900)); return { cx: (await SAIDA.lista()).length, d: D.moscas.map(x => x.fixoId).sort().join(',') }; }).catch(e => ({ erro: String(e) })) : null;
  const naNuvem = await p.evaluate(async () => (await Data.col('mon_moscas').all()).filter(x => x.fixoId === 'fT' && x.moscas === 5).length);
  conf(e2e && e2e.cx === 0 && naNuvem === 1 && /fT/.test(e2e.d), 'ponta a ponta: a leitura feita no Monitoramento chegou em mon_moscas e voltou para a tela (' + JSON.stringify(e2e) + ')');
  conf(p._er.length === 0, 'nenhum erro de JavaScript' + (p._er.length ? ': ' + p._er.join(' | ').slice(0, 300) : ''));
  await b.close(); srv.close();
  console.log((falhas ? 'FALHOU' : 'TUDO OK') + ' · ' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
