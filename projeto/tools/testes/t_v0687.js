/* EFCwork v0.6.87 · Resumo do envio por cima do Vértice (decisão do Elias de 06/12; protótipo dele "teste-painel-resumo-do-envio.html"):
   o papel do laboratório abre no Vértice para preencher À MÃO, a janelinha fica por cima (uma página por análise, cada dado com o seu botão
   de copiar), o kit não pergunta mais "Como preencher" e não manda dados; Nº do frasco na coleta de água. Modelo de TESTE com marca d'água.
   Uso: python3 tools/montar.py && NODE_PATH=$(npm root -g) node tools/testes/t_v0687.js   (EFC_DIST=<pasta> testa outro app; CEL=1 celular; TELAS=<pasta> fotos) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), VD = path.resolve(process.env.VERTICE_DIR || path.resolve(RAIZ, '..', 'vertice'));
const DIST = process.env.EFC_DIST ? path.resolve(process.env.EFC_DIST) : path.join(RAIZ, 'dist'), CEL = !!process.env.CEL, T = process.env.TELAS || '';
const MODELO = path.join(RAIZ, 'tools/visual/v0681/amostras/teste-duas-abas.xlsx'); /* modelo de TESTE (grade com o nome do campo + marca d'água) */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/vertice/') ? path.join(VD, u.slice(17)) : u.startsWith('/efcwork/') ? path.join(DIST, u.slice(9)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
const foto = async (p, nome) => { if (T) { fs.mkdirSync(T, { recursive: true }); await esp(p, 300); await p.screenshot({ path: path.join(T, nome + (CEL ? '-cel' : '') + '.png') }); } };
(async () => {
  await new Promise(ok2 => srv.listen(0, ok2)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  const vp = CEL ? { width: 390, height: 844 } : { width: 1280, height: 860 };
  const ctx = await b.newContext({ viewport: vp, hasTouch: CEL, isMobile: CEL, deviceScaleFactor: CEL ? 2 : 1, timezoneId: 'America/Fortaleza', serviceWorkers: 'block', permissions: ['clipboard-read', 'clipboard-write'] });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  const p = await ctx.newPage(); p._er = [];
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/gstatic|fonts|net::ERR|Failed to load resource|favicon/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 800);
  const K = await p.evaluate(async () => {
    const C = Data.col.bind(Data), h = hojeISO(), d = n => addDias(h, n), env = d(-1), lab = 'Laboratório de teste A';
    await C('sv2_cfg').set('coletas', { labs: [lab, 'Laboratório de água (teste)'], fazendas: [{ prefixo: 'RU', nome: 'Fazenda (teste)', unidade: 'matriz' }] });
    const Tl = (id, o) => C('sv2_talhoes').set(id, Object.assign({ pivo: 'Pivô 2', cultura: 'MAMÃO', variedade: 'FORMOSA', ativo: true, hectares: 4 }, o));
    await Tl('t1', { codigo: 'RU11FOR24' }); await Tl('t2', { codigo: 'RU12FOR24' }); await Tl('t3', { codigo: 'RU13FOR24' });
    const Kc = (id, o) => C('sv2_coletas').set(id, Object.assign({ situacao: 'ativa', analiseNome: 'SOLO COMPLETO', lab: lab, coletor: 'Coletor de teste', enviado: true, envio: env, criadoEm: nowISO(), criadoPor: S.user.id }, o));
    await Kc('s1', { tipo: 'SOLO', data: d(-2), hora: '08:15', talhao: 'RU11FOR24', prof: '0-20' }); await Kc('s2', { tipo: 'SOLO', data: d(-2), hora: '08:15', talhao: 'RU12FOR24', prof: '0-20' });
    await Kc('s3', { tipo: 'SOLO', data: d(-2), hora: '08:15', talhao: 'RU13FOR24', prof: '20-40' });
    await Kc('f1', { tipo: 'FOLHA', data: d(-3), hora: '07:30', talhao: 'RU11FOR24', analiseNome: 'FOLIAR' }); await Kc('f2', { tipo: 'FOLHA', data: d(-3), hora: '07:30', talhao: 'RU12FOR24', analiseNome: 'FOLIAR' });
    await C('sv2_analises').set('anA', { tipo: 'AGUA', nome: 'MICROBIOLÓGICA', sigla: 'MIC', lab: 'Laboratório de água (teste)', valor: 85, rev: 0, ativo: true });
    const A = (id, o) => C('sv2_aguacol').set(id, Object.assign({ analiseId: 'anA', analiseNome: 'MICROBIOLÓGICA', qtd: 1, coletor: 'Coletor de teste', lab: 'Laboratório de água (teste)', envio: env, os: '', resultado: 'PENDENTE', obs: '', situacao: 'ativa', valor: 85, data: d(-1), criadoEm: nowISO(), criadoPor: S.user.id, criadoPorNome: S.user.nome, tipoColeta: 'avulsa', bebIds: [] }, o));
    await A('a1', { pontoRef: 'x1', pontoNome: 'Poço 01 · torneira', hora: '09:40', frasco: '12' }); await A('a2', { pontoRef: 'x2', pontoNome: 'Reservatório · saída', hora: '10:05', frasco: '13' }); await A('a3', { pontoRef: 'x3', pontoNome: 'Bebedouro do packing', hora: '10:30', frasco: '14' });
    return { solo: env + '|' + lab, agua: 'agua:' + env + '|Laboratório de água (teste)' };
  });
  await esp(p, 700);
  const tem = await p.evaluate(() => typeof rsAbrir === 'function');
  console.log('Resumo do envio (' + (CEL ? 'celular' : 'PC') + '):');
  conf(tem, 'existe a janelinha do Resumo do envio');

  /* o kit: sem "Como preencher", só os dados do rótulo, com "Ver o resumo do envio" */
  await p.evaluate(k => ktPapAbre([k]), K.solo); await esp(p, 700);
  const kit = await p.evaluate(() => ({ txt: document.querySelector('#gv').textContent, campos: [...document.querySelectorAll('#gv .fm-r')].map(x => x.textContent.trim()), rs: !!document.querySelector('#gv [data-act="kt-rs"]') }));
  conf(!/Como preencher/.test(kit.txt), 'o kit não pergunta mais "Como preencher"');
  conf(/Dados do rótulo/.test(kit.txt) && !kit.campos.some(c => /^(Análise|Pontos|Observação)/.test(c)), 'o kit pede só os dados do rótulo (sem Análise, Pontos e Observação)');
  conf(kit.rs, 'o kit tem "Ver o resumo do envio"');
  await foto(p, 'v0687-kit');
  if (!tem) { await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(1); } /* a versão antiga para aqui (foto do kit de antes) */
  await p.click('#gv [data-act="kt-rs"]'); await esp(p, 500);
  conf(!!(await p.$('#rv')), 'o botão abre a janelinha');
  await p.evaluate(() => { if (S.rs) rsFechar(); if (S.fm) lcFim(); if (S.gv) gvFecharSo(); }); await esp(p, 700);

  /* o papel do laboratório abre no Vértice (modo documento) e a janelinha fica por cima, sem preencher nada */
  const buf = fs.readFileSync(MODELO).toString('base64');
  await p.evaluate(a => { const u = Uint8Array.from(atob(a), c => c.charCodeAt(0)); window.ipArquivo = async () => u.buffer; }, buf); /* o arquivo do Cwork vem do armazenamento; aqui, o modelo de teste */
  const caixa0 = await p.evaluate(async () => (await EFDPonte.esperando('docs')).filter(i => i.tipo === 'resumo' || i.tipo === 'pedido').length);
  await p.evaluate(k => ktSaiUm(k, { id: 'kp1', nome: 'Ficha de teste do laboratório', papel: 'doc', copias: 1, d: { id: 'dteste687', nome: 'Ficha de teste do laboratório', rev: 1, status: 'vigente', orig: { formato: 'xlsx', nomeArquivo: 'FICHA DE TESTE.xlsx' } } }, { amostras: '5', caixas: '1', unid: 'matriz' }), K.solo);
  let fr = null; for (let i = 0; i < 60 && !fr; i++) { await esp(p, 250); fr = p.frames().find(f => /\/efcwork\/vertice\/.*#\/documento\/dteste687/.test(f.url())) || null; }
  await esp(p, 2500);
  const caixa = await p.evaluate(async () => (await EFDPonte.esperando('docs')).filter(i => i.tipo === 'resumo' || i.tipo === 'pedido').length);
  conf(!!fr, 'o papel abre no Vértice, no modo documento (para escrever à mão)');
  conf(caixa === caixa0, 'o Cwork não manda dados para preencher (nem "resumo" nem "pedido" na caixa de troca)');
  const pos = await p.evaluate(() => { const e = document.querySelector('#rv'); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + 20, t = document.elementFromPoint(x, y);
    return { z: Number(getComputedStyle(e).zIndex), fr: Number(getComputedStyle(document.querySelector('.jn-fr')).zIndex), topo: !!(t && t.closest('#rv')), dentro: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; });
  conf(pos && pos.z > pos.fr && pos.topo, 'a janelinha fica por cima da janela do Vértice');
  conf(pos && pos.dentro, 'a janelinha cabe inteira na tela');
  conf(await p.evaluate(() => (S.drDocs || []).some(x => x.tipo === 'aberto' && x.docId === 'dteste687')), 'a remessa anota "Aberto no Vértice"');
  await foto(p, 'v0687-vertice-com-resumo');

  /* páginas por análise, cada dado com o seu botão de copiar */
  const pg = await p.evaluate(() => { const e = document.querySelector('#rv'); return { abas: [...e.querySelectorAll('.rv-aba')].map(x => x.textContent.trim()), txt: e.textContent,
    semBotao: [...e.querySelectorAll('.rv-d,.rv-ch')].filter(d => !d.querySelector('.rv-c')).length, dados: e.querySelectorAll('.rv-pag')[0].querySelectorAll('.rv-c').length }; });
  conf(pg.abas.length === 2 && /SOLO COMPLETO/.test(pg.abas.join()) && /FOLIAR/.test(pg.abas.join()), 'uma página por análise (Solo · SOLO COMPLETO e Folha · FOLIAR)');
  conf(/3 amostras/.test(pg.txt) && /5 amostras/.test(pg.txt), 'quantidade da análise (3) e total da remessa (5)');
  conf(pg.semBotao === 0 && pg.dados >= 8, 'cada dado tem o seu botão de copiar (' + pg.dados + ' na 1ª página)');
  conf(!/\bO\.S\b|\bOS\b/.test(pg.txt), 'sem O.S (ela só existe depois que o laboratório recebe)');
  await p.click('#rv .rv-pag:first-child .rv-d:has(.rv-l:text("Análise")) .rv-c'); await esp(p, 300);
  const cp1 = await p.evaluate(async () => ({ v: await navigator.clipboard.readText().catch(() => ''), ok: !!document.querySelector('#rv .rv-c.rv-ok') }));
  conf(cp1.v === 'SOLO COMPLETO' && cp1.ok, 'o botão copia só aquele dado ("SOLO COMPLETO") e mostra o visto');
  await foto(p, 'v0687-copiado');
  await p.click('#rv .rv-pag:first-child .rv-id .rv-v >> nth=1'); await esp(p, 300);
  conf((await p.evaluate(() => navigator.clipboard.readText().catch(() => ''))) === 'RU12FOR24', 'tocar no valor também copia (a 2ª amostra: RU12FOR24)');
  /* trocar de página: seta e passar o dedo */
  await p.click('#rv [data-act="rv-prox"]'); await esp(p, 400);
  await foto(p, 'v0687-folha');
  conf(await p.evaluate(() => S.rs.i === 1 && /FOLIAR/.test(document.querySelector('#rv .rv-aba[aria-pressed="true"]').textContent)), 'a seta passa para a próxima análise');
  const c = await (await p.$('#rv .rv-corpo')).boundingBox();
  await p.mouse.move(c.x + c.width * .3, c.y + 60); await p.mouse.down(); await p.mouse.move(c.x + c.width * .85, c.y + 64, { steps: 8 }); await p.mouse.up(); await esp(p, 450);
  conf(await p.evaluate(() => S.rs.i === 0), 'passar o dedo para o lado volta para a análise anterior');
  /* arrastar pelo cabeçalho; recolher */
  const h0 = await (await p.$('#rv .rv-cab .rv-t')).boundingBox(), r0 = await p.evaluate(() => { const r = document.querySelector('#rv').getBoundingClientRect(); return { l: r.left, t: r.top }; });
  await p.mouse.move(h0.x + 20, h0.y + 8); await p.mouse.down(); await p.mouse.move(h0.x - 160, h0.y - 200, { steps: 8 }); await p.mouse.up(); await esp(p, 300); /* no celular ela ocupa a largura: só sobe */
  const r1 = await p.evaluate(() => { const r = document.querySelector('#rv').getBoundingClientRect(); return { l: r.left, t: r.top, g: !!localStorage.getItem('efcwork-rv-pos') }; });
  conf((Math.abs(r1.l - r0.l) > 30 || Math.abs(r1.t - r0.t) > 30) && r1.g, 'arrasta pelo cabeçalho e o lugar fica guardado neste aparelho');
  await p.click('#rv [data-act="rv-rec"]'); await esp(p, 300);
  conf(await p.evaluate(() => document.querySelector('#rv').classList.contains('rv-recolhido') && document.querySelector('#rv .rv-corpo').offsetParent === null), 'o "−" recolhe a janelinha (fica só o cabeçalho)');
  await foto(p, 'v0687-recolhida');
  await p.click('#rv [data-act="rv-rec"]'); await esp(p, 300);
  /* imprimir: a janelinha não sai no papel */
  await p.emulateMedia({ media: 'print' }); conf(await p.evaluate(() => getComputedStyle(document.querySelector('#rv')).display === 'none'), 'a janelinha não sai na impressão'); await p.emulateMedia({ media: 'screen' });
  /* Esc (camada): fecha */
  await esp(p, 600); await p.evaluate(() => document.body.focus()); await p.keyboard.press('Escape'); await esp(p, 500);
  conf(!(await p.$('#rv')), 'Esc fecha a janelinha (uma camada)');

  /* água: frascos com número, data e hora */
  console.log('Água e Nº do frasco:');
  await p.evaluate(() => { if (S.jnAtiva !== 'efcwork') jnIr('efcwork'); }); await esp(p, 400);
  await p.evaluate(k => rsAbrir(k), K.agua); await esp(p, 500);
  const ag = await p.evaluate(() => document.querySelector('#rv').textContent);
  conf(/3 frascos/.test(ag) && /Frasco\s*12/.test(ag) && /09:40/.test(ag), 'a remessa de água mostra 3 frascos, o Nº de cada um e a hora');
  await foto(p, 'v0687-agua');
  await p.evaluate(() => rsFechar()); await esp(p, 600);
  /* lançar: o Nº do frasco segue a ordem */
  await p.evaluate(() => { location.hash = '#/coletas/agua'; }); await esp(p, 500);
  await p.evaluate(() => lcAbrir(agNovoEstado('avulsa'))); await esp(p, 500);
  conf(await p.evaluate(() => [...document.querySelectorAll('#gv .fm-r')].some(x => /Nº do frasco/.test(x.textContent))), 'Nova coleta de água tem o campo "Nº do frasco"');
  await foto(p, 'v0687-nova-agua');
  await p.evaluate(() => { Object.assign(S.fm, { pv: 'outro', outro: 'Poço 03', qtd: '2', frasco: '20', an: 'anA' }); }); await p.evaluate(() => agNovaOk()); await esp(p, 900);
  const nv = await p.evaluate(() => (S.aguacol.find(c => c.pontoNome === 'Poço 03') || {}).frasco);
  conf(nv === '20–21', 'com 2 amostras por ponto, o frasco fica "20–21" (' + nv + ')');
  /* corrigir depois */
  const idA = await p.evaluate(() => (S.aguacol.find(c => c.id === 'a1') || {}).id);
  await p.evaluate(id => agAbre(id), idA); await esp(p, 600);
  conf(!!(await p.$('#gv [data-act="ag-frasco"]')), 'a coleta lançada tem o lápis "Nº do frasco"');
  await p.click('#gv [data-act="ag-frasco"]'); await esp(p, 400); await p.fill('#gv [data-fm="frasco"]', '15'); await p.click('#gv [data-act="ag-frasco-ok"]'); await esp(p, 700);
  conf(await p.evaluate(() => (S.aguacol.find(c => c.id === 'a1') || {}).frasco === '15'), 'corrige o Nº do frasco depois de lançada');
  conf(!p._er.length, 'sem erros no console' + (p._er.length ? ': ' + p._er.slice(0, 3).join(' | ') : ''));
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
