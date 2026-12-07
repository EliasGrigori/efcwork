/* EFCwork · v0.6.64 · controle de qualidade: os 5 detalhes que o crítico visual deixou na restauração (v0.6.62).
   G1 a tabela da prévia não passa de 960 px no PC · G2 o cabeçalho da tabela e os textos cinzas têm contraste de 7:1 (claro e escuro)
   G3 o botão diz "Restaurar 1 registro" / "Restaurar 2 registros" · G4 "Desfazer a restauração" tem ícone de desfazer · G5 o campo da senha tem o olho (mostrar/ocultar) nas duas etapas
   Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0664.js */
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
const abreRest = async (p, senha) => { await vai(p, '#/adm/backup', 900); if (!(await p.$('[data-act="rs-abrir"]'))) { await p.evaluate(() => { S._rs = null; RS_ARQ = null; render(); }); await esp(p, 300); } await p.click('[data-act="rs-abrir"]'); await esp(p, 250); await p.fill('#rs-senha', senha || 'senha1234'); await p.click('[data-act="rs-senha1"]'); await esp(p, 600); };
const etapa = p => p.evaluate(() => S._rs && S._rs.etapa);


const sohTarefas = p => p.evaluate(() => { RS_ARQ.v.cols.forEach(c => { c.marcado = c.n === 'sv2_tarefas'; }); render(); });
const rect = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) }; }, sel);
const rgb = c => (String(c).match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const tarefas = n => "j.cols.sv2_tarefas = (j.cols.sv2_tarefas || []).concat([" + Array.from({ length: n }, (_, i) => "{ id: 'n_t" + i + "', titulo: 'TESTE ' + " + i + ", status: 'aberta' }").join(',') + "]);";

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  for (const [w, h, ap] of [[1920, 1080, 'PC'], [390, 844, 'celular']]) for (const tema of ['claro', 'escuro']) {
    const k = ap + ' ' + tema; console.log('— ' + k);
    const p = await abre(b, base, w, h, tema === 'escuro');
    /* G5 · olho nas duas etapas de senha */
    await vai(p, '#/adm/backup', 900); await p.click('[data-act="rs-abrir"]'); await esp(p, 300);
    const ver1 = await p.$('[data-act="rs-ver"]');
    conf(!!ver1, k + ' · G5 a senha da 1ª etapa tem o botão de mostrar');
    if (ver1) {
      await p.fill('#rs-senha', 'abc'); await p.click('[data-act="rs-ver"]'); const t1 = await p.evaluate(() => $('#rs-senha').type);
      await p.click('[data-act="rs-ver"]'); const t2 = await p.evaluate(() => $('#rs-senha').type);
      conf(t1 === 'text' && t2 === 'password', k + ' · G5 o olho mostra e esconde (' + t1 + ' → ' + t2 + ')');
      const ci = await rect(p, '#rs-senha'), cb = await rect(p, '[data-act="rs-ver"]');
      conf(ci && cb && ci.h === cb.h && cb.h >= (w < 600 ? 40 : 34), k + ' · G5 o olho tem a altura do campo (' + JSON.stringify(ci) + ' | ' + JSON.stringify(cb) + ')');
    }
    /* prévia */
    await p.evaluate(() => { S._rs = null; render(); }); await esp(p, 200);
    const t2 = await arquivo(p, tarefas(2));
    await abreRest(p); await anexa(p, t2);
    const tb = await rect(p, '.rs-tb');
    conf(tb && (w < 600 ? tb.w <= w : tb.w <= 960), k + ' · G1 a tabela da prévia tem largura razoável (' + (tb && tb.w) + ' px)');
    const cr = await p.evaluate(() => { const bg = getComputedStyle(document.querySelector('section.rs')).backgroundColor, f = s => { const e = document.querySelector(s); return e ? getComputedStyle(e).color : ''; }; return { bg, cab: f('.rs-h'), ign: f('.rs .ini-vz') }; });
    conf(contr(cr.cab, cr.bg) >= 7, k + ' · G2 cabeçalho da tabela com contraste ' + contr(cr.cab, cr.bg).toFixed(1) + ':1');
    conf(contr(cr.ign, cr.bg) >= 7, k + ' · G2 texto cinza "Ignorado" com contraste ' + contr(cr.ign, cr.bg).toFixed(1) + ':1');
    await sohTarefas(p); await esp(p, 200);
    let bt = await p.evaluate(() => $('[data-act="rs-restaurar"]').textContent.trim());
    conf(bt === 'Restaurar 2 registros', k + ' · G3 com 2 novos: "' + bt + '"');
    await p.evaluate(() => { const a = RS_ARQ.v.cols.find(c => c.n === 'sv2_tarefas'); a.novos = a.novos.slice(0, 1); render(); }); await esp(p, 200);
    bt = await p.evaluate(() => $('[data-act="rs-restaurar"]').textContent.trim());
    conf(bt === 'Restaurar 1 registro', k + ' · G3 com 1 novo: "' + bt + '"');
    const fr = await p.evaluate(() => (document.querySelector('.rs-res') || {}).textContent || '');
    conf(/Vai entrar: 1 registro novo em 1 área\. Ficam/.test(fr), k + ' · G3 a frase da prévia no singular (' + fr.slice(0, 60) + ')');
    /* G5 na 2ª etapa */
    await p.click('[data-act="rs-restaurar"]'); await esp(p, 300);
    conf(!!(await p.$('[data-act="rs-ver"]')), k + ' · G5 a senha da última confirmação também tem o botão de mostrar');
    await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500); await p.click('[data-act="rs-fecha"]'); await esp(p, 400);
    /* G4 · ícone do Desfazer */
    const ic4 = await p.evaluate(() => { const d = x => { const s = document.querySelector(x + ' svg path'); return s ? s.getAttribute('d') : ''; }; return { des: d('[data-act="rs-desfazer"]'), volta: ic('volta').replace(/.*d="([^"]*)".*/, '$1') }; });
    conf(ic4.des && ic4.des !== ic4.volta, k + ' · G4 "Desfazer a restauração" não usa a seta de voltar de tela');
    conf(!p._er.length, k + ' · sem erro de JavaScript (' + p._er.slice(0, 2).join(' | ') + ')');
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
