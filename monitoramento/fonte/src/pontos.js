/* ===== pontos.js ===== */
/* Monitoramento · pontos.js — v0.7.14 · pontos de coleta no mapa (pedido do dono, 04/12/2026).
   O Cwork abre esta tela pela programação de coleta (porta.alvo com { talhao, pontos: { n, prog, mat, rot } }).
   Decisões do dono (questionário 04/12 08:1x):
   - o talhão (a parte cultivada) é dividido em n partes de área parecida, n = pontos por hectare × hectares (conta do Cwork);
     um ponto no meio de cada parte, numerados num caminho curto (do ponto mais ao norte, sem voltar);
   - duas opções: "Sempre os mesmos" (padrão: o mesmo talhão com o mesmo n dá sempre os mesmos pontos) ou "Sorteados nesta coleta"
     (as mesmas partes, mas o ponto é sorteado dentro de cada uma, igual para quem abrir a mesma programação);
   - o coletor TOCA no ponto; só vale se o GPS estiver dentro da margem;
   - a margem é proporcional à parte de cada ponto (no pivô a fatia é larga na borda e estreita no centro): metade da distância ao
     ponto mais perto, sem passar do raio do círculo de mesma área da parte, e nunca menos de 10 m.
   Os pontos marcados ficam neste celular (por programação). v0.7.17: o Cwork copia para a amostra ao lançar "Coletado". */
const Pontos = (function () {
  const RAD = Math.PI / 180;
  /* sorteio repetível: a mesma semente dá a mesma sequência em qualquer aparelho */
  const sorteio = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const semente = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  /* anéis do Geo.decodifica ([[lat,lng]...] por pedaço) ou polígonos com furos ([[borda, furos...]...]) viram polígonos com furos */
  const poligonos = l => (l || []).filter(x => Array.isArray(x) && x.length).map(x => Array.isArray(x[0][0]) ? x : [x]).filter(pg => pg[0] && pg[0].length >= 3);
  const dentroXY = (p, r) => { let w = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const yi = r[i][1], xi = r[i][0], yj = r[j][1], xj = r[j][0]; if (((yi > p[1]) !== (yj > p[1])) && (p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi)) w = !w; } return w; };
  const areaXY = r => { let s = 0; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
  /* o desenho → os pontos. o.chave (talhão + n) fixa as partes; o.sorteio (a programação) sorteia o ponto dentro de cada parte */
  function gerar(desenho, n, o) {
    o = o || {}; n = Math.max(1, Math.min(300, Math.round(+n || 0)));
    const pgs = poligonos(desenho); if (!pgs.length) return [];
    const ref = Geo.centro(pgs.map(pg => pg[0]).flat()), k = Math.cos(ref[0] * RAD);
    const xy = pgs.map(pg => pg.map(r => Geo.plano(r, ref)));
    const area = xy.reduce((s, pg) => s + Math.max(0, areaXY(pg[0]) - pg.slice(1).reduce((t, f) => t + areaXY(f), 0)), 0); if (!(area > 0)) return [];
    const alvo = Math.max(1500, Math.min(25000, n * 80)), d = Math.sqrt(area / alvo);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; xy.forEach(pg => pg[0].forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
    const am = []; for (let y = y0 + d / 2; y < y1; y += d) for (let x = x0 + d / 2; x < x1; x += d) { const p = [x, y]; if (xy.some(pg => dentroXY(p, pg[0]) && !pg.slice(1).some(f => dentroXY(p, f)))) am.push(p); }
    if (!am.length) return [];
    const nn = Math.min(n, am.length), sr = sorteio(semente(o.chave || 'pontos')), d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    /* começo espalhado (k-means++ com semente) e 25 voltas de Lloyd: cada parte fica com área parecida */
    const cs = [am[Math.floor(sr() * am.length)].slice()], dm = am.map(p => d2(p, cs[0]));
    while (cs.length < nn) { const tot = dm.reduce((s, v) => s + v, 0); let r = sr() * tot, i = 0; while (i < am.length - 1 && (r -= dm[i]) > 0) i++; cs.push(am[i].slice()); am.forEach((p, j) => { const v = d2(p, cs[cs.length - 1]); if (v < dm[j]) dm[j] = v; }); }
    const de = new Int32Array(am.length);
    for (let it = 0; it < 25; it++) {
      let mudou = false;
      am.forEach((p, j) => { let b = 0, bv = Infinity; for (let c = 0; c < cs.length; c++) { const v = d2(p, cs[c]); if (v < bv) { bv = v; b = c; } } if (de[j] !== b) { de[j] = b; mudou = true; } });
      const sx = new Float64Array(nn), sy = new Float64Array(nn), q = new Int32Array(nn); am.forEach((p, j) => { sx[de[j]] += p[0]; sy[de[j]] += p[1]; q[de[j]]++; });
      for (let c = 0; c < nn; c++) if (q[c]) cs[c] = [sx[c] / q[c], sy[c] / q[c]];
      if (!mudou && it) break;
    }
    const grupos = cs.map(() => []); am.forEach((p, j) => grupos[de[j]].push(p));
    const so = o.sorteio ? sorteio(semente((o.chave || '') + '|' + o.sorteio)) : null;
    /* o ponto é sempre uma amostra de dentro da parte: a mais perto do meio (num desenho com reentrância o meio pode cair fora) ou a sorteada */
    let pts = grupos.map((g, c) => { if (!g.length) return null; let p = g[0], bv = Infinity; if (so) p = g[Math.floor(so() * g.length)]; else g.forEach(a => { const v = d2(a, cs[c]); if (v < bv) { bv = v; p = a; } }); return { xy: p, m2: g.length * d * d }; }).filter(Boolean);
    const lado = Math.sqrt(area / pts.length);
    pts.forEach(p => { let m = Infinity; pts.forEach(q2 => { if (q2 !== p) m = Math.min(m, Math.sqrt(d2(p.xy, q2.xy))); }); p.raio = Math.round(Math.max(10, Math.min(isFinite(m) ? m / 2 : Infinity, Math.sqrt(p.m2 / Math.PI)))); p.faixa = Math.floor((y1 - p.xy[1]) / lado); });
    /* a ordem é um caminho curto: começa no ponto mais ao norte (o de mais à esquerda, no empate de faixa), vai sempre ao mais perto
       que falta e depois desfaz os cruzamentos (2-opt). Nas fatias do pivô, as faixas em zigue-zague faziam o número pular. */
    const dd = (a, b) => Math.sqrt(d2(a.xy, b.xy)), ini = pts.slice().sort((a, b) => a.faixa - b.faixa || a.xy[0] - b.xy[0])[0], rota = [ini], resto = pts.filter(x => x !== ini);
    while (resto.length) { const u = rota[rota.length - 1]; let bi = 0; for (let i = 1; i < resto.length; i++) if (dd(u, resto[i]) < dd(u, resto[bi])) bi = i; rota.push(resto.splice(bi, 1)[0]); }
    for (let volta = 0, melhorou = true; melhorou && volta < 30; volta++) { melhorou = false;
      for (let i = 1; i < rota.length - 2; i++) for (let j = i + 1; j < rota.length - 1; j++) {
        if (dd(rota[i - 1], rota[j]) + dd(rota[i], rota[j + 1]) < dd(rota[i - 1], rota[i]) + dd(rota[j], rota[j + 1]) - 0.01) { rota.splice(i, j - i + 1, ...rota.slice(i, j + 1).reverse()); melhorou = true; } } }
    pts = rota;
    return pts.map((p, i) => ({ k: i + 1, pos: [+(ref[0] + p.xy[1] / Geo.R / RAD).toFixed(7), +(ref[1] + p.xy[0] / (Geo.R * k) / RAD).toFixed(7)], raio: p.raio, m2: Math.round(p.m2) }));
  }
  return { gerar };
})();
if (typeof module !== 'undefined') module.exports = Pontos;

/* ---------- a tela ---------- */
const PT_GUARDA = 'monitoramento-pontos' + (typeof SUF_LOCAL !== 'undefined' ? SUF_LOCAL : '');
const PT_MODOS = [['fixos', 'Sempre os mesmos'], ['sorteio', 'Sorteados nesta coleta']];
const PT = { p: null, pts: [], gps: null, pos: null, prec: null, cam: null, toque: null, chegou: null };
const ptLe = () => { try { return JSON.parse(localStorage.getItem(PT_GUARDA) || '{}') || {}; } catch (e) { return {}; } };
const ptChave = p => String(p.prog || ('tal:' + p.id + ':' + (p.mat ? p.mat + ':' : '') + hojeStr())); /* v0.7.18: sem programação, cada material tem as suas marcas */
/* v0.7.17: p.antes = chaves antigas da mesma programação (o talhão do plano trocou de código no Cwork) */
function ptEstado(p) { const l = ptLe(), c = [ptChave(p)].concat(p.antes || []).find(x => l[x]), g = c ? l[c] : null; return { modo: g && g.modo === 'sorteio' ? 'sorteio' : 'fixos', feitos: (g && g.feitos) || {}, semente: (g && g.semente) || (c && c !== ptChave(p) ? c : ptChave(p)) }; }
/* v0.7.17: a marca só vale para o ponto em que foi feita (talhão redesenhado ou quantidade mudada mudam os pontos) e se for
   desta coleta: p.corte (do Cwork) = antes disto a programação nem existia, ou a coleta anterior foi desfeita ou cancelada */
function ptFeito(q, e) {
  const m = e.feitos[q.k]; if (!m) return false;
  if (Array.isArray(m.alvo) && !(Math.abs(m.alvo[0] - q.pos[0]) < 2e-6 && Math.abs(m.alvo[1] - q.pos[1]) < 2e-6)) return false;
  return !(Date.parse(m.em) <= Date.parse((PT.p && PT.p.corte) || ''));
}
/* v0.7.17: junto das marcas vai a lista dos pontos previstos (alvo), que o Cwork copia para a amostra no "Coletado" */
function ptGrava(p, e) {
  const g = ptLe(), c = ptChave(p), ant = g[c] || {};
  const alvo = PT.p === p && PT.pts.length ? PT.pts.map(q => ({ k: q.k, pos: q.pos })) : ant.alvo;
  g[c] = { modo: e.modo, feitos: e.feitos, semente: e.semente, alvo: alvo, ped: p.n != null ? p.n : ant.ped, em: new Date().toISOString() };
  /* guarda as 60 coletas mais novas; quem tem ponto marcado só sai depois de quem não tem */
  const tem = x => Object.keys((g[x] && g[x].feitos) || {}).length ? 1 : 0;
  Object.keys(g).sort((a, b) => (b === c) - (a === c) || tem(b) - tem(a) || String(g[b].em || '').localeCompare(String(g[a].em || ''))).slice(60).forEach(x => delete g[x]);
  try { localStorage.setItem(PT_GUARDA, JSON.stringify(g)); return true; }
  catch (e2) { /* celular sem espaço: solta as listas das outras coletas sem marca e tenta de novo */
    Object.keys(g).forEach(x => { if (x !== c && !tem(x)) delete g[x]; });
    try { localStorage.setItem(PT_GUARDA, JSON.stringify(g)); return true; } catch (e3) { toast('Não deu para guardar neste celular: libere espaço'); return false; }
  }
}
const ptDesenho = t => { const ar = areaDeTalhao(t); return ar.util && ar.util.length ? ar.util : ar.aneis; };
function ptCalcula(p) { const t = D.talhoes.find(x => x.id === p.id), e = ptEstado(p); if (!t || !t.geo) return []; return Pontos.gerar(ptDesenho(t), p.n, { chave: t.id + ':' + p.n, sorteio: e.modo === 'sorteio' ? e.semente : '' }); }
T.pontos = p => {
  const t = D.talhoes.find(x => x.id === p.id), e = ptEstado(p);
  if (!t || !t.geo) return '<div class="tela" data-s="pontos">' + topo('Pontos de coleta', '') + '<div class="form larg"><div class="aviso D">' + (t ? 'Este talhão ainda não tem o desenho no mapa: os pontos precisam dele.' : 'Este talhão não existe mais neste celular.') + '</div></div></div>';
  return '<div class="tela" data-s="pontos">' + topo('Pontos de coleta', [t.codigo, p.rot].filter(Boolean).join(' · '), '<button class="ib" data-act="ptImprime" aria-label="Imprimir o mapa dos pontos" title="Imprimir o mapa dos pontos">' + ico('impressora') + '</button>') +
    '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sobre mon-ctl"><button class="ib" data-act="ptCentra" aria-label="Centralizar em mim">' + ico('gps') + '</button></div></div>' +
    '<div class="rodape pt-pe"><div class="pt-st"><b id="pt-n"></b><small id="pt-prox"></small></div>' + ddHTML('ptModo', '', PT_MODOS, e.modo, { sobe: true, aria: 'Como os pontos são escolhidos' }) + '</div><div class="sheet" id="sh"></div></div>';
};
I.pontos = (n, p) => {
  const t = D.talhoes.find(x => x.id === p.id), el = n && n.querySelector('#mm'); if (!t || !t.geo || !el || !n.isConnected || el._leaflet_id) return;
  PT.p = p; PT.pts = ptCalcula(p); PT.toque = null; PT.chegou = null;
  if (PT.pts.length) ptGrava(p, ptEstado(p)); /* v0.7.17: os pontos previstos ficam guardados mesmo antes da primeira marca */
  const ar = areaDeTalhao(t); S.mapa = Mapa.criar(el, { centro: Geo.centro(ar.poly), zoom: 17 });
  L.polygon(formaArea(ar), { color: '#fff', weight: 2, fillColor: '#d9b46a', fillOpacity: .18, interactive: false, smoothFactor: .2 }).addTo(S.mapa.grupo);
  (ar.semCult || []).forEach(q => L.polygon(q, { color: '#fff', weight: 1, dashArray: '3 4', fillColor: '#2b2a25', fillOpacity: .62, interactive: false }).addTo(S.mapa.grupo));
  ptDesenha(); S.mapa.fit(formaArea(ar), { animar: false, padding: [30, 30] });
  if (navigator.geolocation) PT.gps = navigator.geolocation.watchPosition(g => { PT.pos = [g.coords.latitude, g.coords.longitude]; PT.prec = g.coords.accuracy; if (S.mapa) S.mapa.eu(PT.pos, PT.prec); ptInfo(); }, () => { ptInfo(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
  n._fim = () => { if (PT.gps != null && navigator.geolocation) navigator.geolocation.clearWatch(PT.gps); PT.gps = null; PT.pos = null; PT.prec = null; PT.cam = null; };
  ptInfo();
};
function ptDesenha() {
  const m = S.mapa; if (!m) return; const e = ptEstado(PT.p);
  m.grupo.eachLayer(l => { if (l.options && l.options._pt) m.grupo.removeLayer(l); });
  PT.pts.forEach(q => {
    const feito = ptFeito(q, e);
    L.marker(q.pos, { _pt: 1, keyboard: true, title: 'Ponto ' + q.k, icon: L.divIcon({ className: 'pt-mk' + (feito ? ' ok' : ''), html: '<b data-k="' + q.k + '">' + (feito ? ico('check') : q.k) + '</b>', iconSize: [44, 44], iconAnchor: [22, 22] }) })
      .on('click', () => ptToca(q.k)).addTo(m.grupo);
  });
  ptMargem();
}
/* a margem aparece só no próximo ponto (o mais perto que falta), para não encher o mapa de círculos */
function ptProximo() { const e = ptEstado(PT.p), falta = PT.pts.filter(q => !ptFeito(q, e)); if (!falta.length) return null; if (!PT.pos) return falta[0]; let b = falta[0], bv = Infinity; falta.forEach(q => { const v = Geo.dist(PT.pos, q.pos); if (v < bv) { bv = v; b = q; } }); return b; }
function ptMargem() { const m = S.mapa; if (!m) return; m.grupo.eachLayer(l => { if (l.options && l.options._ptm) m.grupo.removeLayer(l); }); const q = ptProximo(); if (q) L.circle(q.pos, { _ptm: 1, radius: q.raio, color: '#f2c14e', weight: 1.5, dashArray: '4 4', fill: false, interactive: false }).addTo(m.grupo); }
/* v0.7.15 (pedido do dono, 04/12): uma seta tracejada vai de onde a pessoa está até o próximo ponto (o mapa fica com o norte para
   cima, então a seta vale sem bússola), e o celular vibra uma vez ao entrar na margem dele */
function ptGuia(q) {
  const m = S.mapa; if (!m) return; m.grupo.eachLayer(l => { if (l.options && l.options._ptg) m.grupo.removeLayer(l); });
  if (!q || !PT.pos) return; const dd = Geo.dist(PT.pos, q.pos); if (dd <= q.raio) return;
  L.polyline([PT.pos, q.pos], { _ptg: 1, color: '#f2c14e', weight: 3, opacity: .95, dashArray: '2 8', lineCap: 'round', interactive: false }).addTo(m.grupo);
  const f = Math.min(.5, 40 / dd), meio = [PT.pos[0] + (q.pos[0] - PT.pos[0]) * f, PT.pos[1] + (q.pos[1] - PT.pos[1]) * f];
  L.marker(meio, { _ptg: 1, interactive: false, keyboard: false, icon: L.divIcon({ className: 'pt-seta', html: '<b style="transform:rotate(' + Math.round(Geo.rumo(PT.pos, q.pos)) + 'deg)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L19 19 L12 15 L5 19 Z"/></svg></b>', iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(m.grupo);
}
function ptChegada(q) {
  const dentro = !!(q && PT.pos && Geo.dist(PT.pos, q.pos) <= q.raio), k = dentro ? q.k : null;
  if (k && PT.chegou !== k) { vibra([90, 60, 90]); toast('Você chegou ao ponto ' + k + ': toque nele'); }
  PT.chegou = k;
}
function ptInfo() {
  const e = ptEstado(PT.p), tot = PT.pts.length, f = PT.pts.filter(q => ptFeito(q, e)).length, q = ptProximo(), a = $('#pt-n'), b = $('#pt-prox'); if (!a) return;
  ptGuia(q); ptChegada(q);
  a.textContent = f + ' de ' + tot + (tot === 1 ? ' ponto coletado' : ' pontos coletados');
  if (!q) b.textContent = 'Todos os pontos coletados.';
  else if (!PT.pos) b.textContent = 'Esperando o GPS. Próximo: ponto ' + q.k + '.';
  else { const dd = Math.round(Geo.dist(PT.pos, q.pos)); b.textContent = dd <= q.raio ? 'Você está no ponto ' + q.k + ': toque nele.' : 'Próximo: ponto ' + q.k + ' · ' + dd + ' m'; }
  if (q && PT.cam !== q.k) { PT.cam = q.k; ptMargem(); }
}
function ptToca(k) {
  const e = ptEstado(PT.p), q = PT.pts.find(x => x.k === k); if (!q) return;
  if (ptFeito(q, e)) { /* desmarcar pede um segundo toque */
    if (PT.toque && PT.toque.k === k && Date.now() - PT.toque.em < 4000) { delete e.feitos[k]; PT.toque = null; if (!ptGrava(PT.p, e)) return; PT.cam = null; ptDesenha(); ptInfo(); toast('Ponto ' + k + ' desmarcado'); }
    else { PT.toque = { k, em: Date.now() }; toast('Toque de novo para desmarcar o ponto ' + k); }
    return;
  }
  if (!PT.pos) { toast('Sem GPS ainda: espere o sinal para marcar o ponto ' + k); return; }
  const dd = Math.round(Geo.dist(PT.pos, q.pos));
  if (dd > q.raio) { toast('Chegue mais perto do ponto ' + k + ': faltam ' + (dd - q.raio) + ' m'); return; }
  e.feitos[k] = { em: new Date().toISOString(), alvo: q.pos, pos: PT.pos.map(v => +v.toFixed(7)), prec: PT.prec != null ? Math.round(PT.prec) : null, dist: dd };
  if (!ptGrava(PT.p, e)) return; /* celular cheio: o aviso de erro fica na tela, sem dizer "coletado" */
  PT.cam = null; ptDesenha(); ptInfo(); vibra(40);
  toast(PT.pts.every(x => ptFeito(x, e)) ? 'Ponto ' + k + ' coletado. Todos os pontos coletados.' : 'Ponto ' + k + ' coletado');
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-act]'); if (!b || !PT.p || !$('.tela[data-s=pontos]')) return;
  const a = b.dataset.act;
  if (a === 'ptImprime') ptFolhaEscolhe();
  else if (a === 'ptfMarca' && PTF) { const id = b.dataset.v; if (PTF.has(id)) PTF.delete(id); else PTF.add(id); b.setAttribute('aria-checked', PTF.has(id)); const c = b.querySelector('.ck'); if (c) c.classList.toggle('on', PTF.has(id)); ptfResumo(); }
  else if (a === 'ptfImprime' && PTF && PTF.size) { ptImprime([...PTF]); voltar(); }
  else if (a === 'ptCentra' && PT.pos && S.mapa) S.mapa.map.setView(PT.pos, Math.max(S.mapa.map.getZoom(), 18));
  else if (a === 'ptCentra') toast('Sem GPS ainda');
  else if (a === 'ddsel' && b.dataset.id === 'ptModo') {
    const e = ptEstado(PT.p), v = b.dataset.v === 'sorteio' ? 'sorteio' : 'fixos'; if (v === e.modo) return;
    if (PT.pts.some(q => ptFeito(q, e))) { /* trocar o jeito muda os pontos: com pontos marcados, não troca */ toast('Já há pontos marcados: desmarque todos para trocar.'); const d = $('[data-dd=ptModo] .ddb b'); if (d) d.textContent = PT_MODOS.find(x => x[0] === e.modo)[1]; document.querySelectorAll('[data-dd=ptModo] .ddl>button').forEach(x => x.setAttribute('aria-selected', x.dataset.v === e.modo)); return; }
    e.modo = v; ptGrava(PT.p, e); PT.pts = ptCalcula(PT.p); ptGrava(PT.p, ptEstado(PT.p)); PT.cam = null; ptDesenha(); ptInfo();
  }
});

/* ---------- v0.7.18 · pontos de coleta sem programação (pedido do dono, 04/12) ----------
   No detalhe do talhão, a janela retrátil "Pontos de coleta" (Solo, Folha ou Fruta). A quantidade segue a mesma conta do Cwork:
   pontos por hectare do talhão (ou, se o talhão não tiver, do tipo de coleta, que o Cwork informa) × hectares. */
const PT_MATS = [['solo', 'Solo', 'ptsSolo'], ['folha', 'Folha', 'ptsFolha'], ['fruta', 'Fruta', 'ptsFruta']];
const PT_ESCOLHA = 'Solo, folha ou fruta';
function ptPorHa(t, m) {
  const x = Number(t[m[2]]); if (x > 0) return x;
  try { const pc = Mon.ponte ? pcPorta() : null, tp = pc && typeof pc.pontosTipo === 'function' ? pc.pontosTipo() : null; return (tp && Number(tp[m[0]])) || 0; } catch (e) { return 0; }
}
const ptQtd = (t, m) => { const n = Math.round(ptPorHa(t, m) * (Number(t.hectares) || 0)); return n > 0 ? Math.min(300, n) : 0; };
function ptTalHTML(t) {
  return '<div class="pt-tal">' + ddHTML('talPts', 'Pontos de coleta', [['', PT_ESCOLHA]].concat(PT_MATS.map(m => { const n = ptQtd(t, m); return [m[0], m[1] + ' · ' + (n ? n + (n === 1 ? ' ponto' : ' pontos') : 'sem pontos por hectare')]; })), '', { sobe: true }) + '</div>';
}
document.addEventListener('click', ev => {
  const b = ev.target.closest && ev.target.closest('[data-act=ddsel][data-id=talPts]'); if (!b) return;
  /* é um botão de abrir, não um campo: a escolha não fica escrita nele */
  const rot = document.querySelector('[data-dd=talPts] .ddb b'); if (rot) rot.textContent = PT_ESCOLHA;
  document.querySelectorAll('[data-dd=talPts] .ddl>button').forEach(x => x.setAttribute('aria-selected', x.dataset.v === ''));
  const m = PT_MATS.find(x => x[0] === b.dataset.v), top = S.stack[S.stack.length - 1]; if (!m || !top || top.t !== 'talDet') return;
  const t = D.talhoes.find(x => x.id === top.p.id); if (!t) return;
  const n = ptQtd(t, m);
  if (!n) { toast(Number(t.hectares) > 0 ? 'Sem pontos por hectare para ' + m[1].toLowerCase() + ': preencha no talhão ou no tipo de coleta, no Cwork' : 'Este talhão está sem os hectares no cadastro'); return; }
  go('pontos', { id: t.id, n, mat: m[0], rot: m[1] });
});

/* ---------- v0.7.16 · a folha impressa (pedido do dono, 04/12: autorizou criar esta folha) ----------
   Para quem vai ao campo sem celular: código do talhão, material, data, o desenho com os pontos numerados e o caminho, a escala e o
   norte. Desenho em vetor (sem a foto de satélite, que não imprime bem); folha A4 em pé.
   v0.7.20 (pedido do dono, 04/12): escolhe as áreas na hora de imprimir; até 4 por lado da folha, com as fatias do mesmo pivô juntas
   e já marcadas; o que passar de 4 sai no lado seguinte. Mapa menor. */
const PT_ROT_MAT = { 'Solo': 'solo', 'Solo e raiz': 'solo', 'Raiz': 'solo', 'Folha': 'folha', 'Fruta': 'fruta' };
const ptPivoDe = t => (t.pivoGeo && t.pivoGeo.pivoId) || (t.monParte && t.monParte.pivoId) || '';
const ptTxN = n => n + (n === 1 ? ' ponto' : ' pontos');
/* as áreas que podem ir na folha: grupo 0 = esta e as fatias do mesmo pivô (na ordem do giro); 1 = outras programadas (o Cwork manda,
   com a quantidade de cada uma); 2 = os demais talhões desenhados (quantidade pela conta de pontos por hectare). q = o mesmo pedido
   que abriria o mapa daquela área, para o papel sair com os mesmos pontos do app */
function ptFolhaAreas() {
  const p = PT.p, t = p && D.talhoes.find(x => x.id === p.id); if (!t || !t.geo) return [];
  const prog = new Map((p.outras || []).map(o => [o.id, o])), piv = ptPivoDe(t), m = PT_MATS.find(x => x[0] === (p.mat || PT_ROT_MAT[p.rot] || 'solo'));
  const ang = x => x.pivoGeo && x.pivoGeo.rumo0 != null ? +x.pivoGeo.rumo0 : 999, cod = (a, b) => String(a.codigo).localeCompare(String(b.codigo), 'pt-BR', { numeric: true });
  return D.talhoes.filter(x => x.geo && (x.id === t.id || talhaoAtivo(x))).map(x => {
    const grupo = x.id === t.id || (piv && ptPivoDe(x) === piv) ? 0 : prog.has(x.id) ? 1 : 2, o = prog.get(x.id);
    const q = x.id === t.id ? p : o ? { id: x.id, n: o.n, prog: o.prog, antes: o.antes, rot: p.rot, mat: p.mat } : { id: x.id, n: ptQtd(x, m), mat: m[0], rot: p.rot };
    return { id: x.id, x, q, grupo, n: q.n };
  }).sort((a, b) => a.grupo - b.grupo || (a.grupo ? 0 : ang(a.x) - ang(b.x)) || cod(a.x, b.x));
}
/* o desenho de uma área, na medida W × H da caixa dela */
function ptFolhaMapa(t, lista, W, H) {
  const ar = areaDeTalhao(t), forma = formaArea(ar), aneis = (Array.isArray(forma[0][0]) ? forma : [forma]).map(r => Array.isArray(r[0][0]) ? r[0] : r), sem = (ar.semCult || []).map(q => q[0] || q);
  const ref = Geo.centro(aneis.flat()), pl = l => Geo.plano(l, ref), A = aneis.map(pl), Sx = sem.map(pl), Q = pl(lista.map(q => q.pos));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; A.flat().concat(Q).forEach(v => { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); });
  const pad = 40, k = Math.min((W - 2 * pad) / Math.max(1, x1 - x0), (H - 2 * pad) / Math.max(1, y1 - y0)), ox = (W - (x1 - x0) * k) / 2, oy = (H - (y1 - y0) * k) / 2;
  const X = v => (ox + (v[0] - x0) * k).toFixed(1), Y = v => (oy + (y1 - v[1]) * k).toFixed(1), pts = l => l.map(v => X(v) + ',' + Y(v)).join(' ');
  const passo = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(m => m * k >= 90) || 1000;
  const r = lista.length > 60 ? 9 : lista.length > 30 ? 11 : 13;
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" font-family="Source Sans 3,Arial,sans-serif">' +
    A.map(a => '<polygon points="' + pts(a) + '" fill="#f3efe4" stroke="#1e1b14" stroke-width="2"/>').join('') +
    Sx.map(a => '<polygon points="' + pts(a) + '" fill="#d9d4c7" stroke="#8d846c" stroke-width="1" stroke-dasharray="4 4"/>').join('') +
    '<polyline points="' + pts(Q) + '" fill="none" stroke="#8d846c" stroke-width="1.6" stroke-dasharray="6 5"/>' +
    Q.map((v, i) => '<circle cx="' + X(v) + '" cy="' + Y(v) + '" r="' + r + '" fill="#fff" stroke="#1e1b14" stroke-width="1.8"/><text x="' + X(v) + '" y="' + Y(v) + '" dy="' + (r * .35).toFixed(1) + '" text-anchor="middle" font-size="' + r + '" font-weight="700">' + lista[i].k + '</text>').join('') +
    '<g transform="translate(' + (W - 22) + ',32)"><path d="M0 -22 L9 6 L0 0 L-9 6 Z" fill="#1e1b14"/><text y="22" text-anchor="middle" font-size="14" font-weight="700">N</text></g>' +
    '<g transform="translate(' + pad + ',' + (H - 14) + ')"><path d="M0 0 H' + (passo * k).toFixed(1) + '" stroke="#1e1b14" stroke-width="3"/><path d="M0 -6 V6 M' + (passo * k).toFixed(1) + ' -6 V6" stroke="#1e1b14" stroke-width="2"/><text x="' + (passo * k + 8).toFixed(1) + '" y="5" font-size="13">' + passo + ' m</text></g></svg>';
}
function ptFolhaHTML(ids) {
  const p = PT.p; if (!p) return '';
  const todas = ptFolhaAreas(), l = todas.filter(a => a.n && (ids || [p.id]).indexOf(a.id) >= 0); if (!l.length) return '';
  const esc2 = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dados = a => ({ lista: a.id === p.id ? PT.pts : ptCalcula(a.q), modo: PT_MODOS.find(x => x[0] === ptEstado(a.q).modo)[1] });
  const um = l.length === 1, titulo = um ? 'Pontos de coleta · ' + l[0].x.codigo : 'Pontos de coleta', FRASE = 'Siga os números; colete perto de cada ponto.';
  const cab = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + esc2(um ? titulo : 'Pontos de coleta · ' + l.map(a => a.x.codigo).join(', ')) + '</title><style>@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:"Source Sans 3",Arial,sans-serif;color:#1e1b14}h1{font:600 20px Georgia,serif;margin:0 0 4px}h2{font:600 16px Georgia,serif;margin:0}p{margin:0 0 10px;font-size:13px;color:#5b5443}' +
    'svg{width:100%;height:auto;max-height:190mm;display:block}.lado{height:268mm;display:flex;flex-direction:column;overflow:hidden;break-after:page;page-break-after:always}.lado:last-of-type{break-after:auto;page-break-after:auto}.gr{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:5mm}.gr.dois{grid-template-columns:minmax(0,1fr)}.cx{min-height:0;display:flex;flex-direction:column;border:1px solid #cfc8b6;padding:3mm}.cx p{margin:0 0 2mm;font-size:12px}.cx svg{flex:1;min-height:0;height:100%;max-height:none}.pe{display:flex;justify-content:space-between;margin:3mm 0 0;font-size:11px}</style></head><body>';
  if (um) { const d = dados(l[0]); return cab + '<h1>' + esc2(titulo) + '</h1><p>' + esc2([p.rot, fmtDA(hojeStr()), ptTxN(d.lista.length), d.modo].filter(Boolean).join(' · ')) + '. ' + FRASE + '</p>' + ptFolhaMapa(l[0].x, d.lista, 700, 700) + '</body></html>'; }
  const dois = l.length === 2, lados = Math.ceil(l.length / 4);
  let h = '';
  for (let i = 0; i < lados; i++) {
    h += '<section class="lado"><h1>' + titulo + '</h1><p>' + esc2([p.rot, fmtDA(hojeStr())].filter(Boolean).join(' · ')) + '. ' + FRASE + '</p><div class="gr' + (dois ? ' dois' : '') + '">' +
      l.slice(i * 4, i * 4 + 4).map(a => { const d = dados(a); return '<div class="cx"><h2>' + esc2(a.x.codigo) + '</h2><p>' + esc2(ptTxN(d.lista.length) + ' · ' + d.modo) + '</p>' + ptFolhaMapa(a.x, d.lista, dois ? 700 : 400, dois ? 430 : 480) + '</div>'; }).join('') +
      '</div><p class="pe"><span>' + l.length + ' áreas</span><span>Lado ' + (i + 1) + ' de ' + lados + '</span></p></section>';
  }
  return cab + h + '</body></html>';
}
function ptImprime(ids) {
  const h = ptFolhaHTML(ids); if (!h) return; const v = document.getElementById('pt-folha'); if (v) v.remove();
  const fr = document.createElement('iframe'); fr.id = 'pt-folha'; fr.setAttribute('aria-hidden', 'true'); fr.style.cssText = 'position:fixed;width:0;height:0;border:0;left:-10px;top:-10px';
  fr.onload = () => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { toast('Não deu para abrir a impressão neste aparelho'); } };
  document.body.appendChild(fr); fr.srcdoc = h;
}

/* v0.7.20 · a janela de escolher as áreas (com um talhão só desenhado, imprime direto) */
let PTF = null;
const PT_GRUPOS = ['Esta área', 'Também programadas', 'Outros talhões'];
function ptFolhaEscolhe() {
  const l = ptFolhaAreas(); if (l.length < 2) return ptImprime();
  PTF = new Set(l.filter(a => a.grupo === 0 && a.n).map(a => a.id));
  const doPivo = l.filter(a => a.grupo === 0).length > 1; let g = -1;
  sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Imprimir o mapa<small>Até 4 áreas em cada lado da folha</small></h1></div>' +
    (l.length > 8 ? '<div class="pt-fb"><input class="inp" id="ptf-busca" type="search" placeholder="Procurar talhão" aria-label="Procurar talhão" autocomplete="off"></div>' : '') +
    '<div class="lista" id="ptf-l">' + l.map(a => {
      const h = a.grupo !== g ? '<p class="pt-fg" data-g="' + a.grupo + '">' + (a.grupo === 0 && doPivo ? 'Do mesmo pivô' : PT_GRUPOS[a.grupo]) + '</p>' : ''; g = a.grupo;
      return h + '<button type="button" class="row" data-act="ptfMarca" data-v="' + esc(a.id) + '" data-g="' + a.grupo + '" data-c="' + esc(String(a.x.codigo).toUpperCase()) + '" role="checkbox" aria-checked="' + PTF.has(a.id) + '"' + (a.n ? '' : ' disabled') + '><span class="ck' + (PTF.has(a.id) ? ' on' : '') + '">' + ico('check') + '</span><div class="g"><b>' + esc(a.x.codigo) + '</b><small>' + (a.n ? ptTxN(a.n) : 'Sem pontos por hectare') + '</small></div></button>';
    }).join('') + '</div><p class="pt-fr" id="ptf-res" aria-live="polite"></p><div class="rodape"><button class="btn" data-act="fecha">Cancelar</button><button class="btn pr" data-act="ptfImprime">' + ico('impressora') + 'Imprimir</button></div>');
  ptfResumo();
}
function ptfResumo() {
  const r = $('#ptf-res'), n = PTF ? PTF.size : 0, lados = Math.ceil(n / 4); if (!r) return;
  r.textContent = !n ? 'Marque pelo menos uma área.' : n + (n === 1 ? ' área · ' : ' áreas · ') + lados + (lados === 1 ? ' lado de folha' : ' lados de folha');
  const b = $('[data-act=ptfImprime]'); if (b) b.classList.toggle('des', !n);
}
document.addEventListener('input', ev => {
  if (!ev.target || ev.target.id !== 'ptf-busca') return; const v = ev.target.value.trim().toUpperCase(), vivos = new Set();
  document.querySelectorAll('#ptf-l .row').forEach(e => { const some = v && e.dataset.c.indexOf(v) < 0; e.hidden = !!some; if (!some) vivos.add(e.dataset.g); });
  document.querySelectorAll('#ptf-l .pt-fg').forEach(e => { e.hidden = !vivos.has(e.dataset.g); });
});

