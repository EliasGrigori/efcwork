/* Fotos da página de aprovação do TAMANHO DA LETRA (ITENS 750 a 755): o app de verdade (Cwork v0.6.85 + Monitoramento v0.7.24),
   com o tamanho aplicado na hora só para a foto (nada muda no app). Dados inventados (demonstração).
   Dois jeitos: 'tudo' (letra, botões e espaços crescem juntos) e 'letra' (só a letra cresce).
   Uso: NODE_PATH=$(npm root -g) node cap.js <raiz publicada (index.html + monitoramento/)> <pasta-saída> */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const [RAIZ, OUT] = process.argv.slice(2).map(x => path.resolve(x)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); let f = u.startsWith('/efcwork') ? path.join(RAIZ, u.slice(8)) : ''; if (f && (f.endsWith(path.sep) || f.endsWith('/') || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html'); if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const esp = (p, ms) => p.waitForTimeout(ms || 400);
const ESC = [1, 1.15, 1.3, 1.25, 1.5];

/* aplica o tamanho num documento: 'tudo' = zoom da página; 'letra' = cada font-size em px vezes x (folhas de estilo e estilo na linha) */
const APLICA = ([modo, x, raiz]) => {
  const d = document, h = d.documentElement;
  if (!window.__fz) window.__fz = { regras: new Map(), els: new Map() };
  const z = window.__fz;
  z.regras.forEach((v, r) => { r.style.fontSize = v; }); z.regras.clear();
  z.els.forEach((v, e) => { e.style.fontSize = v; }); z.els.clear();
  h.style.zoom = '';
  if (x === 1) return;
  let st = d.getElementById('fz-tudo'); if (st) st.remove();
  if (modo === 'tudo') { if (raiz) { h.style.zoom = String(x);
    /* a gaveta do celular mede a tela em px (innerWidth); no 'tudo junto' de verdade ela teria de ser ajustada: aqui só para a foto */
    if (innerWidth < 600) { st = d.createElement('style'); st.id = 'fz-tudo'; st.textContent = '.gv{left:0!important;width:auto!important}'; d.head.appendChild(st); } } return; }
  const anda = lista => { for (const r of lista) { if (r.cssRules && !(r instanceof CSSStyleRule)) { if (r.media && /print/.test(r.media.mediaText) && !/screen/.test(r.media.mediaText)) continue; anda(r.cssRules); continue; }
    if (r.style && /^[\d.]+px$/.test(r.style.fontSize)) { z.regras.set(r, r.style.fontSize); r.style.fontSize = (parseFloat(r.style.fontSize) * x).toFixed(2) + 'px'; } } };
  for (const s of d.styleSheets) { try { if (s.media && /print/.test(s.media.mediaText) && !/screen/.test(s.media.mediaText)) continue; anda(s.cssRules); } catch (e) {} }
  d.querySelectorAll('[style]').forEach(e => { const f = e.style.fontSize; if (/^[\d.]+px$/.test(f)) { z.els.set(e, f); e.style.fontSize = (parseFloat(f) * x).toFixed(2) + 'px'; } });
};

async function roda(b, vpNome) {
  const cel = vpNome === 'cel';
  const ctx = await b.newContext(Object.assign({ viewport: cel ? { width: 390, height: 844 } : { width: 1280, height: 800 }, deviceScaleFactor: cel ? 2 : 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }, cel ? { hasTouch: true, isMobile: true } : {}));
  const p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e)));
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 600);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const CEN = [-5.27, -38.15], R = 300;
  const PV = { nome: 'PIVO 77', centro: CEN, raioM: R, centroM: 60, n: 4, cultura: 'ACEROLA', partes: [0, 1, 2, 3].map(k => ({ k, rumo0: k * 90, rumo1: (k + 1) * 90, tal: k < 3 ? 'T' + (k + 1) : '' })) };
  await p.evaluate(async pv => { const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07', ativo: true }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }] });
    const cul = ['ACEROLA', 'ACEROLA', 'MAMÃO', 'MAMÃO', 'ACEROLA', 'CAJU'];
    for (let k = 0; k < 6; k++) await D('sv2_talhoes', 'T' + (k + 1), { codigo: 'TX010' + (k + 1), pivo: k < 3 ? 'PIVO 77' : '', hectares: 7 - k * 0.5, cultura: cul[k], variedade: k === 2 || k === 3 ? 'TAINUNG' : '', ativo: true });
    await D('mon_pivos', 'PV1', pv); }, PV);
  await esp(p, 300);
  const tira = async (tela, modo, x, fr) => { await p.evaluate(APLICA, [modo, x, true]); await p.evaluate(() => dispatchEvent(new Event('resize'))); await esp(p, 300); await p.evaluate(APLICA, [modo, x, true]); if (fr) await fr.evaluate(APLICA, [modo, x, false]); await esp(p, 350);
    await p.screenshot({ path: path.join(OUT, [tela, vpNome, modo, String(Math.round(x * 100))].join('-') + '.png') }); };
  const serie = async (tela, fr) => { for (const modo of ['tudo', 'letra']) for (const x of ESC) await tira(tela, modo, x, fr); await p.evaluate(APLICA, ['tudo', 1, true]); if (fr) await fr.evaluate(APLICA, ['tudo', 1, false]); };

  /* 1. tabela: Coletas › Cadastros › Talhões */
  await p.evaluate(() => { S.ccVista = 'talhoes'; ir('coletas', 'cadastros'); }); await esp(p, 900); await serie('tabela');
  /* 2. ficha do talhão (gaveta) */
  await p.evaluate(() => ccAbre('talhoes', 'T1')); await esp(p, 700); await serie('ficha');
  await p.evaluate(() => { S.fm = null; if (S.gv) gvFecharSo(); }); await esp(p, 400);
  /* 3. Meu perfil (formulário) */
  await p.evaluate(() => ir('adm', 'perfil')); await esp(p, 800); await serie('perfil');
  /* 4. Monitoramento: Editar o pivô (dentro do Cwork) */
  await p.evaluate(() => jnAbrir('monitoramento'));
  let fr = null; for (let i = 0; i < 40 && !fr; i++) { await esp(p, 300); fr = p.frames().find(x => /\/efcwork\/monitoramento\//.test(x.url())); }
  let pronto = false; for (let i = 0; i < 40 && fr && !pronto; i++) { await esp(p, 300); pronto = await fr.evaluate(() => typeof D !== 'undefined' && D.talhoes.length >= 3 && !!Mon.desenho && (D.pivos || []).length >= 1).catch(() => false); }
  if (!pronto) throw new Error('Monitoramento não abriu');
  await fr.evaluate(async ([c, R]) => { for (let k = 0; k < 3; k++) { const poly = Geo.setor(c, R, k * 90, (k + 1) * 90, 6).map(q => [+q[0].toFixed(6), +q[1].toFixed(6)]); await DB.col('talhoes').update('T' + (k + 1), { geo: Geo.codifica(poly), geoP: 6, geoHa: +Geo.areaHa(poly).toFixed(2), geoFonte: 'pivo', geoEm: '2026-12-01T10:00:00Z', geoPor: 'Joana Silva', pivoGeo: { pivoId: 'PV1', rumo0: k * 90, rumo1: (k + 1) * 90 } }, 'Lugar'); } }, [CEN, R]);
  for (let i = 0; i < 20; i++) { await esp(p, 300); if (await fr.evaluate(() => pivSetores('PV1').length) === 3) break; }
  await fr.evaluate(() => go('piv', { id: 'PV1' })); await esp(p, 1400); if (await fr.evaluate(() => PF.etapa) === 1) { await fr.evaluate(() => pfFixa()); await esp(p, 800); }
  if (cel) { await fr.evaluate(() => { const f = $('#pvbox').closest('.form'); f.scrollTop = 420; }); await esp(p, 700); }
  await serie('mon', fr);
  if (p._er.length) console.log('erros na página (' + vpNome + '):', p._er.slice(0, 5));
  await ctx.close();
}
let base;
(async () => { await new Promise(r => srv.listen(0, r)); base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch(); for (const v of (process.env.VP || 'cel,pc').split(',')) await roda(b, v); await b.close(); srv.close(); console.log('fotos em', OUT); })().catch(e => { console.error(e); process.exit(1); });
