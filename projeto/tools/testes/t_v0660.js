/* EFCwork · v0.6.60 · Administração › Backup › Restaurar um backup (pedido do Elias de 30/11/2026, decisões por questionário).
   1 backup novo leva assinatura (SHA-256 de cols) · 2 só o Principal · 3 senha para abrir (3 erros = 5 min fechado) · 4 o conferidor único (rsValida)
   5 prévia: novos, já existem, por área, Pessoas e fotos desligadas, nada é gravado · 6 restaurar: segunda senha, cópia de segurança ANTES, não altera o que existe,
   marca de restauração, lista dos que ficaram de fora · 7 Desfazer (48 h) · 8 o Firebase negar não quebra · 9 cópia de segurança falha: nada grava · 10 celular e Escuro.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0660.js   (EFC_DIST=<pasta> testa outro app; TELAS=<pasta> tira as fotos) */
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

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();

  console.log('— 1 · o backup novo leva assinatura');
  let p = await abre(b, base, 1280, 860);
  const as1 = await p.evaluate(async () => { const r = await bkLer(false), f = await bkArquivo(r, false), t = await f.blob.text(), j = JSON.parse(t); return { alg: j.assinatura && j.assinatura.alg, ok: !!j.assinatura && j.assinatura.cols === await bkSha(JSON.stringify(j.cols)), assinado: f.assinado, app: j.app, versao: j.versao === VERSAO, cols: Object.keys(j.cols).length }; });
  conf(as1.alg === 'sha256' && as1.ok && as1.assinado, 'o arquivo leva a assinatura SHA-256 e ela confere ao recalcular (' + JSON.stringify(as1) + ')');
  conf(as1.app === 'EFCwork' && as1.versao && as1.cols > 10, 'o formato { app, versao, cols } continua o mesmo');

  console.log('— 2 · só o Principal');
  await vai(p, '#/adm/backup', 900);
  conf(await p.evaluate(() => !!document.querySelector('.rs [data-act="rs-abrir"]')), 'o Principal vê "Restaurar um backup" (fechado, com o botão Abrir)');
  conf(await p.evaluate(() => !document.querySelector('.rs #rs-arq') && !document.querySelector('.rs [data-act="rs-escolher"]')), 'fechado: nada de escolher arquivo ainda');
  await foto(p, 'r1-pc-fechado', '#gv');
  const nao = await p.evaluate(() => { const u = S.user.perfil; S.user.perfil = 'secundario'; const h = rsTela(); document.querySelector('.rs [data-act="rs-abrir"]').click(); const e = S._rs; S.user.perfil = u; return { html: h, aberto: !!(e && e.etapa !== 'fechado') }; });
  conf(nao.html === '' && !nao.aberto, 'outro perfil: a tela some e o clique não abre nada');

  console.log('— 3 · senha para abrir');
  await vai(p, '#/adm/backup', 600); await p.click('[data-act="rs-abrir"]'); await esp(p, 250);
  conf(await etapa(p) === 'senha1' && await p.evaluate(() => !!document.querySelector('#rs-senha[type=password]')), 'Abrir pede a senha (campo de senha)');
  await foto(p, 'r2-pc-senha', '#gv');
  await p.fill('#rs-senha', 'errada1'); await p.click('[data-act="rs-senha1"]'); await esp(p, 400);
  conf(await etapa(p) === 'senha1' && /Senha incorreta/.test(await p.evaluate(() => $('#rs-msg').textContent)), 'senha errada: continua fechado e avisa (' + await p.evaluate(() => $('#rs-msg').textContent) + ')');
  conf(await p.evaluate(() => document.querySelector('#rs-senha').value === ''), 'a senha digitada é apagada do campo');
  await p.fill('#rs-senha', 'errada2'); await p.click('[data-act="rs-senha1"]'); await esp(p, 400); await p.fill('#rs-senha', 'errada3'); await p.click('[data-act="rs-senha1"]'); await esp(p, 500);
  conf(await p.evaluate(() => rsTrava() > 0) && /5 minutos/.test(await p.evaluate(() => $('#rs-msg').textContent)), '3 erros: fica fechado por 5 minutos (' + await p.evaluate(() => $('#rs-msg').textContent) + ')');
  await p.evaluate(() => { localStorage.removeItem('cw-rs-trava'); localStorage.removeItem('cw-rs-n'); S._rs = null; render(); }); await esp(p, 500);
  await p.click('[data-act="rs-abrir"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.keyboard.press('Enter'); await esp(p, 700);
  conf(await etapa(p) === 'arquivo' && await p.evaluate(() => !!document.querySelector('[data-act="rs-escolher"]') && !!document.querySelector('#rs-arq')), 'senha certa (e Enter): abre o campo para escolher o arquivo');
  await foto(p, 'r3-pc-arquivo', '#gv');

  console.log('— 4 · o conferidor único');
  const val = async txtJs => p.evaluate(async j => { const r = await rsValida(j); return { ok: r.ok, erro: r.erro, avisos: r.avisos, ign: r.ignoradas, inv: r.invalidosTotal, ass: r.assinatura, cols: r.cols.map(c => c.n + ':' + c.docs.length) }; }, (new Function('return ' + txtJs))());
  conf(!(await val('{ app: "OutroApp", cols: { sv2_talhoes: [] } }')).ok, 'arquivo de outro app é recusado: ' + (await val('{ app: "OutroApp", cols: {} }')).erro);
  conf(!(await val('{ app: "EFCwork", versao: "0.6.59" }')).ok && !(await val('[1,2]')).ok && !(await val('null')).ok, 'sem "cols", lista ou nada: recusado');
  const bom = await arquivo(p, '');
  conf(await p.evaluate(async t => (await rsValida(JSON.parse(t))).ok, bom), 'o backup que o app mesmo salvou passa (assinatura conferida)');
  const mexido = JSON.stringify((() => { const j = JSON.parse(bom); j.cols.sv2_talhoes[0].hectares = 99999; return j; })());
  const rm = await p.evaluate(async t => { const r = await rsValida(JSON.parse(t)); return { ok: r.ok, erro: r.erro }; }, mexido);
  conf(!rm.ok && /assinatura não confere/.test(rm.erro), 'arquivo mexido depois de salvo: recusado (' + rm.erro + ')');
  const semAss = JSON.stringify((() => { const j = JSON.parse(bom); delete j.assinatura; return j; })());
  const rs0 = await p.evaluate(async t => { const r = await rsValida(JSON.parse(t)); return { ok: r.ok, erro: r.erro }; }, semAss);
  conf(!rs0.ok && /deveria ter assinatura/.test(rs0.erro), 'backup novo do EFCwork sem a assinatura (tirada à mão): recusado (' + rs0.erro + ')');
  const ef = await val('{ app: "EFClaudian", versao: "2.102.59", cols: { sv2_talhoes: [{ id: "x1", codigo: "A" }], sv2_audit: [{ id: "a1" }], sv2_inventado: [{ id: "z" }], sv2_tarefas: [{ id: "ok1" }, { id: "a/b" }, { id: "" }, { id: "ok1" }, { sem: 1 }, 7] } }');
  conf(ef.ok && ef.ass === 'ausente' && ef.avisos.length >= 1, 'formato do EFClaudian, sem assinatura: entra com aviso (' + ef.avisos.join(' · ') + ')');
  conf(ef.ign.indexOf('sv2_audit') >= 0 && ef.ign.indexOf('sv2_inventado') >= 0 && ef.cols.indexOf('sv2_audit:0') < 0, 'auditoria e coleção desconhecida são ignoradas (' + ef.ign.join(',') + ')');
  conf(ef.cols.indexOf('sv2_tarefas:1') >= 0 && ef.inv === 5, 'registro sem código, com "/" no código, repetido ou que não é objeto fica de fora (' + ef.cols.join(',') + ' · ' + ef.inv + ' inválidos)');
  const nenhuma = await val('{ app: "EFClaudian", cols: { sv2_audit: [{ id: "a" }] } }');
  conf(!nenhuma.ok && /nenhum registro/.test(nenhuma.erro), 'só com áreas que o app não restaura: recusado');

  console.log('— 5 · prévia (nada é gravado)');
  const mexe5 = "j.cols.sv2_talhoes.find(x => x.id === 't11').hectares = 99; j.cols.sv2_talhoes.push({ id: 'n1', codigo: 'NOVO1', hectares: 1 }, { id: 'n2', codigo: 'NOVO2', hectares: 2 });" +
    "j.cols.sv2_tarefas = [{ id: 'tr1', titulo: 'Tarefa A (exemplo)', srv: '2026-10-01T10:00:00.000Z', porId: 'x' }, { id: 'tr2', titulo: 'Tarefa B (exemplo)' }, { id: 'tr3', titulo: 'Tarefa C (exemplo)' }];" +
    "j.cols.sv2_users.push({ id: 'u_novo', nome: 'Pessoa Nova', login: 'pessoa.nova', perfil: 'secundario' }); j.cols.sv2_audit = [{ id: 'au1', acao: 'x' }]; j.cols.sv2_fotos = [{ id: 'fo1', dataUrl: 'data:,x' }]; j.cols.sv2_inventado = [{ id: 'q' }];";
  const txt5 = await arquivo(p, mexe5);
  const antesT = await cont(p, 'sv2_tarefas'), antesTal = await cont(p, 'sv2_talhoes'), antesU = await cont(p, 'sv2_users');
  await anexa(p, txt5);
  conf(await etapa(p) === 'previa', 'o arquivo escolhido leva à prévia (' + await etapa(p) + ')');
  const pv = await p.evaluate(() => RS_ARQ.v.cols.reduce((o, c) => { o[c.n] = { novos: c.novos.length, existem: c.existem, marcado: !!c.marcado }; return o; }, {}));
  conf(pv.sv2_talhoes && pv.sv2_talhoes.novos === 2 && pv.sv2_talhoes.existem === 3, 'talhões: 2 novos e 3 que já existem (' + JSON.stringify(pv.sv2_talhoes) + ')');
  conf(pv.sv2_tarefas && pv.sv2_tarefas.novos === 3 && pv.sv2_tarefas.existem === 0 && pv.sv2_tarefas.marcado, 'tarefas: 3 novas, marcadas');
  conf(pv.sv2_users && pv.sv2_users.novos === 1 && !pv.sv2_users.marcado, 'Pessoas: vem DESLIGADA por padrão (' + JSON.stringify(pv.sv2_users) + ')');
  conf(pv.sv2_fotos && !pv.sv2_fotos.marcado, 'fotos: vêm desligadas por padrão');
  conf(!pv.sv2_audit && !pv.sv2_inventado, 'auditoria e a coleção inventada não aparecem na prévia');
  conf(await cont(p, 'sv2_tarefas') === antesT && await cont(p, 'sv2_talhoes') === antesTal && await cont(p, 'sv2_users') === antesU, 'a prévia não gravou nada');
  const tx5 = await p.evaluate(() => $('.rs').textContent);
  conf(/Vai entrar: 5 registros novos em 2 áreas/.test(tx5) && /assinatura: conferida/.test(tx5), 'o resumo diz quanto entra (5 em 2 áreas) e que a assinatura foi conferida');
  conf(/Ficam como estão: 3 que já existem/.test(tx5), 'e quantos já existem só nas áreas marcadas (3, sem contar Pessoas que está desligada)');
  await foto(p, 'r4-pc-previa', '#gv');
  await p.evaluate(() => { const c = document.querySelector('[data-rs-col]'); });
  const iT = await p.evaluate(() => RS_ARQ.v.cols.findIndex(c => c.n === 'sv2_tarefas'));
  await p.click('[data-rs-col="' + iT + '"]'); await esp(p, 300);
  conf(/Vai entrar: 2 registros novos em 1 área\./.test(await p.evaluate(() => $('.rs').textContent)), 'desmarcar uma área tira os registros dela do total');
  await p.click('[data-rs-col="' + iT + '"]'); await esp(p, 300);
  conf(await p.evaluate(() => typeof vnPreenchido === 'function' && vnPreenchido()), 'com a prévia aberta, o aviso de versão nova pergunta antes de atualizar');

  console.log('— 6 · restaurar');
  await p.evaluate(() => { window._ord = []; const g = Data.restaurarLote.bind(Data); Data.restaurarLote = function () { window._ord.push('grava'); return g.apply(null, arguments); }; const s = window.ipSalvar; window.ipSalvar = function () { window._ord.push('baixa'); return s.apply(this, arguments); }; });
  await p.click('[data-act="rs-restaurar"]'); await esp(p, 300);
  conf(await etapa(p) === 'senha2', 'Restaurar pede a senha de novo antes de gravar');
  await foto(p, 'r5-pc-senha2', '#gv');
  await p.fill('#rs-senha', 'errada'); await p.click('[data-act="rs-senha2"]'); await esp(p, 400);
  conf(await etapa(p) === 'senha2' && await cont(p, 'sv2_tarefas') === antesT, 'segunda senha errada: nada é gravado');
  const dl0 = p._dl.length;
  await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
  conf(await etapa(p) === 'fim', 'senha certa: restaura e mostra o relatório (' + await etapa(p) + ')');
  const ord = await p.evaluate(() => window._ord);
  conf(ord[0] === 'baixa' && ord.indexOf('grava') > 0, 'a cópia de segurança é baixada ANTES da primeira gravação (' + ord.join(',') + ')');
  conf(p._dl.length > dl0 && /^efcwork-backup-.*\.json$/.test(p._dl[p._dl.length - 1].suggestedFilename()), 'o arquivo de segurança tem o nome dos backups (' + (p._dl[p._dl.length - 1] && p._dl[p._dl.length - 1].suggestedFilename()) + ')');
  const dep = await p.evaluate(async () => { const C = Data.col.bind(Data); const tr = await C('sv2_tarefas').all(), tal = await C('sv2_talhoes').all(); return { tr: tr.length, marca: tr.every(x => x.restauradoPor === S.user.id && x.restauradoLote && x.restauradoEm), n1: !!tal.find(x => x.id === 'n1'), t11: (tal.find(x => x.id === 't11') || {}).hectares, tal: tal.length, srvOrig: (tr.find(x => x.id === 'tr1') || {}).srvOriginal, srv: (tr.find(x => x.id === 'tr1') || {}).srv, users: (await C('sv2_users').all()).length, fotos: (await C('sv2_fotos').all()).length, audit: (await C('sv2_audit').all()).some(x => x.id === 'au1') }; });
  conf(dep.tr === 3 && dep.marca, 'as 3 tarefas entraram, cada uma com restauradoPor, restauradoEm e restauradoLote');
  conf(dep.n1 && dep.tal === 5, 'os 2 talhões novos entraram (5 no total)');
  conf(dep.t11 === 4, 'o talhão que já existia NÃO foi alterado (hectares ' + dep.t11 + ', o arquivo dizia 99)');
  conf(dep.srvOrig === '2026-10-01T10:00:00.000Z' && !dep.srv, 'a hora original do servidor fica em srvOriginal');
  conf(dep.users === antesU && dep.fotos === 0 && !dep.audit, 'Pessoas e fotos (desmarcadas) e a auditoria não entraram');
  const rel = await p.evaluate(() => $('.rs').textContent);
  conf(/entraram 5 registros/.test(rel) && /Já existiam e não foram alterados: 3/.test(rel), 'o relatório diz: entraram 5, 3 já existiam (' + rel.replace(/\s+/g, ' ').slice(0, 160) + ')');
  conf(await p.evaluate(() => document.querySelectorAll('[data-act="rs-desfazer"]').length === 1) , 'aparece o botão Desfazer');
  await foto(p, 'r6-pc-fim', '#gv');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }), p.click('[data-act="rs-lista"]')]); const lt = await (async () => { const f = '/tmp/rs-lista.txt'; await dl.saveAs(f); return fs.readFileSync(f, 'utf8'); })();
  conf(/sv2_talhoes\/t11/.test(lt) && /JÁ EXISTIAM/.test(lt), 'a lista dos que ficaram de fora traz o que já existia (sv2_talhoes/t11)');
  conf(await p.evaluate(() => { const a = Audit; return true; }) && await p.evaluate(async () => { const l = await Data.col('sv2_audit').all(); return l.filter(x => x.acao === 'restaurar').length >= 3; }), 'a auditoria registra a senha errada, o início e o fim da restauração');

  console.log('— 7 · Desfazer (48 h)');
  await foto(p, 'r7-pc-desfazer', '.rs-ult');
  await p.click('[data-act="rs-desfazer"]'); await esp(p, 400);
  conf(await p.evaluate(() => !!document.querySelector('#cf')), 'pede confirmação antes de apagar');
  await p.click('[data-act="cf-sim"]'); await esp(p, 2500);
  const des = await p.evaluate(async () => { const C = Data.col.bind(Data); const tr = await C('sv2_tarefas').all(), tal = await C('sv2_talhoes').all(); return { tr: tr.length, tal: tal.length, t11: (tal.find(x => x.id === 't11') || {}).hectares, n1: !!tal.find(x => x.id === 'n1'), ult: S._rsUlt, caixa: !!document.querySelector('[data-act="rs-desfazer"]') }; });
  conf(des.tr === 0 && !des.n1 && des.tal === 3 && des.t11 === 4, 'o Desfazer tira só o que entrou (tarefas 0, talhões 3) e não mexe no que já existia');
  conf(!des.ult && !des.caixa, 'depois de desfazer, o botão some');
  conf(/Restauração desfeita: 5 registros apagados/.test(await p.evaluate(() => $('.rs').textContent)), 'a tela diz que a restauração foi desfeita');
  /* prazo */
  await p.evaluate(async () => { await rsGuarda('desfazer', { lote: 'rs-velho', em: new Date(Date.now() - 49 * 3600e3).toISOString(), por: S.user.id, arquivo: 'velho.json', itens: [['sv2_tarefas', 'xx']] }); S._rsUlt = undefined; await rsCarregaUlt(); });
  conf(await p.evaluate(() => !document.querySelector('[data-act="rs-desfazer"]') && S._rsUlt === null), 'passou de 48 horas: o Desfazer não aparece mais');
  conf(await p.evaluate(async () => (await rsLe('desfazer')) === null), 'e a lista vencida é apagada do aparelho');

  console.log('— 8 · o Firebase negar não quebra');
  await p.evaluate(() => { S._rs = null; render(); }); await esp(p, 400); await p.click('[data-act="rs-abrir"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha1"]'); await esp(p, 600);
  const txt8 = await arquivo(p, "j.cols.sv2_tarefas = []; for (let i = 0; i < 120; i++) j.cols.sv2_tarefas.push({ id: 'neg' + i, titulo: 'Negada ' + i });");
  await anexa(p, txt8);
  await p.evaluate(() => { window._cham = 0; Data.restaurarLote = function () { window._cham++; return Promise.reject({ code: 'permission-denied', message: 'Missing or insufficient permissions.' }); }; });
  await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3000);
  conf(await etapa(p) === 'fim', 'com tudo negado o app termina com o relatório, sem erro');
  const neg = await p.evaluate(() => ({ cham: window._cham, entrou: S._rs.fim.entrou, falhas: S._rs.fim.falhas.length, desf: !!S._rsUlt, txt: $('.rs').textContent.replace(/\s+/g, ' ') }));
  conf(neg.entrou === 0 && neg.falhas === 120 && !neg.desf, 'nada entrou, os 120 aparecem como "não entraram" e não há Desfazer (' + neg.entrou + ' · ' + neg.falhas + ')');
  conf(neg.cham <= 6, 'depois de 3 lotes negados na mesma área o app para de insistir (' + neg.cham + ' chamadas para 12 lotes)');
  conf(/negou a gravação/.test(neg.txt) && /regras novas/.test(neg.txt), 'o relatório diz que o Firebase negou e manda conferir as regras novas');

  console.log('— 9 · a cópia de segurança falha: nada é gravado');
  await p.evaluate(() => { S._rs = null; render(); }); await esp(p, 400); await p.click('[data-act="rs-abrir"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha1"]'); await esp(p, 600);
  const txt9 = await arquivo(p, "j.cols.sv2_tarefas = [{ id: 'sg1', titulo: 'X' }];"); await anexa(p, txt9);
  await p.evaluate(() => { window._lerOrig = window.bkLer; window.bkLer = async () => { throw new Error('queda'); }; });
  await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 1200);
  conf(await etapa(p) === 'previa' && /nada foi gravado/.test(await p.evaluate(() => $('.rs').textContent)) && await cont(p, 'sv2_tarefas') === 0, 'sem a cópia de segurança o app volta à prévia dizendo que nada foi gravado');
  await p.evaluate(() => { window.bkLer = window._lerOrig; });
  await p.context().close();

  console.log('— 10 · celular (390) e tema Escuro');
  p = await abre(b, base, 390, 844, true);
  await abreRest(p);
  const txt10 = await arquivo(p, mexe5); await anexa(p, txt10);
  const cel = await p.evaluate(() => { const r = document.querySelector('.rs'), linhas = [...document.querySelectorAll('.rs-l:not(.rs-h)')]; return { lado: document.documentElement.scrollWidth > innerWidth, dentro: r.getBoundingClientRect().right <= innerWidth, alt: Math.min(...linhas.map(l => Math.round(l.getBoundingClientRect().height))), n: linhas.length, etapa: S._rs.etapa }; });
  conf(cel.etapa === 'previa' && !cel.lado && cel.dentro && cel.alt >= 44, 'celular: a prévia cabe na tela e cada linha tem 44 px de toque (' + JSON.stringify(cel) + ')');
  await foto(p, 'r8-cel-escuro-previa', '#gv');
  const bts = await p.evaluate(() => [...document.querySelectorAll('.rs .bk-bts .bt')].map(b => Math.round(b.getBoundingClientRect().height)));
  conf(bts.length >= 2 && new Set(bts).size === 1 && bts[0] >= 36, 'os botões lado a lado têm a mesma altura (' + bts.join(',') + ')');
  await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await foto(p, 'r9-cel-escuro-senha2', '#gv');
  conf(await p.evaluate(() => { const i = $('#rs-senha'), b = document.querySelector('[data-act="rs-senha2"]'); return i.getBoundingClientRect().height >= 44 && b.getBoundingClientRect().height >= 36; }), 'celular: campo de senha e botão com área de toque');
  await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
  await foto(p, 'r10-cel-escuro-fim', '#gv');
  conf(await etapa(p) === 'fim' && await cont(p, 'sv2_tarefas') === 3, 'celular: restaura (3 tarefas)');
  const fimCel = await p.evaluate(() => { const r = document.querySelector('.rs').getBoundingClientRect(), t = document.querySelector('.rs-fim').getBoundingClientRect(); return { lado: document.documentElement.scrollWidth > innerWidth, tabDir: Math.round(t.right), cartaoDir: Math.round(r.right), larg: innerWidth }; });
  conf(!fimCel.lado && fimCel.tabDir <= fimCel.cartaoDir, 'celular: a tabela do resultado cabe no cartão (' + JSON.stringify(fimCel) + ')');

  console.log('— 11 · o que passa a existir depois da prévia não é tocado; duas restaurações seguidas ficam no mesmo Desfazer');
  p = await abre(b, base, 1280, 860);
  await p.evaluate(async () => { const C = Data.col('sv2_tarefas'); await C.set('a1', { titulo: 'ORIGINAL a1' }); await C.set('a2', { titulo: 'a2' }); await C.set('b1', { titulo: 'b1' }); });
  const txt11 = await arquivo(p, null);
  await p.evaluate(async () => { await Data.apagarLote([{ col: 'sv2_tarefas', id: 'a1' }, { col: 'sv2_tarefas', id: 'a2' }, { col: 'sv2_tarefas', id: 'b1' }]); });
  await abreRest(p); await anexa(p, txt11);
  await p.evaluate(() => { RS_ARQ.v.cols.forEach(c => { c.marcado = c.n === 'sv2_tarefas'; }); render(); });
  await p.evaluate(async () => { await Data.col('sv2_tarefas').set('a1', { titulo: 'OUTRO, criado depois da prévia' }); }); /* a corrida */
  await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
  const r11 = await p.evaluate(async () => { const t = await Data.col('sv2_tarefas').all(), g = id => t.find(x => x.id === id); return { a1: g('a1') && g('a1').titulo, a1marca: !!(g('a1') && g('a1').restauradoPor), a2: !!(g('a2') && g('a2').restauradoPor), b1: !!(g('b1') && g('b1').restauradoPor), itens: S._rsUlt.itens.map(x => x[1]).sort(), etapa: S._rs.etapa }; });
  conf(r11.a1 === 'OUTRO, criado depois da prévia' && !r11.a1marca, 'o registro que passou a existir depois da prévia NÃO foi sobrescrito: ' + r11.a1);
  conf(r11.a2 && r11.b1 && JSON.stringify(r11.itens) === '["a2","b1"]' && r11.etapa === 'fim', 'só entraram a2 e b1, e só eles estão no Desfazer: ' + JSON.stringify(r11.itens));
  conf(await p.evaluate(() => /já existia|Já existiam/i.test(document.querySelector('.rs').textContent) && S._rs.fim.listaConflitos.indexOf('sv2_tarefas/a1') >= 0), 'o a1 aparece como "já existia" na lista que ficou de fora');
  await p.click('[data-act="rs-fecha"]'); await esp(p, 300);
  await p.evaluate(async () => { await Data.apagarLote([{ col: 'sv2_tarefas', id: 'b1' }]); });
  await abreRest(p); await anexa(p, txt11);
  await p.evaluate(() => { RS_ARQ.v.cols.forEach(c => { c.marcado = c.n === 'sv2_tarefas'; }); render(); });
  await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500);
  conf(await p.evaluate(() => JSON.stringify(S._rsUlt.itens.map(x => x[1]).sort())) === '["a2","b1"]', 'uma segunda restauração não apaga o Desfazer da primeira (a2 continua na lista, b1 sem repetir)');
  await p.context().close();

  console.log('— erros de JavaScript'); conf(!p._er.length, 'nenhum erro (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
