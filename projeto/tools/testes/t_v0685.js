/* Cwork v0.6.85 · código do talhão totalmente livre (decisão do Elias, 05/12 09:13 e 09:16: "tudo livre"), só sem repetir.
   - cadastro e troca aceitam qualquer código (espaço, ponto, parênteses, barra, |, :, ~), não precisam do prefixo de uma fazenda;
   - repetir um código que já existe é recusado (sem ligar para maiúscula ou espaço a mais);
   - o número da fazenda só preenche o rastreio quando o código começa com o prefixo de uma fazenda; fora disso fica em branco;
   - o plano de coleta grava no lugar certo mesmo com ponto, barra ou ~ no código (caminho em pedaços);
   - ids da tela que juntam o código com | ou ~ continuam abrindo o registro certo.
   Dados inventados. Na v0.6.84 tem de falhar. Uso: CW_DIST=<dist> NODE_PATH=$(npm root -g) node t_v0685.js (PC=1, FOTOS=<pasta>/) */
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
let PG = null;
const foto = async n => { if (!FOTOS) return; for (const t of ['claro', 'escuro']) { await PG.evaluate(t => document.documentElement.setAttribute('data-tema', t), t); await PG.waitForTimeout(500); await PG.screenshot({ path: FOTOS + n + '-' + t + '.png' }); } await PG.evaluate(() => document.documentElement.setAttribute('data-tema', 'claro')); };
const A = 'TX01TAI24', ELIAS = 'JD0823522 (1.0)', PONTO = 'TX03 (0.1)', LIVRE = 'ÁREA VELHA 3.1', SINAIS = 'LOTE/7|A:B~1';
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
  const v = await p.evaluate(() => VERSAO); conf(/^0\.6\.(8[5-9]|9\d|\d{3})$/.test(v), 'versão 0.6.85 ou mais nova (' + v + ')');
  await p.evaluate(async ([A]) => {
    const D = (c, id, o) => Data.col(c).set(id, o);
    await D('sv2_cfg', 'coletas', { labs: ['LAB TESTE'], labModelo: { 'LAB TESTE': 'completa' }, fazendas: [{ prefixo: 'TX', nome: 'Fazenda Teste', unidade: 'matriz', numero: '07' }, { prefixo: 'JD', nome: 'Fazenda Jardim Teste', unidade: 'matriz', numero: '10' }], tipos: [{ nome: 'SOLO', gera: ['SOLO'] }, { nome: 'FRUTA VERDE', gera: ['FRUTA'] }] });
    await D('sv2_talhoes', 'T1', { codigo: A, ativo: true, hectares: 3, cultura: 'MAMÃO', variedade: 'TAINUNG', pivo: 'Pivô Teste' });
    await D('sv2_prog', 'p1', { tipo: 'SOLO', talhao: A, data: '2026-12-20', situacao: 'ativa' });
    await D('sv2_rodizio', 'r1', { nome: 'Solo 2026', tipo: 'SOLO', freq: 'S', ano: '2026', ativo: true, areas: [A], progs: { '2026-S2': { [A]: { data: '2026-12-12', coletor: 'ANA' } } } });
  }, [A]);
  await esp(p, 400); await p.evaluate(() => { ir('coletas', 'cadastros'); }); await esp(p, 700);
  const le = (c, id) => p.evaluate(([c, id]) => Data.col(c).get(id), [c, id]);
  const msg = () => p.evaluate(() => (document.querySelector('#gv .fm-msg') || {}).textContent || '');
  const clica = async s => { await p.evaluate(() => { const t = document.querySelector('#sn-toast'); if (t) t.remove(); }); await p.click(s); await esp(p, 500); };
  const escolhe = async (dd, v) => { await clica('#gv [data-dd="' + dd + '"] .dd-b'); await clica('#gv [data-dd="' + dd + '"] li[data-v="' + v + '"]'); };
  const texto = () => p.evaluate(() => (document.querySelector('#gv') || {}).innerText || '');
  const fecha = () => p.evaluate(() => { S.fm = null; if (S.gv) gvFecharSo(); });
  const tal = cod => p.evaluate(cod => (S.talhoes || []).find(t => t.codigo === cod) || null, cod);
  const novo = async (cod, ha) => { await fecha(); await p.evaluate(() => { S.ccVista = 'talhoes'; ccNovo(); }); await esp(p, 500); await p.fill('#gv [data-fm="codigo"]', cod); await p.fill('#gv [data-fm="hectares"]', ha || '2'); await esp(p, 1300); await clica('#gv [data-act="cc-ok"]'); await esp(p, 500); };

  /* 1. cadastro: código livre */
  await novo(PONTO); let t = await tal(PONTO);
  conf(!!t, 'Novo talhão aceita "' + PONTO + '" (ponto, espaço e parênteses) (' + (t ? 'gravou' : await msg()) + ')');
  await novo('área velha 3.1'); t = await tal(LIVRE);
  conf(!!t, 'Novo talhão aceita um código que não começa com o prefixo de nenhuma fazenda, guardado em maiúsculas: "' + LIVRE + '" (' + (t ? 'gravou' : await msg()) + ')');
  await novo(SINAIS); t = await tal(SINAIS);
  conf(!!t, 'Novo talhão aceita barra, |, : e ~: "' + SINAIS + '" (' + (t ? 'gravou' : await msg()) + ')');
  await novo('  tx03   (0.1) '); conf(/Já existe o talhão TX03 \(0\.1\)/.test(await msg()), 'repetir o código (minúscula e espaços a mais) é recusado (' + await msg() + ')');
  await novo('   '); conf(/Escreva o código/.test(await msg()), 'código vazio pede o código (' + await msg() + ')');
  await novo('__X__'); conf(/dois sublinhados/.test(await msg()), 'o único sinal recusado é o que o Firebase não guarda: começar e terminar com __ (' + await msg() + ')');
  await fecha();
  /* 2. detalhe e rastreio */
  const idL = (await tal(LIVRE) || {}).id; await p.evaluate(id => ccAbre('talhoes', id), idL); await esp(p, 450);
  const det = await texto(); conf(/Fazenda\s*O código não começa com o prefixo de uma fazenda/.test(det) && !/sem fazenda para o prefixo\s*$/m.test(det), 'detalhe do talhão livre diz, sem erro, que o código não começa com o prefixo de uma fazenda');
  await foto('/1-detalhe-livre'); await fecha();
  const pg = await p.evaluate(([P, L]) => ({ rp: pgRastreio('2026-12-05', P), rl: pgRastreio('2026-12-05', L), re: pgRastreio('2026-12-05', 'JD0823522 (1.0)'), cl: pgCodCurto(L), cs: pgCodCurto('AB12 X'), cp: pgCodCurto(P), id: pgIdentBase('LIVRE SEM CADASTRO 1', 'LAB TESTE', 'VERDE', 'MAMÃO') }), [PONTO, LIVRE]);
  conf(pg.rp === '202612050703', 'com o prefixo de uma fazenda, o rastreio é sugerido como hoje (' + pg.rp + ')');
  conf(pg.re === '202612051008', 'o código do Elias "JD0823522 (1.0)" sugere o rastreio da Fazenda Jardim (' + pg.re + ')');
  conf(pg.rl === '', 'sem o prefixo de uma fazenda, o rastreio fica em branco (' + JSON.stringify(pg.rl) + ')');
  conf(pg.cl === LIVRE && pg.cs === 'AB12' && pg.cp === 'TX03', 'código curto como antes (letras + 2 números do começo); código livre sem esse começo fica inteiro (' + [pg.cl, pg.cs, pg.cp].join(' / ') + ')');
  conf(pg.id === 'MAMÃO LIVRE SEM CADASTRO 1', 'identificação completa da fruta usa o código inteiro do talhão livre (' + pg.id + ')');
  const rot = await p.evaluate(() => pgRotulos(['JD0823522 (1.0)', 'JD0823522 (0.1)', 'TX0511']));
  conf(rot['JD0823522 (1.0)'] !== rot['JD0823522 (0.1)'] && rot.TX0511 === 'TX05', 'rótulos curtos do plano não ficam iguais para dois códigos parecidos (' + JSON.stringify(rot) + ')');

  /* 3. plano de coleta: grava no lugar certo com ponto, barra e ~ */
  await p.evaluate(async ([A, P, L, S2]) => { await Data.col('sv2_rodizio').update('r1', { areas: [A, P, L, S2] }); }, [A, PONTO, LIVRE, SINAIS]); await esp(p, 300);
  const prog = await p.evaluate(async ([P, L, S2]) => { const sel = {}; [P, L, S2].forEach(a => { sel[a] = true; }); lcAbrir({ k: 'ppprog', rid: 'r1', sel: sel, data: '2026-12-15', prazo: '', col: 'ANA', obs: '' }); await new Promise(r => setTimeout(r, 300)); await ppProgOk(); await new Promise(r => setTimeout(r, 500)); return (document.querySelector('#gv .fm-msg') || {}).textContent || ''; }, [PONTO, LIVRE, SINAIS]);
  let r1 = await le('sv2_rodizio', 'r1'); const g = (r1.progs || {})['2026-S2'] || {};
  conf(g[PONTO] && g[PONTO].data === '2026-12-15' && g[LIVRE] && g[SINAIS] && g[SINAIS].data === '2026-12-15', 'programar no plano grava cada área com o código inteiro como chave (' + (prog || Object.keys(g).join(', ')) + ')');
  conf(!g['TX03 (0'] && !Object.keys(g).some(k => typeof g[k] === 'object' && g[k] && g[k]['1)']), 'o ponto do código não partiu o caminho (nada gravado em "TX03 (0" › "1)")');
  /* recoleta liberada direto (Líder/Administrador) e liberação pendente aprovada */
  await p.evaluate(async P => { await ppRecGrava({ rid: 'r1', pk: '2026-S2', area: P, motivo: 'amostra perdida' }, null); }, PONTO);
  await p.evaluate(async S2 => { const r = await Data.col('sv2_rodizio').get('r1'); const lib = Object.assign({}, r.liberadas || {}); lib['2026-S2'] = Object.assign({}, lib['2026-S2'] || {}, { [S2]: { motivo: 'saco rasgado', por: 'BIA', porId: 'u-bia', porSup: false, ts: '2026-12-05T10:00:00Z' } }); await Data.col('sv2_rodizio').update('r1', { liberadas: lib }); }, SINAIS); await esp(p, 300);
  const dec = await p.evaluate(async S2 => ppLibDecide(ppLibK('r1', '2026-S2', S2), true), SINAIS); await esp(p, 300);
  r1 = await le('sv2_rodizio', 'r1'); const lb = (r1.liberadas || {})['2026-S2'] || {};
  conf(lb[PONTO] && lb[PONTO].motivo === 'amostra perdida', 'recoleta liberada grava na área com ponto no código');
  conf(dec === true && lb[SINAIS] && lb[SINAIS].aprovadoPor === 'Joana Silva' && lb[SINAIS].motivo === 'saco rasgado', 'aprovar a nova coleta de um código com | e ~ grava no pedido certo');
  /* pedido de recoleta esperando, com : no código: a tabela mostra o código inteiro */
  await p.evaluate(S2 => Data.col('sv2_aprov').set('ap1', { tipo: 'recoleta_plano', status: 'pendente', refTipo: 'rodizio', refId: 'r1:2026-S2:' + S2, titulo: 'Recoleta', descricao: 'Período · motivo x', solicitanteNome: 'BIA', criadoEm: '2026-12-05T10:00:00Z' }), SINAIS); await esp(p, 300);
  const tela = await p.evaluate(() => { try { S._ppAba = { r1: 'aj' }; const h = ppTela('r1') || ''; S._ppAba = null; return h + ' ' + (S.aprov || []).length; } catch (e) { return 'ERRO ' + e; } });
  conf(tela.indexOf('<td>LOTE/7|A:B~1</td>') >= 0, 'pedido de recoleta esperando mostra o código inteiro (com :)');
  /* a programação do plano abre com | no código */
  const ab = await p.evaluate(async S2 => { pgAbre('p|rz~r1~2026-S2~' + S2 + '|SOLO'); await new Promise(r => setTimeout(r, 400)); const t = (document.querySelector('#gv') || {}).innerText || ''; S.fm = null; if (S.gv) gvFecharSo(); return t; }, SINAIS);
  conf(ab.indexOf(SINAIS) >= 0, 'a ficha da programação do plano abre com | no código');
  /* marcas dos pontos guardadas com o código antigo (ptsam.js) continuam achadas com ~ no código */
  const ids = await p.evaluate(async () => { await Data.col('sv2_talhoes').set('TW', { codigo: 'N~1', ativo: true, hectares: 1, codigosAntes: [{ cod: 'OLD', ate: '2026-12-01T00:00:00Z' }] }); await new Promise(r => setTimeout(r, 300)); return ptcIds({ id: 'rz~r1~2026-S2~N~1', talhao: 'N~1' }); });
  conf(ids.indexOf('rz~r1~2026-S2~OLD') >= 0, 'pontos marcados com o código de antes continuam achados com ~ no código (' + ids.join(', ') + ')');

  /* 4. troca: o caso do print do Elias */
  const abre = async id => { await fecha(); await p.evaluate(id => ccAbre('talhoes', id), id); await esp(p, 450); };
  await abre('T1'); await clica('#gv [data-act="cc-editar"]'); await clica('#gv [data-act="tc-abre"]');
  const tenta = async (cod, modo) => { await p.fill('#gv [data-fm="novo"]', cod); await p.fill('#gv [data-fm="motivo"]', 'nome do talhão'); if (modo) await escolhe('tc:modo', modo); await clica('#gv [data-act="tc-ver"]'); await esp(p, 400); return msg(); };
  let m1 = await tenta('tx03 (0.1)', 'tudo'); conf(/Já existe o talhão TX03 \(0\.1\)/.test(m1), 'troca para um código que já existe (escrito diferente) é recusada (' + m1 + ')');
  m1 = await tenta(ELIAS); conf(!!(await p.$('#tc-res')), 'a troca aceita "' + ELIAS + '" e mostra a conferência (' + m1 + ')');
  await foto('/2-troca-conferir');
  if (await p.$('#tc-res')) { await clica('#gv [data-act="tc-ok"]'); await esp(p, 900); }
  const [t1, p1, r1b] = await Promise.all([le('sv2_talhoes', 'T1'), le('sv2_prog', 'p1'), le('sv2_rodizio', 'r1')]);
  conf(t1.codigo === ELIAS && (t1.codigosAntes || []).some(a => a.cod === A), 'o talhão ficou com o código novo e guarda o antigo (' + t1.codigo + ')');
  conf(p1.talhao === ELIAS && (r1b.areas || []).indexOf(ELIAS) >= 0 && (r1b.progs['2026-S2'] || {})[ELIAS] && !(r1b.progs['2026-S2'] || {})[A], 'programação e plano foram para o código novo, com a chave inteira');
  /* troca para um código livre sem fazenda, com ponto: a ficha não avisa "outra fazenda" sem motivo */
  await abre('T1'); await clica('#gv [data-act="cc-editar"]'); await clica('#gv [data-act="tc-abre"]');
  m1 = await tenta('Talhão do meio 2.5', 'tudo'); const tx = await texto();
  conf(!!(await p.$('#tc-res')) && !/O código novo é de outra fazenda/.test(tx), 'troca para um código sem fazenda: confere sem o aviso de "outra fazenda" (' + m1 + ')');
  if (await p.$('#tc-res')) { await clica('#gv [data-act="tc-ok"]'); await esp(p, 900); }
  conf((await le('sv2_talhoes', 'T1')).codigo === 'TALHÃO DO MEIO 2.5', 'trocado para "TALHÃO DO MEIO 2.5"');
  await fecha();

  /* 5. a camada de dados: caminho em pedaços na demonstração */
  const dd = await p.evaluate(async () => { const out = {}; if (typeof dbCampo !== 'function') return out;
    await Data.col('sv2_rodizio').set('rx', { nome: 'X' });
    await Data.col('sv2_rodizio').update('rx', { [dbCampo('progs', '2026-S2', 'A.B/C')]: { data: '1' } }); const r = await Data.col('sv2_rodizio').get('rx'); out.ok = !!(r.progs && r.progs['2026-S2'] && r.progs['2026-S2']['A.B/C']);
    try { await Data.col('sv2_rodizio').update('rx', { 'progs.x/y': 1 }); out.barra = 'aceitou'; } catch (e) { out.barra = 'recusou'; }
    try { await Data.col('sv2_rodizio').update('rx', { [dbCampo('progs', '', 'z')]: 1 }); out.vazio = 'aceitou'; } catch (e) { out.vazio = 'recusou'; }
    await Data.lote([{ col: 'sv2_rodizio', tipo: 'update', id: 'rx', dados: { [dbCampo('liberadas', '2026-S2', 'Q.1')]: { motivo: 'm' } } }]); const r2 = await Data.col('sv2_rodizio').get('rx'); out.lote = !!(r2.liberadas && r2.liberadas['2026-S2'] && r2.liberadas['2026-S2']['Q.1']);
    return out; });
  conf(dd.ok && dd.lote, 'Data.update e Data.lote gravam o caminho em pedaços (dbCampo(...)) com ponto e barra no nome');
  conf(dd.barra === 'recusou' && dd.vazio === 'recusou', 'a demonstração continua recusando o que o Firebase recusa (barra num caminho com ponto, pedaço vazio)');

  conf(!p._er.length, 'sem erros no console (' + p._er.slice(0, 3).join(' | ') + ')');
  await b.close(); srv.close();
  console.log('\n' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
