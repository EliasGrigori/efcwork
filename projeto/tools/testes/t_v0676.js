/* Cwork v0.6.76 · (1) na troca de código, perguntar sempre o que acontece com o que já foi coletado (decisão do Elias, 04/12):
   "fica no código antigo" = amostras já coletadas, laudos e rateios ficam no antigo; o programado vai para o novo; a ficha do talhão
   conta as antigas junto; o aviso de sobra não acusa essas. (2) número da fazenda sugerido pela letra (RU = 18), sem texto, repetido
   permitido. Dados inventados. Na v0.6.75 tem de falhar. Uso: CW_DIST=<dist> NODE_PATH=$(npm root -g) node t_v0676.js (PC=1, FOTOS=) */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), http = require('http');
const RAIZ = path.resolve(__dirname, '..', '..'), DIST = path.resolve(process.env.CW_DIST || path.join(RAIZ, 'dist'));
const FOTOS = process.env.FOTOS || '', PC = !!process.env.PC;
const MON = path.resolve(process.env.MON_DIR || path.join(RAIZ, '..', 'monitoramento'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0].split('#')[0]);
  let f = u.startsWith('/efcwork/monitoramento') ? path.join(MON, u.slice(22)) : u.startsWith('/efcwork') ? path.join(DIST, u.slice(8)) : '';
  if (f && (f.endsWith(path.sep) || (fs.existsSync(f) && fs.statSync(f).isDirectory()))) f = path.join(f, 'index.html');
  if (!f || !fs.existsSync(f)) { r.writeHead(404); return r.end('nada'); }
  r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
let ok = 0, falhas = 0; const conf = (c, m) => { if (c) { ok++; console.log('  ok  ' + m); } else { falhas++; console.log('  FALHA  ' + m); } };
const esp = (p, ms) => p.waitForTimeout(ms || 350);
let PG = null; /* FOTOS=<pasta>: guarda claro e escuro */
const foto = async n => { if (!FOTOS) return; for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
const A = 'TX01TAI24', N = 'TX05TAI24';
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://localhost:' + srv.address().port;
  const b = await chromium.launch();
  const ctx = await b.newContext(Object.assign({ timezoneId: 'America/Fortaleza', serviceWorkers: 'block' }, PC ? { viewport: { width: 1280, height: 800 } } : { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }));
  const p = await ctx.newPage(); p._er = []; PG = p;
  p.on('pageerror', e => p._er.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|audit/.test(m.text())) p._er.push(m.text()); });
  await p.route(/gstatic|fonts\.g|arcgis|openstreetmap|tile/, r => r.abort());
  await p.goto(base + '/efcwork/?demo=1'); await esp(p, 500);
  await p.fill('#en-nome', 'Joana Silva'); await p.fill('#en-login', 'joana.silva'); await p.fill('#en-senha', 'senha1234'); await p.fill('#en-senha2', 'senha1234');
  await p.click('[data-form="en-primeiro"] button[type=submit]'); await esp(p, 900);
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(7[6-9]|[89]\d|\d{3})$/.test(v), 'versão 0.6.76 ou mais nova (' + v + ')');
  await p.evaluate(async ([A]) => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], labModelo: { 'LAB TESTE': 'completa' }, fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }, { prefixo: 'UY', nome: 'Fazenda Sem Numero', unidade: 'matriz' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }, { nome: 'FRUTA VERDE', gera: ['FRUTA'] }] });
    await D('sv2_talhoes', 'T1', { codigo: A, ativo: true, hectares: 3, cultura: 'MAMÃO', variedade: 'TAINUNG', pivo: 'Pivô Teste' });
    await D('sv2_analises', 'an1', { tipo: 'SOLO', nome: 'COMPLETA', sigla: 'C', lab: 'LAB TESTE', valor: 100, ativo: true });
    const col = (id, o) => D('sv2_coletas', id, Object.assign({ situacao: 'ativa', data: '2026-11-10', semana: 46, lab: 'LAB TESTE', analiseId: 'an1', analiseNome: 'COMPLETA', valor: 100, criadoEm: '2026-11-10T09:00:00Z', historico: [] }, o));
    await col('c1', { tipo: 'SOLO', talhao: A, envio: '2026-11-11', enviado: true, os: '123', laudo: true });
    await col('f1', { tipo: 'FRUTA', talhao: A, identificacao: 'MAMÃO TX01 C', rastreabilidade: '202611100701' });
    await col('s2', { tipo: 'SOLO', talhao: A, progId: 'p3', data: '2026-11-20', criadoEm: '2026-11-20T09:00:00Z' });
    await D('sv2_prog', 'p1', { tipo: 'SOLO', talhao: A, data: '2026-12-10', situacao: 'ativa' });
    await D('sv2_prog', 'p3', { tipo: 'SOLO', talhao: A, data: '2026-11-20', situacao: 'ativa' });
    await D('sv2_rodizio', 'r1', { nome: 'Solo 2026', tipo: 'SOLO', freq: 'S', ano: '2026', ativo: true, areas: [A], progs: { '2026-S2': { [A]: { data: '2026-12-12', coletor: 'ANA' } } } });
  }, [A]);
  await esp(p, 400); await p.evaluate(() => { ir('coletas', 'cadastros'); }); await esp(p, 700);
  const le = (c, id) => p.evaluate(([c, id]) => Data.col(c).get(id), [c, id]);
  const abre = async id => { await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } S.fm = null; }); await p.evaluate(id => ccAbre('talhoes', id), id); await esp(p, 450); };
  const msg = () => p.evaluate(() => (document.querySelector('#gv .fm-msg') || {}).textContent || '');
  const clica = async s => { await p.evaluate(() => { const t = document.querySelector('#sn-toast'); if (t) t.remove(); }); await p.click(s); await esp(p, 500); };
  const escolhe = async (dd, v) => { await clica('#gv [data-dd="' + dd + '"] .dd-b'); await clica('#gv [data-dd="' + dd + '"] li[data-v="' + v + '"]'); };
  const texto = () => p.evaluate(() => (document.querySelector('#gv') || {}).innerText || '');

  /* 1. a pergunta */
  await abre('T1'); await clica('#gv [data-act="cc-editar"]'); await clica('#gv [data-act="tc-abre"]');
  const dd = await p.$('#gv [data-dd="tc:modo"]'); conf(!!dd, 'o formulário de troca pergunta "O que já foi coletado"');
  if (!dd) { await b.close(); srv.close(); console.log('\n' + (falhas + 1) + ' FALHA(S) (sem a pergunta, o resto não roda)'); process.exit(1); }
  conf(/Escolha/.test(await p.evaluate(() => document.querySelector('#gv [data-dd="tc:modo"] .dd-b').textContent)), 'começa sem resposta (pergunta sempre)');
  const lin = await p.evaluate(() => ['[data-fm="motivo"]', '[data-dd="tc:modo"] .dd-b'].map(s => { const r = document.querySelector('#gv ' + s).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.width)]; }));
  conf(lin[0][0] === lin[1][0] && lin[0][1] === lin[1][1] && (PC || lin[0][2] === lin[1][2]), 'Motivo e a pergunta lado a lado, mesma linha, altura e largura (' + JSON.stringify(lin) + ')');
  await p.fill('#gv [data-fm="novo"]', N); await p.fill('#gv [data-fm="motivo"]', 'código digitado errado'); await esp(p, 300);
  await clica('#gv [data-act="tc-ver"]');
  conf(/Escolha o que acontece com o que já foi coletado/.test(await msg()) && !(await p.$('#tc-res')), 'sem a resposta, não confere (' + await msg() + ')');
  await escolhe('tc:modo', 'frente'); await clica('#gv [data-act="tc-ver"]');
  const res = await texto();
  conf(/Amostras\s*0/.test(res) && /Programações\s*1/.test(res), 'só daqui para frente: nenhuma amostra e só a programação que falta coletar mudam');
  conf(/Ficam no código antigo: 3 amostras e 1 programação já coletada/.test(res), 'diz o que fica no código antigo');
  conf(!/imprima de novo/.test(res), 'sem aviso de reimprimir etiqueta (nenhuma amostra muda)');
  await foto('/1-frente');
  /* trocar a resposta depois de conferir obriga a conferir de novo */
  await escolhe('tc:modo', 'tudo'); conf(!(await p.$('#tc-res')) && !!(await p.$('#gv [data-act="tc-ver"]')), 'mudou a resposta: confere de novo');
  await clica('#gv [data-act="tc-ver"]'); conf(/Amostras\s*3/.test(await texto()), 'tudo para o novo: as 3 amostras mudam');
  await escolhe('tc:modo', 'frente'); await clica('#gv [data-act="tc-ver"]'); await clica('#gv [data-act="tc-ok"]'); await esp(p, 900);

  /* 2. o que ficou e o que mudou */
  const [c1, f1, s2, p1, p3, r1, t1] = await Promise.all([le('sv2_coletas', 'c1'), le('sv2_coletas', 'f1'), le('sv2_coletas', 's2'), le('sv2_prog', 'p1'), le('sv2_prog', 'p3'), le('sv2_rodizio', 'r1'), le('sv2_talhoes', 'T1')]);
  conf(c1.talhao === A && f1.talhao === A && s2.talhao === A && !f1.talhaoAntes, 'as amostras já coletadas ficaram no código antigo');
  conf(f1.identificacao === 'MAMÃO TX01 C' && f1.rastreabilidade === '202611100701' && !(f1.historico || []).length, 'a etiqueta da fruta não mudou');
  conf(p1.talhao === N && p1.talhaoAntes === A && p3.talhao === A, 'a programação que falta vai para o novo; a já coletada fica');
  conf(r1.areas.indexOf(N) >= 0 && r1.areas.indexOf(A) < 0 && r1.progs['2026-S2'][N] && !r1.progs['2026-S2'][A], 'o plano de coleta vai para o novo');
  const ant = (t1.codigosAntes || []).slice(-1)[0] || {};
  conf(t1.codigo === N && ant.cod === A && ant.fica === true && !t1.trocaPendente, 'o talhão guarda que o código antigo ficou com o passado (' + JSON.stringify(ant) + ')');
  await esp(p, 600);

  /* 3. a ficha do talhão e as contas */
  await abre('T1'); const fi = await texto();
  conf(/Amostras\s*3 carregadas \(3 com o código TX01TAI24\)/.test(fi), 'a ficha conta as amostras antigas junto, com o código antigo');
  conf(!/Há registros com o código antigo/.test(fi), 'o aviso de registros com código antigo não acusa as que ficaram');
  conf(/TX01TAI24 \(até \d\d\/\d\d\/\d{4}; o já coletado ficou nele\)/.test(fi), '"Código anterior" diz que o já coletado ficou nele');
  await foto('/2-ficha');
  const contas = await p.evaluate(([A, N]) => { const r = S.rodizios.find(x => x.id === 'r1'); return { t: (pgTalhao(A) || {}).id, mesmo: tcMesmo(A, N), outro: tcMesmo(A, 'TX99TAI24'), rz: rzColetasDe(r, { k: 'x', ini: '2026-11-01', fim: '2026-11-30' }, N).map(c => c.id).sort().join(',') }; }, [A, N]);
  conf(contas.t === 'T1' && contas.mesmo && !contas.outro, 'o código antigo continua achando o talhão (rateio, etiqueta, plano) (' + JSON.stringify(contas) + ')');
  conf(contas.rz === 'c1,s2', 'o plano conta as coletas antigas do talhão no período (' + contas.rz + ')');

  /* 4. registro que chega DEPOIS com o código antigo (aparelho sem internet): é sobra */
  await p.evaluate(A => Data.col('sv2_coletas').set('x9', { tipo: 'SOLO', talhao: A, situacao: 'ativa', data: '2027-01-05', criadoEm: '2027-01-05T09:00:00Z', lab: 'LAB TESTE', historico: [] }), A); await esp(p, 500);
  await abre('T1'); conf(/Há registros com o código antigo TX01TAI24/.test(await texto()), 'amostra criada depois da troca com o código antigo: avisa');
  await clica('#gv [data-act="tc-retoma"]'); await esp(p, 700);
  const cf = await p.evaluate(() => (document.querySelector('#cf') || document.body).innerText);
  conf(/1 amostra, 0 programações e 0 planos/.test(cf), 'levar para o novo: só a que chegou depois (' + (cf.match(/\d+ amostras?, \d+ programaç\S+ e \d+ planos?/) || [''])[0] + ')');
  await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Levar'); if (bt) bt.click(); }); await esp(p, 1200);
  const [x9, c1b] = await Promise.all([le('sv2_coletas', 'x9'), le('sv2_coletas', 'c1')]);
  conf(x9.talhao === N && c1b.talhao === A, 'a de depois foi para o novo; a antiga continua no antigo');

  /* revisores */
  const ori = await p.evaluate(() => pgOrigem(S.prog.find(x => x.id === 'p3')));
  conf(ori === 'Plano', 'revisor 2 · a programação já coletada que ficou no código antigo continua com origem "Plano" (' + ori + ')');
  await p.evaluate(A => Data.col('sv2_prog').set('p5', { tipo: 'SOLO', talhao: A, data: '2026-11-25', situacao: 'ativa', criadoEm: '2026-11-25T09:00:00Z' }), A); await esp(p, 500);
  await abre('T1'); conf(!/Há registros com o código antigo/.test(await texto()), 'revisor 3 · programação de antes da troca com o código antigo não vira sobra');
  await p.evaluate(() => Promise.all([Data.col('sv2_talhoes').set('T9', { codigo: 'TX08TAI24', ativo: true, hectares: 1, cultura: 'ACEROLA', trocaPendente: { de: 'TX07TAI24', em: '2026-11-01T10:00:00Z', modo: 'tudo' },
    codigosAntes: [{ cod: 'TX07TAI24', ate: '2026-10-01T10:00:00Z', fica: true }, { cod: 'TX08TAI24', ate: '2026-10-15T10:00:00Z', fica: true }, { cod: 'TX07TAI24', ate: '2026-11-01T10:00:00Z' }] }),
    Data.col('sv2_coletas').set('t7', { tipo: 'SOLO', talhao: 'TX07TAI24', situacao: 'ativa', data: '2026-09-10', criadoEm: '2026-09-10T09:00:00Z', historico: [] })])); await esp(p, 500);
  const r1x = await p.evaluate(() => tcLevanta('T9', 'TX07TAI24', 'TX08TAI24', 'terminar a troca', true).then(x => x.erro || (x.modo + ' ' + x.amostras.length)));
  conf(r1x === 'tudo 1', 'revisor 1 · terminar uma troca "tudo" num código que antes ficou com o passado: leva tudo (' + r1x + ')');

  /* 5. número da fazenda */
  await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } S.fm = null; S.ccVista = 'fazendas'; render(); }); await esp(p, 500);
  await p.evaluate(() => ccNovo()); await esp(p, 500);
  const num = () => p.evaluate(() => (document.querySelector('#gv [data-fm="numero"]') || {}).value);
  conf((await num()) === '', 'Nova fazenda: campo Número, vazio sem as letras');
  await p.fill('#gv [data-fm="prefixo"]', 'ru'); await esp(p, 200); conf((await num()) === '18', 'letras RU: sugere 18');
  await p.fill('#gv [data-fm="prefixo"]', 'JD'); await esp(p, 200); conf((await num()) === '10', 'letras JD: sugere 10');
  const ln = await p.evaluate(() => ['[data-fm="prefixo"]', '[data-fm="numero"]'].map(s => { const r = document.querySelector('#gv ' + s).getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.width)]; }));
  conf(ln[0][0] === ln[1][0] && ln[0][1] === ln[1][1] && (PC || ln[0][2] === ln[1][2]), 'Letras e Número lado a lado, mesma linha, altura e largura (' + JSON.stringify(ln) + ')');
  conf(!/alfabeto|letra no|posição/i.test(await texto()), 'sem texto explicando a sugestão');
  await foto('/3-fazenda');
  await p.fill('#gv [data-fm="numero"]', '5'); await p.fill('#gv [data-fm="prefixo"]', 'JE'); await esp(p, 200); conf((await num()) === '5', 'número mudado à mão não é trocado pela sugestão');
  await p.fill('#gv [data-fm="numero"]', 'x1'); await p.fill('#gv [data-fm="nome"]', 'Fazenda Nova Teste'); await clica('#gv [data-act="cc-ok"]');
  conf(/Número/.test(await msg()), 'número com letra: recusa (' + await msg() + ')');
  await p.fill('#gv [data-fm="numero"]', '7'); await clica('#gv [data-act="cc-ok"]'); await esp(p, 600);
  const fz = await p.evaluate(() => (S.cfgCol.fazendas || []).find(f => f.prefixo === 'JE'));
  conf(!!fz && fz.numero === '07', 'número repetido (7 já é da TX) é aceito, sem aviso, e grava com dois algarismos (' + JSON.stringify(fz && fz.numero) + ')');
  await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } S.fm = null; ccEditar('fazendas|UY'); }); await esp(p, 500);
  conf((await num()) === '21', 'fazenda antiga sem número: o Editar já sugere (U = 21)');
  await p.evaluate(() => { while (S.gv) { gvFecharSo(); break; } S.fm = null; ccEditar('fazendas|TX'); }); await esp(p, 500);
  conf((await num()) === '07', 'fazenda com número: mostra o dela');
  const rs = await p.evaluate(() => { S.cfgCol = Object.assign({}, S.cfgCol, { fazendas: [{ prefixo: 'QQ', nome: 'Sem número' }] }); return pgRastreio('2026-11-10', 'QQ01TAI24'); });
  conf(rs === '', 'fazenda sem número: a rastreabilidade fica vazia, nunca "undefined" (' + rs + ')');

  conf(!p._er.length, 'nenhum erro no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close(); console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})();
