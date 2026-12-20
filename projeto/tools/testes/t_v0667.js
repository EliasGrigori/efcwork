/* Cwork v0.6.67 · a Ligação do Monitoramento (Etapa 7; questionário de 01/12 16:2x): a porta CworkPonteMonitoramento
   (quem entrou e os talhões de sv2_talhoes, só leitura) e a atribuição "Monitoramento" em Pessoas (cadastro antigo não ganha sozinho).
   Escrito ANTES do código: na v0.6.66 tem de falhar. Cwork no modo demonstração; talhões inventados.
   Uso: python3 tools/montar.py && MON_DIR=<pasta monitoramento/ v0.7.0> NODE_PATH=$(npm root -g) node tools/testes/t_v0667.js */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.join(RAIZ, 'dist');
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
const GPS = 'return new Promise(r => navigator.geolocation.getCurrentPosition(() => r("ok"), e => r("erro" + e.code), { timeout: 4000 }))';
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['geolocation'], geolocation: { latitude: -5.27, longitude: -38.15 } }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  conf(/^0\.6\.(6[7-9]|[7-9]\d|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.67 ou mais nova'); /* v0.6.68: a versão sobe */
  /* ---- a porta */
  const u = await p.evaluate(() => window.CworkPonteMonitoramento && window.CworkPonteMonitoramento.usuario());
  conf(!!u && u.nome === 'Joana Silva' && !!u.uid, 'a porta do Monitoramento diz quem entrou (' + JSON.stringify(u) + ')');
  await p.evaluate(async () => { await Data.col('sv2_talhoes').set('TZ01', { codigo: 'TZ01', pivo: '', hectares: 4, cultura: 'ACEROLA', variedade: '', ativo: true }); await Data.col('sv2_talhoes').set('TZ02', { codigo: 'TZ02', pivo: '', hectares: 2.5, cultura: 'GOIABA', variedade: '', ativo: true }); });
  await esp(p, 400);
  const it = await p.$('.cs-nav a.cs-it[href="#/monitoramento"]'); await it.click(); await esp(p, 2500);
  let fr = p.frames().find(f => f !== p.mainFrame() && /\/efcwork\/monitoramento\//.test(f.url()));
  conf(!!fr, 'o Monitoramento abre na janela do Cwork');
  if (fr) {
    await fr.waitForSelector('.tela[data-s=mapa]', { timeout: 10000 }).catch(() => {}); await esp(p, 600);
    const st = await fr.evaluate(() => ({ ponte: !!(typeof Mon !== 'undefined' && Mon.ponte), ids: (typeof D !== 'undefined' ? D.talhoes : []).map(t => t.id).sort().join(','), usu: typeof D !== 'undefined' && D.cfg.usuario }));
    conf(st.ponte && st.ids === 'TZ01,TZ02', 'dentro do Cwork, o Monitoramento mostra os talhões do cadastro do Cwork (' + st.ids + ')');
    conf(st.usu === 'Joana Silva', 'e registra com o nome de quem entrou no Cwork');
    await p.evaluate(() => Data.col('sv2_talhoes').update('TZ01', { cultura: 'MAMAO' })); await esp(p, 600);
    conf(await fr.evaluate(() => D.talhoes.find(t => t.id === 'TZ01').cultura) === 'MAMAO', 'mudou o talhão no Cwork: o Monitoramento acompanha na hora');
    conf(await p.evaluate(() => mnOuvindo.length) >= 1, 'enquanto está aberto, a porta ouve os talhões');
    /* revisor 2 (com a janela aberta: fechada, o relógio de 2 s desliga as escutas de propósito): erro do lado de quem ouve não corta a escuta */
    const n2 = await p.evaluate(async () => { let n = 0; const off = window.CworkPonteMonitoramento.talhoes(() => { n++; if (n === 1) throw new Error('teste'); }); await new Promise(r => setTimeout(r, 300)); await Data.col('sv2_talhoes').update('TZ02', { cultura: 'MAMAO' }); await new Promise(r => setTimeout(r, 500)); off(); return n; });
    conf(n2 >= 2, 'revisor 2 · um erro de quem ouve não corta a escuta (' + n2 + ' entregas)');
    /* revisor 3: recarregar a tela do Monitoramento (sw novo, F5) não deixa escuta esquecida no Cwork */
    const n0 = await p.evaluate(() => mnOuvindo.length); /* v0.6.70: com a nuvem, uma tela aberta ouve os talhões e as coleções mon_* */
    for (let k = 0; k < 2; k++) { await p.evaluate(() => jnFr('monitoramento').contentWindow.location.reload()); await esp(p, 2500); }
    const n1 = await p.evaluate(() => mnOuvindo.length);
    conf(n0 >= 1 && n1 === n0, 'revisor 3 · recarregou a tela duas vezes: as escutas não se acumulam (' + n0 + ' antes, ' + n1 + ' depois)');
    await p.evaluate(() => { jnTira('monitoramento'); jnIr('efcwork'); }); await esp(p, 2600);
    conf(await p.evaluate(() => mnOuvindo.length) === 0, 'fechou a janela: a porta para de ouvir (sem ouvinte esquecido)');
  }
  const n3 = await p.evaluate(async () => { const real = S.user; S.user = Object.assign({}, real, { perfil: 'secundario', estrela: false, atrib: { coletas: true } }); let n = 0; const off = window.CworkPonteMonitoramento.talhoes(() => { n++; }); S.user = real; await new Promise(r => setTimeout(r, 400)); off(); return n; });
  conf(n3 === 0, 'sem permissão, a porta não entrega talhão nenhum');
  /* ---- quem abre */
  const r = await p.evaluate(() => { const real = S.user, t = o => { S.user = Object.assign({}, real, { perfil: 'secundario', estrela: false }, o); const v = [mnLiga(), !!window.CworkPonteMonitoramento.usuario()]; S.user = real; return v; };
    return { atrib: t({ atrib: { coletas: true, monitoramento: true } }), sem: t({ atrib: { coletas: true } }), legado: t({ atrib: null }), lider: t({ estrela: true, atrib: { coletas: true } }), bloq: t({ atrib: { monitoramento: true }, bloqueado: true }) }; });
  conf(r.atrib[0] && r.atrib[1], 'Colaborador com a atribuição Monitoramento abre (e a porta responde)');
  conf(!r.sem[0] && !r.sem[1], 'Colaborador sem a atribuição não abre (e a porta responde ninguém)');
  conf(!r.legado[0], 'cadastro antigo, sem nenhuma atribuição marcada, NÃO ganha o Monitoramento sozinho');
  conf(r.lider[0], 'o Líder ★ abre sempre');
  conf(!r.bloq[0], 'pessoa bloqueada não abre');
  /* ---- Pessoas */
  const txt = await p.evaluate(() => [pesAtribTxt({ perfil: 'secundario', atrib: null }), pesNivel({ perfil: 'secundario', atrib: null }, 'monitoramento'), pesNivel({ perfil: 'secundario', atrib: null }, 'coletas')]);
  conf(txt[0] === 'Todas, menos o Monitoramento' && txt[1] === 'nao' && txt[2] === 'alt', 'Pessoas: cadastro antigo aparece como "Todas, menos o Monitoramento" (' + txt[0] + ')');
  await p.evaluate(() => { location.hash = '#/adm/pessoas'; }); await esp(p, 900);
  await p.evaluate(() => pesNovo()); await esp(p, 700);
  const dd = await p.evaluate(() => { const d = document.querySelector('[data-dd="pes:at.monitoramento"]'); return d ? [...d.querySelectorAll('[role=option]')].map(x => x.textContent.trim()) : null; });
  conf(!!dd && dd.length === 2 && /Não vê/.test(dd[0]) && /Ver e alterar/.test(dd[1]), 'Pessoas › nova pessoa: linha "Monitoramento" com Não vê ou Ver e alterar (' + JSON.stringify(dd) + ')');
  await p.evaluate(() => { Object.assign(S.fm, { nome: 'Rui Campo', login: 'rui.campo', senha: 'senha1234', perfil: 'secundario' }); Object.keys(S.fm.at).forEach(k => { S.fm.at[k] = 'nao'; }); S.fm.at.monitoramento = 'alt'; });
  await p.evaluate(() => pesEdOk()); await esp(p, 1200);
  const rui = await p.evaluate(() => { const x = S.users.find(u => u.login === 'rui.campo'); return x ? { a: x.atrib, s: x.soVer } : null; });
  conf(!!rui && rui.a.monitoramento === true && rui.a.coletas === false, 'salvar com só o Monitoramento cria a pessoa com a atribuição (' + JSON.stringify(rui && rui.a) + ')');
  conf(await p.evaluate(() => pesAtribTxt({ perfil: 'secundario', estrela: true, atrib: null })) === 'Todas', 'revisor 7 · Líder ★ de cadastro antigo: "Todas" (ele abre o Monitoramento)');
  await p.evaluate(() => { pesNovo(); Object.assign(S.fm, { nome: 'Lia Lider', login: 'lia.lider', senha: 'senha1234', perfil: 'lider' }); Object.keys(S.fm.at).forEach(k => { S.fm.at[k] = 'nao'; }); S.fm.at.coletas = 'alt'; S.fm.at.monitoramento = 'alt'; });
  await p.evaluate(() => pesEdOk()); await esp(p, 1200);
  const lia = await p.evaluate(() => { const x = S.users.find(u => u.login === 'lia.lider'); return x ? x.atrib : null; });
  conf(!!lia && lia.monitoramento === false, 'revisor 8 · Líder salvo com a linha escondida grava Monitoramento falso (não volta sozinho se deixar de ser Líder)');
  conf(p._er.length === 0, 'sem erro no console do Cwork' + (p._er.length ? ': ' + p._er[0] : ''));
  await ctx.close(); await b.close(); srv.close();
  console.log(falhas ? '\n' + falhas + ' FALHA(S)' : '\ntudo ok'); process.exit(falhas ? 1 : 0);
})();
