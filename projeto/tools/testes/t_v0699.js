/* Cwork v0.6.99 + Monitoramento v0.7.43 · Mosca na Cwork (ITENS 1009 a 1016, aprovados pelo Elias em 15/12). Dados só de teste
   (tools/visual/v1009/semente-mosca.js; datas contadas de hoje). Na v0.6.98 tem de falhar.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) MON_DIR=../monitoramento node tools/testes/t_v0699.js */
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
const SEM = path.join(RAIZ, 'tools', 'visual', 'v1009', 'semente-mosca.js');
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  for (const cel of [false, true]) { const q = cel ? ' (celular)' : ' (PC)';
    const ctx = await b.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: cel, hasTouch: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', bypassCSP: true, permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await ctx.newPage(); p._er = [];
    p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) p._er.push(m.text()); });
    await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
    if (!cel) conf(/^0\.6\.(99|\d{3})$/.test(await p.evaluate(() => VERSAO)), 'versão 0.6.99 ou mais nova (' + await p.evaluate(() => VERSAO) + ')');
    await p.addScriptTag({ path: SEM }); await p.evaluate(() => mmSemear()); await esp(p, 300);
    await p.evaluate(() => { location.hash = '#/relatorios/monitoramento'; }); await esp(p, 900);
    /* ITEM 1009: a aba vira a lista das partes, sem Todos e sem números */
    const ab = await p.$('[data-act="tb-parte"]'); conf(!!ab, 'a aba Monitoramento abre a lista das partes' + q);
    if (!ab) continue;
    await ab.click(); await esp(p, 350);
    const ops = await p.evaluate(() => [...document.querySelectorAll('.tb-pdd li')].map(l => l.textContent.trim()));
    conf(JSON.stringify(ops) === JSON.stringify(['Resumo do dia', 'Mosca-das-frutas']) || JSON.stringify(ops) === JSON.stringify(['Resumo do dia', 'Mosca-das-frutas'].map(x => x)), 'as partes: Resumo do dia e Mosca-das-frutas, sem Todos e sem números (' + ops.join(' | ') + ')' + q);
    await p.click('.tb-pdd li[data-v="mosca"]'); await esp(p, 800);
    const t = await p.evaluate(() => ({ h1: document.querySelector('.cs-ph h1').textContent, aba: (document.querySelector('[data-act="tb-parte"]') || {}).textContent,
      lin: [...document.querySelectorAll('.tb[data-tb="mm-lista"] tbody tr')].map(r => [...r.querySelectorAll('td')].map(td => td.textContent.trim())),
      meta: Object.fromEntries([...document.querySelectorAll('.cs-meta span')].map(s => [s.dataset.rot, s.dataset.val])),
      bts: [...document.querySelectorAll('.mm-acs .bt')].map(x => { const r = x.getBoundingClientRect(); return { t: x.textContent.trim(), h: Math.round(r.height), y: Math.round(r.top) }; }), lat: document.documentElement.scrollWidth > innerWidth + 1 }));
    conf(t.h1 === 'Mosca-das-frutas' && /Mosca-das-frutas/.test(t.aba || ''), 'a parte Mosca: título e aba (' + t.h1 + ' / ' + (t.aba || '').trim() + ')' + q);
    /* ITEM 1010: uma linha por armadilha, a coleta mais nova, a situação */
    const sit = Object.fromEntries(t.lin.map(l => [l[0], l[l.length - 1]]));
    const esperado = { 'AR-01': 'Controle', 'AR-02': 'Dano', 'AR-03': 'Equilíbrio', 'AR-04': 'Vencida', 'AR-05': 'Sem limite', 'AR-06': 'Primeira coleta' };
    conf(JSON.stringify(sit) === JSON.stringify(esperado), 'a situação de cada armadilha (limite da cultura, Limite de dias, sem limite, primeira coleta) ' + JSON.stringify(sit) + q);
    const a2 = t.lin.find(l => l[0] === 'AR-02') || [];
    conf(a2[1] === 'TST-01' && a2[2] === 'MAMÃO' && a2[4] === '35' && a2[5] === '7' && a2[6] === '5', 'a AR-02 mostra o talhão pelo desenho, a cultura e a coleta mais nova (' + a2.join(' · ') + ')' + q);
    conf((t.lin.find(l => l[0] === 'AR-06') || [])[1] === 'fora dos talhões', 'armadilha fora dos talhões' + q);
    conf(t.meta['Armadilhas'] === '6' && t.meta['Acima do limite'] === '2' && t.meta['Em Dano'] === '1', 'os totais no ícone de informação (' + JSON.stringify(t.meta) + ')' + q);
    conf(t.bts.map(x => x.t).join('|') === 'Limites|Copiar|Compartilhar' && new Set(t.bts.map(x => x.h)).size === 1 && new Set(t.bts.map(x => x.y)).size === 1, 'Limites, Copiar e Compartilhar na mesma linha e altura (' + t.bts.map(x => x.t + ' ' + x.h).join(', ') + ')' + q);
    conf(!t.lat, 'sem rolagem para o lado' + q);
    /* ITEM 1011: o histórico */
    await p.evaluate(() => [...document.querySelectorAll('.tb[data-tb="mm-lista"] tbody tr')].find(r => /AR-02/.test(r.textContent)).click()); await esp(p, 700);
    const gv = await p.evaluate(() => ({ t: (document.querySelector('#gv h2, #gv .gv-t') || {}).textContent, txt: (document.getElementById('gv') || {}).textContent || '' }));
    conf(/AR-02/.test(gv.t || gv.txt) && /MAD 5/.test(gv.txt) && /primeira/.test(gv.txt) && /Controle a partir de 2 · Dano a partir de 4/.test(gv.txt), 'a janela da AR-02 mostra o limite e as coletas' + q);
    await p.keyboard.press('Escape'); await esp(p, 400);
    /* ITEM 1013: o texto */
    const tx = await p.evaluate(() => mmTexto());
    conf(/- AR-02 \(TST-01\): MAD 5, Dano\n- AR-01 \(TST-01\): MAD 3, Controle/.test(tx) && /- TST-01: 5/.test(tx) && !/TST-03/.test(tx), 'o texto do WhatsApp: acima do limite do pior para o melhor, maior MAD por talhão, sem a vencida' + q);
    await p.click('[data-act="mm-copia"]'); await esp(p, 400);
    if (!cel) conf((await p.evaluate(() => navigator.clipboard.readText().catch(() => ''))) === tx, 'Copiar põe o texto na área de transferência');
    /* ITEM 1012: os limites */
    await p.click('[data-act="mm-lim"]'); await esp(p, 600);
    const cs = await p.evaluate(() => [...document.querySelectorAll('.mm-lr:not(.mm-lh) b')].map(x => x.textContent));
    conf(JSON.stringify(cs) === JSON.stringify(['ACEROLA', 'GOIABA', 'MAMÃO']), 'uma linha por cultura dos talhões (' + cs.join(', ') + ')' + q);
    await p.fill('[data-fm="c1"]', '3'); await p.fill('[data-fm="d1"]', '1'); await p.click('[data-act="mm-lim-ok"]'); await esp(p, 400);
    conf(/GOIABA: o Controle não pode passar do Dano/.test(await p.evaluate(() => (document.querySelector('#gv .fm-msg') || {}).textContent || '')), 'Controle maior que o Dano é recusado' + q);
    await p.fill('[data-fm="c1"]', '1'); await p.fill('[data-fm="d1"]', '3,5'); await p.click('[data-act="mm-lim-ok"]'); await esp(p, 800);
    const cf = await p.evaluate(async () => (await Data.col('mon_config').get('geral')).madLimites);
    conf(cf && cf.GOIABA && cf.GOIABA.c === 1 && cf.GOIABA.d === 3.5 && cf['MAMÃO'].c === 2, 'os limites gravam em mon_config/geral.madLimites (' + JSON.stringify(cf) + ')' + q);
    await esp(p, 500);
    const s5 = await p.evaluate(() => [...document.querySelectorAll('.tb[data-tb="mm-lista"] tbody tr')].map(r => r.textContent).find(x => /AR-05/.test(x)) || '');
    conf(/Controle/.test(s5), 'com o limite novo, a AR-05 (GOIABA, MAD 2) passa a Controle' + q);
    /* a parte fica guardada; o resumo do dia continua */
    await p.reload(); await esp(p, 1200); await p.evaluate(() => { location.hash = '#/relatorios/monitoramento'; }); await esp(p, 900);
    conf((await p.evaluate(() => document.querySelector('.cs-ph h1').textContent)) === 'Mosca-das-frutas', 'abre na última parte escolhida' + q);
    await p.evaluate(() => tbPdEscolhe('mr-pt', 'dia')); await esp(p, 600);
    conf(/Resumo do dia/.test(await p.evaluate(() => document.querySelector('.cs-ph h1').textContent)), 'a parte Resumo do dia continua' + q);
    if (!cel) {
      /* ITENS 1014 a 1016: o Monitoramento de verdade dentro do Cwork */
      await p.evaluate(() => jnAbrir('monitoramento')); let fr = null; for (let i = 0; i < 40 && !fr; i++) { await esp(p, 300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
      for (let i = 0; i < 40 && fr; i++) { await esp(p, 300); if (await fr.evaluate(() => typeof arMosca === 'function' && D.areas && D.areas.length >= 4 && D.moscas.length >= 11 && D.cfg && D.cfg.madLimites).catch(() => false)) break; }
      const m = fr ? await fr.evaluate(() => { const A = n => D.areas.find(a => a.nome === n); return { v: VERSAO, n: ['TST-01', 'TST-02', 'TST-03', 'TST-04'].map(k => estado(A(k)).nivel), mad1: (estado(A('TST-01')).mosca || {}).mad, f: ['TST-01', 'TST-02', 'TST-03', 'TST-04'].map(k => nivelFiltro(A(k), 'mosca')), it: itensGerais().map(x => x[0]).indexOf('mosca'), res: (abrirResumo(A('TST-01')), (document.querySelector('.sh-b') || {}).textContent || '') }; }) : null;
      conf(m && /^0\.7\.(4[3-9]|[5-9]\d)/.test(m.v), 'Monitoramento v0.7.43 ou mais novo (' + (m && m.v) + ')');
      conf(m && m.n[0] === 'D' && m.mad1 === 5, 'ITEM 1014: a TST-01 (sem visita) fica em Dano pelo maior MAD das armadilhas dela (' + (m && m.n.join(',')) + ')');
      conf(m && m.n[1] === 'X' && m.n[2] === 'X' && m.n[3] === 'C', 'ITEM 1015: sem visita, a mosca em Equilíbrio ou vencida não muda a cor; a GOIABA, com o limite gravado acima, fica em Controle (' + (m && m.n.join(',')) + ')');
      conf(m && m.it === 1 && JSON.stringify(m.f) === JSON.stringify(['D', 'E', 'X', 'C']), 'ITEM 1016: o filtro Mosca-das-frutas pinta só pela mosca (' + (m && m.f.join(',')) + ')');
      conf(m && /Mosca-das-frutasMAD 5 · AR-02 \(\d\d\/\d\d\) · Dano/.test(m.res.replace(/\s+/g, ' ').replace(/Mosca-das-frutas /, 'Mosca-das-frutas')), 'o resumo do talhão tem a linha da mosca');
      /* com visita válida em Equilíbrio, vale o pior dos dois */
      const m2 = fr ? await fr.evaluate(() => { const a = D.areas.find(x => x.nome === 'TST-02'); const sl = Object.assign({}, D.cfg.madLimites); delete D.cfg.madLimites.GOIABA; const semLim = nivelFiltro(D.areas.find(x => x.nome === 'TST-04'), 'mosca'); D.cfg.madLimites = sl; return [semLim, arJunta('E', { nivel: 'C' }), arJunta('D', { nivel: 'E' }), arJunta('V', { nivel: 'D' }), arJunta('S', { nivel: 'E' })].join(','); }) : '';
      conf(m2 === 'S,C,D,D,S', 'cultura sem limite fica Sem situação no filtro; com visita vale o pior dos dois; sem visita, só Controle ou Dano da mosca pintam (' + m2 + ')');
    }
    conf(p._er.length === 0, 'nenhum erro de JavaScript' + q + (p._er.length ? ': ' + p._er.join(' | ').slice(0, 300) : ''));
    await ctx.close();
  }
  await b.close(); srv.close();
  console.log((falhas ? 'FALHOU' : 'TUDO OK') + ' · ' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
