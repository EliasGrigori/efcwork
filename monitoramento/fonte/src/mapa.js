/* ===== mapa.js ===== */
/* v0.7.41 · defeito aberto desde a v0.6.9 (o erro do Leaflet "_leaflet_pos" ao sair no meio de um zoom): a rodinha do mouse junta os giros
   por 40 ms antes de dar o zoom (ScrollWheelZoom._timer), e o fim da animação do zoom vem num tempo à parte. Se a tela fecha nesse meio,
   o zoom roda num mapa já desmontado. Antes de desmontar: cancela o zoom da rodinha que ainda vai acontecer e termina a animação. */
function paraZoomPendente(map) {
  try { const w = map.scrollWheelZoom; if (w) { clearTimeout(w._timer); w._delta = 0; w.disable(); } } catch (e) {}
  try { if (map._animatingZoom && map._onZoomTransitionEnd) map._onZoomTransitionEnd(); } catch (e) {}
  try { clearTimeout(map._transitionEndTimer); } catch (e) {}
}
/* Monitoramento · mapa.js — mapa de verdade (Leaflet 1.9, BSD-2) com satélite, áreas, pinos, caminho e mapa de calor. Prefixo: Mapa.
   Mapa de calor: camada própria em canvas (interpolação suave, cortada pelo contorno da área). O plugin leaflet.heat foi avaliado e
   NÃO entrou: ele pinta fora do talhão e trabalha em pixels, não em metros. */
/* v0.4.1 · com "reduzir movimento" ligado no celular, o mapa não voa nem desliza */
const REDUZ_MOV = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/* v0.7.23 · ITENS 719 a 722 (pedido do dono, 05/12 06:23; página respondida 08:14): ao VER o pivô no mapa, o miolo sem cultivo vira
   o furo de uma rosca. As linhas que caem dentro do miolo somem (as divisas e a borda do miolo), o fundo continua escuro como antes e um
   ponto marca o centro. Ao editar (Editar o pivô e Novo pivô desenham por conta própria) nada muda. roscaCorta devolve os pedaços das
   linhas dos anéis que ficam a r metros ou mais do centro (conta plana em metros; vale para o tamanho de um pivô). */
function roscaCorta(aneis, cen, r) {
  const k = Math.cos(cen[0] * Math.PI / 180), xy = p => [(p[1] - cen[1]) * 111320 * k, (p[0] - cen[0]) * 110540], ll = q => [cen[0] + q[1] / 110540, cen[1] + q[0] / (111320 * k)];
  const out = []; let cur = null; const fecha = () => { if (cur && cur.length > 1) out.push(cur); cur = null; };
  aneis.forEach(R0 => {
    if (!R0 || R0.length < 2) return; const R = R0.slice(); const f = R[0], l = R[R.length - 1]; if (f[0] !== l[0] || f[1] !== l[1]) R.push(f); cur = null;
    for (let i = 0; i + 1 < R.length; i++) {
      const a = xy(R[i]), b = xy(R[i + 1]), dx = b[0] - a[0], dy = b[1] - a[1], A = dx * dx + dy * dy, B = 2 * (a[0] * dx + a[1] * dy), C = a[0] * a[0] + a[1] * a[1] - r * r;
      let pd;
      if (A < 1e-9) pd = C >= 0 ? [[0, 1]] : [];
      else { const D = B * B - 4 * A * C; if (D <= 0) pd = [[0, 1]]; else { const q = Math.sqrt(D), t1 = (-B - q) / (2 * A), t2 = (-B + q) / (2 * A); pd = [[0, Math.min(1, t1)], [Math.max(0, t2), 1]].filter(x => x[1] - x[0] > 1e-9); } }
      if (!pd.length) { fecha(); continue; }
      pd.forEach(([t0, t1]) => { const p0 = t0 === 0 ? R[i] : ll([a[0] + t0 * dx, a[1] + t0 * dy]), p1 = t1 === 1 ? R[i + 1] : ll([a[0] + t1 * dx, a[1] + t1 * dy]); if (cur && t0 === 0) cur.push(p1); else { fecha(); cur = [p0, p1]; } if (t1 < 1) fecha(); });
    }
    fecha();
  });
  return out;
}
/* os anéis de uma forma do Leaflet (um anel, vários anéis ou várias formas com furos) */
const roscaAneis = f => !Array.isArray(f) || !f.length ? [] : typeof f[0][0] === 'number' ? [f] : f.reduce((s, x) => s.concat(roscaAneis(x)), []);
/* o miolo do pivô de uma área de setor: { c, r } ou null */
const roscaMiolo = a => { if (!a || a.tipo !== 'setor' || !a.pivoId || typeof pivo !== 'function') return null; const p = pivo(a.pivoId); return p && p.centro && +p.centroM > 0 ? { c: p.centro, r: +p.centroM } : null; };
const Mapa = (function () {
  /* SATÉLITE: padrão Esri World Imagery (precisa de atribuição; conferir os termos de uso antes de publicar para a equipe) */
  const TILES = { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: 'Imagens © Esri, Maxar, Earthstar Geographics', maxNativeZoom: 18, maxZoom: 20 };
  const HEX = { A: '#d9b46a' /* v0.6.6: talhão escolhido na lista */, E: '#2e8b57', C: '#d9a227', D: '#cf4a3c', X: '#9aa0a6', S: '#cfd3d8', V: '#9aa0a6', F: '#5f6368' };
  const RGB = { E: [46, 139, 87], C: [217, 162, 39], D: [207, 74, 60] };
  const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  /* camada de calor em canvas */
  const Calor = L.Layer.extend({
    initialize(op) { this.op = op; },
    onAdd(map) {
      this._map = map; const c = this._c = L.DomUtil.create('canvas', 'mon-calor'); c.style.pointerEvents = 'none';
      map.getPane('overlayPane').appendChild(c); map.on('moveend zoomend resize giro', this._r, this); map.on('zoomstart', this._oculta, this); this._r();
    },
    onRemove(map) { map.off('moveend zoomend resize giro', this._r, this); map.off('zoomstart', this._oculta, this); this._c.remove(); },
    _oculta() { this._c.style.opacity = 0; },
    _r() {
      /* v0.6.19: com o mapa girado, o calor cobre a diagonal da tela (os cantos não ficam sem cor) */
      const m = this._map, c = this._c, s0 = m.getSize(), op = this.op, dg = Math.hypot(s0.x, s0.y), fx = m._giroAng ? Math.ceil((dg - s0.x) / 2) : 0, fy = m._giroAng ? Math.ceil((dg - s0.y) / 2) : 0, s = s0.add([2 * fx, 2 * fy]); c.width = s.x; c.height = s.y; L.DomUtil.setPosition(c, m.containerPointToLayerPoint([-fx, -fy])); c.style.opacity = 1; /* revisor 6: um quadrado da diagonal */
      const cp = ll => m.latLngToContainerPoint(ll).add([fx, fy]), x = c.getContext('2d'), pts = op.pontos.map(p => { const q = cp([p.lat, p.lng]); return { x: q.x, y: q.y, v: p.v }; });
      if (!pts.length) return;
      x.save(); x.beginPath(); op.poly.forEach((p, i) => { const q = cp(p); i ? x.lineTo(q.x, q.y) : x.moveTo(q.x, q.y); }); x.closePath(); x.clip();
      const mpp = 40075016.686 * Math.cos(m.getCenter().lat * Math.PI / 180) / Math.pow(2, m.getZoom() + 8), sig = Math.max(14, op.espM * .75 / mpp), st = Math.max(2, Math.round(sig / 9)), lim = op.limites;
      for (let py = 0; py < s.y; py += st) for (let px = 0; px < s.x; px += st) {
        let sw = 0, sv = 0;
        for (const p of pts) { const dx = px - p.x, dy = py - p.y, d2 = dx * dx + dy * dy; if (d2 > 16 * sig * sig) continue; const w = Math.exp(-d2 / (2 * sig * sig)); sw += w; sv += w * p.v; }
        if (sw < .04) continue; const v = sv / sw; let col;
        if (op.modo === 'zona') col = RGB[v >= lim.d ? 'D' : v >= lim.c ? 'C' : 'E'];
        else col = v <= 0 ? RGB.E : v < lim.c ? mixc(RGB.E, RGB.C, v / lim.c) : v < lim.d ? mixc(RGB.C, RGB.D, (v - lim.c) / (lim.d - lim.c)) : RGB.D;
        x.fillStyle = 'rgba(' + col.join(',') + ',' + Math.min(.78, sw * 1.1).toFixed(2) + ')'; x.fillRect(px, py, st + 1, st + 1);
      }
      x.restore();
    }
  });

  const pinoHtml = (nivel, num, o) => {
    const cor = o.cor === false ? '#3a3f4a' : HEX[nivel] || HEX.X, tx = (nivel === 'C' || nivel === 'S') && o.cor !== false ? '#2a1f00' : '#fff';
    return '<svg class="pn-s" width="34" height="44" viewBox="-17 -40 34 44"><ellipse cx="0" cy="0" rx="7" ry="2.4" fill="rgba(0,0,0,.35)"/><path d="M0 0L-6.5 -10A12 12 0 1 1 6.5 -10Z" fill="' + cor + '" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>' +
      (o.num ? '<text x="0" y="-14.5" text-anchor="middle" font-size="11" font-weight="700" fill="' + tx + '" style="font-family:var(--f)">' + num + '</text>' : '<circle cx="0" cy="-18" r="3" fill="#fff"/>') + '</svg>' +
      (o.foto ? '<i class="pn-f"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg></i>' : '') + (o.val != null ? '<b class="pn-v">' + o.val + '</b>' : '');
  };

  /* pior nível entre pinos: Dano, Controle, Equilíbrio, Sem situação, sem visita */
  const PESO_PINO = { D: 5, C: 4, E: 3, S: 2, V: 1, X: 0 };
  const piorPino = (a, b) => (a == null ? b : (PESO_PINO[b] || 0) > (PESO_PINO[a] || 0) ? b : a);
  /* agrupa pinos que ficariam a menos de 40 px um do outro na tela (o pino tem 34 px e o círculo 36 px). Junta de novo até nenhum
     círculo encostar em outro (círculos encostados também se cobririam). O pino escolhido fica sozinho. */
  const RAIO_GRUPO = 40, AREA_PEQ = 40; /* v0.6.11: talhão com menos de 40 px na tela entra no agrupamento */
  function agrupaPinos(m, pontos, sel) {
    let gs = pontos.map(p => { const q = m.latLngToLayerPoint([p.lat, p.lng]); return { ps: [p], x: q.x, y: q.y, fixo: p.i === sel }; }), mudou = true;
    while (mudou) { mudou = false;
      for (let i = 0; i < gs.length && !mudou; i++) for (let j = i + 1; j < gs.length; j++) { const A = gs[i], B = gs[j]; if (A.fixo || B.fixo) continue;
        const dx = A.x - B.x, dy = A.y - B.y; if (dx * dx + dy * dy < RAIO_GRUPO * RAIO_GRUPO) { const n = A.ps.length + B.ps.length;
          A.x = (A.x * A.ps.length + B.x * B.ps.length) / n; A.y = (A.y * A.ps.length + B.y * B.ps.length) / n; A.ps = A.ps.concat(B.ps); gs.splice(j, 1); mudou = true; break; } } }
    return gs.map(g => g.ps);
  }
  /* v0.7.3: o mapa que vai até a pessoa (abre.js) anima o zoom; se a tela trocar no meio, o fim da animação chegava num mapa já
     desmontado (erro '_leaflet_pos'). O fim da animação de um mapa desmontado não faz nada. */
  if (!L.Map.prototype._monZt) { const zt = L.Map.prototype._onZoomTransitionEnd; L.Map.prototype._onZoomTransitionEnd = function () { if (!this._mapPane || !this._container) return; return zt.apply(this, arguments); }; L.Map.prototype._monZt = true; }
  function criar(el, op) {
    op = op || {};
    const map = L.map(el, { zoomControl: false, attributionControl: true, zoomSnap: 0.25, zoomDelta: 1, wheelPxPerZoomLevel: 90, preferCanvas: false, tap: true, maxZoom: TILES.maxZoom, zoomAnimation: true }).setView(op.centro || [-5.2731, -38.1547], op.zoom || 15);
    map.attributionControl.setPrefix(false);
    /* v0.6.22 · relato do dono (30/11, 10h36): tocar de novo num quadrante já aberto fazia o mapa tremer. O voo do Leaflet (flyToBounds)
       sempre afasta e volta, mesmo quando o mapa já está no destino. Agora: já está lá, não voa; só precisa andar no mesmo zoom, desliza
       em 350 ms; mudar de zoom continua com o voo. */
    const voa = map.flyToBounds;
    map.flyToBounds = function (b, o) {
      const t = this._getBoundsCenterZoom(L.latLngBounds(b), o || {}), dz = Math.abs(t.zoom - this.getZoom()), d = this.project(this.getCenter(), t.zoom).distanceTo(this.project(t.center, t.zoom));
      if (dz < .05 && d < 3) return this;
      if (dz < .05) return this.panTo(t.center, { animate: !REDUZ_MOV(), duration: .35 });
      return voa.call(this, b, o);
    };
    /* v0.6.19 · ITEM 420: girar o mapa com motor nosso (giro.js); por enquanto no editor do desenho e no mapa geral */
    if (op.giro && typeof Giro !== 'undefined') Giro.liga(map, { gestos: op.giro !== 'sem-gestos' });
    const tile = L.tileLayer(TILES.url, { attribution: TILES.attr, maxNativeZoom: TILES.maxNativeZoom, maxZoom: TILES.maxZoom, crossOrigin: true, keepBuffer: 4, updateWhenIdle: false }).addTo(map);
    /* v0.6.7 revisor 14: a fazenda tem a sua própria camada, por baixo dos talhões (o SVG dos talhões fica por cima) */
    map.createPane('fzPane').style.zIndex = 390; const fzR = L.svg({ pane: 'fzPane' });
    map.createPane('haloPane').style.zIndex = 385; const haloR = L.svg({ pane: 'haloPane' }); /* revisor 12: halos numa camada própria, abaixo da fazenda e dos talhões */
    const haloG = L.layerGroup().addTo(map);
    let fazG = L.layerGroup().addTo(map); const grupo = L.layerGroup().addTo(map), fixosG = L.layerGroup().addTo(map), rot = [];
    const api = {
      map, tile, grupo,
      /* v0.6.5 · M60-07: limpar(true) troca suave: o desenho velho some (opacidade, 150 ms) enquanto o novo aparece por cima */
      limpar(suave) {
        const velhos = []; grupo.eachLayer(l => velhos.push(l)); api._entra = false;
        if (suave && velhos.length && !REDUZ_MOV()) {
          /* desenho que ainda estava entrando (troca seguida de outra, ex.: o filtro grava e o banco avisa de novo) sai na hora; o anterior continua sumindo */
          velhos.forEach(l => { const el = l.getElement && l.getElement(); if (el && el.classList.contains('mon-entra') && !el.classList.contains('mon-sai')) grupo.removeLayer(l); else if (el) el.classList.add('mon-sai'); });
          /* v0.6.10: os pinos ficam num grupo próprio dentro do desenho; somem junto (150 ms) */
          velhos.forEach(l => { if (!l.getElement && l.eachLayer) l.eachLayer(x => { const el = x.getElement && x.getElement(); if (el) el.classList.add('mon-sai'); }); });
          setTimeout(() => velhos.forEach(l => { if (grupo.hasLayer(l)) grupo.removeLayer(l); }), 150); api._entra = true;
        } else grupo.clearLayers();
        api._pin = null; api._entraPin = api._entra;
        if (api._calor) { map.removeLayer(api._calor); api._calor = null; }
      },
      fit(poly, o) { const b = L.latLngBounds(poly); const op2 = Object.assign({ padding: [24, 24], maxZoom: 19 }, o || {}); if ((o && o.animar === false) || REDUZ_MOV()) map.fitBounds(b, Object.assign({}, op2, { animate: false })); /* v0.6.6: sem animação de verdade (antes o zoom ainda animava, e sair da tela no meio dava erro do Leaflet) */ else map.flyToBounds(b, Object.assign({ duration: .5, easeLinearity: .25 }, op2)); },
      /* áreas coloridas pela severidade; rótulo com nome e dias */
      areas(lista, o) {
        rot.length = 0; const ar = api._ar = { o, lista: [], chave: null, mk: new Map(), pontos: new Set() };
        lista.forEach(a => {
          const e = o.estado(a), esm = o.esmaecer && o.esmaecer(a), sel = o.sel === a.id;
          const mi = roscaMiolo(a), fm = Mapa.forma(a); /* v0.7.23: a rosca */
          const pg = L.polygon(fm, { stroke: !mi, smoothFactor: 0.2 /* ITEM 279: o Leaflet não simplifica a curva do pivô (antes tirava pontos até 1 px e voltavam as quinas) */, color: '#fff', weight: sel ? 3.5 : 2.2, fillColor: e.cor || HEX[e.nivel] || HEX.X, fillOpacity: o.neutro ? .05 : esm ? .22 : e.cor ? .78 : .68 /* v0.7.31: a camada escolhida traz a cor */, opacity: esm ? .5 : 1, lineJoin: 'round', className: 'mon-area', interactive: !o.neutro }).addTo(grupo);
          pg.on('click', ev => { L.DomEvent.stopPropagation(ev); if (api.captura) { api.captura([ev.latlng.lat, ev.latlng.lng]); return; } o.onClick && o.onClick(a); }); /* v0.6.9: medindo, o toque marca o ponto */
          const reg = { a, pg, mk: null, nivel: e.nivel, cor: e.cor || null, fora: !!esm || e.nivel === 'F', un: a.pivoId || a.id, ex: [] };
          /* v0.6.12 · partes sem cultivo (ruas e centro do pivô): escuras e tracejadas por cima do talhão, sem toque */
          if (a.semCult && o.semCult !== false) a.semCult.forEach(q => reg.ex.push(L.polygon(q, { stroke: !mi, color: '#fff', weight: 1, opacity: esm ? .45 : .9, dashArray: '3 4', fillColor: '#2b2a25', fillOpacity: esm ? .3 : .62, interactive: false, className: 'mon-sc', smoothFactor: 0.2 /* v0.7.24: o Leaflet não simplifica o miolo nem as ruas */ }).addTo(grupo)));
          if (mi) { /* v0.7.23 · ITENS 719 e 720: o contorno do setor e o das partes sem cultivo, menos o que cai dentro do miolo */
            roscaCorta(roscaAneis(fm), mi.c, mi.r).forEach(ln => reg.ex.push(L.polyline(ln, { color: '#fff', weight: sel ? 3.5 : 2.2, opacity: esm ? .5 : 1, lineJoin: 'round', smoothFactor: 0.2, interactive: false, className: 'mon-ros' }).addTo(grupo)));
            if (a.semCult && o.semCult !== false) roscaCorta(roscaAneis(a.semCult), mi.c, mi.r + Math.max(0.5, mi.r * 0.01)).forEach(ln => reg.ex.push(L.polyline(ln, { color: '#fff', weight: 1, opacity: esm ? .45 : .9, dashArray: '3 4', interactive: false, className: 'mon-ros mon-sc', smoothFactor: 0.2 }).addTo(grupo)));
            if (!a.semCult && a.rumo0 != null) reg.ex.push(L.polygon(Geo.setor(mi.c, mi.r, a.rumo0, a.rumo1, PASSO_ARCO), { stroke: false, fillColor: '#2b2a25', fillOpacity: esm ? .3 : .62, interactive: false, className: 'mon-sc mon-ros-f', smoothFactor: 0.2 }).addTo(grupo)); /* a parte em pousio também mostra o furo, para a rosca ficar inteira */
            if (!ar.pontos.has(a.pivoId)) { ar.pontos.add(a.pivoId); reg.ex.push(L.circleMarker(mi.c, { radius: 2.5, stroke: false, fillColor: '#fff', fillOpacity: esm ? .5 : .9, interactive: false, className: 'mon-ros mon-ros-c' }).addTo(grupo)); } /* ITEM 719 OPÇÃO 4: só um ponto no centro */
          } /* revisor 3, 4 e 5: esmaecidos e encerrados não entram; o pivô conta como uma área */ ar.lista.push(reg);
          if (o.rotulos !== false) { const c = Geo.centro(a.poly), ct = a.tipo === 'setor' && a.pivoId ? o.centroSetor && o.centroSetor(a) || c : c; const mk = L.marker(ct, { interactive: false, keyboard: false, /* v0.7.39 · ITEM 972: etiqueta não é botão */ icon: L.divIcon({ className: 'mon-rot' + (esm ? ' esm' : ''), html: (e.nivel === 'D' ? '<i class="alerta" aria-label="Dano"><svg viewBox="0 0 24 24"><path d="M12 3L2 21h20z"/><path d="M12 10v5M12 17.5v.5" stroke="#b33a32" stroke-width="2.6" stroke-linecap="round"/></svg></i>' : '') + '<b>' + String(a.nome).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) + '</b><span>' + (e.rot || (e.dias == null ? 'sem visita' : e.dias < 0 ? 'data à frente' : e.dias === 0 ? 'hoje' : e.dias === 1 ? 'ontem' : 'há ' + e.dias + ' dias')) + '</span>' /* v0.6.30 · ITEM 465 */ /* revisor 5: nome com escape */, iconSize: [112, 34], iconAnchor: [56, 17] }) }).addTo(grupo); rot.push([pg, mk]); reg.mk = mk; }
        });
        api.rotulosAuto(); api._areaAgrupa(false);
        if (api._entra) { const novos = []; grupo.eachLayer(l => { const el = l.getElement && l.getElement(); if (el && !el.classList.contains('mon-sai')) novos.push(el); }); novos.forEach(e => e.classList.add('mon-entra')); setTimeout(() => novos.forEach(e => e.classList.remove('mon-entra')), 160); api._entra = false; }
      },
      /* esconde o rótulo de área que ficou pequena demais na tela (volta ao aproximar) */
      rotulosAuto() { rot.forEach(([pg, mk]) => { const b = pg.getBounds(), p1 = map.latLngToContainerPoint(b.getNorthWest()), p2 = map.latLngToContainerPoint(b.getSouthEast()); const el = mk.getElement(); if (el) el.style.display = (Math.abs(p2.x - p1.x) < 70 || Math.abs(p2.y - p1.y) < 36) ? 'none' : ''; }); },
      /* v0.6.10 · com o mapa afastado, os pinos que ficariam um em cima do outro viram um círculo com o número deles (como na Cropwise).
         A cor do círculo é a pior entre os pinos dele. Tocar no círculo aproxima até eles. O pino escolhido nunca entra num círculo.
         No zoom máximo não agrupa (pinos no mesmo lugar ficam visíveis um por cima do outro, como antes). */
      /* v0.6.11 · ITEM 353 aprovado: no mapa geral, com o mapa afastado, os talhões que ficaram pequenos na tela (menos de 40 px) e
         perto um do outro viram um círculo com o número deles, na cor da pior situação (como na Cropwise). Os talhões do círculo somem
         em 150 ms; tocar no círculo aproxima até eles. Medindo, o toque no círculo marca o ponto. Só reagrupa quando o grupo muda. */
      /* v0.7.24 · ITEM 737 (dono, 05/12 11:0x, "o três primeiro e depois o dois"): o pivô entra INTEIRO (todas as fatias, inclusive as
         cinzas em pousio) ou não entra; antes a decisão era fatia por fatia e sobrava meio pivô ao lado do círculo. Afastando, o pivô que
         fica com menos de 40 px vira um DISCO na cor da pior situação (as fatias somem juntas); afastando mais, discos e talhões pequenos que
         ficariam a menos de 40 px um do outro viram um CÍRCULO COM O NÚMERO de áreas (cada fatia conta). Sem círculo de "1": área sozinha
         mostra o próprio desenho (ou o disco, no pivô). Tocar no disco ou no círculo aproxima até as áreas. */
      _areaAgrupa(entra) {
        const A = api._ar; if (!A || !A.o.agrupar || !grupo.getLayers().length) return; const red = REDUZ_MOV(), un = new Map();
        A.lista.forEach((x, i) => { const piv = !!(x.a && x.a.pivoId); if (x.fora && !piv) return; const k = x.un; if (!un.has(k)) un.set(k, { k, piv, is: [], b: L.latLngBounds([]) }); const u = un.get(k); u.is.push(i); u.b.extend(x.pg.getBounds()); });
        const longe = map.getZoom() < map.getMaxZoom() - .01, peq = u => { const p1 = map.latLngToLayerPoint(u.b.getNorthWest()), p2 = map.latLngToLayerPoint(u.b.getSouthEast()); return Math.max(Math.abs(p2.x - p1.x), Math.abs(p2.y - p1.y)) < AREA_PEQ; };
        const pq = longe ? [...un.values()].filter(u => u.is.some(i => !A.lista[i].fora) && peq(u)) : [];
        const cand = pq.map(u => { const c = u.b.getCenter(); return { lat: c.lat, lng: c.lng, i: u.k, u }; });
        const gs = agrupaPinos(map, cand, null), grupos = gs.filter(g => g.length > 1), discos = gs.filter(g => g.length === 1 && g[0].u.piv).map(g => g[0].u);
        const chave = grupos.map(g => g.map(p => p.i).sort().join('.')).sort().join('|') + '#' + discos.map(u => u.k).sort().join('.');
        if (chave === A.chave) return; A.chave = chave; const oc = new Set();
        grupos.forEach(g => g.forEach(p => p.u.is.forEach(i => oc.add(i)))); discos.forEach(u => u.is.forEach(i => oc.add(i)));
        A.lista.forEach((x, i) => [x.pg, x.mk].concat(x.ex || []).forEach(l => { const el = l && l.getElement && l.getElement(); if (el) el.classList.toggle('mon-oc', oc.has(i)); }));
        const nivelDe = is => { let nv = null; is.forEach(i => { if (!A.lista[i].fora) nv = piorPino(nv, A.lista[i].nivel); }); return nv || 'X'; };
        /* v0.7.31: com uma camada (dias, variedade, estádio), o disco e o círculo ficam na cor que mais aparece entre os talhões dele */
        const corGrupo = is => { const n = new Map(); is.forEach(i => { const r = A.lista[i]; if (r.cor && !r.fora) n.set(r.cor, (n.get(r.cor) || 0) + 1); }); let m = null, k = 0; n.forEach((q, c) => { if (q > k) { k = q; m = c; } }); return m; };
        const vai = (b, ev) => { L.DomEvent.stopPropagation(ev); if (api.captura) { const q = ev.originalEvent && ev.originalEvent.clientX != null ? map.mouseEventToLatLng(ev.originalEvent) : ev.latlng; api.captura([q.lat, q.lng]); return; } /* revisor 6: o ponto vai onde o dedo tocou */
          const op = { padding: [48, 48], maxZoom: 18 }; if (REDUZ_MOV()) /* revisor 14 */ map.fitBounds(b, Object.assign(op, { animate: false })); else map.flyToBounds(b, Object.assign(op, { duration: .4 })); };
        const antes = A.mk, novo = new Map(), entrou = m => { const el = m.getElement && m.getElement(); if (el && !red && entra) { el.classList.add('mon-entra'); setTimeout(() => el.classList.remove('mon-entra'), 160); } };
        discos.forEach(u => { const k = 'd:' + u.k; if (antes.has(k)) { novo.set(k, antes.get(k)); antes.delete(k); return; }
          const nv = nivelDe(u.is), c = u.b.getCenter(), r = map.distance(L.latLng(c.lat, u.b.getWest()), L.latLng(c.lat, u.b.getEast())) / 2;
          const cg = corGrupo(u.is), m = L.circle(c, { radius: r, color: '#fff', weight: 2.2, fillColor: cg || HEX[nv] || HEX.X, fillOpacity: cg ? .78 : .68, className: 'mon-disco' }).addTo(grupo);
          m.on('click', ev => vai(u.b, ev)); novo.set(k, m); entrou(m); });
        grupos.forEach(g => { const k = 'g:' + g.map(p => p.i).sort().join('.'); if (antes.has(k)) { novo.set(k, antes.get(k)); antes.delete(k); return; }
          const is = [].concat(...g.map(p => p.u.is)), nv = nivelDe(is), b = L.latLngBounds([]); g.forEach(p => b.extend(p.u.b));
          const cg = corGrupo(is), cor = cg || HEX[nv] || HEX.X, tx = !cg && (nv === 'C' || nv === 'S') ? '#2a1f00' : '#fff', nu = is.filter(i => !A.lista[i].fora).length || g.length; /* ITEM 737: cada fatia conta como uma área */
          const m = L.marker(b.getCenter(), { title: nu + (nu === 1 ? ' área' : ' áreas'), icon: L.divIcon({ className: 'mon-grp mon-grp-t', html: '<b data-nv="' + nv + '" style="background:' + cor + ';color:' + tx + '">' + nu + '</b>', iconSize: [44, 44], iconAnchor: [22, 22] }), riseOnHover: true, keyboard: false, zIndexOffset: 500 }).addTo(grupo);
          m.on('click', ev => vai(b, ev)); novo.set(k, m); entrou(m); });
        antes.forEach(l => { const el = l.getElement && l.getElement(); if (el && !red) { el.classList.add('mon-sai'); setTimeout(() => grupo.removeLayer(l), 150); } else grupo.removeLayer(l); });
        A.mk = novo;
      },
      pinos(pontos, o) {
        const g = L.layerGroup().addTo(grupo); api._pin = { g, pontos, o, chave: null }; api._pinDesenha(!!api._entraPin); api._entraPin = false;
      },
      _pinDesenha(entra) {
        const P = api._pin; if (!P || !grupo.hasLayer(P.g)) return; const { g, pontos, o } = P, red = REDUZ_MOV();
        const grupos = o.agrupar && map.getZoom() < map.getMaxZoom() - .01 ? agrupaPinos(map, pontos, o.sel) : pontos.map(p => [p]);
        const chave = grupos.map(x => x.map(p => p.i).join('.')).join('|'); if (chave === P.chave) return; const troca = P.chave != null; P.chave = chave;
        /* revisor 5: só o que mudou sai e entra (150 ms); o pino ou círculo que continua igual fica parado */
        const antes = P.mk || new Map(), novo = new Map();
        grupos.forEach(gs => { const k = gs.map(p => p.i).join('.'); if (antes.has(k)) { novo.set(k, antes.get(k)); antes.delete(k); return; }
          let m;
          if (gs.length === 1) { const p = gs[0], nivel = o.nivelDe(p), val = o.val ? o.valorDe(p) : null, sel = o.sel === p.i;
            /* revisor 3: o pino escolhido fica por cima de qualquer círculo */
            m = L.marker([p.lat, p.lng], { zIndexOffset: sel ? 100000 : 0, icon: L.divIcon({ className: 'mon-pino' + (sel ? ' sel' : ''), html: pinoHtml(nivel, p.ordem != null ? p.ordem : p.i, { cor: o.cor, num: o.num, val: val, foto: p.foto || (p.fotos && p.fotos.length) }), iconSize: [34, 44], iconAnchor: [17, 42] }), riseOnHover: true, keyboard: false }).addTo(g);
            m.on('click', ev => { L.DomEvent.stopPropagation(ev); if (api.captura) { api.captura([ev.latlng.lat, ev.latlng.lng]); return; } o.onClick && o.onClick(p); });
          } else {
            let nv = null, la = 0, lo = 0; gs.forEach(p => { nv = piorPino(nv, o.nivelDe(p)); la += p.lat; lo += p.lng; });
            const cor = o.cor === false ? '#3a3f4a' : HEX[nv] || HEX.X, tx = (nv === 'C' || nv === 'S') && o.cor !== false ? '#2a1f00' : '#fff';
            m = L.marker([la / gs.length, lo / gs.length], { title: gs.length + ' pontos', icon: L.divIcon({ className: 'mon-grp', html: '<b data-nv="' + nv + '" style="background:' + cor + ';color:' + tx + '">' + gs.length + '</b>', iconSize: [44, 44], iconAnchor: [22, 22] }), riseOnHover: true, keyboard: false, zIndexOffset: 500 }).addTo(g);
            /* revisor 16: aproxima até o zoom 19 (as imagens vão até 18; acima disso ficam esticadas) */
            m.on('click', ev => { L.DomEvent.stopPropagation(ev); if (api.captura) { api.captura([ev.latlng.lat, ev.latlng.lng]); return; }
              const b = L.latLngBounds(gs.map(p => [p.lat, p.lng])), op = { padding: [70, 70], maxZoom: Math.max(map.getZoom() + 1, 19) };
              if (red) map.fitBounds(b, Object.assign(op, { animate: false })); else map.flyToBounds(b, Object.assign(op, { duration: .4 })); });
          }
          novo.set(k, m); const el = m.getElement(); if ((entra || troca) && el && !red) { el.classList.add('mon-entra'); setTimeout(() => el.classList.remove('mon-entra'), 160); }
        });
        antes.forEach(l => { const el = l.getElement && l.getElement(); if (el && !red) { el.classList.add('mon-sai'); setTimeout(() => g.removeLayer(l), 150); } else g.removeLayer(l); });
        P.mk = novo;
      },
      caminho(pts, cor) { if (pts.length > 1) L.polyline(pts, { color: cor || '#fff', weight: cor ? 3 : 2.5, dashArray: cor ? null : '7 6', opacity: .95, lineCap: 'round', interactive: false }).addTo(grupo); }, /* v0.6.8: cor = a da pessoa (linha cheia) */
      calor(o) { if (api._calor) map.removeLayer(api._calor); api._calor = new Calor(o).addTo(map); },
      semCalor() { if (api._calor) { map.removeLayer(api._calor); api._calor = null; } },
      fixos(lista, icoHtml, aoTocar) { /* v0.7.30: aoTocar(f) deixa tocar no ponto (o pluviômetro abre "Anotar chuva") */
        fixosG.clearLayers();
        lista.forEach(f => { const mk = L.marker(f.pos, { icon: L.divIcon({ className: 'mon-fixo' + (aoTocar && aoTocar.pode(f) ? ' mon-fixo-toca' : ''), html: '<i>' + icoHtml(f.tipo) + '</i><span>' + String(f.nome == null ? '' : f.nome).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])) + '</span>', iconSize: [90, 44], iconAnchor: [45, 14] }), keyboard: false, interactive: !!(aoTocar && aoTocar.pode(f)) }).addTo(fixosG);
          if (aoTocar && aoTocar.pode(f)) mk.on('click', ev => { if (ev.originalEvent) L.DomEvent.stop(ev.originalEvent); aoTocar(f); }); });
      },
      eu(pos, prec) {
        /* v0.6.1 · com a precisão, um círculo azul claro mostra até onde o GPS pode errar */
        if (!(prec > 0) && api._euC) { map.removeLayer(api._euC); api._euC = null; }
        if (prec > 0) { if (!api._euC) api._euC = L.circle(pos, { radius: prec, color: '#4285f4', weight: 1, opacity: .55, fillColor: '#4285f4', fillOpacity: .1, interactive: false }).addTo(map); else { api._euC.setLatLng(pos); api._euC.setRadius(prec); } }
        /* v0.6.6 · ITENS 215 e 231: a seta mostra para onde a pessoa está virada (Rumo: GPS andando, bússola parada) */
        if (!api._eu) { api._eu = L.marker(pos, { interactive: false, zIndexOffset: 2000, icon: L.divIcon({ className: 'mon-eu', html: '<b class="mon-eu-s"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 2 L31 17 Q22 13 13 17 Z"/></svg></b><i></i>', iconSize: [44, 44], iconAnchor: [22, 22] }) }).addTo(map);
          if (typeof Rumo !== 'undefined' && !api._rumoOff) api._rumoOff = Rumo.ouvir(g => api.euRumo(g)); } else api._eu.setLatLng(pos);
      },
      /* v0.6.7 · fazenda: contorno em traço (sem toque) e estruturas (contorno claro ou ícone com o nome); fica num grupo próprio, abaixo dos talhões */
      fazenda(contorno, lista, o) {
        o = o || {}; api.fzPerto();
        /* v0.6.7: o filtro do mapa geral redesenha tudo; a fazenda só se refaz quando algo dela mudou (contorno, estruturas, escolha) */
        const chave = JSON.stringify([contorno && contorno.geo, (lista || []).map(e => [e.id, e.cat, e.nome, e.geo, e.pos]), o.sel || null, o.nomes !== false, !!o.onClick]);
        if (chave === api._fzChave && fazG.getLayers().length) return; api._fzChave = chave;
        /* revisor 8: troca suave (o que sai some em 150 ms, o que entra aparece em 150 ms) */
        const velho = fazG, suave = o.suave && velho.getLayers().length && !(typeof REDUZ_MOV === 'function' && REDUZ_MOV());
        if (suave) { velho.eachLayer(l => { const el = l.getElement && l.getElement(); if (el) el.classList.add('mon-sai'); }); setTimeout(() => map.removeLayer(velho), 150); } else map.removeLayer(velho);
        fazG = L.layerGroup().addTo(map); if (!o.icone) o.icone = c => (typeof ico === 'function' ? ico(c) : ''); const esc2 = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        if (contorno && contorno.geo) Geo.decodifica(contorno.geo).forEach(r => L.polygon(r, { color: o.sel === 'fazenda' ? '#d9b46a' : '#fff', weight: o.sel === 'fazenda' ? 3 : 2, dashArray: '8 6', fill: false, interactive: false, className: 'mon-fz', pane: 'fzPane', renderer: fzR }).addTo(fazG));
        (lista || []).forEach(e => { const sel = o.sel === e.id, ic = (o.icone && o.icone(e.cat)) || '', nm = esc2(e.nome);
          if (e.geo) { Geo.decodifica(e.geo).forEach(r => { const pg = L.polygon(r, { color: sel ? '#d9b46a' : '#fff', weight: sel ? 3 : 1.6, fillColor: sel ? '#d9b46a' : '#fff', fillOpacity: sel ? .35 : .18, interactive: !!o.onClick, className: 'mon-fz', pane: 'fzPane', renderer: fzR }).addTo(fazG); if (o.onClick) pg.on('click', ev => { L.DomEvent.stopPropagation(ev); o.onClick(e); }); }); }
          const pos = e.pos || (e.geo ? Geo.centro(Geo.decodifica(e.geo)[0]) : null); if (!pos) return;
          const mk = L.marker(pos, { interactive: true, keyboard: false, title: o.nomes === false ? e.nome || '' : '', icon: L.divIcon({ className: 'mon-est' + (sel ? ' sel' : '') + (o.nomes === false ? ' p' : ''), html: '<i>' + ic + '</i>' + (o.nomes === false ? '' : '<span>' + nm + '</span>'), iconSize: o.nomes === false ? [24, 24] : [44, 44], iconAnchor: o.nomes === false ? [12, 12] : [22, 22] }) }).addTo(fazG);
          if (o.onClick) mk.on('click', ev => { L.DomEvent.stopPropagation(ev); o.onClick(e); }); });
        if (suave) fazG.eachLayer(l => { const el = l.getElement && l.getElement(); if (el) { el.classList.add('mon-entra'); setTimeout(() => el.classList.remove('mon-entra'), 160); } });
      },
      /* nomes das estruturas só de perto (zoom 17 ou mais); de longe ficariam um em cima do outro. A escolhida mostra sempre */
      /* v0.6.9 · halos: faixas (anel externo e o buraco), por baixo dos talhões; aparecem e somem em 150 ms */
      halos(lista) {
        const red = typeof REDUZ_MOV === 'function' && REDUZ_MOV(), velhos = haloG.getLayers();
        velhos.forEach(l => { const el = l.getElement && l.getElement(); if (el && !red) { el.classList.add('mon-sai'); setTimeout(() => haloG.removeLayer(l), 150); } else haloG.removeLayer(l); });
        (lista || []).forEach(f => { const pg = L.polygon(f.aneis, { pane: 'haloPane', renderer: haloR, interactive: false, className: 'mon-halo', color: '#f2c14e', weight: 1.5, opacity: .95, dashArray: f.faixa === 2 ? '4 6' : null, fillColor: '#f2c14e', fillOpacity: f.faixa === 2 ? .1 : .22 }).addTo(haloG);
          const el = pg.getElement(); if (el && !red) { el.classList.add('mon-entra'); setTimeout(() => el.classList.remove('mon-entra'), 160); } });
      },
      fzPerto() { const el = map.getContainer(); el.classList.toggle('fz-longe', map.getZoom() < 17); },
      euRumo(g) { const el = api._eu && api._eu.getElement(), s = el && el.querySelector('.mon-eu-s'); if (!s) return;
        if (g == null) { s.classList.remove('on'); return; } api._rumoAng = Rumo.suave(api._rumoAng, g); s.style.transform = 'rotate(' + api._rumoAng.toFixed(1) + 'deg)'; s.classList.add('on'); },
      euSai() { if (api._rumoOff) { api._rumoOff(); api._rumoOff = null; } api._rumoAng = null; if (api._eu) { map.removeLayer(api._eu); api._eu = null; } if (api._euC) { map.removeLayer(api._euC); api._euC = null; } },
      /* v0.6.19 · botões do giro numa coluna de botões do mapa: no PC, girar 15° para cada lado; o norte aparece com o mapa girado.
         primeiro: o norte vai no começo da coluna (mapa geral, coluna de baixo); senão, no fim (editor, coluna de cima) */
      giroBotoes(col, o) {
        o = o || {};
        /* v0.6.21: tela sem coluna de botões: cria uma, no lugar livre que a tela pede (o.pos), por cima do mapa */
        if (!col && map._giroLig && o.pos) { const pai = map.getContainer().parentElement; if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative'; col = document.createElement('div'); col.className = 'sobre mon-ctl mon-ctl-giro'; col.style.cssText = o.pos; pai.appendChild(col); }
        if (!col || !map._giroLig) return; const bt = (cls, ic, rot) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ib ' + cls; b.setAttribute('aria-label', rot); b.title = rot; b.innerHTML = ico(ic); return b; };
        const n = bt('mon-norte', 'norte', 'Voltar o norte para cima'), lst = [];
        if (typeof SO_PC === 'function' && SO_PC()) { const e = bt('mon-gE', 'girarE', 'Girar o mapa 15° para a esquerda'), d = bt('mon-gD', 'girarD', 'Girar o mapa 15° para a direita'); e.title += ' (ou Shift + arrastar)'; d.title += ' (ou Shift + arrastar)';
          e.onclick = () => Giro.para(map, Giro.alvo(map) - 15, 150); d.onclick = () => Giro.para(map, Giro.alvo(map) + 15, 150); lst.push(e, d); }
        n.onclick = () => { Giro.para(map, 0, 350); n.blur(); try { map.getContainer().focus({ preventScroll: true }); } catch (e) {} }; /* revisor 7: o foco não fica num botão que vai sumir */ if (o.primeiro) { lst.unshift(n); lst.reverse().forEach(b => col.insertBefore(b, col.firstChild)); } else { lst.push(n); lst.forEach(b => col.appendChild(b)); }
        const sv = n.querySelector('svg'), mostra = g => { n.classList.toggle('on2', !!g); n.tabIndex = g ? 0 : -1; n.setAttribute('aria-hidden', g ? 'false' : 'true'); sv.style.transform = g ? 'rotate(' + g.toFixed(1) + 'deg)' : ''; };
        mostra(Giro.ang(map)); api._giroOff = Giro.ouvir(map, mostra);
      },
      /* v0.7.3 · relato do dono (02/12, 03:38): o lugar do mapa que está debaixo do meio de um elemento da tela (a mira). Vale com o
         mapa girado e mesmo se a caixa do mapa mudou de tamanho; sem o elemento na tela, o meio do mapa. */
      sob(alvo) {
        const r = alvo && alvo.getBoundingClientRect && alvo.getBoundingClientRect(); if (!r || !r.width || !r.height) { const c = map.getCenter(); return [c.lat, c.lng]; }
        const x = r.left + r.width / 2, y = r.top + r.height / 2, mc = el.getBoundingClientRect();
        /* a mira no meio da caixa do mapa: o meio exato do mapa (sem a sobra de meio pixel do arredondamento do Leaflet) */
        if (Math.abs(x - (mc.left + mc.width / 2)) <= 1.5 && Math.abs(y - (mc.top + mc.height / 2)) <= 1.5) { const c = map.getCenter(); return [c.lat, c.lng]; }
        const ll = map.containerPointToLatLng(map.mouseEventToContainerPoint({ clientX: x, clientY: y })); return [ll.lat, ll.lng];
      },
      destroy() { if (api._ro) { try { api._ro.disconnect(); } catch (e) {} api._ro = null; } if (api._giroOff) { api._giroOff(); api._giroOff = null; } if (map._giroLig) Giro.desliga(map); if (api._rumoOff) { api._rumoOff(); api._rumoOff = null; } try { map.stop(); } catch (e) {} paraZoomPendente(map); map.remove(); } /* v0.6.6: para o voo do mapa antes de sair (sair no meio do voo dava erro do Leaflet) */
    };
    map.on('zoomend', () => { api.rotulosAuto(); api.fzPerto(); api._pinDesenha(false); api._areaAgrupa(true); }); /* v0.6.11: reagrupa os talhões */ /* v0.6.10: reagrupa os pinos */
    /* v0.7.3 · relato do dono (02/12, 03:38, "o ponto sai embaixo no X"): a caixa do mapa pode mudar de tamanho sem a janela mudar
       (barra que aparece, letra que carrega, a faixa de abas do Cwork). O Leaflet guardava o tamanho antigo e o meio dele ficava abaixo
       da mira. Agora o mapa percebe a mudança e se acerta, mantendo o mesmo lugar no meio. */
    try { if (typeof ResizeObserver !== 'undefined') { api._ro = new ResizeObserver(() => { if (!map._loaded || !map._mapPane || !el.isConnected) return; const n = L.point(el.clientWidth, el.clientHeight); if (!n.x || !n.y || n.equals(map.getSize())) return; /* só quando mudou de verdade (invalidar sem mudança faz o meio perder a exatidão) */ try { map.invalidateSize({ animate: false }); } catch (e) {} }); api._ro.observe(el); } } catch (e) {}
    return api;
  }
  /* forma desenhada de uma área: a tela troca por formaArea (setor de pivô redondo, talhão com vários pedaços) */
  return { criar, TILES, HEX, pinoHtml, agrupaPinos, piorPino, forma: a => a.poly };
})();

