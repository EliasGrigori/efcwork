/* ===== geo.js ===== */
/* Monitoramento · geo.js — geometria pura (lat/lng em graus, distâncias em metros). Prefixo: Geo. */
const Geo = (function () {
  const R = 6371008.8, RAD = Math.PI / 180;
  /* distância entre dois pontos [lat,lng] (haversine) */
  function dist(a, b) {
    const dLa = (b[0] - a[0]) * RAD, dLo = (b[1] - a[1]) * RAD;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dLo / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  /* comprimento de um caminho [[lat,lng],...] */
  function caminho(P) { let s = 0; for (let i = 1; i < P.length; i++) s += dist(P[i - 1], P[i]); return s; }
  /* projeção plana local (metros) em torno de um ponto de referência */
  function plano(P, ref) {
    const r = ref || P[0], k = Math.cos(r[0] * RAD);
    return P.map(p => [(p[1] - r[1]) * RAD * R * k, (p[0] - r[0]) * RAD * R]);
  }
  /* área de um polígono em m² */
  function areaM2(P) {
    if (!P || P.length < 3) return 0;
    const Q = plano(P); let s = 0;
    for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; s += a[0] * b[1] - b[0] * a[1]; }
    return Math.abs(s) / 2;
  }
  const areaHa = P => areaM2(P) / 10000;
  /* ponto dentro do polígono (par-ímpar) */
  function dentro(p, P) {
    let w = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const yi = P[i][0], xi = P[i][1], yj = P[j][0], xj = P[j][1];
      if (((yi > p[0]) !== (yj > p[0])) && (p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi)) w = !w;
    }
    return w;
  }
  function caixa(P) {
    const la = P.map(p => p[0]), lo = P.map(p => p[1]);
    return [[Math.min(...la), Math.min(...lo)], [Math.max(...la), Math.max(...lo)]];
  }
  function centro(P) { const c = caixa(P); return [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2]; }
  /* ponto a uma distância (m) e direção (graus, 0 = norte, horário) de outro */
  function destino(o, rumo, metros) {
    const d = metros / R, b = rumo * RAD, la1 = o[0] * RAD, lo1 = o[1] * RAD;
    const la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(b));
    const lo2 = lo1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2));
    return [la2 / RAD, lo2 / RAD];
  }
  /* polígono de uma fatia do pivô: rumos a0..a1 (graus), raio em metros */
  function fatia(centroPivo, raio, a0, a1, passo) {
    const P = [centroPivo], n = Math.max(2, Math.ceil((a1 - a0) / (passo || 6)));
    for (let i = 0; i <= n; i++) P.push(destino(centroPivo, a0 + (a1 - a0) * i / n, raio));
    return P;
  }
  /* divide o pivô em n áreas iguais (1 a 4), começando no norte; devolve [{rumo0, rumo1, poly, ha}] */
  function dividirPivo(centroPivo, raio, n) {
    n = Math.max(1, Math.min(4, Math.round(n)));
    const out = [];
    for (let k = 0; k < n; k++) {
      const a0 = k * 360 / n, a1 = (k + 1) * 360 / n;
      const poly = n === 1 ? fatia(centroPivo, raio, 0, 360).slice(1) : fatia(centroPivo, raio, a0, a1);
      out.push({ rumo0: a0, rumo1: a1, poly: poly, ha: areaHa(poly) });
    }
    return out;
  }
  /* simplifica um caminho (Douglas-Peucker) com tolerância em metros */
  function simplificar(P, tolM) {
    if (P.length < 3) return P.slice();
    const Q = plano(P), tol = tolM, keep = new Array(P.length).fill(false); keep[0] = keep[P.length - 1] = true;
    (function rec(i, j) {
      let mx = 0, k = -1; const a = Q[i], b = Q[j], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      for (let m = i + 1; m < j; m++) { const d = L === 0 ? Math.hypot(Q[m][0] - a[0], Q[m][1] - a[1]) : Math.abs(dy * Q[m][0] - dx * Q[m][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > mx) { mx = d; k = m; } }
      if (mx > tol && k > 0) { keep[k] = true; rec(i, k); rec(k, j); }
    })(0, P.length - 1);
    return P.filter((_, i) => keep[i]);
  }
  const areaPivoHa = raio => Math.PI * raio * raio / 10000;
  /* peso para o mapa de calor: valor relativo ao limite de Dano (0 a 1) */
  const intensidade = (v, dano) => Math.max(0, Math.min(1, dano > 0 ? v / (dano * 1.25) : 0));
  /* C2 (22/11): o desenho do talhão vira TEXTO para o Firestore (que recusa lista dentro de lista).
     Cada anel é codificado no formato de polilinha do Google com 6 casas (≈ 0,1 m); vários anéis (talhão juntado) vão
     separados por espaço, que não existe no alfabeto da polilinha. codifica([[lat,lng],...]) ou codifica([anel, anel]). */
  function cod1(anel) {
    let s = '', la0 = 0, lo0 = 0;
    /* sem operador de 32 bits: aceita deslocamentos grandes sem estourar */
    const num = v => { v = v < 0 ? -2 * v - 1 : 2 * v; let o = ''; while (v >= 0x20) { o += String.fromCharCode((0x20 | (v % 32)) + 63); v = Math.floor(v / 32); } return o + String.fromCharCode(v + 63); };
    anel.forEach(p => { const la = Math.round(p[0] * 1e6), lo = Math.round(p[1] * 1e6); s += num(la - la0) + num(lo - lo0); la0 = la; lo0 = lo; });
    return s;
  }
  function dec1(str) {
    const out = []; let i = 0, la = 0, lo = 0;
    const num = () => { let r = 0, sh = 0, b; do { if (i >= str.length) { i = str.length + 1; return NaN; } b = str.charCodeAt(i++) - 63; r += (b & 0x1f) * Math.pow(2, sh); sh += 5; } while (b >= 0x20); return r % 2 ? -(r + 1) / 2 : r / 2; };
    while (i < str.length) { la += num(); if (i >= str.length) return null; lo += num(); out.push([la / 1e6, lo / 1e6]); }
    if (i !== str.length) return null; return out;
  }
  const ehAneis = x => Array.isArray(x) && Array.isArray(x[0]) && Array.isArray(x[0][0]);
  const okPt = p => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
  /* anel com ponto inválido (NaN, fora de lat ±90 / lng ±180) não é gravado */
  const codifica = x => (ehAneis(x) ? x : [x]).filter(a => Array.isArray(a) && a.length && a.every(okPt)).map(cod1).join(' ');
  /* texto com letra fora do alfabeto, cortado ou que dá coordenada impossível: devolve vazio em vez de inventar pontos */
  const decodifica = s => { if (typeof s !== 'string') return []; return s.split(' ').filter(Boolean).map(r => (/^[\x3f-\x7e]+$/.test(r) ? dec1(r) : null)).filter(a => a && a.length && a.every(okPt) && !a.some(p => isNaN(p[0]))); };
  const areaHaAneis = an => an.reduce((t, a) => t + areaHa(a), 0);
  /* rumo (graus, 0 = norte, sentido horário) de a para b */
  function rumo(a, b) { const la1 = a[0] * RAD, la2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD, y = Math.sin(dl) * Math.cos(la2), x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dl); return (Math.atan2(y, x) / RAD + 360) % 360; }
  /* setor do pivô de r0 até r1 no sentido horário (r1 pode passar de 360); setor de 360° é o círculo inteiro */
  function setor(c, raio, r0, r1, passo) { let a1 = r1; while (a1 <= r0) a1 += 360; return a1 - r0 >= 359.9 ? fatia(c, raio, 0, 360, passo).slice(1) : fatia(c, raio, r0, a1, passo); }
  /* v0.6.9 · halo: o contorno a d metros para fora de um polígono [[lat,lng],...] (sem repetir o primeiro no fim).
     Faz no plano local: cada lado vai d metros para fora; nos cantos para fora entra um arco (de 10 em 10 graus);
     nos cantos para dentro, o encontro dos dois lados. Laços que se cruzam (canto para dentro muito fundo) são cortados.
     Serve para faixas de 1 a algumas centenas de metros em talhões; não é um "buffer" geral de SIG. */
  function halo(P, d) { const r = haloAneis(P, d); return r ? r.ext : null; }
  /* devolve { ext: contorno de fora, furos: [miolos que ficam a mais de d metros (talhão em C em volta de uma mata)] } */
  function haloAneis(P, d) {
    if (!P || P.length < 3 || !(d > 0)) return null;
    let Q = P.slice(); if (dist(Q[0], Q[Q.length - 1]) < 0.01) Q = Q.slice(0, -1);
    const ref = centro(Q), k = Math.cos(ref[0] * RAD), M = R * RAD;
    let X = Q.map(p => [(p[1] - ref[1]) * M * k, (p[0] - ref[0]) * M]);
    X = X.filter((p, i) => { const q = X[(i + 1) % X.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
    let s = 0; for (let i = 0; i < X.length; i++) { const a = X[i], b = X[(i + 1) % X.length]; s += a[0] * b[1] - b[0] * a[1]; }
    if (s < 0) X.reverse(); /* anti-horário: a normal para fora de um lado (dx,dy) é (dy,-dx) */
    const n = X.length, out = [], nor = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; };
    for (let i = 0; i < n; i++) {
      const p0 = X[(i - 1 + n) % n], p1 = X[i], p2 = X[(i + 1) % n], n1 = nor(p0, p1), n2 = nor(p1, p2), cr = (p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0]);
      if (cr >= 0) { /* canto para fora (ou reto): arco de n1 até n2 */
        let a0 = Math.atan2(n1[1], n1[0]), a1 = Math.atan2(n2[1], n2[0]); while (a1 < a0) a1 += 2 * Math.PI;
        const passos = Math.max(1, Math.ceil((a1 - a0) / (10 * RAD)));
        for (let j = 0; j <= passos; j++) { const t = a0 + (a1 - a0) * j / passos; out.push([p1[0] + d * Math.cos(t), p1[1] + d * Math.sin(t)]); }
      } else { /* canto para dentro: encontro das duas paralelas (com limite) */
        const bx = n1[0] + n2[0], by = n1[1] + n2[1], bl = Math.hypot(bx, by), c = (n1[0] * n2[0] + n1[1] * n2[1]);
        const m = d / Math.sqrt(Math.max((1 + c) / 2, 1e-6));
        if (bl > 1e-9 && m < d * 8) out.push([p1[0] + bx / bl * m, p1[1] + by / bl * m]); else { out.push([p1[0] + n1[0] * d, p1[1] + n1[1] * d]); out.push([p1[0] + n2[0] * d, p1[1] + n2[1] * d]); }
      }
    }
    /* corta laços: se o lado i cruza um lado j mais adiante, os pontos entre eles saem (fica o encontro) */
    const cruza = (a, b, c, e) => { const d1 = (b[0] - a[0]) * (e[1] - c[1]) - (b[1] - a[1]) * (e[0] - c[0]); if (Math.abs(d1) < 1e-12) return null; const t = ((c[0] - a[0]) * (e[1] - c[1]) - (c[1] - a[1]) * (e[0] - c[0])) / d1, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / d1; return t > 1e-9 && t < 1 - 1e-9 && u > 1e-9 && u < 1 - 1e-9 ? [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])] : null; };
    const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
    const distPol = q => { let m = Infinity; for (let i = 0; i < n; i++) m = Math.min(m, dseg(q, X[i], X[(i + 1) % n])); return m; };
    const ar = A => { let t = 0; for (let q = 0; q < A.length; q++) { const a = A[q], b = A[(q + 1) % A.length]; t += a[0] * b[1] - b[0] * a[1]; } return t / 2; };
    /* corta os laços de um anel: fica o pedaço maior (pela área com sinal, no anel de fora; pelo tamanho, num pedaço);
       devolve também os pedaços cortados */
    function corta(Z, porTamanho) {
      const ped = []; let mexeu = true, voltas = 0;
      while (mexeu && voltas++ < 80) { mexeu = false; const m = Z.length;
        for (let i = 0; i < m && !mexeu; i++) for (let j = i + 2; j < m && !mexeu; j++) { if (i === 0 && j === m - 1) continue;
          const x = cruza(Z[i], Z[i + 1], Z[j], Z[(j + 1) % m]); if (!x) continue;
          const A1 = [x].concat(Z.slice(i + 1, j + 1)), A2 = Z.slice(j + 1).concat(Z.slice(0, i + 1)).concat([x]);
          const fica = porTamanho ? (Math.abs(ar(A1)) > Math.abs(ar(A2)) ? A1 : A2) : (ar(A1) > ar(A2) ? A1 : A2);
          ped.push(fica === A1 ? A2 : A1); Z = fica; mexeu = true; } }
      return { Z, ped };
    }
    /* revisor 1 (v0.6.9): um pedaço cortado é um furo de verdade quando, limpo dos próprios laços, fica todo a d metros
       ou mais do talhão (o miolo de um C de boca estreita em volta de uma mata); senão é sobra de canto e sai */
    const furos = [], olha = (A, nivel) => { if (nivel > 3 || A.length < 3) return; const c = corta(A, true);
      if (Math.abs(ar(c.Z)) > 1 && c.Z.every(q => distPol(q) >= d * 0.98)) furos.push(c.Z); else c.ped.forEach(q => olha(q, nivel + 1)); };
    const prim = corta(out, false), Y = prim.Z; prim.ped.forEach(q => olha(q, 0));
    if (Y.length < 3) return null; /* revisor 15: polígono degenerado */
    const volta = A => A.map(p => [ref[0] + p[1] / M, ref[1] + p[0] / (M * k)]);
    return { ext: volta(Y), furos: furos.map(volta) };
  }
  return { R, dist, caminho, plano, areaM2, areaHa, dentro, caixa, centro, destino, fatia, dividirPivo, simplificar, areaPivoHa, intensidade, codifica, decodifica, areaHaAneis, rumo, setor, halo, haloAneis };
})();
if (typeof module !== 'undefined') module.exports = Geo;

