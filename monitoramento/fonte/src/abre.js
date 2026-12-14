/* ===== abre.js ===== */
/* Monitoramento · abre.js — v0.7.3 · todo mapa abre onde a pessoa está. Prefixo: abre.
   Relato do dono (02/12/2026 03:48): "o mapa deve abrir onde eu estou em qualquer tela do monitoramento; está abrindo em outro
   local muito longe". Causa: sem talhão desenhado, todo mapa nascia num ponto fixo do código, de antes da fazenda.
   Questionário de 02/12 03:4x (as recomendadas):
   - todo mapa abre na posição do GPS; a tela de um talhão ou pivô que já tem desenho abre no desenho (quem chama não liga o voo);
   - enquanto o GPS não chega: o último lugar em que a pessoa deixou um mapa; quando chega, o mapa vai sozinho até ela,
     só se ela ainda não mexeu no mapa (tocar, arrastar, pinçar ou a rodinha do mouse contam como mexer).
   Substitui, no mapa geral, o "Onde parei" da v0.6.10 (que agora é só o lugar enquanto o GPS não chega). */
const ABRE_CH = 'monitoramento-lugar' + SUF_LOCAL;
const ABRE_ANTIGO = [-5.2731, -38.1547]; /* o ponto antigo: só se não houver mais nada */
function abreLe() {
  try { const v = JSON.parse(localStorage.getItem(ABRE_CH) || 'null'); if (v && Array.isArray(v.c) && v.c.length === 2 && isFinite(v.c[0]) && isFinite(v.c[1]) && Math.abs(v.c[0]) <= 90 && Math.abs(v.c[1]) <= 180 && isFinite(v.z) && v.z >= 3 && v.z <= 20) return v; } catch (e) {}
  return null;
}
/* onde o mapa nasce enquanto o GPS não chega: o último lugar visto (qualquer mapa) › o do mapa geral › o da configuração › os talhões › o ponto antigo */
function abreInicio(z) {
  const v = abreLe() || (typeof vistaLe === 'function' ? vistaLe() : null); if (v) return { centro: v.c, zoom: v.z };
  if (D.cfg && Array.isArray(D.cfg.centro)) return { centro: D.cfg.centro, zoom: D.cfg.zoom || z || 15 };
  const p = typeof todosPoly === 'function' ? todosPoly() : []; if (p.length) { const b = L.latLngBounds(p).getCenter(); return { centro: [b.lat, b.lng], zoom: z || 15 }; }
  return { centro: ABRE_ANTIGO, zoom: z || 15 };
}
/* guarda o lugar a cada parada do mapa (o próximo mapa, sem GPS, abre aqui) */
function abreGuarda(m) { if (S.mapa !== m) return; const c = m.map.getCenter(); try { localStorage.setItem(ABRE_CH, JSON.stringify({ c: [+c.lat.toFixed(6), +c.lng.toFixed(6)], z: +m.map.getZoom().toFixed(2) })); } catch (e) {} }
/* liga o GPS do mapa (o ponto azul) e leva o mapa até a pessoa uma vez, se ela ainda não mexeu nele.
   z = o zoom de chegada; op.nao() = não voar agora (ex.: a pessoa já marcou um canto). Devolve quem mexeu (para o teste e o editor). */
/* revisor 5: o GPS liga só para achar a pessoa; depois do voo (ou se ela mexeu no mapa) ele para, e para também quando o app sai da
   frente. O ponto azul fica onde estava; o "Onde estou" religa o GPS. */
function abreParaGps() { if (EU.w != null && !EU.esperando && navigator.geolocation) { navigator.geolocation.clearWatch(EU.w); EU.w = null; EU.t = 0; /* a posição deixa de ser 'de agora' (quem precisa pede de novo ao GPS) */ } }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden && EU.abre) abreParaGps(); });
function abreEmMim(m, z, op) {
  op = op || {}; const map = m.map, el = map.getContainer(), st = { mexeu: false, voou: false };
  const mexe = () => { st.mexeu = true; if (EU.m === m) abreParaGps(); }; el.addEventListener('pointerdown', mexe, { capture: true, passive: true }); el.addEventListener('wheel', mexe, { capture: true, passive: true });
  map.on('moveend', () => abreGuarda(m));
  const vai = () => {
    if (S.mapa !== m || !map._loaded || !map._mapPane || !el.isConnected || st.mexeu || st.voou || !EU.pos || EU.prec > 5000 || (op.nao && op.nao())) return; /* mais de 5 km de erro: não adianta ir */
    st.voou = true; const bom = EU.prec <= 100; map.setView(EU.pos, bom ? Math.max(z || 17, 15) : Math.min(z || 17, 15), { animate: !REDUZ_MOV() });
    if (!bom) toast('Posição aproximada (±' + (EU.prec >= 1000 ? virg(EU.prec / 1000, 1).replace(/,0$/, '') + ' km' : EU.prec + ' m') + ')');
    if (bom) setTimeout(() => { if (EU.m === m) abreParaGps(); }, 0); /* com a posição boa, o GPS já fez o trabalho */
  };
  if (EU.m === m) { const antes = EU.cb; EU.cb = () => { if (antes) antes(); vai(); }; } else euLiga(m, vai);
  EU.abre = true; if (op.nao && op.nao()) abreParaGps();
  if (euFresco()) setTimeout(vai, 0);
  return st;
}

