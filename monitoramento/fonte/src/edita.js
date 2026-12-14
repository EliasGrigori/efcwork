/* ===== edita.js ===== */
/* Monitoramento · edita.js — v0.6.16 · contas puras da edição das áreas (sem tela):
   mover e girar o desenho num plano local em metros (a área não muda), lados que se cruzam, canto no meio de um lado,
   e qual desenho valia num momento (histórico do desenho, regra 16). */
const Edita = (() => {
  const K = 111320, RAD = Math.PI / 180;
  /* plano local centrado em o: [lat, lng] ↔ [x leste, y norte] em metros */
  function plano(o) {
    const k = Math.cos(o[0] * RAD);
    return { xy: p => [(p[1] - o[1]) * K * k, (p[0] - o[0]) * K], ll: q => [o[0] + q[1] / K, o[1] + q[0] / (K * k)] };
  }
  /* leva o desenho inteiro de "de" até "para" (as distâncias em metros entre os cantos continuam iguais) */
  function move(P, de, para) {
    const pl = plano(de), d = pl.xy(para);
    return P.map(p => { const q = pl.xy(p); return pl.ll([q[0] + d[0], q[1] + d[1]]); });
  }
  /* gira o desenho em volta de cen, em graus no sentido do relógio (como a bússola) */
  function gira(P, cen, graus) {
    const pl = plano(cen), a = -graus * RAD, c = Math.cos(a), s = Math.sin(a);
    return P.map(p => { const q = pl.xy(p); return pl.ll([q[0] * c - q[1] * s, q[0] * s + q[1] * c]); });
  }
  /* centro para girar: a média dos cantos (não muda quando o desenho gira; o centro da caixa muda) */
  const centro = P => { let a = 0, b = 0; P.forEach(p => { a += p[0]; b += p[1]; }); return [a / P.length, b / P.length]; };
  const meio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  /* dois segmentos se cruzam de verdade (encostar só na ponta não conta) */
  function corta(a, b, c, d) {
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
    return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
  }
  /* o contorno fechado tem lados que se cruzam? (lados vizinhos não contam) */
  function cruza(P) {
    const n = P.length; if (n < 4) return false;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (corta(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) return true;
    }
    return false;
  }
  /* raio do desenho: a maior distância do centro até um canto, em metros */
  function raio(P, cen) { const pl = plano(cen); let r = 0; P.forEach(p => { const q = pl.xy(p); r = Math.max(r, Math.hypot(q[0], q[1])); }); return r; }
  /* momento de uma visita, para comparar com o histórico (texto ISO) */
  function quando(v) {
    if (!v) return '';
    if (v.inicio != null && v.inicio !== '') { const d = new Date(typeof v.inicio === 'number' ? v.inicio : String(v.inicio)); if (!isNaN(d)) return d.toISOString(); }
    if (!v.data) return ''; const d = new Date(v.data + 'T12:00:00'); return isNaN(d) ? '' : d.toISOString(); /* revisor D2: meio-dia no fuso do aparelho, em UTC como o "ate" */
  }
  /* o desenho que valia no momento q: null quando é o de hoje; senão, o registro do histórico daquela época */
  function versao(t, q) {
    const h = (t && Array.isArray(t.geoHist) ? t.geoHist : []).slice().sort((a, b) => ((a.ate || '') < (b.ate || '') ? -1 : 1)); if (!h.length || !q) return null; /* revisor D3: em ordem de data */
    if (q >= (h[h.length - 1].ate || '')) return null;
    for (let i = h.length - 1; i >= 0; i--) { const x = h[i]; if ((x.desde || '') <= q && q < (x.ate || '')) return x; }
    return null;
  }
  /* o registro que entra no histórico quando o desenho muda (só texto e números: o Firestore não aceita lista dentro de lista) */
  function registro(t, por, motivo) {
    return { geo: t.geo, geoHa: t.geoHa != null ? t.geoHa : null, geoFonte: t.geoFonte || '', pivoGeo: t.pivoGeo ? { pivoId: t.pivoGeo.pivoId, rumo0: t.pivoGeo.rumo0, rumo1: t.pivoGeo.rumo1 } : null,
      geoRuas: Array.isArray(t.geoRuas) && t.geoRuas.length ? t.geoRuas.map(r => ({ geo: r.geo, larg: r.larg })) : null,
      geoCantos: t.geoCantos || null, geoArcos: Array.isArray(t.geoArcos) && t.geoArcos.length ? t.geoArcos.map(a => Object.assign({}, a)) : null, /* v0.6.17 */ desde: t.geoEm || t.criadoEm || '', ate: new Date().toISOString(), por: por || '', motivo: (motivo || '').trim() };
  }
  /* ---- v0.6.17 · lado em curva ("calcinha", ITEM 400) ----
     Um lado curvo é guardado à parte dos cantos: arcos[i] vale para o lado do canto i ao canto i+1.
     - livre: { tipo: 'livre', f } · f = flecha ÷ comprimento do lado (com sinal: positivo para a esquerda de quem vai de A a B);
       não muda quando a área é movida ou girada; |f| até 0,5 (meio círculo).
     - pivô:  { tipo: 'pivo', pivoId, folga } · o lado segue o círculo do pivô, afastado pela largura da estrada (folga, em m). */
  const FMAX = 0.5;
  /* pontos do meio de um arco livre (sem A e B); sempre um número par de trechos, então o ponto do meio do arco entra */
  function arcoLivre(A, B, f) {
    const pl = plano(meio(A, B)), a = pl.xy(A), b = pl.xy(B), dx = b[0] - a[0], dy = b[1] - a[1], c = Math.hypot(dx, dy); if (!(c > 0.01) || !f) return [];
    const ux = dx / c, uy = dy / c, nx = -uy, ny = ux, s = Math.max(-FMAX, Math.min(FMAX, f)) * c, as = Math.abs(s), r = (c * c / 4 + s * s) / (2 * as), F = Math.atan2(c / 2, r - as);
    let n = Math.ceil((2 * F) / (1.5 * RAD)); n = Math.max(4, Math.min(120, n + (n % 2))); /* crítico 10: de 1,5 em 1,5 grau, curva lisa */ const sg = s > 0 ? 1 : -1, out = [];
    for (let k = 1; k < n; k++) { const ph = -F + (2 * F * k) / n, x = -r * Math.sin(ph) * -1, y = sg * ((as - r) + r * Math.cos(ph)); out.push(pl.ll([x * ux + y * nx, x * uy + y * ny])); }
    return out;
  }
  /* f do arco que passa por A, B e M (o ponto puxado) */
  function fDe3(A, B, M) {
    const pl = plano(meio(A, B)), a = pl.xy(A), b = pl.xy(B), m = pl.xy(M), dx = b[0] - a[0], dy = b[1] - a[1], c = Math.hypot(dx, dy); if (!(c > 0.01)) return 0;
    const ux = dx / c, uy = dy / c, x = m[0] * ux + m[1] * uy, y = -m[0] * uy + m[1] * ux; if (Math.abs(y) < 1e-6) return 0; /* M no plano do lado: x ao longo, y para a esquerda */
    const h = c / 2, k = (x * x + y * y - h * h) / (2 * y), r = Math.hypot(h, k); /* centro em (0, k) */
    const s = y > 0 ? r + k : -(r - k); return Math.max(-FMAX, Math.min(FMAX, s / c));
  }
  /* pontos do meio de um lado que segue o pivô (sem A e B), em trechos de até 3 m */
  /* quanto o lado gira em volta do centro, de A até B: pelo sentido guardado (sent = 1 horário, -1 anti-horário); sem ele, o caminho curto (revisor 10) */
  function giroPivo(cen, A, B, sent) { const ba = Geo.rumo(cen, A), bb = Geo.rumo(cen, B); let dl = ((bb - ba + 540) % 360) - 180; if (sent && dl && Math.sign(dl) !== sent) dl += sent * 360; return { ba, dl }; }
  function arcoPivo(A, B, cen, rho, sent) {
    const { ba, dl } = giroPivo(cen, A, B, sent), n = Math.max(2, Math.min(240, Math.ceil(Math.abs(dl) * RAD * rho / 3))), out = []; /* crítico 2-10: trechos de até 3 m, curva lisa */
    for (let k = 1; k < n; k++) out.push(Geo.destino(cen, ba + (dl * k) / n, rho));
    return out;
  }
  /* raio do lado que segue o pivô: cantos fora do círculo somam a estrada; dentro, tiram */
  /* fora: o talhão fica do lado de fora do círculo (guardado quando o lado passa a seguir o pivô; revisor 4); sem ele, pela média dos cantos */
  const rhoPivo = (pv, A, B, folga, fora) => { const R = pv.raioM || pv.raio; if (fora == null) fora = (Geo.dist(pv.centro, A) + Geo.dist(pv.centro, B)) / 2 >= R; return fora ? R + folga : Math.max(1, R - folga); };
  /* leva um canto para cima do círculo, mantendo a direção a partir do centro */
  const prendeCirc = (p, cen, rho) => Geo.destino(cen, Geo.rumo(cen, p), rho);
  /* o contorno completo (cantos mais os pontos das curvas); pivoDe(id) devolve o pivô */
  function expande(cant, arcos, pivoDe) {
    const n = cant.length; if (!arcos || n < 3) return cant.slice(); const out = [];
    for (let i = 0; i < n; i++) {
      const A = cant[i], B = cant[(i + 1) % n], a = arcos[i]; out.push(A); if (!a) continue;
      if (a.tipo === 'livre') out.push(...arcoLivre(A, B, a.f));
      else if (a.tipo === 'pivo') { const pv = pivoDe && pivoDe(a.pivoId); if (pv && pv.centro) out.push(...arcoPivo(A, B, pv.centro, rhoPivo(pv, A, B, +a.folga || 0, a.fora), a.sent)); }
    }
    return out;
  }
  /* onde fica a alça do meio de um lado (no meio da curva quando o lado é curvo) */
  function meioLado(A, B, a, pivoDe) {
    if (a && a.tipo === 'livre') { const q = arcoLivre(A, B, a.f); return q.length ? q[(q.length - 1) / 2] : meio(A, B); }
    if (a && a.tipo === 'pivo') { const pv = pivoDe && pivoDe(a.pivoId); if (pv && pv.centro) { const { ba, dl } = giroPivo(pv.centro, A, B, a.sent); return Geo.destino(pv.centro, ba + dl / 2, rhoPivo(pv, A, B, +a.folga || 0, a.fora)); } }
    return meio(A, B);
  }
  /* o lado que segue o pivô vira curva livre com o mesmo formato (para mover ou girar a área) */
  function soltaPivo(A, B, a, pivoDe) { const M = meioLado(A, B, a, pivoDe); return { tipo: 'livre', f: fDe3(A, B, M) }; }
  /* um canto novo entra na posição k (o lado k-1 se divide: perde a curva); os lados depois andam uma casa */
  function arcosInsere(arcos, k) { const o = {}; Object.keys(arcos || {}).forEach(s => { const i = +s; if (i === k - 1) return; o[i >= k ? i + 1 : i] = arcos[s]; }); return o; }
  /* o canto i sai: os dois lados dele perdem a curva; os lados depois voltam uma casa */
  function arcosApaga(arcos, i, n) { const o = {}, ant = (i - 1 + n) % n; Object.keys(arcos || {}).forEach(s => { const j = +s; if (j === i || j === ant) return; o[j > i ? j - 1 : j] = arcos[s]; }); return o; }
  /* para gravar (o Firestore não aceita lista dentro de lista): lista de { lado, ... } */
  const arcosLista = arcos => Object.keys(arcos || {}).map(Number).sort((a, b) => a - b).map(i => Object.assign({ lado: i }, arcos[i]));
  const arcosDe = lista => { const o = {}; (Array.isArray(lista) ? lista : []).forEach(a => { if (a && a.lado != null && (a.tipo === 'livre' || a.tipo === 'pivo')) { const x = Object.assign({}, a); delete x.lado; o[+a.lado] = x; } }); return o; };
  return { plano, centro, move, gira, meio, cruza, raio, quando, versao, registro, arcoLivre, fDe3, giroPivo, arcoPivo, rhoPivo, prendeCirc, expande, meioLado, soltaPivo, arcosInsere, arcosApaga, arcosLista, arcosDe };
})();

