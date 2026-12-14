/* ===== giro.js ===== */
/* Monitoramento · giro.js — girar o mapa (v0.6.19, ITEM 420). Prefixo: Giro.
   Motor nosso, escrito do zero nesta versão por cima do Leaflet 1.9.4 (BSD-2). Não usa nem copia o leaflet-rotate (GPL-3.0):
   o desenho é outro (uma camada sem tamanho por volta das camadas do Leaflet, girada pelo CSS) e a conta é a de sempre, de girar um ponto.

   Como funciona:
   - O "quadro do mapa" é o que o Leaflet conhece (sem giro). A tela é o quadro do mapa girado pelo ângulo g (graus, sentido horário)
     em volta do centro do mapa. Com g = 0 nada muda: o app se comporta como antes.
   - Toque e clique: o ponto da tela volta para o quadro do mapa (girado por -g) antes de o Leaflet virar o ponto em latitude e longitude.
   - Arrastar o mapa ou uma alça: o quanto o dedo andou na tela também volta pelo -g.
   - Com o mapa girado, as imagens e os desenhos cobrem a diagonal da tela (os cantos da tela não ficam vazios).
   - Nomes, pinos e alças ficam em pé (giram -g em volta do próprio ponto de apoio). A seta de para onde a pessoa está virada gira junto
     com o mapa (ela já aponta pelo norte do mapa).
   - Gestos: dois dedos girando (só começa depois de 12 graus, para o zoom de pinça não girar sem querer); no PC, Shift + arrastar.
   - Giro.para(map, g, ms) gira com movimento (150 ou 350 ms); com "reduzir movimento" ligado, gira na hora.
   Uso: Giro.liga(map, { gestos: true }); Giro.ang(map); Giro.para(map, 0, 350); Giro.ouvir(map, g => ...); Giro.tela(map, pontoDoMapa). */
const Giro = (function () {
  const LIMIAR = 12, RAD = Math.PI / 180;
  const norm = g => { g = ((g % 360) + 360) % 360; return g > 180 ? g - 360 : g; }; /* de -180 a 180 */
  const gira = (x, y, g) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [x * c - y * s, x * s + y * c]; }; /* tela: y para baixo, g horário */
  const reduz = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ang = map => (map && map._giroAng) || 0;

  /* ---------- remendos no Leaflet: só agem num mapa girado (map._giroAng diferente de 0) ---------- */
  let remendado = false;
  function remenda() {
    if (remendado || typeof L === 'undefined') return; remendado = true;
    /* imagens: a faixa de ladrilhos cobre a diagonal da tela */
    const tiled = L.GridLayer.prototype._getTiledPixelBounds;
    L.GridLayer.prototype._getTiledPixelBounds = function (centro) {
      const m = this._map; if (!ang(m)) return tiled.call(this, centro);
      const z = m._animatingZoom ? Math.max(m._animateToZoom, m.getZoom()) : m.getZoom(), esc = m.getZoomScale(z, this._tileZoom), pc = m.project(centro, this._tileZoom).floor();
      const s = m.getSize(), meia = Math.hypot(s.x, s.y) / (2 * esc); return L.bounds(pc.subtract([meia, meia]), pc.add([meia, meia]));
    };
    /* desenhos (SVG): com o mapa girado, a área dos desenhos é um quadrado do tamanho da diagonal, centrado no mapa (revisor 6:
       a folga do Leaflet é uma só para os dois lados e, no celular em pé, dava 2,3 vezes a tela). As duas contas do Leaflet que usam
       a folga (_update e _updateTransform) trocam a meia tela pela meia diagonal. */
    const rUp = L.Renderer.prototype._update, rTr = L.Renderer.prototype._updateTransform;
    /* v0.6.21: as duas contas usam sempre o MESMO modo da última medida (this._giroH), e num mapa que gira o modo é sempre o da diagonal. Antes, girar no meio de uma pinça (a medida
       nova espera o zoom acabar) misturava a área medida sem giro com a posição calculada com giro, e o desenho escorregava. */
    L.Renderer.prototype._update = function () {
      const m = this._map; if (!m || !m._giroLig) { this._giroH = 0; return rUp.apply(this, arguments); } /* mapa que gira: sempre o quadrado da diagonal, também no norte (nada muda de modo no meio de um gesto) */
      const s = m.getSize(), h = Math.hypot(s.x, s.y) / 2, c = m.containerPointToLayerPoint(s.divideBy(2));
      this._bounds = L.bounds(c.subtract([h, h]).round(), c.add([h, h]).round()); this._center = m.getCenter(); this._zoom = m.getZoom(); this._giroH = h;
    };
    L.Renderer.prototype._updateTransform = function (centro, zoom) {
      const m = this._map; if (!m || !this._giroH) return rTr.apply(this, arguments);
      const esc = m.getZoomScale(zoom, this._zoom), h = this._giroH, cp = m.project(this._center, zoom);
      const tl = L.point(h, h).multiplyBy(-esc).add(cp).subtract(m._getNewPixelOrigin(centro, zoom));
      if (L.Browser.any3d) L.DomUtil.setTransform(this._container, tl, esc); else L.DomUtil.setPosition(this._container, tl);
    };
    /* nomes, pinos e alças em pé: giram -g em volta do ponto de apoio */
    const setPos = L.Marker.prototype._setPos;
    L.Marker.prototype._setPos = function (pos) { setPos.call(this, pos); emPe(this); };
    /* arrastar (mapa ou alça): o que o dedo andou na tela volta para o quadro do mapa; a alça arrastada continua em pé */
    const upd = L.Draggable.prototype._updatePosition;
    L.Draggable.prototype._updatePosition = function () {
      const m = this._giroMap || (this._giroMap = mapaDe(this._element)), g = ang(m);
      if (g && this._newPos && this._startPos) { const d = this._newPos.subtract(this._startPos), r = gira(d.x, d.y, -g); this._newPos = this._startPos.add([r[0], r[1]]); }
      upd.apply(this, arguments);
      const el = this._element; if (el && el._giroMk) emPe(el._giroMk);
    };
  }
  /* de qual mapa é este elemento (alça ou camada) */
  function mapaDe(el) { const c = el && el.closest && el.closest('.mon-giro-ok'); return c ? c._giroMap : null; }
  function emPe(mk) {
    const el = mk._icon, m = mk._map; if (!el || !m || !m._giroLig) return;
    el._giroMk = mk; if (el.classList.contains('mon-eu') || mk.options.giroJunto) return; /* a seta da pessoa gira com o mapa */
    const g = ang(m), base = (el.style.transform || '').replace(/\s*rotate\([^)]*\)/g, '');
    if (!g) { el.style.transform = base; return; }
    const ic = mk.options.icon && mk.options.icon.options, sz = ic && ic.iconSize ? L.point(ic.iconSize) : null, an = ic && ic.iconAnchor ? L.point(ic.iconAnchor) : sz ? sz.divideBy(2) : L.point(0, 0);
    el.style.transformOrigin = an.x + 'px ' + an.y + 'px'; el.style.transform = base + ' rotate(' + (-g).toFixed(2) + 'deg)';
  }

  /* ---------- ligar num mapa ---------- */
  function liga(map, op) {
    remenda(); op = op || {}; if (map._giroLig) return map;
    const c = map.getContainer(), pane = map.getPane('mapPane'), cam = L.DomUtil.create('div', 'mon-giro');
    c.insertBefore(cam, pane); cam.appendChild(pane); c.classList.add('mon-giro-ok'); c._giroMap = map;
    map._giroLig = { cam, ouvintes: new Set(), anim: null };
    const origem = () => { const s = map.getSize(); cam.style.transformOrigin = (s.x / 2) + 'px ' + (s.y / 2) + 'px'; };
    origem(); map.on('resize', () => { origem(); if (ang(map)) aplica(map, ang(map), true); });
    /* o ponto tocado na tela volta para o quadro do mapa */
    const orig = map.mouseEventToContainerPoint;
    map.mouseEventToContainerPoint = function (e) { const p = orig.call(this, e), g = ang(this); if (!g) return p; return paraMapa(this, p); };
    /* enquadrar com o mapa girado: o retângulo girado é que tem de caber */
    const bz = map.getBoundsZoom;
    map.getBoundsZoom = function (b, dentro, pad) {
      const g = ang(this); if (!g) return bz.call(this, b, dentro, pad);
      b = L.latLngBounds(b); pad = L.point(pad || [0, 0]); const z = this.getZoom() || 0, cs = [b.getNorthWest(), b.getNorthEast(), b.getSouthEast(), b.getSouthWest()].map(q => this.project(q, z));
      const cx = cs.reduce((a, q) => a + q.x, 0) / 4, cy = cs.reduce((a, q) => a + q.y, 0) / 4; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      cs.forEach(q => { const r = gira(q.x - cx, q.y - cy, g); x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[0]); y0 = Math.min(y0, r[1]); y1 = Math.max(y1, r[1]); });
      const tam = this.getSize().subtract(pad), sx = tam.x / Math.max(1e-9, x1 - x0), sy = tam.y / Math.max(1e-9, y1 - y0), esc = dentro ? Math.max(sx, sy) : Math.min(sx, sy);
      let nz = this.getScaleZoom(esc, z); const snap = L.Browser.any3d ? this.options.zoomSnap : 1;
      if (snap) { nz = Math.round(nz / (snap / 100)) * (snap / 100); nz = dentro ? Math.ceil(nz / snap) * snap : Math.floor(nz / snap) * snap; }
      return Math.max(this.getMinZoom(), Math.min(this.getMaxZoom(), nz));
    };
    /* revisor 2: a folga pedida (ex.: 64 px em cima para o filtro) é da tela; com o mapa girado, o desvio do centro gira junto */
    const bcz = map._getBoundsCenterZoom;
    map._getBoundsCenterZoom = function (b, o) {
      const g = ang(this); if (!g) return bcz.call(this, b, o);
      o = o || {}; b = b.getBounds ? b.getBounds() : L.latLngBounds(b); const tl = L.point(o.paddingTopLeft || o.padding || [0, 0]), br = L.point(o.paddingBottomRight || o.padding || [0, 0]);
      let z = this.getBoundsZoom(b, false, tl.add(br)); z = typeof o.maxZoom === 'number' ? Math.min(o.maxZoom, z) : z; if (z === Infinity) return { center: b.getCenter(), zoom: z };
      const d = br.subtract(tl).divideBy(2), r = gira(d.x, d.y, -g), a = this.project(b.getSouthWest(), z), c = this.project(b.getNorthEast(), z);
      return { center: this.unproject(a.add(c).divideBy(2).add([r[0], r[1]]), z), zoom: z };
    };
    /* setas do teclado andam na direção da tela */
    if (map.keyboard && map.keyboard._panKeys) map._giroTeclas = JSON.parse(JSON.stringify(map.keyboard._panKeys));
    if (op.gestos !== false) gestos(map);
    return map;
  }
  /* tela → quadro do mapa (ponto relativo ao canto do mapa) */
  function paraMapa(map, p) { const s = map.getSize(), cx = s.x / 2, cy = s.y / 2, r = gira(p.x - cx, p.y - cy, -ang(map)); return L.point(cx + r[0], cy + r[1]); }
  /* quadro do mapa → tela */
  function tela(map, p) { p = L.point(p); const s = map.getSize(), cx = s.x / 2, cy = s.y / 2, r = gira(p.x - cx, p.y - cy, ang(map)); return L.point(cx + r[0], cy + r[1]); }

  function aplica(map, g, refaz) {
    const G = map._giroLig; if (!G) return; g = norm(g); if (Math.abs(g) < .05) g = 0; const era = ang(map); map._giroAng = g;
    G.cam.style.transform = g ? 'rotate(' + g.toFixed(2) + 'deg)' : '';
    map.getContainer().classList.toggle('girado', !!g);
    map.eachLayer(l => { if (l instanceof L.Marker) emPe(l); });
    if (map.keyboard && map._giroTeclas) { const k = map.keyboard._panKeys; Object.keys(map._giroTeclas).forEach(c => { const v = map._giroTeclas[c], r = gira(v[0], v[1], -g); k[c] = [Math.round(r[0]), Math.round(r[1])]; }); }
    /* saiu do norte (ou voltou a ele): imagens e desenhos refazem a cobertura uma vez */
    if (refaz || !era !== !g) refazer(map);
    G.ouvintes.forEach(f => { try { f(g); } catch (e) { console.error(e); } }); /* revisor 8: erro de quem ouve aparece no console */
  }
  /* revisor 5: refaz no próximo quadro e nunca no meio de um zoom (pinça ou animado): aí espera o zoom acabar, e o fim do zoom
     já refaz imagens e desenhos com a cobertura nova */
  function refazer(map) {
    const G = map._giroLig; if (!G || G.raf) return;
    G.raf = requestAnimationFrame(() => { G.raf = 0; if (!map._loaded || !map._giroLig) return;
      if (map._animatingZoom || (map.touchZoom && map.touchZoom._zooming)) { map.once('zoomend', () => refazer(map)); return; }
      map.eachLayer(l => { if (l instanceof L.GridLayer || l instanceof L.Renderer) l._update(); }); map.fire('giro', { giro: ang(map) }); });
  }
  /* sair da tela: para a animação, o quadro pendente e o Shift + arrastar */
  function desliga(map) { const G = map._giroLig; if (!G) return; if (G.solta) G.solta(); if (G.anim) cancelAnimationFrame(G.anim); if (G.raf) cancelAnimationFrame(G.raf); G.anim = G.raf = 0; G.raf = -1; /* nada mais refaz depois de sair */ G.ouvintes.clear(); }
  /* para onde o mapa está indo (no meio de uma volta, o fim dela): os botões de 15° somam a partir daí */
  function alvo(map) { const G = map._giroLig; return G && G.anim ? G.alvo : ang(map); }
  function para(map, g, ms) {
    const G = map._giroLig; if (!G) return; if (G.anim) { cancelAnimationFrame(G.anim); G.anim = null; } G.alvo = norm(g);
    const g0 = ang(map), d = norm(g - g0); if (!d) return; if (!ms || reduz()) { aplica(map, g0 + d, true); return; }
    const t0 = performance.now(), passo = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3); aplica(map, g0 + d * e); if (k < 1) G.anim = requestAnimationFrame(passo); else { G.anim = null; refazer(map); } };
    G.anim = requestAnimationFrame(passo);
  }
  function corta(map) { const G = map._giroLig; if (G && G.anim) { cancelAnimationFrame(G.anim); G.anim = null; } }
  function ouvir(map, f) { const G = map._giroLig; if (!G) return () => {}; G.ouvintes.add(f); return () => G.ouvintes.delete(f); }

  /* ---------- gestos ---------- */
  function gestos(map) {
    const c = map.getContainer(); let dois = null;
    const angulo = (a, b) => Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX) / RAD;
    c.addEventListener('touchstart', ev => { if (ev.touches.length === 2 && map.touchZoom && map.touchZoom.enabled()) { dois = { a0: angulo(ev.touches[0], ev.touches[1]), g0: ang(map), vai: false, off: 0 }; corta(map); } else if (ev.touches.length !== 2) dois = null; }, { capture: true, passive: true });
    c.addEventListener('touchmove', ev => {
      if (!dois || ev.touches.length !== 2) return; const d = norm(angulo(ev.touches[0], ev.touches[1]) - dois.a0);
      if (!dois.vai) { if (Math.abs(d) < LIMIAR) return; dois.vai = true; dois.off = Math.sign(d) * LIMIAR; }
      aplica(map, dois.g0 + d - dois.off);
    }, { capture: true, passive: true });
    const fimDois = ev => { if (dois && ev.touches.length < 2) { if (dois.vai) refazer(map); dois = null; } };
    c.addEventListener('touchend', fimDois, { capture: true, passive: true }); c.addEventListener('touchcancel', fimDois, { capture: true, passive: true });
    /* PC: Shift + arrastar gira em volta do centro (a caixa de zoom do Shift fica desligada neste mapa) */
    if (map.boxZoom) map.boxZoom.disable();
    let sh = null;
    const angC = ev => { const r = c.getBoundingClientRect(); return Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2)) / RAD; };
    const mv = ev => { if (!sh) return; if (!(ev.buttons & 1)) { up(); return; } /* revisor 4: o botão foi solto fora da janela */ aplica(map, sh.g0 + norm(angC(ev) - sh.a0)); };
    const up = () => { if (!sh) return; sh = null; c.classList.remove('mon-girando'); document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); refazer(map); semClique = Date.now(); };
    /* o clique que o navegador manda ao soltar o Shift + arrastar não abre o talhão de baixo */
    map._giroLig.solta = up; /* revisor 4: sair da tela no meio do Shift + arrastar tira os ouvintes do documento */
    let semClique = 0; c.addEventListener('click', ev => { if (Date.now() - semClique < 400) { semClique = 0; ev.preventDefault(); ev.stopPropagation(); } }, true);
    c.addEventListener('mousedown', ev => {
      if (!ev.shiftKey || ev.button !== 0 || (ev.target.closest && (ev.target.closest('.sobre') || ev.target.closest('.leaflet-control')))) return;
      ev.preventDefault(); ev.stopPropagation(); corta(map); sh = { a0: angC(ev), g0: ang(map) }; c.classList.add('mon-girando');
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
    }, true);
  }
  return { liga, desliga, ang, alvo, para, ouvir, tela, paraMapa, norm, gira, LIMIAR };
})();

