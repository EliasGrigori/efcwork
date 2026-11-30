/* EFCwork · v0.6.63 · controle de qualidade: o restaurador lê o backup de verdade do EFClaudian (guarda os registros em "colecoes", não em "cols").
   F1 o arquivo no formato do EFClaudian é aceito e a prévia mostra as áreas · F2 restaurar grava só o que faltava · F3 o aviso "semAcesso" aparece
   F4 arquivo sem "cols" nem "colecoes" é recusado · F5 backup do EFCwork só vale com "cols" assinado · F6 "colecoes" com assinatura ou em formato errado é recusado
   Usa um arquivo montado a partir do backup do próprio app (nenhum dado real no projeto). Uso: NODE_PATH=$(npm root -g) node tools/testes/t_v0663.js */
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
const valida = (p, obj) => p.evaluate(async t => { const v = await rsValida(JSON.parse(t)); return { ok: v.ok, erro: v.erro, avisos: v.avisos, n: v.cols.length }; }, JSON.stringify(obj));

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  const p = await abre(b, base, 1280, 860);
  /* o arquivo do EFClaudian: o backup do próprio app, com a forma do EFClaudian */
  const txt = await arquivo(p, "j.cols.sv2_tarefas = (j.cols.sv2_tarefas || []).concat([{ id: 'n_t1', titulo: 'TESTE tarefa', status: 'aberta' }]); j.colecoes = j.cols; delete j.cols; delete j.assinatura; j.app = 'EFClaudian.tec'; j.versao = 'v2.102.61 · teste'; j.formato = 1; j.semAcesso = ['appdata']; j.contagens = {};");
  const J = JSON.parse(txt);
  console.log('— F1 · o backup no formato do EFClaudian é aceito');
  const v = await valida(p, J);
  conf(v.ok && v.n >= 3, 'rsValida aceita (' + v.ok + ', ' + v.n + ' áreas, erro: ' + v.erro + ')');
  await abreRest(p); await anexa(p, txt);
  conf(await etapa(p) === 'previa', 'a prévia abre (etapa ' + await etapa(p) + ')');
  const pv = await p.evaluate(() => ({ lin: document.querySelectorAll('.rs-l[role=row] input[type=checkbox]').length, app: (document.querySelector('.rs-arq') || {}).textContent || '', av: [...document.querySelectorAll('.rs-av')].map(e => e.textContent).join(' | ') }));
  conf(pv.lin >= 3 && /EFClaudian\.tec/.test(pv.app), 'a prévia lista as áreas e diz de onde veio (' + pv.lin + ' linhas)');
  console.log('— F3 · o aviso do que o EFClaudian não conseguiu guardar');
  conf(/appdata/.test(pv.av), 'a prévia avisa que o backup não guardou "appdata" (' + pv.av.slice(0, 160) + ')');
  console.log('— F2 · restaurar grava só o que faltava');
  const antes = await cont(p, 'sv2_tarefas'); await sohTarefas(p); await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
  const dep = await cont(p, 'sv2_tarefas'), fim = await p.evaluate(() => S._rs && S._rs.fim && { entrou: S._rs.fim.entrou, conflitos: S._rs.fim.conflitos });
  conf(dep === antes + 1 && fim && fim.entrou === 1, 'entrou 1 registro novo (de ' + antes + ' para ' + dep + ')');
  console.log('— F4 e F6 · o que continua recusado');
  const sem = await valida(p, { app: 'EFClaudian.tec', versao: 'v2', outra: {} });
  conf(!sem.ok && /colecoes/.test(sem.erro), 'sem "cols" nem "colecoes": recusa e diz o nome (' + sem.erro + ')');
  const arr = await valida(p, Object.assign({}, J, { colecoes: [1, 2] }));
  conf(!arr.ok, '"colecoes" que não é um conjunto de áreas é recusado');
  const ass = await valida(p, Object.assign({}, J, { assinatura: { cols: 'abc' } }));
  conf(!ass.ok, '"colecoes" com assinatura (misturado) é recusado');
  console.log('— F5 · o backup do EFCwork continua só com "cols" assinado');
  const efc = await valida(p, Object.assign({}, J, { app: 'EFCwork', versao: '0.6.62' }));
  conf(!efc.ok, 'app EFCwork com "colecoes" (sem "cols") é recusado (' + efc.erro + ')');
  const lixo = await valida(p, Object.assign({}, J, { app: 'OutroApp' }));
  conf(!lixo.ok && /não é um backup/.test(lixo.erro), 'app que não é da família continua recusado');
  console.log('— erros de JavaScript'); conf(!p._er.length, 'nenhum erro (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
