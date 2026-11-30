/* EFCwork · v0.6.61 · controle de qualidade: ajustes da restauração (os 5 pontos menores do revisor da v0.6.60).
   C1 a trava de 5 min acaba e o campo da senha volta sozinho · C2 o arquivo lido sai da memória (10 min parado, sair da aba; o resultado fica)
   C3 registros sem código válido vão para a lista "ficaram de fora" · C4 a prévia de Pessoas mostra os perfis · C5 o texto do Desfazer
   C6 (segurança) as regras congelam a marca de restauração em toda edição · C7 quem não é Administrador não vê o cartão.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0661.js   (EFC_DIST=<pasta> testa outro app; TELAS=<pasta> tira as fotos) */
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

const REGRAS = path.join(RAIZ, 'docs', process.env.EFC_REGRAS || 'REGRAS-FIRESTORE-EFCwork-v0.6.61-PROPOSTA.txt');
const sohTarefas = p => p.evaluate(() => { RS_ARQ.v.cols.forEach(c => { c.marcado = c.n === 'sv2_tarefas'; }); render(); });
const restaura = async p => { await p.click('[data-act="rs-restaurar"]'); await esp(p, 250); await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha2"]'); await esp(p, 3500); };

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();

  console.log('— C1 · a trava de 5 minutos acaba e a senha volta sozinha');
  let p = await abre(b, base, 1280, 860);
  await vai(p, '#/adm/backup', 900); await p.click('[data-act="rs-abrir"]'); await esp(p, 250);
  for (let i = 0; i < 3; i++) { await p.fill('#rs-senha', 'errada' + i); await p.click('[data-act="rs-senha1"]'); await esp(p, 400); }
  const pres = await p.evaluate(() => ({ d: $('#rs-senha').disabled, b: $('[data-act="rs-senha1"]').disabled, etapa: S._rs.etapa }));
  conf(pres.d && pres.b && pres.etapa === 'senha1', 'depois de 3 erros o campo e o botão ficam travados (' + JSON.stringify(pres) + ')');
  await p.evaluate(() => { localStorage.setItem('cw-rs-trava', JSON.stringify({ ate: Date.now() + 1500 })); render(); });
  await esp(p, 2600);
  const sol = await p.evaluate(() => ({ d: !!$('#rs-senha') && $('#rs-senha').disabled, b: !!$('[data-act="rs-senha1"]') && $('[data-act="rs-senha1"]').disabled, tem: !!$('#rs-senha'), msg: ($('#rs-msg') || {}).textContent || '' }));
  conf(sol.tem && !sol.d && !sol.b, 'quando a trava acaba, o campo e o botão voltam sozinhos, sem fechar e abrir (' + JSON.stringify(sol) + ')');
  conf(!/errada demais|Tente de novo em|fechada por/.test(sol.msg), 'e o aviso da trava some (' + sol.msg + ')');
  if (sol.d) { await p.evaluate(() => { localStorage.removeItem('cw-rs-trava'); S._rs = null; render(); }); await p.click('[data-act="rs-abrir"]'); await esp(p, 250); } /* antes da v0.6.61: precisava fechar e abrir */
  await p.fill('#rs-senha', 'senha1234'); await p.click('[data-act="rs-senha1"]'); await esp(p, 500);
  conf(await etapa(p) === 'arquivo', 'a senha certa abre a restauração depois da trava');
  await p.context().close();

  console.log('— C2 · o arquivo lido sai da memória');
  p = await abre(b, base, 1280, 860);
  await p.evaluate(async () => { await Data.col('sv2_tarefas').set('x1', { titulo: 'TESTE x1' }); });
  const txt2 = await arquivo(p, null);
  await p.evaluate(async () => { await Data.apagarLote([{ col: 'sv2_tarefas', id: 'x1' }]); });
  await abreRest(p); await anexa(p, txt2);
  conf(await p.evaluate(() => !!RS_ARQ && S._rs.etapa === 'previa'), 'a prévia está aberta com o arquivo na memória');
  await p.evaluate(() => { S._rs.okEm = Date.now() - RS_ABERTO + 1500; render(); }); await esp(p, 2600);
  const c2a = await p.evaluate(() => ({ arq: RS_ARQ === null, rs: S._rs === null || (S._rs && S._rs.etapa === 'fechado'), botao: !!$('[data-act="rs-abrir"]') }));
  conf(c2a.arq && c2a.rs && c2a.botao, '10 minutos parado: sem tocar em nada, o arquivo sai da memória e o cartão volta a fechado (' + JSON.stringify(c2a) + ')');
  await abreRest(p); await anexa(p, txt2);
  await vai(p, '#/inicio', 700);
  conf(await p.evaluate(() => RS_ARQ === null && !S._rs), 'sair para outra área apaga o arquivo da memória');
  await abreRest(p); await anexa(p, txt2); await vai(p, '#/adm/empresa', 700);
  conf(await p.evaluate(() => RS_ARQ === null && !S._rs), 'trocar de aba dentro da Administração também apaga');
  await abreRest(p); await anexa(p, txt2); await sohTarefas(p); await restaura(p);
  conf(await etapa(p) === 'fim', 'restaurou (para ver o resultado depois)');
  await vai(p, '#/inicio', 700); await vai(p, '#/adm/backup', 900);
  conf(await p.evaluate(() => S._rs && S._rs.etapa === 'fim' && RS_ARQ === null && !!document.querySelector('.rs-fim')), 'o resultado de uma restauração já feita continua ao voltar (e sem o arquivo na memória)');
  await p.context().close();

  console.log('— C3 · registros sem código válido vão para a lista');
  p = await abre(b, base, 1280, 860);
  const ruins = "j.cols.sv2_tarefas = (j.cols.sv2_tarefas || []).concat([{ id: 'novo1', titulo: 'TESTE novo1' }, { id: 'a/b', titulo: 'barra' }, { titulo: 'sem código' }, { id: 'novo1', titulo: 'repetido' }, 'texto solto']);";
  const txt3 = await arquivo(p, ruins);
  await abreRest(p); await anexa(p, txt3); await sohTarefas(p);
  conf(await p.evaluate(() => /4 sem código válido/.test(document.querySelector('.rs').textContent)), 'a prévia avisa: 4 sem código válido');
  await restaura(p);
  conf(await p.evaluate(() => !!$('[data-act="rs-lista"]')), 'o botão "Baixar a lista dos que ficaram de fora" aparece');
  await p.evaluate(() => { window.ipSalvar = function (u) { window._lista = u; }; });
  await p.click('[data-act="rs-lista"]'); await esp(p, 300);
  const lista = await p.evaluate(async () => window._lista ? await (await fetch(window._lista)).text() : '');
  conf(/SEM CÓDIGO VÁLIDO \(4\)/.test(lista), 'a lista tem a seção SEM CÓDIGO VÁLIDO (4)');
  conf(/a\/b/.test(lista) && /sem código/.test(lista) && /repetido/.test(lista) && /não é um registro/.test(lista), 'com cada um e o motivo: ' + JSON.stringify(lista.split('\n').filter(l => /Tarefas|sv2_tarefas/.test(l)).slice(0, 6)));
  conf(await p.evaluate(() => /Sem código válido: 4/.test(document.querySelector('.rs').textContent)), 'o resultado diz "Sem código válido: 4"');
  await p.context().close();

  console.log('— C4 · a prévia de Pessoas mostra os perfis');
  p = await abre(b, base, 1280, 860);
  const pess = "j.cols.sv2_users = j.cols.sv2_users.concat([{ id: 'n_adm', nome: 'TESTE Adm', perfil: 'principal', status: 'ativo' }, { id: 'n_c1', nome: 'TESTE C1', perfil: 'secundario', status: 'ativo' }, { id: 'n_c2', nome: 'TESTE C2', perfil: 'secundario', status: 'ativo' }]);";
  const txt4 = await arquivo(p, pess);
  await abreRest(p); await anexa(p, txt4);
  conf(await p.evaluate(() => !/Administrador \(1\)/.test(document.querySelector('.rs').textContent)), 'com Pessoas desmarcada, os perfis não aparecem');
  await p.evaluate(() => { const i = RS_ARQ.v.cols.findIndex(c => c.n === 'sv2_users'); document.querySelector('[data-rs-col="' + i + '"]').click(); }); await esp(p, 300);
  const t4 = await p.evaluate(() => document.querySelector('.rs').textContent);
  conf(/Entram 3 pessoas/.test(t4) && /Administrador \(1\)/.test(t4) && /Colaborador \(2\)/.test(t4), 'marcada: "Entram 3 pessoas: Administrador (1), Colaborador (2)"');
  conf(/contas de login \(senhas\) não voltam/.test(t4), 'o aviso das senhas continua');
  await foto(p, 'q4-pc-pessoas', '#gv');
  await p.context().close();

  console.log('— C5 · o texto do Desfazer');
  p = await abre(b, base, 1280, 860);
  await p.evaluate(async () => { await Data.col('sv2_tarefas').set('d1', { titulo: 'TESTE d1' }); });
  const txt5 = await arquivo(p, null);
  await p.evaluate(async () => { await Data.apagarLote([{ col: 'sv2_tarefas', id: 'd1' }]); });
  await abreRest(p); await anexa(p, txt5); await sohTarefas(p); await restaura(p);
  await p.click('[data-act="rs-fecha"]'); await esp(p, 300);
  await p.click('[data-act="rs-desfazer"]'); await esp(p, 300);
  const t5 = await p.evaluate(() => ($('#cf-x') || {}).textContent || '');
  conf(/não apagados/.test(t5) && /alterad/.test(t5), 'a confirmação avisa que o que foi alterado depois pode não ser apagado e vai para "não apagados": ' + t5);
  await foto(p, 'q5-pc-desfazer');
  await p.click('[data-act="cf-nao"]'); await esp(p, 200);
  await p.context().close();

  console.log('— C6 · regras: a marca de restauração não muda numa edição');
  let R = ''; try { R = fs.readFileSync(REGRAS, 'utf8'); } catch (e) {}
  conf(!!R, 'o arquivo de regras existe: ' + path.basename(REGRAS));
  const fun = (R.match(/function marcaIntacta\(\)\s*\{[^}]*\}/) || [''])[0];
  conf(/resource == null/.test(fun) && ['restauradoPor', 'restauradoEm', 'restauradoLote'].every(k => fun.indexOf("'" + k + "'") >= 0), 'a função marcaIntacta() cobre por, em e lote, e deixa criar (resource nulo)');
  conf(/get\('restauradoPor', null\) == null/.test(fun), 'tirar a marca (gravar o documento inteiro, como o Vértice) continua permitido');
  /* cada "allow ... update: if <expr>;" que não é "if false" precisa passar por marcaIntacta() */
  const semMarca = []; const re = /allow (create, update|update|update, delete): if /g; let m;
  while ((m = re.exec(R))) {
    let i = re.lastIndex, d = 0, q = ''; for (; i < R.length; i++) { const ch = R[i]; if (q) { if (ch === q) q = ''; continue; } if (ch === "'" || ch === '"') { q = ch; continue; } if (ch === '/' && R[i + 1] === '/') { i = R.indexOf('\n', i); continue; } if (ch === '(') d++; else if (ch === ')') d--; else if (ch === ';' && d === 0) break; }
    const ex = R.slice(re.lastIndex, i).trim(); if (ex === 'false') continue; if (ex.indexOf('marcaIntacta()') < 0) semMarca.push(R.slice(0, m.index).split('\n').length);
  }
  conf(R && !semMarca.length, 'toda regra de edição passa por marcaIntacta() (sem ela nas linhas: ' + semMarca.slice(0, 12).join(', ') + (semMarca.length > 12 ? '…' : '') + ')');
  let bal = 0, ok6 = true; for (const ch of R.replace(/\/\/.*$/gm, '').replace(/'[^'\n]*'/g, '')) { if (ch === '(') bal++; else if (ch === ')') bal--; if (bal < 0) ok6 = false; }
  conf(R && ok6 && bal === 0, 'os parênteses das regras fecham certo (saldo ' + bal + ')');
  const del = (R.match(/allow delete: if restauravel\(colecao\)[\s\S]*?;/) || [''])[0];
  conf(/restauradoLote(', null\))? is string/.test(del) && /restauradoEm < request\.time/.test(del), 'o apagar do [R9] exige o lote e uma data de restauração que já passou');

  console.log('— C7 · quem não é Administrador não vê o cartão');
  p = await abre(b, base, 1280, 860);
  await p.evaluate(async () => { await Data.col('sv2_users').update(S.user.id, { perfil: 'secundario' }); S.user.perfil = 'secundario'; });
  await vai(p, '#/adm/backup', 900);
  conf(await p.evaluate(() => !document.querySelector('.rs') && !document.querySelector('[data-act="rs-abrir"]')), 'o Colaborador não vê "Restaurar um backup"');

  console.log('— erros de JavaScript'); conf(!p._er.length, 'nenhum erro (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
