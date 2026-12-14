/* ===== limpeza.js ===== */
/* Monitoramento · limpeza.js — v0.7.10 · limpeza dos dados de teste (com o Cwork v0.6.74). Prefixo: lp.
   Questionários de 03/12/2026 20:3x e 21:0x (todas as recomendadas):
   - limpa a nuvem e o celular; tela em Mais › Sincronização › Dados de teste, só para o Administrador (some para os outros);
   - uma lista para conferir: já vem marcado o que tem a marca de conta de teste (testeConta); nada se apaga sem ele ver;
   - na nuvem, só o que tem a marca se apaga (regra [R12] e a porta do Cwork conferem de novo); o que não tem a marca aparece numa
     lista à parte, recolhida, sem caixinha (não se apaga pelo app);
   - talhão é do Cwork: a lista mostra os talhões dos pivôs de teste e leva ao Cwork (Coletas › Cadastros) para desativar lá;
   - no celular: os desenhos que ficaram só neste celular (marcados um a um) e a demonstração (o banco do modo sem login),
     que não se esvazia se tiver RU01, RU02 ou RU03.
   O apagado vai para a Auditoria do Cwork (a porta grava). As fotos de uma visita ou anotação apagada vão junto. */
const LP_COLS = [['pivos', 'Pivôs'], ['visitas', 'Visitas'], ['notas', 'Anotações'], ['fixos', 'Pontos fixos'], ['aplicacoes', 'Aplicações'], ['chuva', 'Chuva'], ['moscas', 'Leituras das armadilhas'], ['estruturas', 'Estruturas'], ['pragas', 'Pragas'], ['historico', 'Mudanças nas pragas'], ['config', 'Configuração']];
const LP_REAIS = /^RU0[123]\b/i; /* os talhões de verdade que a limpeza nunca leva (questionário de 03/12 20:3x) */
const LP = { nv: null, lendo: false, erro: '', sel: new Set(), tirou: new Set(), des: new Set(), demo: null, apagando: false }; /* tirou: o que o dono desmarcou (revisor 10: ler de novo não marca outra vez) */
const lpPorta = () => { try { const p = Mon.op && Mon.op.ponte; return p && p.nuvem && typeof p.nuvem.apagaTeste === 'function' && Array.prototype.indexOf.call(p.recursos || [], 'limpeza') >= 0 ? p : null; } catch (e) { return null; } };
const lpPode = () => !!Mon.ponte && !!Mon.nuvem && !!Mon.op && Mon.op.adm === true && !!lpPorta();
const lpData = d => { const s = String(d || ''); return /^\d{4}-\d\d-\d\d/.test(s) ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(2, 4) : ''; };
function lpNome(col, x) {
  const a = x.areaId && typeof area === 'function' ? area(x.areaId) : null, an = a && a.nome && a.nome !== '?' ? a.nome : '';
  if (col === 'visitas') return 'Visita' + (an ? ' ao ' + an : '') + (x.data ? ' · ' + lpData(x.data) : '');
  if (col === 'notas') return (x.assunto || 'Anotação') + (an ? ' · ' + an : '');
  if (col === 'historico') return 'Mudança em ' + (x.praga || x.nome || x.pragaId || 'praga') + (x.em ? ' · ' + lpData(x.em) : '');
  if (col === 'config') return 'Configuração ' + x.id;
  return x.nome || x.codigo || x.tipo || x.id;
}
const lpQuem = x => (x.executor ? x.executor + ' · ' : '') + (x.testeConta === true ? 'conta de teste' : 'conta normal');
/* a linha na Sincronização (só o Administrador) */
const lpLinha = () => (lpPode() ? '<button class="row" data-act="go" data-v="limpa" style="border:1px solid var(--abd);border-radius:var(--r)"><i class="mini-f">' + ico('lixo') + '</i><div class="g"><b>Dados de teste</b><small>Conferir e apagar o que as contas de teste gravaram</small></div>' + ico('dir', 'sp') + '</button>' : '');
/* ---- ler ---- */
async function lpLe() {
  const p = lpPorta(); if (!p) return; LP.lendo = true; LP.erro = ''; lpRef();
  const nv = {};
  try {
    try { await DB.col('talhoes').all(); } catch (e) {} /* revisor 9: os talhões do Cwork chegam antes (a proteção do RU01 a RU03 depende deles) */
    for (const [c] of LP_COLS) nv[c] = (await p.nuvem.all(c)).filter(x => x && x.id);
    LP.nv = nv; LP.sel = new Set(); LP_COLS.forEach(([c]) => nv[c].forEach(x => { if (x.testeConta === true && !lpReal(c, x) && !LP.tirou.has(c + '/' + x.id)) LP.sel.add(c + '/' + x.id); }));
  } catch (e) { LP.erro = (e && e.code) === 'permission-denied' ? 'A nuvem não deixou ler: falta colar as regras do Monitoramento no Firebase.' : 'Não deu para ler a nuvem: ' + ((e && e.message) || 'tente de novo') + '.'; }
  LP.lendo = false; await lpDemoLe(); lpRef();
}
/* um pivô encostado em RU01, RU02 ou RU03 nunca vem marcado (é de verdade) */
function lpReal(c, x) {
  if (c === 'visitas' || c === 'notas') { const t = (D.talhoes || []).find(y => y.id === x.areaId || y.codigo === x.areaId); return !!t && LP_REAIS.test(t.codigo || ''); } /* revisor 9: o que foi feito no RU01 a RU03 */
  if (c !== 'pivos') return false;
  return (D.talhoes || []).some(t => LP_REAIS.test(t.codigo || '') && ((t.pivoGeo && t.pivoGeo.pivoId === x.id) || (t.monParte && t.monParte.pivoId === x.id) || (x.nome && t.pivo === x.nome)));
}
/* talhões do Cwork ligados a um pivô marcado para apagar */
function lpTalhoes() {
  const piv = new Set(((LP.nv && LP.nv.pivos) || []).filter(x => LP.sel.has('pivos/' + x.id)).map(x => x.id));
  return (D.talhoes || []).filter(t => talhaoAtivo(t) && ((t.pivoGeo && piv.has(t.pivoGeo.pivoId)) || (t.monParte && piv.has(t.monParte.pivoId))));
}
/* ---- a demonstração (o banco do modo sem login, neste aparelho) ---- */
async function lpDemoLe() {
  LP.demo = null; const g = Dados.guardaIDB(Dados.BANCO_LOCAL); if (!g) return;
  try {
    const ler = async c => { const a = await g.ler(Dados.PREFIXO + c); return Array.isArray(a) ? a : []; };
    const tal = await ler('talhoes'), vis = await ler('visitas'), pv = await ler('pivos');
    LP.demo = { tal: tal.length, vis: vis.length, piv: pv.length, reais: tal.filter(t => LP_REAIS.test(t.codigo || t.nome || '')).map(t => t.codigo || t.nome) };
  } catch (e) { LP.demo = null; }
}
/* ---- a tela ---- */
T.limpa = () => '<div class="tela" data-s="limpa">' + topo('Dados de teste', 'Só o que tem a marca de conta de teste se apaga') + '<div class="form larg" id="lp-c"></div>' +
  '<div class="rodape"><button class="btn cr" data-act="lpApaga" id="lp-ap">' + ico('lixo') + 'Apagar</button></div><div class="sheet" id="sh"></div></div>';
I.limpa = () => { LP.nv = null; LP.des = new Set(); lpLe(); };
function lpRef() {
  const el = $('#lp-c'); if (!el) return;
  if (LP.lendo || !LP.nv) { el.innerHTML = LP.erro ? '<div class="aviso D">' + esc(LP.erro) + '</div>' : '<p class="dica">Lendo a nuvem…</p>'; lpBotao(); return; }
  let h = '', sem = [];
  LP_COLS.forEach(([c, tit]) => {
    const l = LP.nv[c] || [], com = l.filter(x => x.testeConta === true); sem = sem.concat(l.filter(x => x.testeConta !== true).map(x => [c, x]));
    if (!com.length) return;
    h += '<div class="gr" style="padding:0">' + esc(tit) + ' · ' + com.length + '</div><div class="caixa lp-l">' + com.map(x => lpLinhaReg(c, x)).join('') + '</div>';
  });
  if (!h) h = '<p class="dica">Nenhum registro da nuvem tem a marca de conta de teste.</p>';
  const tl = lpTalhoes();
  if (tl.length) h += '<div class="gr" style="padding:0">Talhões destes pivôs no Cwork · ' + tl.length + '</div><div class="aviso C">O Monitoramento não apaga talhão. Desative no Cwork, em Coletas › Cadastros: ' + esc(tl.map(t => t.codigo).join(', ')) + '.</div>' +
    (pcPorta && pcPorta() && typeof pcPorta().irPara === 'function' ? '<button class="btn" data-act="lpCwork" style="width:100%">' + ico('dir') + 'Abrir Coletas › Cadastros no Cwork</button>' : '');
  if (sem.length) h += '<details class="lp-sem"><summary>Sem a marca de teste · ' + sem.length + ' (não se apagam pelo app)</summary><div class="caixa lp-l">' + sem.map(([c, x]) => '<div class="row"><div class="g"><b>' + esc(lpNome(c, x)) + '</b><small>' + esc((LP_COLS.find(y => y[0] === c) || [])[1] + ' · ' + lpQuem(x)) + '</small></div></div>').join('') + '</div></details>';
  /* no celular */
  const dl = desLista().filter(d => !d.sobe && !LP_REAIS.test(d.codigo || ''));
  h += '<div class="gr" style="padding:0;margin-top:6px">Só neste celular</div>';
  if (dl.length) h += '<div class="caixa lp-l">' + dl.map(d => '<div class="row" style="min-height:56px"><div class="g"><b>Desenho do ' + esc(d.codigo) + '</b><small>' + (d.fica ? 'Você deixou só neste celular' : 'Ainda não escolhido') + '</small></div><button class="sw2 ' + (LP.des.has(d.id) ? 'on' : '') + '" data-act="lpDes" data-v="' + esc(d.id) + '" aria-label="Apagar o desenho do ' + esc(d.codigo) + ' deste celular" aria-pressed="' + LP.des.has(d.id) + '"></button></div>').join('') + '</div>';
  const dm = LP.demo;
  h += '<div class="row lp-demo"><div class="g"><b>Demonstração (sem login)</b><small>' + (!dm ? 'Não deu para ler' : !dm.tal && !dm.vis && !dm.piv ? 'Vazia' : plural(dm.tal, 'área', 'áreas') + ', ' + plural(dm.vis, 'visita', 'visitas') + ', ' + plural(dm.piv, 'pivô', 'pivôs')) + '</small></div>' +
    (dm && (dm.tal || dm.vis || dm.piv) ? '<button class="btn" data-act="lpDemo">Esvaziar</button>' : '') + '</div>';
  if (dm && dm.reais.length) h += '<p class="dica">' + esc(dm.reais.join(', ')) + (dm.reais.length > 1 ? ' estão' : ' está') + ' na demonstração: ela não se esvazia por aqui.</p>';
  el.innerHTML = h; lpBotao();
}
function lpLinhaReg(c, x) {
  const k = c + '/' + x.id, on = LP.sel.has(k), nf = c === 'visitas' ? (x.pontos || []).reduce((s, p) => s + ((p.fotoIds || []).length), 0) : (x.fotoIds || []).length;
  return '<div class="row" style="min-height:56px"><div class="g"><b>' + esc(lpNome(c, x)) + '</b><small>' + esc(lpQuem(x) + (nf ? ' · ' + plural(nf, 'foto', 'fotos') : '') + (lpReal(c, x) ? (c === 'pivos' ? ' · encostado em RU01 a RU03' : ' · no RU01 a RU03') : '')) + '</small></div>' +
    '<button class="sw2 ' + (on ? 'on' : '') + '" data-act="lpSel" data-v="' + esc(k) + '" aria-label="Apagar ' + esc(lpNome(c, x)) + '" aria-pressed="' + on + '"></button></div>';
}
const lpConta = () => LP.sel.size + LP.des.size;
function lpBotao() {
  const b = $('#lp-ap'); if (!b) return; const n = lpConta(), des = !n || LP.apagando;
  b.classList.toggle('des', des); b.setAttribute('aria-disabled', des ? 'true' : 'false');
  b.lastChild.textContent = LP.apagando ? 'Apagando' : n ? 'Apagar ' + plural(n, 'registro', 'registros') : 'Apagar';
}
function lpSel(t) { const k = t.dataset.v; if (LP.sel.has(k)) { LP.sel.delete(k); LP.tirou.add(k); } else { LP.sel.add(k); LP.tirou.delete(k); } lpRef(); }
function lpDes(t) { const k = t.dataset.v; if (LP.des.has(k)) LP.des.delete(k); else LP.des.add(k); lpRef(); }
/* ---- apagar: pergunta antes, com o que vai e o que não volta ---- */
function lpApaga() {
  if (!lpConta() || LP.apagando) return;
  const nv = LP.sel.size, dc = LP.des.size;
  sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Apagar ' + plural(lpConta(), 'registro', 'registros') + '?</h2></div><div class="sh-b"><div style="color:var(--atx2)">' +
    (nv ? plural(nv, 'registro', 'registros') + ' da nuvem (com as fotos) somem para todos e não voltam. ' : '') +
    (dc ? plural(dc, 'desenho sai', 'desenhos saem') + ' só deste celular. ' : '') + 'Fica registrado na Auditoria.</div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">Cancelar</button><button class="btn cr" data-act="lpApagaOk">Apagar</button></div></div>');
}
/* revisores 1 a 4 e 7: as visitas e anotações vão primeiro e as fotos só das que foram; cada pedido tem prazo; o motivo da recusa
   chega do Cwork (erro); o pedido vai em pedaços de 200 (a porta recebe até 500) */
const LP_PRAZO = 20000;
const lpPede = (p, c, ids, uid) => Promise.race([p.nuvem.apagaTeste(c, ids, uid), new Promise((ok, no) => setTimeout(() => no(Object.assign(new Error('sem resposta'), { code: 'prazo' })), LP_PRAZO))]);
const lpMotivo = cd => cd === 'so-adm' ? 'só o Administrador apaga os dados de teste' : cd === 'permission-denied' ? 'a nuvem recusou (falta colar as regras v0.6.74 no Firebase)' : cd === 'prazo' ? 'a nuvem não respondeu (sem internet?); confira de novo depois' : cd ? 'não foi (' + cd + ')' : '';
async function lpApagaOk() {
  if (LP.apagando) return; LP.apagando = true; voltar(); /* revisor 2: o segundo toque não fecha a tela */
  const p = lpPorta(); if (!p) { LP.apagando = false; return; } lpBotao();
  const uid = (Mon.op && Mon.op.uid) || '', por = {}; let ok = 0, sem = 0, falhou = 0, erro = '';
  LP.sel.forEach(k => { const i = k.indexOf('/'), c = k.slice(0, i), id = k.slice(i + 1); (por[c] = por[c] || []).push(id); });
  const manda = async (c, ids) => { const r = { apagados: [], semMarca: [], falhou: [] };
    for (let i = 0; i < ids.length; i += 200) { const pd = ids.slice(i, i + 200);
      try { const x = await lpPede(p, c, pd, uid); r.apagados.push(...x.apagados); r.semMarca.push(...x.semMarca); r.falhou.push(...x.falhou); if (x.erro && !erro) erro = lpMotivo(x.erro); }
      catch (e) { r.falhou.push(...pd); if (!erro) erro = lpMotivo((e && e.code) || 'erro'); } }
    return r; };
  const fotos = [];
  for (const c of ['visitas', 'notas'].concat(Object.keys(por).filter(c => c !== 'visitas' && c !== 'notas'))) {
    if (!por[c]) continue; const r = await manda(c, por[c]); ok += r.apagados.length; sem += r.semMarca.length; falhou += r.falhou.length;
    if (c === 'visitas' || c === 'notas') r.apagados.forEach(id => { const x = (LP.nv[c] || []).find(y => y.id === id); if (x) (c === 'visitas' ? (x.pontos || []).reduce((a, q) => a.concat(q.fotoIds || []), []) : (x.fotoIds || [])).forEach(f => fotos.push(f)); });
  }
  let fFalhou = 0; if (fotos.length) { const r = await manda('fotos', fotos); fFalhou = r.falhou.length + r.semMarca.length; }
  let dc = 0; for (const id of LP.des) { try { if (await DB.col('talhoes').esquece(id)) dc++; } catch (e) { falhou++; } }
  LP.apagando = false; LP.des = new Set();
  toast((ok || dc ? 'Apagado: ' + [ok ? plural(ok, 'registro da nuvem', 'registros da nuvem') : '', dc ? plural(dc, 'desenho deste celular', 'desenhos deste celular') : ''].filter(Boolean).join(' e ') : 'Nada foi apagado') +
    (sem ? '; ' + plural(sem, 'ficou', 'ficaram') + ' por não ter a marca de teste' : '') + (falhou ? '; ' + plural(falhou, 'não foi', 'não foram') + (erro ? ': ' + erro : '') : '') +
    (fFalhou ? '; ' + plural(fFalhou, 'foto ficou', 'fotos ficaram') + ' na nuvem' : ''));
  const top = S.stack[S.stack.length - 1]; if (top && top.t === 'limpa') lpLe(); else lpBotao();
}
/* ---- esvaziar a demonstração ---- */
function lpDemo() {
  const dm = LP.demo; if (!dm) return;
  if (dm.reais.length) { toast(dm.reais.join(', ') + ' estão na demonstração: ela não se esvazia por aqui'); return; }
  sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Esvaziar a demonstração?</h2></div><div class="sh-b"><div style="color:var(--atx2)">Apaga deste celular o que foi feito no modo sem login: ' +
    plural(dm.tal, 'área', 'áreas') + ', ' + plural(dm.vis, 'visita', 'visitas') + ' e ' + plural(dm.piv, 'pivô', 'pivôs') + '. Não mexe na nuvem nem no Cwork. Na próxima vez, a demonstração começa de novo com os exemplos.</div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">Cancelar</button><button class="btn cr" data-act="lpDemoOk">Esvaziar</button></div></div>');
}
function lpDemoOk() {
  voltar();
  /* revisor 8: com o banco aberto em outra aba, o pedido fica preso (onblocked): avisa em vez de dizer que esvaziou */
  const apaga = n => new Promise(r => { try { const q = indexedDB.deleteDatabase(n); q.onsuccess = () => r('ok'); q.onerror = () => r('erro'); setTimeout(() => r('preso'), 3000); /* preso: outra aba segura o banco e não soltou em 3 s (o pedido continua e termina quando ela fechar) */ } catch (e) { r('erro'); } });
  Promise.all([apaga(Dados.BANCO_LOCAL), apaga(Dados.BANCO_LOCAL + '-caixa')]).then(rs => {
    if (rs.indexOf('preso') >= 0) toast('A demonstração está aberta em outra aba: feche-a e tente de novo');
    else if (rs.indexOf('erro') >= 0) toast('Não deu para esvaziar a demonstração');
    else { try { localStorage.removeItem('monitoramento-como-novo'); } catch (e) {} toast('Demonstração esvaziada'); } /* a marca da demonstração (sem o sufixo do Cwork) */
    lpDemoLe().then(lpRef); });
}
function lpCwork() { let foi = false; try { foi = pcPorta().irPara('cadastros', { lista: true }) === true; } catch (e) {} if (!foi) toast('Abra no Cwork: Coletas › Cadastros › Talhões'); }

