/* Cwork · auditoria de rapidez (Método Sabiá): abre o app em modo demonstração com muito dado INVENTADO (150 talhões, 600
   programações, 1.500 amostras) e mede cada ação 5 vezes (vale a mediana), celular emulado, processador normal e 4 vezes mais
   lento. Metas: ação comum até 100 ms, pesada até 1 s, abrir até 3 s (3 vezes isso com o processador lento).
   O tempo = do pedido até dois quadros desenhados. Uso: NODE_PATH=$(npm root -g) node tools/auditoria/rapidez.js [dist] > r.json */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const DIST = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'dist'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const GEO = '~}bmH~ahkgA?_cB_cB??~bB';
const ACOES = [
  ['ir para o Início', 'comum', "ir('coletas','amostras')", "ir('inicio')"],
  ['abrir Coletas › Amostras (1.500)', 'pesada', "ir('inicio')", "ir('coletas','amostras')"],
  ['abrir Coletas › Programação (600)', 'pesada', "ir('inicio')", "ir('coletas','programacao')"],
  ['abrir Coletas › Cadastros (150 talhões)', 'pesada', "ir('inicio')", "ir('coletas','cadastros')"],
  ['abrir Almoxarifado', 'comum', "ir('inicio')", "ir('almox','materiais')"],
  ['abrir Relatórios › Rateio', 'pesada', "ir('inicio')", "ir('relatorios','rateio')"],
  ['abrir a ficha de uma programação', 'comum', "ir('coletas','programacao')", "pgAbre('p|g1|')"],
  ['abrir o formulário "Coletado"', 'comum', "ir('coletas','programacao'); setTimeout(() => pgAbre('p|g1|'), 200)", "document.querySelector('#gv [data-act=\"pg-cd\"]').click()"],
  ['abrir a ficha de uma amostra', 'comum', "ir('coletas','amostras')", "coAbre('c1')"],
  ['abrir a ficha de uma amostra com 100 pontos no mapa', 'comum', "ir('coletas','amostras')", "coAbre('c0')"],
  ['trocar o tema', 'comum', "ir('coletas','amostras')", "document.documentElement.setAttribute('data-tema', document.documentElement.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro')"]
];
const mediana = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
(async () => {
  const s = http.createServer((q, r) => { let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; const f = path.join(DIST, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f)); });
  await new Promise(ok => s.listen(0, ok)); const url = 'http://localhost:' + s.address().port + '/?demo=1';
  const b = await chromium.launch(), out = { versao: '', dados: {}, abrir: {}, acoes: [] };
  for (const lento of (process.env.LENTO ? [Number(process.env.LENTO)] : [1, 4])) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', timezoneId: 'America/Fortaleza' });
    await c.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
    const p = await c.newPage(); await p.goto(url); await p.waitForTimeout(500);
    await p.fill('#en-nome', 'Pessoa Teste'); await p.fill('#en-login', 'pessoa.teste'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
    await p.click('[data-form="en-primeiro"] button[type=submit]'); await p.waitForTimeout(900);
    out.versao = await p.evaluate(() => VERSAO);
    out.dados = await p.evaluate(async GEO => {
      const ops = [], D = (col, id, dados) => ops.push({ col, tipo: 'set', id, dados });
      D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'], pontosPorHa: 4 }] });
      D('sv2_analises', 'a1', { nome: 'Solo completo', tipo: 'SOLO', lab: 'LAB TESTE', sigla: 'SC', valor: 10, ativo: true, criadoEm: '2026-01-01' });
      const cod = i => 'TX' + String(i).padStart(3, '0') + 'TAI24';
      for (let i = 0; i < 150; i++) D('sv2_talhoes', 'T' + i, { codigo: cod(i), ativo: true, hectares: 3, cultura: 'MAMÃO', geo: GEO, geoHa: 3.1 });
      for (let i = 0; i < 600; i++) D('sv2_prog', 'g' + i, { tipo: 'SOLO', talhao: cod(i % 150), pontos: 12, data: '2026-12-0' + (1 + i % 4), situacao: 'ativa', criadoEm: '2026-11-01T10:00:00Z', prof: '0-20' });
      const itens = Array.from({ length: 100 }, (_, k) => ({ k: k + 1, la: -4.95 + (k % 10) * 0.0001, lo: -37.95 + Math.floor(k / 10) * 0.0001, em: '2026-12-01T10:00:00Z', dist: 2, prec: 4 }));
      for (let i = 0; i < 1500; i++) D('sv2_coletas', 'c' + i, Object.assign({ tipo: 'SOLO', talhao: cod(i % 150), data: '2026-11-' + String(1 + i % 28).padStart(2, '0'), analiseId: 'a1', analiseNome: 'Solo completo', sigla: 'SC', lab: 'LAB TESTE', valor: 10, situacao: 'ativa', criadoEm: '2026-11-01T10:00:00Z' }, i === 0 ? { pontosCol: { n: 100, ok: 100, talId: 'T0', itens: itens } } : {}));
      for (let i = 0; i < ops.length; i += 400) await Data.lote(ops.slice(i, i + 400));
      return { talhoes: 150, programacoes: 600, amostras: 1500 };
    }, GEO);
    await p.waitForTimeout(2500);
    const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: lento });
    const pronto = () => p.waitForFunction(() => typeof S !== 'undefined' && S.user && (S.coletas || []).length >= 1500 && document.querySelector('#app, main, body').textContent.length > 100, null, { timeout: 60000 });
    const ab = [];
    for (let k = 0; k < 5; k++) { const t0 = Date.now(); await p.goto(url); await pronto(); ab.push(Date.now() - t0); }
    out.abrir[lento] = { mediana: mediana(ab), medidas: ab, meta: lento === 4 ? 9000 : 3000 };
    for (const [nome, tipo, prep, acao] of ACOES) {
      const ms = []; let erro = '';
      for (let k = 0; k < 5; k++) {
        try {
          await p.evaluate(() => { if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await p.waitForTimeout(250);
          await p.evaluate(prep); await p.waitForTimeout(700);
          ms.push(Math.round((await p.evaluate(a => new Promise(ok => { const t0 = performance.now(); (0, eval)(a); requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now() - t0))); }), acao)) * 10) / 10);
        } catch (e) { erro = String(e.message).split('\n')[0].slice(0, 160); break; }
      }
      const meta = (tipo === 'comum' ? 100 : 1000) * (lento === 4 ? 3 : 1), m = ms.length ? mediana(ms) : null;
      out.acoes.push({ nome, tipo, lento, mediana: m, meta, ok: m != null && m < meta, medidas: ms, erro });
    }
    await c.close();
  }
  await b.close(); s.close(); process.stdout.write(JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
