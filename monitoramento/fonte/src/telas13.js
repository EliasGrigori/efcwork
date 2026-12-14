/* ===== telas13.js ===== */
/* Monitoramento · telas13.js — v0.6.17 · lado em curva (a "calcinha", ITEM 400) e o mesmo número no Revisar e no detalhe (ITEM 406).
   - modo "Lado em curva": puxar a alça do meio curva o lado (arco que passa pelos dois cantos e pelo ponto puxado);
     tocar na alça abre a escolha: acompanhar a borda de um pivô perto (afastado pela largura da estrada, 6 m de padrão) ou deixar reto;
   - os cantos ficam em TF.cant e as curvas em TF.arcos (lado i = do canto i ao i+1); o contorno completo é formaTF();
   - gravado: geo = contorno completo (o resto do app não muda), geoCantos = cantos, geoArcos = lista das curvas.
   - Revisar, mapa e detalhe usam a mesma conta (formaGravar): mesmos hectares e mesma diferença. */
const ESTRADA_M = 6; /* regra 13: estrada de 6 m quando ninguém disse outra */
const r6 = p => [+p[0].toFixed(6), +p[1].toFixed(6)];
/* o contorno que vale agora: no setor de pivô, o próprio setor; nos cantos, os cantos mais as curvas */
const formaTF = () => (TF.modo === 'setor' || TF.alvo !== 'talhao' || !TF.arcos || !Object.keys(TF.arcos).length ? TF.cant : Edita.expande(TF.cant, TF.arcos, pivo));
/* o que vai ser gravado (o Revisar mostra exatamente isto) */
function formaGravar() {
  let P = TF.modo === 'setor' || TF.alvo !== 'talhao' || !TF.arcos || !Object.keys(TF.arcos).length ? TF.cant : Edita.expande(TF.cant.map(r6), TF.arcos, pivo); /* a curva sai dos cantos já arredondados: reabrir dá o mesmo desenho */
  if (TF.modo === 'setor') { const pv = pivo(TF.pivoId), R = pv && (pv.raioM || pv.raio); if (pv && R) P = Geo.setor(pv.centro, R, TF.r0, TF.r1); } /* gravado a cada 6°, como antes */
  const poly = P.map(r6), outR = (TF.outros || []).map(r => r.map(r6));
  const ha = poly.length > 2 ? +(outR.length ? Geo.areaHaAneis([poly].concat(outR)) : Geo.areaHa(poly)).toFixed(2) : 0;
  return { poly, outR, ha };
}
/* abrir para editar: os cantos e as curvas guardados, se ainda batem com o desenho gravado (outro aparelho pode ter mudado só o geo) */
function arcosLe(t) {
  if (!t || !t.geo || !t.geoCantos || !Array.isArray(t.geoArcos) || !t.geoArcos.length) return null;
  try {
    const cant = Geo.decodifica(t.geoCantos)[0], arcos = Edita.arcosDe(t.geoArcos); if (!cant || cant.length < 3) return null;
    const ex = Edita.expande(cant, arcos, pivo).map(r6), g = Geo.decodifica(t.geo)[0];
    if (!g || g.length !== ex.length || ex.some((q, i) => Geo.dist(q, g[i]) > 0.05)) return null; /* o desenho mudou por fora: abre só com os cantos, como antes */
    return { cant, arcos };
  } catch (e) { return null; }
}
const mTxt = v => String(Math.round(v * 10) / 10).replace('.', ','); /* revisor 9: 2,5 m continua 2,5 */
const podeCurva = () => TF.alvo === 'talhao' && !soPonto();
/* pivôs perto de um lado: a borda a até 80 m do meio do lado, o mais perto primeiro (revisor 7: longe demais arrastava os cantos) */
function pivosPerto(A, B) {
  const m = Edita.meio(A, B);
  return D.pivos.filter(p => p && p.centro && (p.raioM || p.raio)).map(p => ({ p, d: Math.abs(Geo.dist(p.centro, m) - (p.raioM || p.raio)) })).filter(x => x.d <= 80).sort((a, b) => a.d - b.d).slice(0, 3).map(x => x.p);
}
/* um canto vizinho de um lado que segue o pivô fica em cima do círculo */
function prendeCantoPivo(i) {
  const n = TF.cant.length, A = TF.arcos || {};
  [A[i], A[(i - 1 + n) % n]].forEach((a, k) => { if (!a || a.tipo !== 'pivo') return; const pv = pivo(a.pivoId); if (!pv) return; const j = k === 0 ? (i + 1) % n : (i - 1 + n) % n, rho = Edita.rhoPivo(pv, TF.cant[i], TF.cant[j], +a.folga || 0, a.fora); TF.cant[i] = Edita.prendeCirc(TF.cant[i], pv.centro, rho); });
}
/* mover e girar levam a curva junto: o lado que seguia o pivô vira curva livre com o mesmo formato */
function soltaArcosPivo() {
  const n = TF.cant.length, A = TF.arcos || {}; let soltou = false;
  Object.keys(A).forEach(s => { const i = +s, a = A[s]; if (a.tipo !== 'pivo') return; A[s] = Edita.soltaPivo(TF.cant[i], TF.cant[(i + 1) % n], a, pivo); soltou = true; });
  if (soltou) toast('O lado deixou de seguir o pivô e agora anda junto com a área'); /* v0.6.20 · Grok D2: avisa toda vez que um lado se solta (antes, só a primeira vez na edição) */
}
/* alças do meio no modo "Lado em curva": puxar curva o lado; tocar abre a escolha */
function alcasCurva(m) {
  const P = TF.cant, n = P.length; if (n < 3 || TF.modo !== 'curva' || !podeCurva()) return;
  if (n > 80) { if (!TF.avisou80) { TF.avisou80 = true; toast('Este desenho tem ' + n + ' cantos: as alças aparecem até 80. Use Mover e Girar, ou marque de novo'); } return; } /* revisor 13 */
  const mp = m.map, px = q => mp.latLngToContainerPoint(q); TF.arcos = TF.arcos || {};
  /* a borda dos pivôs perto, para ver o que o lado vai acompanhar */
  const cc = Edita.centro(P); D.pivos.forEach(pv => { const R = pv && (pv.raioM || pv.raio); if (pv && pv.centro && R && Geo.dist(pv.centro, cc) - R < 600) L.circle(pv.centro, { radius: R, color: '#fff', weight: 1.4, fill: false, dashArray: '4 5', interactive: false }).addTo(m.grupo); });
  for (let i = 0; i < n; i++) {
    const A = P[i], B = P[(i + 1) % n], a = px(A), b = px(B); if (Math.hypot(a.x - b.x, a.y - b.y) < 60) continue; /* lado curto: a alça cobriria os cantos */
    const mk = L.marker(Edita.meioLado(A, B, TF.arcos[i], pivo), { icon: L.divIcon({ className: 'mon-meio cv', html: '<i></i>', iconSize: [44, 44], iconAnchor: [22, 22] }), draggable: true, keyboard: false, autoPan: false, title: 'Arraste para curvar este lado. Toque para mais escolhas' }).addTo(m.grupo);
    let vivo = false; semSel(mk);
    mk.on('dragstart', () => { fotoTF(); vivo = true; });
    mk.on('drag', () => { if (!vivo) return; const q = mk.getLatLng(), f = Edita.fDe3(TF.cant[i], TF.cant[(i + 1) % n], [q.lat, q.lng]); if (Math.abs(f) < 0.01) delete TF.arcos[i]; else TF.arcos[i] = { tipo: 'livre', f: Math.round(f * 1e5) / 1e5 }; TF.mexeu = true; const F = formaTF(); contornoTF(F); const av = $('#dcruz'); if (av) escondeSuave(av, !Edita.cruza(F)); }); /* revisor 11: uma conta só por movimento */
    mk.on('dragend', () => { vivo = false; desenhoRender(); });
    mk.on('click', () => arcoOp(i));
  }
}
/* crítico 3: o lado escolhido fica realçado e à vista enquanto a escolha está aberta */
function ladoMarca(i) {
  const m = S.mapa; if (!m) return; m.grupo.eachLayer(l => { if (l.options && l.options._lsel) m.grupo.removeLayer(l); }); if (i == null) return;
  const n = TF.cant.length, A = TF.cant[i], B = TF.cant[(i + 1) % n], a = (TF.arcos || {})[i], pts = [A].concat(a ? Edita.expande([A, B, B], { 0: a }, pivo).slice(1, -1) : []).concat([B]);
  L.polyline(pts, { color: '#fff', weight: 6, opacity: .95, interactive: false, _lsel: 1 }).addTo(m.grupo);
  const mp = m.map, sz = mp.getSize(), q = Giro.tela(mp, mp.latLngToContainerPoint(Edita.meioLado(A, B, a, pivo))); if (q.y > sz.y * 0.42) { const v = Giro.gira(0, q.y - sz.y * 0.3, -Giro.ang(mp)); mp.panBy(v, { animate: !REDUZ_MOV(), duration: .25 }); } /* v0.6.19: subir na tela, também com o mapa girado */
}
/* o detalhe e o Revisar dizem quando um lado segue um pivô */
function segueTxt(lista, n) { const a = (Array.isArray(lista) ? lista : []).find(x => x && x.tipo === 'pivo'); return a && n ? '; lado ' + (a.lado + 1) + '–' + ((a.lado + 1) % n + 1) + ' segue a borda do ' + pivoNome(a.pivoId) : ''; }
/* escolha do lado: seguir um pivô perto (com a largura da estrada) ou deixar reto */
function arcoOp(i) {
  const n = TF.cant.length, A = TF.cant[i], B = TF.cant[(i + 1) % n], a = (TF.arcos || {})[i], pv = pivosPerto(A, B), larg = a && a.tipo === 'pivo' ? +a.folga || 0 : TF.arcoLarg != null ? TF.arcoLarg : ESTRADA_M; TF.ladoSel = i;
  const txt = a ? (a.tipo === 'pivo' ? 'Este lado segue a borda do ' + esc(pivoNome(a.pivoId)) + ', a ' + mTxt(+a.folga || 0) + ' m.' : 'Este lado está em curva. Puxe a bolinha do meio para mudar a curva.') : 'Puxe a bolinha do meio para curvar este lado, ou faça ele acompanhar a borda de um pivô.';
  sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Lado entre os cantos ' + (i + 1) + ' e ' + ((i + 1) % n + 1) + '</h2></div><div class="sh-b"><div style="color:var(--atx2)">' + txt + '</div>' +
    (pv.length ? '<label class="fld"><span>Estrada até a borda do pivô (m)</span><input class="inp" id="arco-larg" inputmode="decimal" value="' + esc(mTxt(larg)) + '" autocomplete="off"></label>' + pv.map(p => '<button class="btn" data-act="arcoPivo" data-v="' + esc(p.id) + '" style="width:100%">' + ico('pivo') + 'Acompanhar o ' + esc(p.nome) + '</button>').join('')
      : '<div class="aviso D">Nenhum pivô perto deste lado (até 250 m da borda).</div>') + '</div>' +
    '<div class="sh-f"><div class="lin">' + (a ? '<button class="btn" data-act="arcoReto" style="flex:1">' + ico('retang') + 'Deixar reto</button>' : '') + '<button class="btn" data-act="fecha" style="flex:1">Fechar</button></div></div>', () => ladoMarca(null)); /* crítico 9: só aparece quando o lado é curvo */
  ladoMarca(i);
  const el = $('#arco-larg'); if (el) el.onchange = () => { const v = numBR(el.value); if (v >= 0 && v <= 100) TF.arcoLarg = v; };
}
function arcoPivoAplica(pivoId) {
  const i = TF.ladoSel, n = TF.cant.length, pv = pivo(pivoId); if (i == null || !pv) return;
  const el = $('#arco-larg'), v = el ? numBR(el.value) : NaN; if (el && !(v >= 0 && v <= 100)) { toast('Largura da estrada: use de 0 a 100 m'); return; }
  const folga = el ? v : ESTRADA_M; TF.arcoLarg = folga;
  fotoTF(); TF.arcos = TF.arcos || {}; const j = (i + 1) % n, R = pv.raioM || pv.raio, fora = Geo.dist(pv.centro, Edita.centro(TF.cant)) >= R; /* revisor 4: o lado da estrada é o lado onde fica o talhão */
  const sent = Math.sign(Edita.giroPivo(pv.centro, TF.cant[i], TF.cant[j]).dl) || 1; TF.arcos[i] = { tipo: 'pivo', pivoId: pv.id, folga, fora, sent }; /* revisor 10: o sentido fica guardado */
  const rho = Edita.rhoPivo(pv, TF.cant[i], TF.cant[j], folga, fora), Ai = Edita.prendeCirc(TF.cant[i], pv.centro, rho), Bj = Edita.prendeCirc(TF.cant[j], pv.centro, rho), anda = Math.max(Geo.dist(Ai, TF.cant[i]), Geo.dist(Bj, TF.cant[j])); TF.cant[i] = Ai; TF.cant[j] = Bj;
  if (anda >= 15) toast('Os cantos ' + (i + 1) + ' e ' + (j + 1) + ' andaram até ' + Math.round(anda) + ' m para seguir o pivô. Para voltar, toque em Desfazer.'); /* revisor 7 */
  TF.mexeu = true; TF.ladoSel = null; if (layers.length) layers.pop()(); desenhoRender();
}
function arcoRetoAplica() { const i = TF.ladoSel; if (i == null || !TF.arcos || !TF.arcos[i]) return; fotoTF(); delete TF.arcos[i]; TF.mexeu = true; TF.ladoSel = null; if (layers.length) layers.pop()(); desenhoRender(); }
/* revisor 6 · quem segue a borda de um pivô (lido ANTES de o pivô mudar) */
function segueDoPivo(id) { return D.talhoes.filter(t => t.geoCantos && Array.isArray(t.geoArcos) && t.geoArcos.some(a => a && a.tipo === 'pivo' && a.pivoId === id)).map(t => ({ t, ac: arcosLe(t) })).filter(x => x.ac); }
/* depois de editar o pivô: os lados que o seguem vão para a borda nova e o desenho é regravado (com o histórico) */
function refazSegue(lista, id, novo, quem, agora, mot) {
  const pivDe = k => (k === id ? novo : pivo(k)); let n = 0;
  lista.forEach(({ t, ac }) => {
    const cant = ac.cant.map(q => q.slice()), m = cant.length;
    Object.keys(ac.arcos).forEach(s => { const i = +s, a = ac.arcos[s]; if (a.tipo !== 'pivo' || a.pivoId !== id) return; const j = (i + 1) % m, rho = Edita.rhoPivo(novo, cant[i], cant[j], +a.folga || 0, a.fora); cant[i] = Edita.prendeCirc(cant[i], novo.centro, rho); cant[j] = Edita.prendeCirc(cant[j], novo.centro, rho); });
    const c6 = cant.map(r6), poly = Edita.expande(c6, ac.arcos, pivDe).map(r6), outR = Geo.decodifica(t.geo).slice(1), geo = Geo.codifica(outR.length ? [poly].concat(outR) : poly); if (geo === t.geo) return; n++;
    Promise.resolve(DB.col('talhoes').update(t.id, { geo, geoP: 6, geoHa: +(outR.length ? Geo.areaHaAneis([poly].concat(outR)) : Geo.areaHa(poly)).toFixed(2), geoEm: agora, geoPor: quem, geoCantos: Geo.codifica(c6), geoArcos: Edita.arcosLista(ac.arcos), geoHist: (Array.isArray(t.geoHist) ? t.geoHist : []).concat([Edita.registro(t, quem, mot)]) }, 'Lugar do ' + t.codigo)).catch(() => toast('Não deu para salvar o lado do ' + t.codigo + ' na borda do pivô')); /* v0.7.9: dentro do Cwork a gravação pode ser recusada */
  });
  return n;
}

