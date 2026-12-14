/* ===== telas5.js ===== */
/* Monitoramento · telas5.js — Fazenda: contorno da fazenda e estruturas (v0.6.7, ITENS 217 e 224). Prefixo: Fz.
   Fica em Mais › Fazenda (mapa e lista, como Talhões). Tipos fixos e "Outro"; poço, bebedouro, coleta de água e outro
   começam como ponto; sede, galpão, packing e reservatório começam com contorno (dá para trocar). Desenho: o mesmo editor
   dos talhões (cantos, caminhar a borda, importar KML), em telas3.js, com TF.alvo = 'fazenda' ou 'estrutura'.
   Coleção: estruturas (mon_estruturas). O contorno da fazenda é o documento de id "fazenda". */
const EST_TIPOS = [['sede', 'Sede', 'contorno'], ['galpao', 'Galpão', 'contorno'], ['packing', 'Packing', 'contorno'], ['poco', 'Poço', 'ponto'], ['reservatorio', 'Reservatório', 'contorno'], ['bebedouro', 'Bebedouro', 'ponto'], ['coleta_agua', 'Ponto de coleta de água', 'ponto'], ['outro', 'Outro', 'ponto']];
const estTipo = c => EST_TIPOS.find(x => x[0] === c) || EST_TIPOS[EST_TIPOS.length - 1];
const estIco = c => (P[c] ? c : 'pino');
const fazContorno = () => D.estruturas.find(e => e.id === 'fazenda' && e.geo);
const estruturasLista = () => D.estruturas.filter(e => e.id !== 'fazenda').slice().sort((a, b) => EST_TIPOS.indexOf(estTipo(a.cat)) - EST_TIPOS.indexOf(estTipo(b.cat)) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
/* a estrutura (ou a fazenda) como "área" para o mapa e a miniatura */
const estArea = e => { const an = e.geo ? Geo.decodifica(e.geo) : []; return { id: e.id, nome: e.nome || estTipo(e.cat)[1], poly: an[0] || [], aneis: an, ha: e.ha }; };
const FZ = { sel: null };
const FAZ_NOME = () => D.cfg.fazenda || (typeof Mon !== 'undefined' && Mon.modoLocal && !Mon.ponte ? 'Fazenda Demonstração' : 'Fazenda'); /* revisor 18: na nuvem, nada de "Demonstração" */
const estLugar = e => (e.geo ? virg(e.ha || 0, 2) + ' ha' : e.pos ? 'ponto' : 'sem lugar no mapa');
/* v0.6.7 revisor 3: trocar entre ponto e contorno guarda o que já foi marcado em cada forma (voltar não perde nada) */
function estTrocaForma(v) { if (v === TF.forma) return; TF.guardaF = TF.guardaF || {}; TF.guardaF[TF.forma] = TF.cant; TF.forma = v; TF.cant = TF.guardaF[v] || []; if (v === 'ponto') TF.modo = 'cantos'; }

/* ---- tela Mais › Fazenda ---- */
function fazLista() {
  const f = fazContorno(), est = estruturasLista(), nome = FAZ_NOME();
  const linha = (id, mini, t, sub) => { const sel = FZ.sel === id; return '<button class="row' + (sel ? ' sel' : '') + '" data-act="fzAb" data-v="' + esc(id) + '"' + (sel ? ' aria-current="true"' : '') + '>' + mini + '<div class="g"><b>' + esc(t) + '</b><small>' + (sel ? esc(SO_PC() ? 'Clique de novo para as opções' : 'Toque de novo para as opções') : esc(sub)) + '</small></div>' + ico('dir', 'sp') + '</button>'; };
  return '<div class="gr">Contorno da fazenda</div>' + linha('fazenda', f ? miniForma(estArea(f), 'none') : miniForma(null), nome, f ? virg(f.ha || 0, 1) + ' ha · marcado no mapa' : 'Sem contorno · toque para marcar') +
    '<div class="gr">Estruturas · ' + est.length + '</div>' + (est.length ? est.map(e => linha(e.id, e.geo ? miniForma(estArea(e), 'var(--aa)') : '<i class="mini-f">' + ico(estIco(e.cat)) + '</i>', e.nome || estTipo(e.cat)[1], estTipo(e.cat)[1] + ' · ' + estLugar(e))).join('') : '<div style="padding:16px;color:var(--atx3)">Nenhuma estrutura cadastrada.</div>');
}
T.faz = p => { FZ.sel = (p && p.sel) || null; return '<div class="tela" data-s="faz">' + topo('Fazenda', 'Contorno e estruturas') + '<div class="tals-split"><div class="mapa tals-m" id="fzm"><div class="mapael" id="fzmm"></div></div><div class="lista" id="fzl">' + fazLista() + '</div></div>' +
  '<div class="rodape"><button class="btn" data-act="fzContorno">' + ico('fazenda') + (fazContorno() ? 'Refazer o contorno' : 'Marcar o contorno') + '</button><button class="btn pr" data-act="fzNova">' + ico('mais') + 'Nova estrutura</button></div></div>'; };
I.faz = n => { if (n) n._fim = () => euDesliga(); /* v0.7.3 */ setTimeout(() => { const top = S.stack[S.stack.length - 1]; if (n && n.isConnected && view().lastElementChild === n && top && top.t === 'faz') fazMapa(); }, REDUZ_MOV() ? 0 : 250); };
function fazMapa() {
  if (!$('#fzmm') || S.mapa) return; S.mapa = Mapa.criar($('#fzmm'), Object.assign(abreInicio(15), { giro: true })); S.mapa.giroBotoes(null, { pos: 'top:8px' }); /* v0.6.21 */ desenhaFaz('primeiro');
  const f = fazContorno(), sel = FZ.sel && fazItem(FZ.sel), pts = sel ? fazPts(sel) : f ? Geo.decodifica(f.geo).flat() : D.areas.flatMap(a => a.poly).concat(D.estruturas.flatMap(fazPts));
  if (pts.length) S.mapa.fit(pts.length === 1 ? [pts[0], pts[0]] : pts, { animar: false, padding: [20, 20], maxZoom: 18 });
  else abreEmMim(S.mapa, 16); /* v0.7.3: fazenda ainda sem desenho abre onde a pessoa está */
}
const fazItem = id => D.estruturas.find(e => e.id === id);
const fazPts = e => (e.geo ? Geo.decodifica(e.geo).flat() : e.pos ? [e.pos] : []);
/* modo: 'primeiro' (mapa novo), 'dados' (o banco mudou: os talhões de fundo também se refazem, com troca suave) ou nada (só a escolha mudou) */
function desenhaFaz(modo) {
  const m = S.mapa; if (!m || !$('#fzmm')) return; if (FZ.sel && !fazItem(FZ.sel)) FZ.sel = null;
  if (modo) { m.limpar(modo !== 'primeiro'); /* os talhões ficam de fundo, neutros, para servir de referência */
    m.areas(D.areas, { estado: () => ({ nivel: 'X', rot: '' }), esmaecer: () => true, rotulos: false, neutro: true }); }
  m.fazenda(fazContorno(), estruturasLista(), { sel: FZ.sel, onClick: e => fazEscolhe(e.id, true), icone: c => ico(estIco(c)), suave: modo !== 'primeiro' });
}
function fazEscolhe(id, doMapa) {
  const e = fazItem(id);
  if (!e || (!e.geo && !e.pos)) { if (id === 'fazenda') go('tal', { alvo: 'fazenda' }); else if (e) fazOpcoes(id); return; }
  if (FZ.sel === id && !doMapa) { fazOpcoes(id); return; }
  FZ.sel = id; const cur = S.stack[S.stack.length - 1]; if (cur && cur.t === 'faz') cur.p = Object.assign({}, cur.p, { sel: id });
  const l = $('#fzl'); if (l) { l.innerHTML = fazLista(); const r = l.querySelector('.row.sel'); if (r) { r.scrollIntoView({ block: 'nearest', behavior: REDUZ_MOV() ? 'auto' : 'smooth' }); entra(r.querySelector('.g small')); } }
  if (!S.mapa) return; desenhaFaz(); const pts = fazPts(e); S.mapa.fit(pts.length === 1 ? [pts[0], pts[0]] : pts, { padding: [30, 30], maxZoom: 18 });
}
/* opções de um item: mudar o lugar, ou apagar (com a segunda confirmação) */
function fazOpcoes(id, troca) {
  const e = fazItem(id); if (!e) return; const faz = id === 'fazenda', nome = faz ? 'o contorno da fazenda' : (e.nome || estTipo(e.cat)[1]);
  (troca ? sheetTroca : sheet)('gsh2', '<div class="grip"></div><div class="sh-h"><h2>' + esc(faz ? 'Contorno da fazenda' : nome) + '</h2></div><div class="sh-b"><div style="color:var(--atx2)" id="fz-txt">' + (faz ? virg(e.ha || 0, 1) + ' ha' : estTipo(e.cat)[1] + ' · ' + estLugar(e)) + '</div></div>' +
    '<div class="sh-f" id="fz-f"><div class="lin"><button class="btn cr" data-act="fzApaga" data-v="' + esc(id) + '">' + ico('lixo') + 'Apagar</button>' + (e.geo || e.pos ? '<button class="btn" data-act="fzBaixa" data-v="' + esc(id) + '">' + ico('baixar') + 'Baixar</button>' : '') + '<button class="btn pr" data-act="fzEdita" data-v="' + esc(id) + '">' + ico('lapis') + 'Editar</button></div></div>');
}
function fazApaga(id, certeza) {
  const e = fazItem(id); if (!e) return; const nome = id === 'fazenda' ? 'o contorno da fazenda' : (e.nome || estTipo(e.cat)[1]);
  if (!certeza) { $('#fz-txt').textContent = 'Apagar ' + nome + '? Não dá para desfazer.'; $('#fz-f').innerHTML = '<div class="lin"><button class="btn" data-act="fzOp" data-v="' + esc(id) + '">Voltar</button><button class="btn cr" data-act="fzApagaOk" data-v="' + esc(id) + '">Apagar mesmo</button></div>'; entra($('#fz-f')); return; }
  const nm = id === 'fazenda' ? 'contorno da fazenda' : nome; FZ.sel = null; voltar();
  Promise.resolve(DB.col('estruturas').remove(id)).then(() => toast('Apagado: ' + nm), () => toast('Não deu para apagar: ' + nm));
}
function refFaz() { const l = $('#fzl'); if (!l) return; l.innerHTML = fazLista(); desenhaFaz('dados'); const b = $('.tela[data-s=faz] [data-act=fzContorno]'); if (b) b.innerHTML = ico('fazenda') + (fazContorno() ? 'Refazer o contorno' : 'Marcar o contorno'); }

/* ---- editor (telas3.js) com TF.alvo = 'fazenda' ou 'estrutura' ---- */
const ehEst = () => TF.alvo === 'fazenda' || TF.alvo === 'estrutura';
const soPonto = () => TF.alvo === 'estrutura' && TF.forma === 'ponto';
const minPontos = () => (soPonto() ? 1 : 3);
function fazAbreTF(p) {
  const faz = p.alvo === 'fazenda', e = faz ? fazItem('fazenda') : p.eid ? fazItem(p.eid) : null, cat = (e && e.cat) || 'sede';
  Object.assign(TF, { mapaGiro: 0, alvo: p.alvo, eid: e ? e.id : null, id: null, passo: 0, guardaF: null, mexeu: false, arcos: {}, pilha: [], /* v0.6.17 · revisor 2 */ cat: faz ? 'fazenda' : cat, nome: faz ? FAZ_NOME() : (e ? e.nome || '' : ''),
    forma: e ? (e.geo ? 'contorno' : 'ponto') : estTipo(cat)[2], ha: e && e.haDoc ? String(e.haDoc).replace('.', ',') : '', cant: e ? (e.geo ? Geo.decodifica(e.geo)[0] : e.pos ? [e.pos] : []) : [], modo: 'cantos', andando: false, trilha: [], fonte: (e && e.fonte) || 'cantos', voou: false, voouBom: false, avisouCod: true });
  return faz ? (e ? 'Contorno da fazenda' : 'Marcar o contorno da fazenda') : e ? 'Editar: ' + (e.nome || estTipo(cat)[1]) : 'Nova estrutura';
}
function fazDadosHTML() {
  if (TF.alvo === 'fazenda') return '<div class="form larg"><div id="t-av"></div><label class="fld"><span>Hectares informados (opcional)</span><input class="inp" id="t-h" inputmode="decimal" value="' + esc(TF.ha) + '" placeholder="Ex.: 450"></label></div>';
  return '<div class="form larg"><div id="t-av"></div>' + ddHTML('estcat', 'Tipo', EST_TIPOS.map(x => [x[0], x[1]]), TF.cat) +
    '<label class="fld"><span>Nome (opcional)</span><input class="inp" id="t-n" value="' + esc(TF.nome) + '" placeholder="' + esc(estTipo(TF.cat)[1]) + '" autocomplete="off"></label>' +
    ddHTML('estforma', 'No mapa', [['ponto', 'Um ponto'], ['contorno', 'Um contorno (área)']], TF.forma) + '</div>';
}
function fazLeDados() { const n = $('#t-n'), h = $('#t-h'); if (n) TF.nome = n.value.trim(); if (h) TF.ha = h.value.trim(); }
function fazVal() { if (TF.alvo === 'fazenda' && TF.ha !== '' && !(numBR(TF.ha) > 0 && numBR(TF.ha) < 1e6)) return 'Hectares informados: use um número (ex.: 450) ou deixe em branco'; return ''; }
function fazRevisarHTML() {
  const gh = TF.cant.length > 2 ? Geo.areaHa(TF.cant) : 0, h = numBR(TF.ha), d = h > 0 ? (gh - h) / h : 0;
  return '<div class="form larg"><div id="rv" style="height:190px;border-radius:var(--r);overflow:hidden;border:1px solid var(--abd);position:relative;flex:none"></div><div class="kv">' +
    (TF.alvo === 'fazenda' ? '<span>Fazenda</span><b>' + esc(TF.nome) + '</b>' : '<span>Tipo</span><b>' + esc(estTipo(TF.cat)[1]) + '</b><span>Nome</span><b>' + esc(TF.nome || estTipo(TF.cat)[1]) + '</b>') +
    (soPonto() ? '<span>No mapa</span><b>um ponto</b>' : '<span>Hectares medidos no mapa</span><b>' + virg(gh, 2) + ' ha</b>' + (h > 0 ? '<span>Hectares informados</span><b>' + virg(h, 2) + ' ha</b><span>Diferença</span><b>' + (d >= 0 ? '+' : '') + virg(d * 100, 1) + '%</b>' : '')) +
    '<span>Lugar marcado por</span><b>' + esc(FONTE[TF.fonte] || '') + '</b></div>' + (h > 0 && Math.abs(d) > .05 ? '<div class="aviso D">O mapa mede ' + virg(Math.abs(d) * 100, 0) + '% ' + (d > 0 ? 'a mais' : 'a menos') + ' que os hectares informados. Confira o contorno.</div>' : '') + '</div>';
}
function fazRevisarMapa() { const el = $('#rv'); if (!el) return; if (soPonto()) { const m = Mapa.criar(el, { centro: TF.cant[0], zoom: 18 }); m.map.dragging.disable(); m.map.touchZoom.disable(); L.marker(TF.cant[0], { icon: L.divIcon({ className: 'mon-est', html: '<i>' + ico(estIco(TF.cat)) + '</i>', iconSize: [34, 34], iconAnchor: [17, 17] }), keyboard: false, interactive: false }).addTo(m.grupo); S.mapa = m; } else S.mapa = miniMapa(el, TF.cant); }
async function salvarEstrutura() {
  const id = TF.alvo === 'fazenda' ? 'fazenda' : TF.eid || DB.novoId(), pts = TF.cant.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]), ponto = soPonto();
  const o = { cat: TF.cat, nome: TF.alvo === 'fazenda' ? TF.nome : (TF.nome || estTipo(TF.cat)[1]), fonte: TF.fonte, em: new Date().toISOString(), por: usuario() };
  if (ponto) Object.assign(o, { pos: pts[0], geo: null, ha: null }); else Object.assign(o, { geo: Geo.codifica(pts), pos: null, ha: +Geo.areaHa(pts).toFixed(2) });
  if (TF.alvo === 'fazenda') o.haDoc = numBR(TF.ha) > 0 ? numBR(TF.ha) : null;
  const nm = TF.alvo === 'fazenda' ? 'contorno da fazenda' : o.nome;
  Promise.resolve(DB.col('estruturas').set(id, o, TF.alvo === 'fazenda' ? 'Contorno da fazenda' : 'Estrutura ' + o.nome)).catch(() => toast('Não deu para salvar: ' + nm)); TF.mexeu = false;
  S.stack[S.stack.length - 1].guard = null; S.stack.pop(); const cur = S.stack[S.stack.length - 1]; if (cur && cur.t === 'faz') cur.p = Object.assign({}, cur.p, { sel: id });
  mostrar(-1); toast('Salvo: ' + nm);
}

