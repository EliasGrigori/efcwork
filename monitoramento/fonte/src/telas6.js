/* ===== telas6.js ===== */
/* Monitoramento · telas6.js — v0.6.9 · ferramentas do mapa (itens 9 e 11 da varredura na Cropwise, função e não visual):
   medir distância e área no mapa geral; halos (faixas de bordadura em volta dos talhões que estão no mapa);
   baixar contornos e halos em KML ou GeoJSON (Exporta). Nenhum dado real: tudo vem do que está no app. */

/* ---------- medir ---------- */
const MED = { on: false, pts: [], g: null };
/* revisor 19: milhar com ponto (pt-BR) */
const milhar = n => Math.round(n).toLocaleString('pt-BR');
const fmtM = m => (m >= 999.5 ? virg(m / 1000, m >= 10000 ? 1 : 2) + ' km' : milhar(m) + ' m');
const fmtHa = ha => (ha >= 0.995 ? (ha >= 100 ? milhar(ha) : virg(ha, 2)) + ' ha' : milhar(ha * 10000) + ' m²');
const MED_COR = '#ffffff'; /* revisor 19: a medida é branca; os halos são dourados */
function medirLiga() {
  if (MED.on) { medirFecha(); return; } if (!S.mapa) return; fecharDDs(); fechaHaloSh();
  const mp = S.mapa.map; if (!mp.getPane('medPane')) { mp.createPane('medPane').style.zIndex = 450; } /* revisor 12: a medida fica por cima dos talhões, mesmo depois de um redesenho */
  MED.r = MED.r && MED.r._map === mp ? MED.r : L.svg({ pane: 'medPane' });
  MED.on = true; MED.pts = []; MED.g = L.layerGroup().addTo(mp); mp.getContainer().classList.add('medindo'); S.mapa.captura = medirPonto; mp.doubleClickZoom.disable(); /* revisor 11 */
  const b = $('#medb'); if (b) { b.classList.add('on'); b.inert = false; b.removeAttribute('aria-hidden'); } $$('.mon-ctl [data-act=medir]').forEach(bt => { bt.classList.add('on'); bt.setAttribute('aria-pressed', 'true'); });
  const f = () => medirFecha(true); f.sheet = 'medir'; layers.push(f); setTimeout(syncHist, 0); medirRender();
}
/* daCamada: veio do Voltar (a camada já saiu da pilha) */
function medirFecha(daCamada) {
  if (!MED.on) return; MED.on = false; MED.pts = [];
  if (MED.g && S.mapa) { S.mapa.map.removeLayer(MED.g); S.mapa.map.getContainer().classList.remove('medindo'); S.mapa.captura = null; S.mapa.map.doubleClickZoom.enable(); } MED.g = null;
  const b = $('#medb'); if (b) { b.classList.remove('on'); b.inert = true; b.setAttribute('aria-hidden', 'true'); } $$('.mon-ctl [data-act=medir]').forEach(bt => { bt.classList.remove('on'); bt.setAttribute('aria-pressed', 'false'); });
  if (!daCamada) { const i = layers.findIndex(f => f.sheet === 'medir'); if (i >= 0) { layers.splice(i, 1); setTimeout(syncHist, 0); } }
}
function medirPonto(ll) { if (!MED.on) return; if (MED.ddAberto) { MED.ddAberto = false; return; } MED.pts.push(ll); medirRender(); }
function medirRender() {
  if (!MED.g) return; MED.g.clearLayers(); const P = MED.pts, cor = MED_COR, o = { pane: 'medPane', renderer: MED.r, interactive: false };
  if (P.length > 2) L.polygon(P, Object.assign({ color: cor, weight: 0, fillColor: cor, fillOpacity: .16, className: 'mon-med-area' }, o)).addTo(MED.g);
  if (P.length > 1) L.polyline(P, Object.assign({ color: cor, weight: 3, dashArray: '8 6', className: 'mon-med-linha' }, o)).addTo(MED.g);
  if (P.length > 2) L.polyline([P[P.length - 1], P[0]], Object.assign({ color: cor, weight: 2, dashArray: '2 6', opacity: .8 }, o)).addTo(MED.g);
  P.forEach((p, i) => L.circleMarker(p, Object.assign({ radius: i === P.length - 1 ? 6 : 5, color: '#1d1a14', weight: 2, fillColor: cor, fillOpacity: 1, className: 'mon-med-pt' }, o)).addTo(MED.g));
  const t = $('#med-t'), s = $('#med-s'), d = Geo.caminho(P);
  if (t) t.textContent = P.length < 2 ? (P.length ? (SO_PC() ? 'Clique' : 'Toque') + ' no próximo ponto' : (SO_PC() ? 'Clique' : 'Toque') + ' no mapa para marcar o primeiro ponto') : 'Distância ' + fmtM(d);
  if (s) s.textContent = P.length > 2 ? 'Área ' + fmtHa(Geo.areaHa(P)) + ' · perímetro ' + fmtM(d + Geo.dist(P[P.length - 1], P[0])) : P.length === 2 ? 'Com 3 pontos ou mais, mostra a área' : '';
  const u = $('#medb [data-act=medDesfaz]'), c = $('#medb [data-act=medLimpa]'); if (u) u.disabled = !P.length; if (c) c.disabled = !P.length;
}
const medBarHTML = () => '<div class="sobre mon-med" id="medb" role="status" aria-live="polite" inert aria-hidden="true"><div class="med-tx"><b id="med-t"></b><small id="med-s"></small></div>' +
  '<button class="ib" data-act="medDesfaz" aria-label="Desfazer o último ponto">' + ico('desfaz') + '</button><button class="ib" data-act="medLimpa" aria-label="Limpar">' + ico('lixo') + '</button><button class="ib" data-act="medir" aria-label="Fechar a medida">' + ico('fecha') + '</button></div>';

/* ---------- halos ---------- */
const HALO_CH = 'monitoramento-halo'; /* revisor 20 */
const HALO = (() => { try { const h = JSON.parse(localStorage.getItem(HALO_CH) || 'null'); const por = {}; if (h && h.por && typeof h.por === 'object') Object.keys(h.por).forEach(k => { const v = +h.por[k]; if (v >= 1 && v <= 500) por[k] = v; });
  return h && h.f1 > 0 ? { f1: +h.f1, f2: +h.f2 || 0, on: !!h.on, por } : { f1: 0, f2: 0, on: false, por }; } catch (e) { return { f1: 0, f2: 0, on: false, por: {} }; } })();
const guardaHalo = () => { try { localStorage.setItem(HALO_CH, JSON.stringify(HALO)); } catch (e) { /* sem armazenamento: vale só nesta sessão */ } };
/* os talhões que estão no mapa geral (o filtro de cultura e o "só atrasados" valem; encerrados não entram);
   setores de um pivô viram o pivô inteiro (um halo só em volta do círculo). v0.6.11: cada base tem a chave (talhão ou pivô) e a
   largura da faixa 1 (a do ajuste por área, ou a geral). todos = true: todas as áreas ativas, sem o filtro (as que a faixa não pode cobrir) */
function haloBases(todos) {
  const vis = todos ? D.areas : D.areas.filter(a => !((S.cult !== 'Todas' && a.cultura !== S.cult) || (S.atr && !(estado(a).venc < 0)))), out = [], pvs = {};
  vis.forEach(a => {
    if (a.tipo === 'setor' && a.pivoId) { const p = pivo(a.pivoId); if (p && p.centro && p.raioM && !pvs[p.id]) { pvs[p.id] = 1; const k = 'pv:' + p.id; out.push({ k, nome: p.nome, P: Geo.fatia(p.centro, p.raioM, 0, 360, 2).slice(1), w: HALO.por[k] || HALO.f1 }); } /* revisor 14: círculo fino, como o desenhado */ return; }
    /* v0.6.12: com ruas, a faixa sai da borda cultivada (cada pedaço cultivado vira uma base) */
    const an = a.util ? a.util.map(pg => pg[0]) : a.aneis && a.aneis.length > 1 ? a.aneis : [a.poly], k = 'a:' + a.id; an.forEach((P, i) => out.push({ k, nome: a.nome + (an.length > 1 ? ' (parte ' + (i + 1) + ')' : ''), nomeArea: a.nome, P, w: HALO.por[k] || HALO.f1 }));
  });
  return out;
}
const mNum = n => virg(n, n % 1 ? 1 : 0), r1 = n => Math.round(n * 10) / 10; /* revisor 10 */
/* v0.6.11 · ITEM 344 (a): a faixa fica só por fora. As faixas das áreas encostadas viram uma faixa só (união) e nenhuma faixa entra
   em talhão ou pivô ativo (diferença), mesmo nos que o filtro esconde. União e diferença pelo polygon-clipping (MIT, embutido).
   Se a conta falhar (desenho com defeito), volta ao jeito da v0.6.9: uma faixa por área, que pode se sobrepor. */
const PCLIP = () => (typeof polygonClipping !== 'undefined' ? polygonClipping : null);
const lnAnel = R => { const r = R.map(p => [p[1], p[0]]); r.push(r[0]); return r; };
const llAnel = R => { const r = R.slice(0, R.length > 1 && R[0][0] === R[R.length - 1][0] && R[0][1] === R[R.length - 1][1] ? -1 : undefined); return r.map(p => [p[1], p[0]]); };
/* rapidez: a faixa de cada área e a união dos talhões ficam guardadas enquanto o desenho não muda */
const HALO_CACHE = new WeakMap();
function haloRegiao(P, d) { let m = HALO_CACHE.get(P); if (!m) HALO_CACHE.set(P, m = new Map()); if (m.has(d)) return m.get(d); const h = Geo.haloAneis(P, d), r = h ? [lnAnel(h.ext)].concat(h.furos.map(lnAnel)) : null; m.set(d, r); return r; }
let HALO_B = null, HALO_B_AREAS = null;
/* v0.6.12: só a parte cultivada (o talhão sem as ruas; o pivô sem o centro e sem as ruas dos setores): a faixa pode entrar nelas */
function haloTalhoes(PC) { if (HALO_B_AREAS !== D.areas || !HALO_B) {
  const pvs = {}, pecas = [];
  D.areas.forEach(a => { if (a.tipo === 'setor' && a.pivoId) { const p = pivo(a.pivoId); if (p && p.centro && p.raioM) { const q = pvs[p.id] || (pvs[p.id] = { p, ruas: [] }); const ja = new Set(q.ruas.map(r => JSON.stringify(r.pts))); q.ruas = q.ruas.concat((a.ruas || []).filter(r => !ja.has(JSON.stringify(r.pts)))); } } /* v0.6.18 · revisor 12: a estrada do pivô e a divisa entram uma vez só */
    if (a.util) a.util.forEach(pg => pecas.push(pg.map(lnAnel))); else (a.aneis && a.aneis.length > 1 ? a.aneis : [a.poly]).forEach(R => pecas.push([lnAnel(R)])); });
  Object.keys(pvs).forEach(id => { const { p, ruas } = pvs[id], circ = Geo.fatia(p.centro, p.raioM, 0, 360, 2).slice(1), cen = +p.centroM > 0 ? { c: p.centro, r: +p.centroM } : null, u = (ruas.length || cen) ? Cultivo.util([circ], ruas, cen) : null;
    if (u) u.aneis.forEach(pg => pecas.push(pg.map(lnAnel))); else pecas.push([lnAnel(circ)]); });
  /* revisor 11 (v0.6.11): setores sem corte e o círculo coincidem quase; o círculo cobre as frestas */
  HALO_B = PC.union.apply(null, pecas); HALO_B_AREAS = D.areas; } return HALO_B; } /* o círculo do pivô e o desenho de cada setor */
/* a primeira conta do polygon-clipping é lenta (o navegador ainda não otimizou o código): uma conta pequena, com o app parado, adianta isso */
function haloAquece() { const PC = PCLIP(); if (!PC || haloAquece.feito) return; haloAquece.feito = true; const q = (x, y) => [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]];
  const vai = () => { try { PC.difference(PC.union(q(0, 0), q(.5, .5)), q(.2, .2)); if (D.areas && D.areas.length) { const B = haloTalhoes(PC), bs = haloBases(true).slice(0, 6), U = PC.union.apply(null, bs.map(b => { const h = Geo.haloAneis(b.P, 7); return h ? [lnAnel(h.ext)].concat(h.furos.map(lnAnel)) : null; }).filter(Boolean)); PC.difference(U, B); } } catch (e) { /* só adianta; a conta de verdade trata o erro */ } };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(vai, { timeout: 1200 }); else setTimeout(vai, 600); }
/* revisor 1: a área entra no nome da faixa se um ponto no meio da faixa dela (a meia largura) cai dentro dessa faixa.
   Os pontos de cada área são calculados uma vez por conta (meio) e testados primeiro pela caixa da feição (rapidez). */
function haloNomes(bs, an, meio) { const ns = [], cx = Geo.caixa(an[0]), naCaixa = q => q[0] >= cx[0][0] && q[0] <= cx[1][0] && q[1] >= cx[0][1] && q[1] <= cx[1][1];
  const dentroPg = q => naCaixa(q) && Geo.dentro(q, an[0]) && !an.slice(1).some(H => Geo.dentro(q, H));
  bs.forEach((b, i) => { const n = b.nomeArea || b.nome; if (ns.indexOf(n) >= 0) return; const h = meio[i]; if (h && h.some(dentroPg)) ns.push(n); }); return ns; }
/* rapidez: os pontos saem da faixa já calculada (a d metros): de cada ponto dela, anda do canto mais perto do talhão até a fração alvo/d */
const haloMeio = (bs, d, alvo) => bs.map(b => { const R = haloRegiao(b.P, d(b)); if (!R) return null; const fr = alvo(b) / d(b), c = Math.cos(b.P[0][0] * Math.PI / 180), out = [];
  for (let k = 0; k < R[0].length - 1; k += 3) { const q = [R[0][k][1], R[0][k][0]]; let mv = null, md = Infinity;
    b.P.forEach(v => { const dy = v[0] - q[0], dx = (v[1] - q[1]) * c, dd = dx * dx + dy * dy; if (dd < md) { md = dd; mv = v; } });
    out.push([mv[0] + (q[0] - mv[0]) * fr, mv[1] + (q[1] - mv[1]) * fr]); } return out; });
const haloRotulo = ns => (!ns.length ? 'Halo' : ns.length <= 3 ? ns.join(', ') : ns.slice(0, 2).join(', ') + ' e mais ' + (ns.length - 2));
let HALO_FALHA = false;
const areaPg = an => an.reduce((s, R, i) => s + (i ? -1 : 1) * Geo.areaM2(R), 0);
function haloFeicoes() {
  const f = []; HALO_FALHA = false; if (!(HALO.f1 > 0)) return f; const bs = haloBases(); if (!bs.length) return f; const PC = PCLIP(); if (!PC) return haloFeicoesSoltas(bs);
  let F1, F2 = [], U1; const reg = d => bs.map(b => haloRegiao(b.P, d(b))).filter(Boolean);
  try { /* revisor 7: só as contas do polygon-clipping ficam no try */
    const B = haloTalhoes(PC);
    U1 = PC.union.apply(null, reg(b => b.w)); F1 = PC.difference(U1, B);
    if (HALO.f2 > 0) F2 = PC.difference(PC.union.apply(null, reg(b => r1(b.w + HALO.f2))), U1, B);
  } catch (e) { HALO_FALHA = true; return haloFeicoesSoltas(bs); }
  const larg = (ns, d) => { const ws = []; bs.forEach(b => { if (ns.indexOf(b.nomeArea || b.nome) >= 0) { const v = d(b); if (ws.indexOf(v) < 0) ws.push(v); } }); ws.sort((x, y) => x - y); return ws.length ? ws : [d({ w: HALO.f1 })]; };
  const txt = ws => (ws.length > 1 ? 'de ' + mNum(ws[0]) + ' a ' + mNum(ws[ws.length - 1]) : 'até ' + mNum(ws[0]));
  const m1 = haloMeio(bs, b => b.w, b => b.w / 2), m2 = F2.length ? haloMeio(bs, b => r1(b.w + HALO.f2), b => b.w + HALO.f2 / 2) : null;
  /* revisor 9: lasca com menos de 1 m² (desenhos que quase coincidem) não vira faixa */
  F1.map(pg => pg.map(llAnel)).filter(an => areaPg(an) >= 1).forEach(an => { const ns = haloNomes(bs, an, m1), ws = larg(ns, b => b.w);
    f.push({ nome: haloRotulo(ns) + ' · faixa ' + txt(ws) + ' m', desc: 'Halo ' + txt(ws) + ' m da borda' + (ns.length ? ', em volta de ' + ns.join(', ') : ''), aneis: an, faixa: 1, estilo: 'halo' }); });
  F2.map(pg => pg.map(llAnel)).filter(an => areaPg(an) >= 1).forEach(an => { const ns = haloNomes(bs, an, m2), w1 = larg(ns, b => b.w), w2 = larg(ns, b => r1(b.w + HALO.f2));
    const t2 = w1.length === 1 ? 'de ' + mNum(w1[0]) + ' a ' + mNum(w2[0]) + ' m' : 'de mais ' + mNum(HALO.f2) + ' m';
    f.push({ nome: haloRotulo(ns) + ' · faixa 2, ' + t2, desc: 'Segunda faixa, ' + t2 + ' da borda' + (ns.length ? ', em volta de ' + ns.join(', ') : ''), aneis: an, faixa: 2, estilo: 'halo' }); });
  return f;
}
/* o jeito da v0.6.9 (uma faixa por área), só para quando a união falhar */
function haloFeicoesSoltas(bs) {
  const f = [];
  bs.forEach(b => { const a = b.w, z = r1(b.w + HALO.f2), h1 = Geo.haloAneis(b.P, a); if (!h1) return;
    f.push({ nome: b.nome + ' · faixa até ' + mNum(a) + ' m', desc: 'Halo de ' + mNum(a) + ' m em volta de ' + b.nome, aneis: [h1.ext, b.P].concat(h1.furos), faixa: 1, estilo: 'halo' });
    if (HALO.f2 > 0) { const h2 = Geo.haloAneis(b.P, z); if (!h2) return; const desc = 'Segunda faixa, de ' + mNum(a) + ' a ' + mNum(z) + ' m de ' + b.nome;
      f.push({ nome: b.nome + ' · faixa de ' + mNum(a) + ' a ' + mNum(z) + ' m', desc, aneis: [h2.ext, h1.ext], faixa: 2, estilo: 'halo' });
      h1.furos.forEach(H => f.push({ nome: b.nome + ' · faixa de ' + mNum(a) + ' a ' + mNum(z) + ' m (miolo)', desc, aneis: [H].concat(h2.furos.filter(q => Geo.dentro(q[0], H))), faixa: 2, estilo: 'halo' })); } });
  return f;
}
/* revisor 13: só recalcula e troca quando algo dos halos mudou (o redesenho do mapa geral não faz piscar) */
let HALO_K = null;
function desenhaHalos(forca) {
  const m = S.mapa; if (!m || !m.halos) return; const k = m.map._leaflet_id + '|' + JSON.stringify([HALO.on, HALO.f1, HALO.f2, HALO.por, S.cult, S.atr]), mesmo = k === HALO_K && HALO_K_AREAS === D.areas;
  if (!mesmo || forca) { HALO_K = k; HALO_K_AREAS = D.areas; m.halos(HALO.on ? haloFeicoes() : []); if (HALO.on && HALO_FALHA) toast('Algum desenho tem defeito: as faixas podem se sobrepor'); }
  $$('[data-act=haloAb]').forEach(bt => { bt.classList.toggle('on', HALO.on); bt.setAttribute('aria-pressed', String(HALO.on)); }); }
let HALO_K_AREAS = null;
function fechaHaloSh() { const i = layers.findIndex(f => f.sheet === 'gsh2'); if (i >= 0 && ($('#gsh2 [data-act=haloMostra]') || $('#gsh2 [data-act=haloPorSalva]'))) /* revisor 8 */ layers.splice(i, 1)[0](); }
function haloAbre(troca) {
  if (MED.on) medirFecha(); fecharDDs(); const ar = haloAreas(), n = ar.length, nPor = ar.filter(x => HALO.por[x.k]).length, R = troca && HALO_RAS ? HALO_RAS : HALO; if (!troca) HALO_RAS = null;
  (troca ? sheetTroca : sheet)('gsh2', '<div class="grip"></div><div class="sh-h"><h2>Halos</h2><button class="ib" style="margin:-8px -8px 0 0" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div><div class="sh-b">' +
    '<p style="margin:0 0 12px;color:var(--atx2)">Faixas em volta dos talhões que estão no mapa (o filtro vale). Para bordadura e divisa com vizinhos. ' + (n === 1 ? '1 área agora.' : n + ' áreas agora.') + '</p>' +
    '<div class="lin" style="gap:10px;align-items:flex-end"><label class="fld" style="flex:1"><span>Faixa 1 (metros)</span><input class="inp" id="h-f1" inputmode="decimal" value="' + (R.f1 ? virg(R.f1, R.f1 % 1 ? 1 : 0) : '') + '" placeholder="Ex.: 10"></label><label class="fld" style="flex:1"><span>Faixa 2, depois da 1</span><input class="inp" id="h-f2" inputmode="decimal" value="' + (R.f2 ? virg(R.f2, R.f2 % 1 ? 1 : 0) : '') + '" placeholder="Ex.: 20"></label></div>' +
    '<p style="margin:8px 0 0;color:var(--atx3);font-size:13px">A faixa 2 começa onde a faixa 1 termina: 10 e 20 marcam até 10 m e de 10 a 30 m da borda. Áreas encostadas ganham uma faixa só, por fora delas, e a faixa não entra em nenhum talhão.</p>' +
    '<button class="btn" data-act="haloPor" style="margin-top:12px;width:100%">' + ico('lapis') + (nPor ? 'Ajustar por área (' + (nPor === 1 ? '1 ajustada' : nPor + ' ajustadas') + ')' : 'Ajustar por área') + '</button>' +
    '<div class="aviso D" id="h-av" style="display:none;margin-top:10px"></div>' +
    '<div class="tag" style="margin:16px 0 6px">Baixar os halos</div><div class="lin"><button class="btn" data-act="haloBaixa" data-v="kml">' + ico('baixar') + 'KML</button><button class="btn" data-act="haloBaixa" data-v="geojson">' + ico('baixar') + 'GeoJSON</button></div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="haloDesliga"' + (HALO.on ? '' : ' disabled') + '>Desligar</button><button class="btn pr" data-act="haloMostra">Mostrar no mapa</button></div></div>');
}
/* v0.6.11 · ajuste por área: uma lista das áreas no mapa (talhão ou pivô inteiro), cada uma com a largura da faixa 1. Vazio = a geral. */
function haloAreas() { const vs = [], ks = {}; haloBases().forEach(b => { if (!ks[b.k]) { ks[b.k] = 1; vs.push({ k: b.k, nome: b.nomeArea || b.nome }); } }); return vs; }
function haloPorAbre() {
  const vs = haloAreas();
  sheetTroca('gsh2', '<div class="grip"></div><div class="sh-h"><h2>Ajustar por área</h2><button class="ib" style="margin:-8px -8px 0 0" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div><div class="sh-b">' +
    '<p style="margin:0;color:var(--atx2)">Largura da faixa 1 de cada área, em metros. Vazio usa a geral (' + mNum(HALO_RAS ? HALO_RAS.f1 : HALO.f1) + ' m). A faixa 2 continua igual para todas.</p>' +
    (vs.length ? '<div class="hp-l">' + vs.map((x, i) => '<label class="hp-r"><span>' + esc(x.nome) + '</span><input class="inp" inputmode="decimal" data-hk="' + esc(x.k) + '" aria-label="Faixa 1 de ' + esc(x.nome) + ' (metros)" value="' + (HALO.por[x.k] ? mNum(HALO.por[x.k]) : '') + '" placeholder="' + mNum(HALO_RAS ? HALO_RAS.f1 : HALO.f1) + '"></label>').join('') + '</div>' : '<p style="color:var(--atx3)">Nenhuma área no mapa com o filtro atual.</p>') +
    '<div class="aviso D" id="hp-av" style="display:none;margin-top:10px"></div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="haloPorVolta">Voltar</button><button class="btn pr" data-act="haloPorSalva">Salvar</button></div></div>');
}
function haloPorLe() {
  const ins = $$('#gsh2 [data-hk]'), av = $('#hp-av'), por = Object.assign({}, HALO.por); let erro = '';
  ins.forEach(el => { const v = String(el.value || '').trim().replace(',', '.'); if (v === '') { delete por[el.dataset.hk]; return; } const n = +v; if (!(n >= 1 && n <= 500)) { erro = erro || 'Cada área precisa de um número de 1 a 500 metros (ou fica vazia).'; return; } por[el.dataset.hk] = Math.round(n * 10) / 10; });
  if (av) { const novo = av.style.display === 'none' && erro; av.textContent = erro; av.style.display = erro ? '' : 'none'; if (novo) entra(av); } if (erro) return false;
  HALO.por = por; return true;
}
/* lê e confere as larguras; devolve false (com o aviso) se não servem */
function haloLe(rascunho) {
  const num = id => { const v = String(($('#' + id) || {}).value || '').trim().replace(',', '.'); return v === '' ? 0 : +v; }, f1 = num('h-f1'), f2 = num('h-f2'), av = $('#h-av');
  /* revisor 9: de 1 a 500 de verdade (0,04 não passa e vira zero) */
  const erro = !(f1 >= 1 && f1 <= 500) ? 'A faixa 1 precisa de um número de 1 a 500 metros.' : isNaN(f2) || !(f2 === 0 || (f2 >= 1 && f2 <= 500)) ? 'A faixa 2 precisa de um número de 1 a 500 metros (ou fica vazia).' : '';
  if (av) { const novo = av.style.display === 'none' && erro; av.textContent = erro; av.style.display = erro ? '' : 'none'; if (novo) entra(av); } if (erro) return false;
  const v = { f1: Math.round(f1 * 10) / 10, f2: Math.round(f2 * 10) / 10 }; if (rascunho) { HALO_RAS = v; return true; } HALO.f1 = v.f1; HALO.f2 = v.f2; return true;
}
/* revisor 10: o que foi digitado antes de "Ajustar por área" fica só como rascunho até Mostrar ou Salvar */
let HALO_RAS = null;

/* ---------- baixar contornos ---------- */
/* o talhão juntado tem vários contornos: cada um vira uma feição */
function feicoesTalhao(t) {
  const an = t.geo ? Geo.decodifica(t.geo) : [];
  /* v0.7.40: o estádio da área da última visita, no texto (KML) e como campo (GeoJSON) */
  const v = Sev.ultimaVisita(D.visitas, t.id) || (t.codigo ? Sev.ultimaVisita(D.visitas, (D.areas.find(a => a.nome === t.codigo) || {}).id) : null), ek = v ? estVisita(v, null) : null;
  const d = capital(t.cultura) + ' · ' + virg(t.hectares || 0, 2) + ' ha no documento' + (ek == null ? '' : ' · Estádio da área: ' + ESTADIOS[ek][1] + ' (visita ' + fmtD(v.data) + ')');
  const props = ek == null ? {} : { estadio: ESTADIOS[ek][1], estadio_visita: v.data };
  return an.map((A, i) => ({ nome: (t.codigo || 'Talhão') + (an.length > 1 ? ' (parte ' + (i + 1) + ')' : ''), desc: d, props, aneis: [A], estilo: 'contorno' }));
}
function feicaoEst(e) {
  const nome = e.id === 'fazenda' ? FAZ_NOME() : e.nome || estTipo(e.cat)[1], desc = e.id === 'fazenda' ? 'Contorno da fazenda' : estTipo(e.cat)[1];
  if (e.geo) return Geo.decodifica(e.geo).map(A => ({ nome, desc, aneis: [A], estilo: 'contorno' })); if (e.pos) return [{ nome, desc, ponto: e.pos }]; return [];
}
/* gaveta com os dois formatos; alvo = 'tal:<id>', 'est:<id>' ou 'faz:tudo' */
function baixarAbre(alvo, titulo, troca) {
  (troca ? sheetTroca : sheet)('gsh2', '<div class="grip"></div><div class="sh-h"><h2>' + esc(titulo) + '</h2><button class="ib" style="margin:-8px -8px 0 0" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div><div class="sh-b"><p style="margin:0;color:var(--atx2)">KML abre no Google Earth e volta neste app por "Importar arquivo". GeoJSON serve para o QGIS e outros sistemas.</p></div>' +
    (alvo === 'est:fazenda' ? '<div class="sh-b" style="padding-top:0"><div class="tag" style="margin-bottom:6px">O contorno e as estruturas, num arquivo só</div><div class="lin"><button class="btn" data-act="baixaFmt" data-v="faz:tudo|kml">' + ico('baixar') + 'KML</button><button class="btn" data-act="baixaFmt" data-v="faz:tudo|geojson">' + ico('baixar') + 'GeoJSON</button></div></div>' : '') +
    '<div class="sh-f">' + (alvo === 'est:fazenda' ? '<div class="tag" style="margin-bottom:6px">Só o contorno</div>' : '') + '<div class="lin"><button class="btn" data-act="baixaFmt" data-v="' + esc(alvo) + '|kml">' + ico('baixar') + 'KML</button><button class="btn" data-act="baixaFmt" data-v="' + esc(alvo) + '|geojson">' + ico('baixar') + 'GeoJSON</button></div></div>');
}
function baixaFmt(v) {
  const k = v.lastIndexOf('|'), alvo = v.slice(0, k), fmt = v.slice(k + 1), [tp, id] = [alvo.slice(0, 3), alvo.slice(4)]; let f = [], base = '';
  if (tp === 'tal') { const t = D.talhoes.find(x => x.id === id); if (t) { f = feicoesTalhao(t); base = (t.codigo || 'talhao') + ' contorno'; } }
  else if (tp === 'est') { const e = (D.estruturas || []).find(x => x.id === id); if (e) { f = feicaoEst(e); base = (e.id === 'fazenda' ? 'fazenda' : e.nome || estTipo(e.cat)[1]) + (e.geo ? ' contorno' : ' ponto'); } } /* revisor 19 */
  else if (tp === 'faz') { f = (D.estruturas || []).slice().sort((a, b) => (a.id === 'fazenda' ? -1 : b.id === 'fazenda' ? 1 : 0)).flatMap(feicaoEst); base = FAZ_NOME() + ' estruturas'; }
  if (!f.length) { toast('Nada para baixar: sem lugar marcado no mapa'); return; }
  voltar(); entregaArq(f, base, fmt);
}
/* revisor 5: no celular, a folha de compartilhar (Salvar em Arquivos, Drive, WhatsApp); no PC, o download */
function entregaArq(f, base, fmt) { Exporta.entrega(f, base, fmt, !SO_PC()).then(r => toast(r.como === 'share' ? 'Arquivo pronto: ' + r.nome : r.como === 'cancelou' ? 'Não foi salvo' : 'Baixado: ' + r.nome)); }

