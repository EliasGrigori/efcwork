/* Vértice v0.6.86 visto pelo Cwork (o Cwork não muda: segue v0.6.51) · cada arquivo mora num lugar só (pedido do Elias, 28/11 12:51):
   (1) mover para Documentos internos tira o arquivo de Planilhas; (2) a lixeira de Planilhas não mexe na rede;
   (3) "Tirar da rede" pergunta antes, volta como arquivo novo em Planilhas e o da rede vai para a lixeira de todos.
   Arquivos de teste vazios (só o nome, com "(exemplo)"). Uso: python3 tools/montar.py && VERTICE_DIR=<Vértice montado> NODE_PATH=$(npm root -g) node tools/testes/t_v0686v.js
   TELAS=<pasta> tira as fotos. EFC_DIST e VERTICE_DIR publicados (com HOJE=1) tiram as fotos HOJE, sem as conferências. */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), VD = path.resolve(process.env.VERTICE_DIR || path.resolve(RAIZ, '..', 'vertice'));
const DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist')), HOJE = !!process.env.HOJE;
const T = process.env.TELAS || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/vertice/') ? path.join(VD, u.slice(17)) : u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (HOJE) return; if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome) => { if (T) { fs.mkdirSync(T, { recursive: true }); await esp(p, 400); await p.screenshot({ path: path.join(T, nome + '.png') }); } };
const CEL = !!process.env.CEL, PF = CEL ? 'cel-' : 'pc-';
const A = 'Planilha de teste A (exemplo)', B = 'Planilha de teste B (exemplo)';

async function abre(b, base, vp) {
  const ctx = await b.newContext({ viewport: vp, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  return p;
}
const vertFr = p => p.frames().find(f => f !== p.mainFrame() && /\/efcwork\/vertice\//.test(f.url()));
const ir = async (p, fr, h) => { await fr.evaluate(x => { location.hash = x; }, h); await esp(p, 700); };
const nomesLista = fr => fr.evaluate(() => [...document.querySelectorAll('tr.arq .c-nome b, .arq .txt b')].map(x => x.textContent.trim()));
const avisos = fr => fr.evaluate(() => [...document.querySelectorAll('.aviso, .toast, [role=status]')].map(x => x.textContent.trim()).join(' | '));
const nuvem = p => p.evaluate(async () => (await vtNuvemListar()).map(x => ({ id: x.id, nome: x.nome, status: x.status || '' })));
const idb = (fr, fn, a) => fr.evaluate(([src, arg]) => new Promise(ok2 => { const q = indexedDB.open('efcdocs'); q.onsuccess = () => { const st = q.result.transaction('arquivos', 'readwrite').objectStore('arquivos'); const g = st.getAll(); g.onsuccess = () => { const f = new Function('st', 'todos', 'arg', src); Promise.resolve(f(st, g.result, arg)).then(ok2); }; }; }), [fn, a]);

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const p = await abre(b, base, CEL ? { width: 390, height: 844 } : { width: 1280, height: 800 });
  if (process.env.ESCURO) await p.evaluate(() => { csTrocaTema('escuro'); });
  await p.evaluate(() => jnAbrir('docs', '#/planilha', true));
  let fr = null; for (let i = 0; i < 60 && !fr; i++) { await esp(p, 250); const f = vertFr(p); if (f && await f.$('[data-novo="planilha"]').catch(() => null)) fr = f; }
  conf(!!fr, 'o Vértice abre pelo Cwork em Planilhas');
  if (!fr) { console.log(ok + ' ok, ' + (falhas + 1) + ' falha(s)'); process.exit(1); }
  /* duas planilhas de teste vazias, criadas pelo botão e renomeadas no aparelho */
  for (let i = 0; i < 2; i++) { await fr.click('[data-novo="planilha"]'); await esp(p, 900); await ir(p, fr, '#/planilha'); }
  await idb(fr, "return Promise.all(todos.filter(r => r.ficha.tipo === 'planilha' && r.ficha.status !== 'lixeira').map((r, i) => new Promise(ok => { r.ficha.nome = arg[i]; st.put(r).onsuccess = ok; })))", [A, B]);
  await fr.evaluate(() => location.reload()); await esp(p, 2500);
  fr = vertFr(p); await ir(p, fr, '#/planilha');
  let n = await nomesLista(fr);
  conf(n.includes(A) && n.includes(B), 'Planilhas mostra as duas (' + n.join(', ') + ')');
  await foto(p, PF + '1-planilhas-antes');

  console.log('— (1) Mover para Documentos internos tira de Planilhas');
  await ir(p, fr, '#/internos');
  await fr.click('[data-int-acrescentar]'); await esp(p, 500);
  const idA = await fr.evaluate(a => { const s = document.querySelector('[data-int-arquivo]'); const o = [...s.options].find(x => x.textContent.startsWith(a)); return o && o.value; }, A);
  await fr.selectOption('[data-int-arquivo]', idA); await fr.selectOption('[data-int-subaba]', 'Fichas e custódias'); await fr.fill('[data-int-codigo]', 'TESTE-01');
  const dica = await fr.evaluate(() => (document.querySelector('.int-janela .op-dica') || {}).textContent || '');
  conf(/sai das suas abas de edição e fica só em Documentos internos/.test(dica), 'a janela avisa que o arquivo sai das abas de edição');
  await foto(p, PF + '2-janela-mover');
  await fr.click('[data-int-salvar]'); await esp(p, 600);
  const av1 = await avisos(fr);
  conf(/foi para Documentos internos › Fichas e custódias\. Saiu de Planilhas/.test(av1), 'aviso: "foi para Documentos internos › Fichas e custódias. Saiu de Planilhas."');
  await foto(p, PF + '3-internos-depois');
  await esp(p, 2500); /* a sincronia sobe depois de 1,5 s */
  let nv = await nuvem(p);
  conf(nv.some(x => x.id === idA && x.status !== 'lixeira'), 'o documento subiu para a rede');
  await ir(p, fr, '#/planilha'); n = await nomesLista(fr);
  conf(!n.includes(A) && n.includes(B), 'Planilhas não mostra mais o que foi para a rede (' + n.join(', ') + ')');
  await foto(p, PF + '4-planilhas-depois');
  await ir(p, fr, '#/'); n = await nomesLista(fr);
  conf(!n.includes(A) && n.includes(B), 'Início › Recentes também só mostra o das abas (' + n.join(', ') + ')');
  await foto(p, PF + '4a-inicio-depois'); await ir(p, fr, '#/planilha');
  const menuN = await fr.evaluate(() => [...document.querySelectorAll('a[href="#/planilha"] .qt')].map(x => x.textContent.trim()));
  if (!CEL) conf(menuN.length > 0 && menuN.every(x => x === '1'), 'o número do menu Planilhas conta só o das abas (' + menuN.join(',') + ')');
  await p.evaluate(() => ivLer(true)); await esp(p, 300);
  conf(await p.evaluate(a => (S.ivDocs || []).some(x => x.id === a), idA), 'o Cwork acha o documento em Impressos');

  console.log('— (2) A lixeira de Planilhas não mexe na rede');
  await fr.click('[aria-label="Mandar para a lixeira: ' + B + '"]'); await esp(p, 2500);
  nv = await nuvem(p);
  conf(nv.some(x => x.id === idA && x.status !== 'lixeira'), 'o documento da rede continua lá');
  conf(!nv.some(x => x.nome === B), 'a planilha das abas nunca foi para a rede');
  await ir(p, fr, '#/internos'); n = await nomesLista(fr);
  conf(n.includes(A), 'Documentos internos ainda mostra o documento');

  console.log('— (3) Tirar da rede');
  await fr.click('[aria-label="Sub-aba e código: ' + A + '"]'); await esp(p, 500);
  await foto(p, PF + '5a-janela-tirar');
  const rot = await fr.evaluate(() => (document.querySelector('[data-int-tirar]') || {}).textContent || '');
  conf(rot === 'Tirar da rede', 'o botão diz "Tirar da rede"');
  await fr.click('[data-int-tirar]'); await esp(p, 500);
  const perg = await fr.evaluate(() => { const j = [...document.querySelectorAll('.janela')].pop(); return j ? j.textContent : ''; });
  conf(/Tirar "Planilha de teste A \(exemplo\)" da rede\?/.test(perg) && /some para todos/.test(perg), 'pergunta antes, dizendo que some da rede para todos');
  const med = await fr.evaluate(() => { const j = [...document.querySelectorAll('.janela')].pop(), bs = [...j.querySelectorAll('button.btn')].map(x => Math.round(x.getBoundingClientRect().height)); return { bs, rola: document.documentElement.scrollWidth > innerWidth, tops: [...j.querySelectorAll('button.btn')].map(x => Math.round(x.getBoundingClientRect().top)) }; });
  console.log('    (medidas da pergunta: botões ' + med.bs.join('/') + ' px, mesma linha: ' + (new Set(med.tops).size === 1) + ', rola para o lado: ' + med.rola + ')');
  conf(!med.rola && new Set(med.bs).size === 1 && new Set(med.tops).size === 1 && med.bs[0] >= (CEL ? 36 : 32), 'botões da pergunta alinhados, mesma altura, nada rola para o lado');
  await foto(p, PF + '5-pergunta-tirar');
  if (await fr.$('.janela .btn.perigo')) await fr.click('.janela .btn.perigo'); /* antes da v0.6.86 não perguntava */
  await esp(p, 800);
  const av2 = await avisos(fr);
  conf(/saiu da rede e voltou para Planilhas, só neste aparelho/.test(av2), 'aviso: "saiu da rede e voltou para Planilhas, só neste aparelho"');
  await esp(p, 2500);
  nv = await nuvem(p);
  conf(nv.some(x => x.id === idA && x.status === 'lixeira'), 'na rede, o documento foi para a lixeira (some para todos)');
  await p.evaluate(() => ivLer(true)); await esp(p, 300);
  const noCwork = await p.evaluate(a => (S.ivDocs || []).some(x => x.id === a), idA);
  conf(!noCwork, 'o Cwork não acha mais o documento em Impressos');
  n = await nomesLista(fr);
  conf(!n.includes(A), 'Documentos internos sem ele');
  await ir(p, fr, '#/planilha'); n = await nomesLista(fr);
  conf(n.includes(A), 'Planilhas mostra o arquivo novo, só deste aparelho');
  const ids = await idb(fr, "return todos.filter(r => r.ficha.nome === arg).map(r => ({ id: r.id, st: r.ficha.status, pasta: r.ficha.pastaNome || '' }))", A);
  conf(ids.length === 2 && ids.some(x => x.id === idA && x.st === 'lixeira') && ids.some(x => x.id !== idA && x.st !== 'lixeira' && !x.pasta), 'são dois arquivos: o da rede na lixeira e o novo, com outro id');
  await foto(p, PF + '6-planilhas-tirado');
  await ir(p, fr, '#/lixeira'); n = await nomesLista(fr);
  conf(n.includes(A) && n.includes(B), 'a Lixeira mostra o da rede e o das abas (' + n.join(', ') + ')');
  await foto(p, PF + '7-lixeira');

  conf(!p._er.length, 'sem erro no console' + (p._er.length ? ': ' + p._er.slice(0, 3).join(' / ') : ''));
  await b.close(); srv.close();
  console.log(ok + ' ok, ' + falhas + ' falha(s)');
  process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
