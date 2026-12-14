/* ===== semanapc.js ===== */
/* Monitoramento · semanapc.js — v0.7.26. Prefixo: sem.
   ITEM 885 (OPÇÃO 2, o dono 07/12 20:24): no PC a Semana usa a largura: a lista esticada em colunas (Talhão, Situação, Pior praga,
   Última visita, Vence), separada em Atrasados, Hoje e Próximos dias; do lado, o mapa da semana (cada talhão pela cor do vencimento),
   a situação dos talhões e as pragas acima do limite. No celular nada muda (as linhas de sempre).
   ITEM 889: dentro de cada grupo, primeiro Dano, depois Controle, depois o resto, e dentro disso o mais atrasado. */
/* v0.7.27 (ITEM 906, o dono 08/12): o botão Prioridade | Vencimento saiu. A ordem e os filtros ficam no título das colunas, como na
   tabela da Cwork; sem ordem escolhida, vale a prioridade. No celular a lista é sempre pela prioridade. */
const SEM_PESO = { D: 3, C: 2, E: 1 }; /* Sem situação, Sem visita e o resto valem 0 */
const semPri = (x, y) => (SEM_PESO[y.e.nivel] || 0) - (SEM_PESO[x.e.nivel] || 0) || x.venc - y.venc;
/* a ordem dentro de um grupo */
const semOrdena = arr => arr.slice().sort(semPri);
const semGrupo = r => r.venc < 0 ? 'atr' : r.venc === 0 ? 'hoje' : 'prox';
/* a praga mais alta da última visita, só quando passa do limite (Controle ou Dano) */
function semPior(r) {
  const v = r.e.visita; if (!v) return null; let m = null;
  D.pragas.forEach(p => { const n = Sev.nivelPraga(v, p, r.a.metodologia); if ((n === 'C' || n === 'D') && (!m || Sev.ORDEM[n] > Sev.ORDEM[m.n])) m = { p, n }; });
  return m;
}
/* a lista esticada (só aparece no PC): a tabela padrão da Cwork (tabela.js). ITEM 914 (dono 08/12 11:37): sem as faixas Atrasados,
   Hoje e Próximos dias; tudo junto, porque a coluna Vence já diz. Sem ordem escolhida, a mesma ordem de antes: os atrasados, os de hoje,
   os próximos, e dentro disso a prioridade (ITEM 889) */
const semGi = r => r.venc < 0 ? 0 : r.venc === 0 ? 1 : 2;
function semTabela(grupos) {
  const linhas = grupos.reduce((l, g) => l.concat(g[1]), []), pior = {}; linhas.forEach(r => { pior[r.a.id] = semPior(r); });
  if (!linhas.length) return '';
  return tbHTML({ id: 'semana', titulo: 'Semana', comPragas: true, unidade: 'talhões', unidade1: 'talhão', ocultasPadrao: ['piv', 'quem', 'est'], /* v0.7.40: o Estádio fica em Colunas (a tabela da Semana já é cheia) */ linhas, chave: r => r.a.id,
    ordemPadrao: (x, y) => semGi(x) - semGi(y) || semPri(x, y),
    cols: [
      { k: 'nome', rot: 'Talhão', fixa: true, v: r => r.a.nome, cls: 'forte' },
      { k: 'cul', rot: 'Cultura', v: r => capital(r.a.cultura || '') },
      { k: 'piv', rot: 'Pivô', v: r => atPivo(r.a) },
      { k: 'sit', rot: 'Situação', v: r => NOMESEV[r.e.nivel] || 'Sem visita', ord: r => -(SEM_PESO[r.e.nivel] || 0), html: r => '<span class="pil ' + r.e.nivel + '">' + (NOMESEV[r.e.nivel] || 'Sem visita') + '</span>' },
      { k: 'praga', rot: 'Pior praga', v: r => pior[r.a.id] ? pior[r.a.id].p.nome : '', html: r => pior[r.a.id] ? '<span title="' + esc(pior[r.a.id].p.nome) + '">' + esc(pior[r.a.id].p.nome) + '</span>' : '<span class="tb-nada">—</span>' },
      { k: 'ult', rot: 'Última', tipo: 'data', v: r => r.e.visita ? r.e.visita.data : '', html: r => r.e.visita ? fmtD(r.e.visita.data) + '<small>' + haDias(r.e.dias) + '</small>' : '<span class="tb-nada">sem visita</span>' },
      { k: 'quem', rot: 'Quem foi', v: r => (r.e.visita && r.e.visita.executor) || '' },
      { k: 'est', rot: 'Estádio', v: r => { const k = r.e.visita ? estVisita(r.e.visita, null) : null; return k == null ? '' : ESTADIOS[k][1]; } }, /* v0.7.40: o estádio da área da última visita */
      { k: 'venc', rot: 'Vence', tipo: 'num', v: r => r.venc, txt: r => r.e.visita ? prazoTxt(r.venc) : 'agora', html: r => '<span class="' + (r.venc < 0 ? 'sem-atr' : '') + '">' + (r.e.visita ? prazoTxt(r.venc) : 'agora') + '</span>' }],
    aoClicar: id => { layers.length = 0; S.stack.push({ t: 'area', p: { id } }); mostrar(1); },
    redesenha: () => { const w = $('#sl .tb-w'), sx = w ? w.scrollLeft : 0; const tw = $('#sl .sem-tw'); if (tw) tw.innerHTML = semTabela(semGrupos()); const w2 = $('#sl .tb-w'); if (w2) w2.scrollLeft = sx; } });
}
/* o lado do PC: o mapa e o resumo */
function semResumo() {
  const L = linhasSemana(), conta = k => L.filter(r => r.e.nivel === k).length, acima = {};
  L.forEach(r => { const v = r.e.visita; if (!v) return; D.pragas.forEach(p => { const n = Sev.nivelPraga(v, p, r.a.metodologia); if (n === 'C' || n === 'D') (acima[p.nome] = acima[p.nome] || { D: [], C: [] })[n].push(r.a.nome); }); });
  const lp = Object.keys(acima).sort((x, y) => (acima[y].D.length * 100 + acima[y].C.length) - (acima[x].D.length * 100 + acima[x].C.length) || x.localeCompare(y));
  const ln = (t, n, cr) => '<div class="sem-ln' + (cr ? ' cr' : '') + '"><span>' + t + '</span><b>' + n + '</b></div>';
  return '<div class="sem-card"><h3>Situação dos talhões</h3>' + ln('Dano', conta('D'), true) + ln('Controle', conta('C')) + ln('Equilíbrio', conta('E')) + ln('Sem situação', conta('S')) + ln('Sem visita', conta('X')) + '</div>' +
    '<div class="sem-card"><h3>Pragas acima do limite <b>' + lp.length + '</b></h3>' + (lp.length ? lp.map(n => { const x = acima[n];
      return '<div class="sem-ln' + (x.D.length ? ' cr' : '') + '"><span>' + esc(n) + '<small>' + esc(x.D.concat(x.C).join(', ')) + '</small></span><b>' + (x.D.length ? x.D.length + ' em Dano' : x.C.length + ' em Controle') + '</b></div>'; }).join('') : '<div class="sem-vz">Nenhuma.</div>') + '</div>';
}
const semLadoHTML = () => '<div class="sem-card"><h3>Mapa da semana</h3><div class="sem-m" id="sem-m"></div><div class="sem-leg"><span><i class="atr"></i>Atrasado</span><span><i class="hoje"></i>Hoje</span><span><i class="prox"></i>Próximos dias</span></div></div><div id="sem-res">' + semResumo() + '</div>';
const SEMPC = { m: null, pg: {} };
const semCor = g => { const cs = getComputedStyle(document.documentElement); return g === 'atr' ? (cs.getPropertyValue('--acr').trim() || '#cf4a3c') : g === 'hoje' ? (cs.getPropertyValue('--aa').trim() || '#d9a227') : '#e9e4d8'; };
function semPinta() { linhasSemana().forEach(r => { const pg = SEMPC.pg[r.a.id]; if (pg) { const g = semGrupo(r); pg.setStyle({ fillColor: semCor(g), fillOpacity: g === 'prox' ? 0.35 : 0.72 }); } }); }
I.semana = n => {
  if (!(window.matchMedia && matchMedia('(min-width:900px)').matches) || typeof L === 'undefined') return;
  const el = n.querySelector('#sem-m'); if (!el) return;
  const m = L.map(el, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, maxZoom: Mapa.TILES.maxZoom }); m.attributionControl.setPrefix(false);
  L.tileLayer(Mapa.TILES.url, { attribution: Mapa.TILES.attr, maxNativeZoom: Mapa.TILES.maxNativeZoom, maxZoom: Mapa.TILES.maxZoom }).addTo(m);
  SEMPC.m = m; SEMPC.pg = {}; const b = L.latLngBounds([]);
  linhasSemana().forEach(r => { const f = Mapa.forma(r.a); if (!f || !f.length) return;
    const pg = L.polygon(f, { color: '#fff', weight: 1.5, opacity: 0.9, fillColor: '#fff', fillOpacity: 0.35 }).addTo(m); pg.bindTooltip(r.a.nome, { direction: 'top', sticky: true });
    pg.on('click', () => { S.stack.push({ t: 'area', p: { id: r.a.id } }); mostrar(1); }); SEMPC.pg[r.a.id] = pg; b.extend(pg.getBounds()); });
  semPinta(); if (b.isValid()) m.fitBounds(b, { padding: [14, 14] }); else m.setView([-5.2, -38.1], 12);
  const fim0 = n._fim; n._fim = () => { if (fim0) try { fim0(); } catch (e) {} try { m.remove(); } catch (e) {} if (SEMPC.m === m) { SEMPC.m = null; SEMPC.pg = {}; } };
};
/* atualiza a lista, o resumo e as cores do mapa sem sair da tela */
function semRef() { const sl = $('#sl'); if (sl) sl.innerHTML = semLista(); const rs = $('#sem-res'); if (rs) rs.innerHTML = semResumo(); if (SEMPC.m) semPinta(); }

