/* fotos de antes e depois da v0.6.61 (restauração): OUT=<pasta> NOME=antes|depois EFC_DIST=<app> */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist'));
const TELAS = process.env.TELAS || ''; if (TELAS) fs.mkdirSync(TELAS, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]); let f = u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, n, sel) => { if (!TELAS) return; await esp(p, 300); const e = sel && await p.$(sel); if (e) await e.screenshot({ path: path.join(TELAS, n + '.png') }); else await p.screenshot({ path: path.join(TELAS, n + '.png') }); };
const vai = async (p, h, ms) => { await p.evaluate(x => { location.hash = x; }, h); await esp(p, ms || 800); };
const cont = (p, n) => p.evaluate(n => Data.col(n).all().then(l => l.length), n);

async function abre(b, base, w, h, escuro) {
  const cel = w < 900, ctx = await b.newContext({ viewport: { width: w, height: h || 860 }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', acceptDownloads: true }), p = await ctx.newPage(); p._er = []; p._dl = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('download', d => p._dl.push(d)); await p.route(/gstatic|fonts\.g|googleapis/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  if (escuro) await p.evaluate(() => csTrocaTema('escuro'));
  await p.evaluate(async () => {
    const C = Data.col.bind(Data), eu = S.user.id;
    await C('sv2_cfg').set('empresa', { nome: 'Empresa Teste', unidades: [] });
    await C('sv2_users').set('u_ana', { nome: 'Ana Souza', login: 'ana.souza', perfil: 'secundario', status: 'ativo', superiores: [eu], atrib: { docs: true } });
    for (let n = 11; n <= 13; n++) await C('sv2_talhoes').set('t' + n, { codigo: 'RU' + n + 'TAI24', pivo: 'Pivô 1', hectares: 4, cultura: 'MAMÃO', ativo: true });
    for (let i = 1; i <= 3; i++) await C('sv2_coletas').set('am' + i, { tipo: 'SOLO', data: hojeISO(), talhao: 'T0' + i, identificacao: 'T0' + i + ' (exemplo)', situacao: 'ativa', enviado: false, lab: 'LAB TESTE' });
    await C('sv2_alm_itens').set('it1', { nome: 'Luva (exemplo)', saldo: 5 });
  });
  await esp(p, 500); return p;
}
/* o backup de verdade do app, com as mudanças pedidas, e a assinatura refeita (arquivo "legítimo") */
const arquivo = async (p, mexe) => {
  const t = await p.evaluate(async () => { const r = await bkLer(false), f = await bkArquivo(r, false); return await f.blob.text(); });
  const j = JSON.parse(t); if (mexe) (new Function('j', mexe))(j);
  if (j.assinatura) j.assinatura.cols = await p.evaluate(x => bkSha(x), JSON.stringify(j.cols)); return JSON.stringify(j);
};
const anexa = async (p, txt, nome) => { await p.setInputFiles('#rs-arq', { name: nome || 'backup-teste.json', mimeType: 'application/json', buffer: Buffer.from(txt) }); await esp(p, 1500); };
const abreRest = async (p, senha) => { await vai(p, '#/adm/backup', 900); await p.click('[data-act="rs-abrir"]'); await esp(p, 250); await p.fill('#rs-senha', senha || 'senha1234'); await p.click('[data-act="rs-senha1"]'); await esp(p, 600); };
const etapa = p => p.evaluate(() => S._rs && S._rs.etapa);


const OUT = process.env.OUT || '/tmp/f61', NOME = process.env.NOME || 'depois'; fs.mkdirSync(OUT, { recursive: true });
const tira = (p, n) => p.screenshot({ path: path.join(OUT, NOME + '-' + n + '.png') });
const sohTarefas = p => p.evaluate(() => { RS_ARQ.v.cols.forEach(c => { c.marcado = c.n === 'sv2_tarefas'; }); render(); });
const rola = p => p.evaluate(() => { const r = document.querySelector('.rs'); if (r) r.scrollIntoView({ block: 'start' }); });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port; const b = await chromium.launch();
  for (const [w, h, ap] of [[1920, 1080, 'pc'], [390, 844, 'cel']]) for (const tema of ['claro', 'escuro']) {
    const k = ap + '-' + tema; let p = await abre(b, base, w, h, tema === 'escuro');
    /* 1 · a trava acabou */
    await vai(p, '#/adm/backup', 900); await p.click('[data-act="rs-abrir"]'); await esp(p, 250);
    for (let i = 0; i < 3; i++) { await p.fill('#rs-senha', 'errada' + i); await p.click('[data-act="rs-senha1"]'); await esp(p, 400); }
    await p.evaluate(() => { localStorage.setItem('cw-rs-trava', JSON.stringify({ ate: Date.now() + 1200 })); render(); }); await esp(p, 2400); await rola(p); await esp(p, 300); await tira(p, '1-trava-acabou-' + k);
    await p.evaluate(() => { localStorage.removeItem('cw-rs-trava'); S._rs = null; render(); }); await esp(p, 200);
    /* 2 · prévia com Pessoas marcada */
    const t2 = await arquivo(p, "j.cols.sv2_users = j.cols.sv2_users.concat([{ id: 'n_adm', nome: 'TESTE Adm', perfil: 'principal', status: 'ativo' }, { id: 'n_c1', nome: 'TESTE C1', perfil: 'secundario', status: 'ativo' }, { id: 'n_c2', nome: 'TESTE C2', perfil: 'secundario', status: 'ativo' }]); j.cols.sv2_tarefas = (j.cols.sv2_tarefas || []).concat([{ id: 'novo1', titulo: 'TESTE novo1' }, { id: 'a/b', titulo: 'barra' }, { titulo: 'sem código' }]);");
    await abreRest(p); await anexa(p, t2);
    await p.evaluate(() => { const i = RS_ARQ.v.cols.findIndex(c => c.n === 'sv2_users'); document.querySelector('[data-rs-col="' + i + '"]').click(); }); await esp(p, 300);
    await p.evaluate(() => { const a = document.querySelector('.rs [data-act="rs-restaurar"]'); if (a) a.scrollIntoView({ block: 'end' }); window.scrollBy(0, 90); }); await esp(p, 300); await tira(p, '2-previa-pessoas-' + k);
    /* 3 · resultado com registros sem código */
    await sohTarefas(p); await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
    await rola(p); await esp(p, 300); await tira(p, '3-resultado-' + k);
    /* 4 · confirmação do Desfazer */
    await p.click('[data-act="rs-fecha"]'); await esp(p, 300); await p.click('[data-act="rs-desfazer"]'); await esp(p, 400); await tira(p, '4-desfazer-' + k);
    console.log(k, 'erros', p._er.length); await p.context().close();
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
