/* EFCwork · v0.6.62 · controle de qualidade: detalhes visuais da restauração (os achados do crítico visual da v0.6.61).
   D1 o campo da senha tem o fundo do cartão (não cinza) · D2 Continuar/Cancelar (e os pares da restauração) com a mesma largura e altura
   D3 as caixinhas da prévia têm contorno visível (claro e escuro) · D4 no resultado, "Concluir" é o principal e "Baixar a lista" o secundário
   D5 o botão "Restaurar" não usa o ícone de baixar (o de baixar fica só em baixar). PC 1920x1080 e celular 390 px, claro e escuro.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0662.js   (EFC_DIST=<pasta> testa outro app) */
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
const rect = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), t: Math.round(r.top) }; }, sel);
const luz = c => { const m = String(c).match(/[\d.]+/g) || []; return m.length < 3 ? -1 : (+m[0] * 299 + +m[1] * 587 + +m[2] * 114) / 1000; };

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  for (const [w, h, ap] of [[1920, 1080, 'PC'], [390, 844, 'celular']]) for (const tema of ['claro', 'escuro']) {
    const k = ap + ' ' + tema; console.log('— ' + k);
    const p = await abre(b, base, w, h, tema === 'escuro');
    /* senha */
    await vai(p, '#/adm/backup', 900); await p.click('[data-act="rs-abrir"]'); await esp(p, 300);
    const cp = await p.evaluate(() => { const i = document.querySelector('#rs-senha'), c = document.querySelector('section.rs'); return { campo: getComputedStyle(i).backgroundColor, cartao: getComputedStyle(c).backgroundColor }; });
    conf(cp.campo === cp.cartao, k + ' · D1 o campo da senha tem o fundo do cartão (' + cp.campo + ' | ' + cp.cartao + ')');
    const c1 = await rect(p, '[data-act="rs-senha1"]'), c2 = await rect(p, '.rs [data-act="rs-fecha"]');
    conf(c1 && c2 && c1.w === c2.w && c1.h === c2.h && c1.t === c2.t, k + ' · D2 Continuar e Cancelar: mesma largura, altura e linha (' + JSON.stringify(c1) + ' | ' + JSON.stringify(c2) + ')');
    /* prévia */
    await p.evaluate(() => { S._rs = null; render(); }); await esp(p, 200);
    const t2 = await arquivo(p, "j.cols.sv2_tarefas = (j.cols.sv2_tarefas || []).concat([{ id: 'n_t1', titulo: 'TESTE tarefa', status: 'aberta' }]);");
    await abreRest(p); await anexa(p, t2);
    const cx = await p.evaluate(() => [...document.querySelectorAll('.rs-l input[type=checkbox]')].map(i => { const s = getComputedStyle(i); return { marc: i.checked, dis: i.disabled, ap: s.appearance, bw: parseFloat(s.borderTopWidth), bc: s.borderTopColor, bg: s.backgroundColor, op: s.opacity }; }));
    const nm = cx.filter(x => !x.marc);
    conf(cx.length >= 6 && nm.length >= 1 && nm.every(x => x.ap === 'none' && x.bw >= 1.5 && x.bc !== x.bg && +x.op >= 0.55), k + ' · D3 caixinhas desmarcadas com contorno visível (' + (nm[0] ? JSON.stringify(nm[0]) : 'nenhuma') + ')');
    conf(cx.some(x => x.marc && luz(x.bg) !== luz(nm[0] && nm[0].bg)), k + ' · D3 a marcada se distingue da desmarcada');
    const r1 = await rect(p, '[data-act="rs-restaurar"]'), r2 = await rect(p, '[data-act="rs-outro"]');
    conf(r1 && r2 && r1.w === r2.w && r1.h === r2.h && r1.t === r2.t, k + ' · D2 Restaurar e Outro arquivo: mesma largura e altura (' + JSON.stringify(r1) + ' | ' + JSON.stringify(r2) + ')');
    const ico = await p.evaluate(() => { const d = x => { const s = document.querySelector(x + ' svg path'); return s ? s.getAttribute('d') : ''; }; return { rest: d('[data-act="rs-restaurar"]'), baixa: ic('baixar').replace(/.*d="([^"]*)".*/, '$1') }; });
    conf(ico.rest && ico.rest !== ico.baixa, k + ' · D5 "Restaurar" sem o ícone de baixar');
    /* resultado */
    await sohTarefas(p); await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
    const fim = await p.evaluate(() => { const c = document.querySelector('[data-act="rs-fecha"]'); return { concl: c ? c.classList.contains('pr') : null, txt: c ? c.textContent.trim() : '' }; });
    conf(fim.concl === true && fim.txt === 'Concluir', k + ' · D4 "Concluir" é o botão principal (' + JSON.stringify(fim) + ')');
    /* "Baixar a lista" só aparece se algo ficou de fora: força o estado para conferir a hierarquia */
    await p.evaluate(() => { S._rs.fim.conflitos = 2; render(); }); await esp(p, 250);
    const bx = await p.evaluate(() => { const l = document.querySelector('[data-act="rs-lista"]'); return l ? { pr: l.classList.contains('pr') } : null; });
    conf(bx && bx.pr === false, k + ' · D4 "Baixar a lista" é secundário');
    conf(!p._er.length, k + ' · sem erro de JavaScript (' + p._er.slice(0, 2).join(' | ') + ')');
    await p.context().close();
  }
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
