/* EFCwork · v0.6.56 · pacote das pequenas já decididas (questionário de 29/11 02:37; decisões de 28/11 19:0x e 20:27).
   1 "N amostras" some da barra das tabelas só no celular · 2 caixinha "Conferir quando terminar" na tarefa, desligada no começo ·
   3 abas do Vértice: 10 no PC, 6 no celular · 4 backup com vtd_arquivos e vtd_partes (já estava desde a v0.6.48: só provado) ·
   5 letra das iniciais do @: 12 px no celular estreito, 14 px no largo (escala) · 6 pedido de várias folhas sai quando o laudo chega (ou 30 dias).
   Sobe o EFCwork em /efcwork/ e o Vértice DE VERDADE em /efcwork/vertice/, no mesmo endereço (como no GitHub Pages). ?demo=1, dados inventados ("(exemplo)").
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0656.js
   EFC_DIST=<pasta> testa outro app (ex.: o publicado, para provar o antes); VERTICE_DIR=<pasta> o Vértice montado; TELAS=<pasta> tira as fotos. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.EFC_DIST || path.join(RAIZ, 'dist')), VD = process.env.VERTICE_DIR || path.resolve(RAIZ, '..', 'vertice');
const TELAS = process.env.TELAS || ''; if (TELAS) fs.mkdirSync(TELAS, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/vertice/') ? path.join(VD, u.slice(17)) : u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, n, sel) => { if (!TELAS) return; await esp(p, 300); const e = sel && await p.$(sel); if (e) await e.screenshot({ path: path.join(TELAS, n + '.png') }); else await p.screenshot({ path: path.join(TELAS, n + '.png') }); };
const vai = async (p, h, ms) => { await p.evaluate(x => { location.hash = x; }, h); await esp(p, ms || 800); };

async function abre(b, base, w, h, escuro) {
  const cel = w < 900, ctx = await b.newContext({ viewport: { width: w, height: h || 860 }, hasTouch: cel, isMobile: cel, timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }), p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); await p.route(/gstatic|fonts\.g|googleapis/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  if (escuro) await p.evaluate(() => csTrocaTema('escuro'));
  await p.evaluate(async () => { window._av = []; const a0 = window.aviso; window.aviso = function (t) { window._av.push(t); return a0.apply(this, arguments); };
    const C = Data.col.bind(Data), eu = S.user.id;
    await C('sv2_cfg').set('empresa', { nome: 'Empresa Teste', unidades: [] });
    await C('sv2_users').set('u_lid', { nome: 'Carlos Lima', login: 'carlos.lima', perfil: 'secundario', status: 'ativo', superiores: [eu], atrib: { docs: true, qualidade: true, coletas: true } });
    await C('sv2_users').set('u_ana', { nome: 'Ana Souza', login: 'ana.souza', perfil: 'secundario', status: 'ativo', superiores: [eu], atrib: { docs: true, qualidade: true } });
    for (let i = 1; i <= 4; i++) await C('sv2_coletas').set('am' + i, { tipo: i % 2 ? 'SOLO' : 'FOLHA', data: hojeISO(), talhao: 'T0' + i, identificacao: 'T0' + i + ' (exemplo)', situacao: 'ativa', enviado: false, lab: 'LAB TESTE' });
    await C('sv2_docs').set('d1', { codigo: 'FOR-01', titulo: 'Controle de limpeza (exemplo)', tipo: 'FORMULARIO', setor: 'Packing', responsavel: 'Carlos Lima', periodo: 'mensal' });
  });
  await esp(p, 600); return p;
}

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();

  console.log('— 1 · "N amostras" na barra das tabelas');
  let p = await abre(b, base, 1280, 860);
  await vai(p, '#/coletas/amostras', 1200);
  const pc1 = await p.evaluate(() => { const c = document.querySelector('.tb-bar>.tb-cont'); return c ? { vis: getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().width > 0, txt: c.textContent } : null; });
  conf(pc1 && pc1.vis && /amostra/.test(pc1.txt), 'no PC a contagem continua na barra (' + (pc1 && pc1.txt) + ')');
  await p.context().close();
  p = await abre(b, base, 390, 844);
  await vai(p, '#/coletas/amostras', 1200);
  const cel1 = await p.evaluate(() => { const c = document.querySelector('.tb-bar>.tb-cont'), bar = document.querySelector('.tb-bar'); const bs = [...bar.querySelectorAll('button')].filter(x => x.getBoundingClientRect().width > 0);
    return { tem: !!c, vis: !!c && getComputedStyle(c).display !== 'none', bts: bs.length, alt: Array.from(new Set(bs.map(x => Math.round(x.getBoundingClientRect().height)))), top: Array.from(new Set(bs.map(x => Math.round(x.getBoundingClientRect().top)))), lado: document.documentElement.scrollWidth > innerWidth }; });
  conf(cel1.tem && !cel1.vis, 'no celular a barra não mostra mais "N amostras"');
  conf(cel1.bts >= 3 && cel1.alt.length === 1 && cel1.top.length === 1 && !cel1.lado, 'os ícones da barra continuam na mesma linha e altura, sem rolar para o lado (' + JSON.stringify(cel1) + ')');
  await foto(p, 'i1-cel-amostras', '.tb');

  console.log('— 5 · letra das iniciais na lista do @ (celular)');
  const tamAt = async () => { await vai(p, '#/documentos/documentos'); await p.evaluate(() => dcAbreDoc('d1')); await esp(p, 700);
    await p.click('#cv-tx'); await p.keyboard.type('Oi @car', { delay: 20 }); await esp(p, 350);
    const r = await p.evaluate(() => { const a = document.querySelector('#cv-mn .cv-mn-av'); return a ? { fs: getComputedStyle(a).fontSize, w: Math.round(a.getBoundingClientRect().width) } : null; });
    return r; };
  const t390 = await tamAt();
  conf(t390 && t390.fs === '12px', 'celular estreito (390 px): iniciais com 12 px (' + JSON.stringify(t390) + ')');
  await foto(p, 'i5-cel-390', '#gv .cv');
  await p.context().close();
  p = await abre(b, base, 412, 900);
  const t412 = await tamAt();
  conf(t412 && t412.fs === '14px', 'celular largo (412 px): iniciais com 14 px (' + JSON.stringify(t412) + ')');
  await foto(p, 'i5-cel-412', '#gv .cv');
  await p.context().close();
  p = await abre(b, base, 1280, 860);
  const tpc = await tamAt();
  conf(tpc && tpc.fs === '12px', 'no PC continua 12 px (' + JSON.stringify(tpc) + ')');
  const css13 = fs.readFileSync(path.join(RAIZ, 'src', 'conversa.css'), 'utf8').match(/font-size:13px/g);
  conf(!css13, 'conversa.css sem o 13 px fora da escala');

  console.log('— 2 · caixinha "Conferir quando terminar" na tarefa');
  await vai(p, '#/inicio', 900);
  await p.evaluate(() => tfNova()); await esp(p, 600);
  conf(!(await p.$('#gv [data-fm="confere"]')), 'tarefa para mim mesma: a caixinha não aparece (não há quem confira)');
  await p.fill('#gv [data-fm="titulo"]', 'Conferir o estoque de frascos (exemplo)');
  await p.click('#gv [data-dd="tf:resp"] .dd-b'); await esp(p, 300);
  await p.click('#gv [data-dd="tf:resp"] li[data-v="u_lid"]'); await esp(p, 500);
  const ck = await p.evaluate(() => { const c = document.querySelector('#gv [data-fm="confere"]'); return c ? { marcada: c.checked, txt: c.closest('label').textContent.trim(), titulo: (document.querySelector('#gv [data-fm="titulo"]') || {}).value } : null; });
  conf(ck && !ck.marcada && /Conferir quando terminar/.test(ck.txt), 'tarefa para o Carlos: a caixinha aparece e vem desligada (' + JSON.stringify(ck) + ')');
  conf(ck && ck.titulo === 'Conferir o estoque de frascos (exemplo)', 'trocar a pessoa não apaga o que já estava escrito');
  const al = await p.evaluate(() => { const q = document.querySelector('#gv [data-fm="confere"]').getBoundingClientRect(), d = document.querySelector('#gv [data-dd="tf:repete"] .dd-b').getBoundingClientRect(); return [Math.round(q.left), Math.round(d.left)]; });
  conf(Math.abs(al[0] - al[1]) <= 1, 'a caixinha começa na mesma margem dos campos de cima (' + al.join(' × ') + ')');
  await foto(p, 'i2-pc-form', '#gv');
  await p.evaluate(() => document.querySelector('#gv [data-act="tf-ed-ok"]').click()); await esp(p, 900);
  let t = await p.evaluate(() => (S.tarefas || []).find(x => x.titulo === 'Conferir o estoque de frascos (exemplo)'));
  conf(t && t.respId === 'u_lid' && t.confere === false, 'sem marcar, a tarefa é gravada sem a conferência (' + (t && t.confere) + ')');
  await p.evaluate(() => tfNova()); await esp(p, 600);
  await p.fill('#gv [data-fm="titulo"]', 'Revisar a ficha de envio (exemplo)');
  await p.click('#gv [data-dd="tf:resp"] .dd-b'); await esp(p, 300);
  await p.click('#gv [data-dd="tf:resp"] li[data-v="u_ana"]'); await esp(p, 500);
  await p.click('#gv [data-fm="confere"]'); await esp(p, 200);
  await p.evaluate(() => document.querySelector('#gv [data-act="tf-ed-ok"]').click()); await esp(p, 900);
  t = await p.evaluate(() => (S.tarefas || []).find(x => x.titulo === 'Revisar a ficha de envio (exemplo)'));
  conf(!!(t && t.respId === 'u_ana' && t.confere === true && t.porId), 'marcada, a tarefa da Ana é gravada com a conferência e com quem passou (' + JSON.stringify(t && { confere: t.confere, porId: t.porId }) + ')');
  conf(await p.evaluate(id => typeof tfConfere === 'function' && tfConfere((S.tarefas || []).find(x => x.id === id)), t && t.id), 'o Cwork trata essa tarefa como "Conferir quando terminar" (termina em "Para conferir")');
  await p.evaluate(id => tfEditar(id), t.id); await esp(p, 600);
  conf(await p.evaluate(() => { const c = document.querySelector('#gv [data-fm="confere"]'); return !!c && c.checked; }), 'ao editar, a caixinha volta marcada');
  await p.keyboard.press('Escape'); await esp(p, 400); await p.keyboard.press('Escape'); await esp(p, 400);
  await p.context().close();
  p = await abre(b, base, 390, 844, true);
  await vai(p, '#/inicio', 900);
  await p.evaluate(() => { tfNova(); }); await esp(p, 600);
  await p.click('#gv [data-dd="tf:resp"] .dd-b'); await esp(p, 300);
  await p.click('#gv [data-dd="tf:resp"] li[data-v="u_lid"]'); await esp(p, 500);
  const ckc = await p.evaluate(() => { const c = document.querySelector('#gv [data-fm="confere"]'), l = c && c.closest('label'), r = l && l.getBoundingClientRect(); return r ? { h: Math.round(r.height), dentro: r.right <= innerWidth && r.left >= 0, lado: document.documentElement.scrollWidth > innerWidth } : null; });
  conf(ckc && ckc.h >= 36 && ckc.dentro && !ckc.lado, 'no celular (Escuro) a caixinha cabe na tela, com área de toque (' + JSON.stringify(ckc) + ')');
  await foto(p, 'i2-cel-escuro-form', '#gv');
  await p.context().close();

  console.log('— 3 · teto de abas do Vértice');
  const teto = async (w, h) => { const q = await abre(b, base, w, h); await q.evaluate(() => { for (let k = 0; k < 12; k++) jnAbrir('docs', '', true); }); await esp(q, 1500);
    const r = await q.evaluate(() => ({ n: S.jnAbertas.filter(x => jnBase(x) === 'docs').length, av: window._av.slice(-1)[0] || '' })); await q.context().close(); return r; };
  const tpc3 = await teto(1280, 860), tcel3 = await teto(390, 844);
  conf(tpc3.n === 10 && /Já há 10 abas/.test(tpc3.av), 'PC: no máximo 10 abas do Vértice, com o aviso (' + tpc3.n + ' · ' + tpc3.av + ')');
  conf(tcel3.n === 6 && /Já há 6 abas/.test(tcel3.av), 'celular: no máximo 6 abas do Vértice, com o aviso (' + tcel3.n + ' · ' + tcel3.av + ')');

  console.log('— 4 · backup leva os documentos do Vértice (desde a v0.6.48)');
  p = await abre(b, base, 1280, 860);
  const bk = await p.evaluate(async () => { const C = Data.col.bind(Data);
    await C('vtd_arquivos').set('vt1', { v: 1, id: 'vt1', versao: 2, versaoPartes: 2, partes: 1, partesDe: 'u1', pasta: 'Formulários', ficha: { nome: 'Planilha (exemplo)' } });
    await C('vtd_partes').set('vt1_2_u1_0', { b64: 'YWJj', n: 0 }); await C('vtd_partes').set('vt1_1_u1_0', { b64: 'dmVsaG8=', n: 0 }); /* a versão antiga não vai */
    const r = await bkLer(false); return { arq: (r.cols.vtd_arquivos || []).length, partes: (r.cols.vtd_partes || []).map(x => x.id), falhas: Object.keys(r.falhas) }; });
  conf(bk.arq >= 1 && JSON.stringify(bk.partes) === '["vt1_2_u1_0"]' && bk.falhas.indexOf('vtd_partes') < 0, 'o backup leva vtd_arquivos e só os pedaços da versão atual de vtd_partes (' + JSON.stringify(bk) + ')');

  console.log('— 6 · pedido de várias folhas sai quando o laudo chega');
  await p.evaluate(async () => { const C = Data.col.bind(Data), h = hojeISO();
    await C('sv2_coletas').set('c1', { tipo: 'SOLO', data: h, talhao: 'T01', enviado: true, envio: h, lab: 'LAB TESTE', situacao: 'ativa', laudo: false });
    await C('sv2_coletas').set('c2', { tipo: 'SOLO', data: h, talhao: 'T02', enviado: true, envio: h, lab: 'LAB TESTE', situacao: 'ativa', laudo: false });
    await C('sv2_coletas').set('c3', { tipo: 'SOLO', data: h, talhao: 'T03', enviado: true, envio: h, lab: 'LAB OUTRO', situacao: 'ativa', laudo: false });
    await C('sv2_aguacol').set('g1', { data: h, hora: '08:00', pontoNome: 'BR 01', analiseNome: 'Microbiologia', lab: 'LAB AGUA', envio: h, resultado: 'PENDENTE', situacao: 'ativa', qtd: 1 }); });
  await vai(p, '#/coletas/envio', 1500);
  const kc = await p.evaluate(() => coLoteK(S.coletas.find(c => c.id === 'c1'))), ko = await p.evaluate(() => coLoteK(S.coletas.find(c => c.id === 'c3'))), ka = await p.evaluate(() => arLoteK(S.aguacol.find(c => c.id === 'g1')));
  await p.evaluate(([kc, ko, ka]) => { const agora = nowISO(), velho = new Date(Date.now() - 31 * 864e5).toISOString();
    localStorage.setItem('efcwork-dr-pedidos', JSON.stringify({ p_campo: { k: kc, item: 'x', nome: 'Ficha (exemplo)', em: agora }, p_outro: { k: ko, item: 'x', nome: 'Ficha (exemplo)', em: agora }, p_agua: { k: ka, item: 'x', nome: 'Cadeia (exemplo)', em: agora }, p_velho: { k: ko, item: 'x', nome: 'Ficha (exemplo)', em: velho } })); }, [kc, ko, ka]);
  const ped = () => p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('efcwork-dr-pedidos') || '{}')).sort().join(','));
  await p.evaluate(async () => { await Data.col('sv2_coletas').update('c1', { laudo: true, laudoEm: nowISO(), laudoPor: 'Joana Silva' }); }); await esp(p, 900);
  conf(/p_campo/.test(await ped()), 'com só uma das duas amostras com laudo, o pedido continua guardado (' + await ped() + ')');
  await p.evaluate(async () => { await Data.col('sv2_coletas').update('c2', { laudo: true, laudoEm: nowISO(), laudoPor: 'Joana Silva' }); }); await esp(p, 900);
  const d1 = await ped();
  conf(!/p_campo/.test(d1) && /p_outro/.test(d1), 'laudo de todas as amostras da remessa: o pedido dela sai; o da outra remessa fica (' + d1 + ')');
  conf(!/p_velho/.test(d1), 'o pedido de mais de 30 dias sai, como antes');
  conf(/p_agua/.test(d1), 'remessa de água ainda sem resultado: o pedido fica');
  await p.evaluate(async () => { await Data.col('sv2_aguacol').update('g1', { resultado: 'CONFORME', laudoEm: hojeISO() }); }); await esp(p, 900);
  conf(!/p_agua/.test(await ped()), 'resultado da água registrado: o pedido da remessa de água sai (' + await ped() + ')');

  console.log('— erros de JavaScript'); conf(!p._er.length, 'nenhum erro (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
