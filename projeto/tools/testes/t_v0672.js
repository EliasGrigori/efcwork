/* Cwork v0.6.72 · a porta do Monitoramento aceita as fotos (mon_fotos; Monitoramento v0.7.6 · fotos em registro próprio,
   questionário de 02/12 03:2x). Quem tem o Monitoramento grava a sua foto (com porUid) e lê qualquer uma, uma por vez;
   as fotos não se escutam nem se leem todas de uma vez; sem a atribuição, nada. Escrito ANTES: na v0.6.71 tem de falhar.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0672.js */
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
  conf(/^0\.6\.(7[2-9]|[89]\d|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.72 ou mais nova (' + await p.evaluate(() => VERSAO) + ')');
  const pt = await p.evaluate(() => { const c = window.CworkPonteMonitoramento; return { v: c.versao, r: c.recursos.join(','), n: !!c.nuvem }; });
  conf(pt.v >= 2 && /nuvem/.test(pt.r) && pt.n, 'a porta tem o recurso nuvem (versão ' + pt.v + ', ' + pt.r + ')');
  /* troca a pessoa (como os outros testes da porta): o S.user do Cwork */
  const como = (o, f) => p.evaluate(async ([o, f]) => { const real = S.user; S.user = Object.assign({}, real, o); try { return await (new Function('return (' + f + ')()'))(); } catch (e) { return { erro: (e && (e.code || e.message)) || String(e) }; } finally { S.user = real; } }, [o, f]);
  const COLAB = { id: 'uC', perfil: 'secundario', estrela: false, atrib: { coletas: true, monitoramento: true } };
  const SEM = { id: 'uS', perfil: 'secundario', estrela: false, atrib: { coletas: true } };
  const NV = 'window.CworkPonteMonitoramento.nuvem';
  conf(await p.evaluate(() => window.CworkPonteMonitoramento.nuvem.colecoes.indexOf('fotos') >= 0 && window.CworkPonteMonitoramento.nuvem.soLider.indexOf('fotos') < 0), 'a porta tem a coleção fotos, e não é só do Líder');
  const IMG = 'data:image/jpeg;base64,' + 'A'.repeat(2000);
  const c1 = await como(COLAB, `async () => { await ${NV}.set('fotos', 'V1-p1-f0', { de: 'visita', donoId: 'V1', n: 0, img: '${IMG}', porUid: 'hack' }); return Data.col('mon_fotos').get('V1-p1-f0'); }`);
  conf(c1 && c1.img === IMG && c1.porUid === 'uC' && c1.donoId === 'V1', 'o Colaborador com Monitoramento grava a foto em mon_fotos, com o porUid dele');
  const c2 = await como(COLAB, `async () => { await ${NV}.set('fotos', 'V1-p1-f0', { de: 'visita', donoId: 'V1', n: 0, img: '${IMG}' }); return (await Data.col('mon_fotos').all()).length; }`);
  conf(c2 === 1, 'mandar a mesma foto de novo sobrescreve, não duplica (' + c2 + ')');
  const g1 = await como(Object.assign({}, COLAB, { id: 'uD' }), `async () => { const d = await ${NV}.get('fotos', 'V1-p1-f0'); return d && d.img.length; }`);
  conf(g1 === IMG.length, 'outra pessoa com o Monitoramento lê a foto (uma por vez)');
  const w1 = await como(COLAB, `async () => { let cod = '', n = 0; ${NV}.watch('fotos', () => { n++; }, c => { cod = c; }); await new Promise(r => setTimeout(r, 300)); return cod + ':' + n; }`);
  conf(w1 === 'fora-da-lista:0', 'as fotos não se escutam (' + w1 + ')');
  const a1 = await como(COLAB, `async () => { await ${NV}.all('fotos'); return 'leu'; }`);
  conf(a1 && a1.erro, 'as fotos não se leem todas de uma vez (' + JSON.stringify(a1) + ')');
  const s1 = await como(SEM, `async () => { await ${NV}.get('fotos', 'V1-p1-f0'); return 'leu'; }`);
  conf(s1 && s1.erro === 'sem-acesso', 'sem a atribuição, não lê foto (' + JSON.stringify(s1) + ')');
  const s2 = await como(SEM, `async () => { await ${NV}.set('fotos', 'X-f0', { img: 'x' }); return 'gravou'; }`);
  conf(s2 && s2.erro === 'sem-acesso', 'sem a atribuição, não grava foto');
  const r1 = fs.readFileSync(path.join(RAIZ, 'docs', 'REGRAS-FIRESTORE-EFCwork-v0.6.72-PROPOSTA.txt'), 'utf8');
  conf(/match \/mon_fotos\/\{id\}[^\n]*allow read: if monAcesso\(\)[^\n]*monMeuNovo\(\)[^\n]*size\(\) < 900000[^\n]*allow delete: if false/.test(r1), 'as regras propostas têm o mon_fotos (lê quem tem acesso, grava o seu, até 900 mil caracteres, não apaga)');
  /* ---- ponta a ponta: o Monitoramento de verdade (v0.7.6) dentro do Cwork grava uma visita com foto e lê a foto de volta */
  await p.evaluate(() => jnAbrir('monitoramento')); let fr = null; for (let i = 0; i < 40 && !fr; i++) { await esp(p, 300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
  for (let i = 0; i < 40 && fr; i++) { await esp(p, 300); if (await fr.evaluate(() => typeof Fv !== 'undefined' && !!SAIDA && Mon.nuvem).catch(() => false)) break; }
  const e2e = fr ? await fr.evaluate(async img => {
    await Fv.guardar('VX', 'visitas', { areaId: 'T1', data: '2026-12-03', pontos: [{ i: 1, lat: -5.27, lng: -38.15, v: {}, fotos: [img] }] }, 'Visita teste');
    await SAIDA.reenviar(); await new Promise(r => setTimeout(r, 800));
    return { cx: (await SAIDA.lista()).length };
  }, IMG).catch(e => ({ erro: String(e) })) : { erro: 'sem quadro' };
  const vx = await p.evaluate(async () => ({ v: await Data.col('mon_visitas').get('VX'), f: await Data.col('mon_fotos').get('VX-p1-f0') }));
  conf(e2e.cx === 0 && vx.v && !/data:image/.test(JSON.stringify(vx.v)) && vx.v.pontos[0].fotoIds[0] === 'VX-p1-f0' && vx.f && vx.f.img === IMG && vx.f.donoId === 'VX', 'ponta a ponta: a visita foi leve para mon_visitas e a foto para mon_fotos (' + JSON.stringify(e2e) + ')');
  const volta = fr ? await fr.evaluate(async () => { const r = await Fv.foto('VX-p1-f0'); return r.img ? r.img.length : r.erro; }).catch(e => String(e)) : 'sem quadro';
  conf(volta === IMG.length, 'ponta a ponta: a foto volta da nuvem pela porta (' + volta + ')');
  conf(!p._er.length, 'sem erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log(falhas ? falhas + ' FALHA(S)' : 'TUDO OK (' + ok + ')'); process.exit(falhas ? 1 : 0);
})();
