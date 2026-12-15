/* ===== telas1.js ===== */
/* Monitoramento · telas1.js — Mapa geral, Pivô, Setor/Talhão (pinos, camadas, calor), Ponto e Resumo. */
const iconeFixo = t => '<svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:#fff;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round">' + P[t === 'Pluviômetro' ? 'pluv' : t === 'Armadilha' ? 'armadilha' : 'ponto'] + '</svg>';
/* v0.6.0 · o filtro também tem as categorias (Doença, Inseto...): a área fica com a pior praga da categoria (C9) */
const catsMapa = () => [...new Set(D.pragas.filter(p => !Sev.naoPinta(p) && Sev.contam(p, 'padrao').length).map(p => p.categoria || 'Sem categoria'))].sort((x, y) => x.localeCompare(y, 'pt-BR'));
const INDSmapa = a => INDSde(a).filter(x => !Sev.naoPinta(x.praga));
const itensGerais = () => [['todas', 'Todas as pragas (pior nível)']].concat((typeof arArmadilhas === 'function' && arArmadilhas().length ? [['mosca', 'Mosca-das-frutas (MAD)']] : []), catsMapa().map(c => ['cat:' + c, 'Categoria: ' + c]), INDSmapa().map(i => [i.id, i.nome]));
/* v0.6.13 · revisor I1: a lista da área tem as pragas da cultura e também qualquer uma que tenha número na visita (a cor do mapa sempre tem explicação) */
const comValor = (x, vals) => vals && +vals[x.id] > 0;
const INDSarea = (a, vals) => INDS().filter(x => !a || !a.cultura || Catalogo.daCultura(x.praga, a.cultura) || comValor(x, vals));
const valsVisita = (a, v) => { const o = {}; if (v) INDS().forEach(x => { const r = Sev.resultado(v, x.ind, a.metodologia); o[x.id] = !r.amostras && (v.pontos || []).some(p => p.v && p.v[x.id] === null) ? null : r.v || 0; }); return o; }; /* v0.6.15 · revisor 2: ninguém olhou = null ("Não avaliado"), não 0 */
const itensInd = (a, x) => { const v = Sev.ultimaVisita(D.visitas, a.id), l = INDSarea(a, valsVisita(a, v)); if (x && !l.some(i => i.id === x.id)) l.push(x); return l.map(i => [i.id, i.nome]); };
/* indicador mais grave da última visita da área (o que aparece primeiro) */
function piorInd(a, v, cat) {
  let best = null, bs = -1;
  (l => l.concat(INDSmapa().filter(x => !l.some(y => y.id === x.id))))(INDSmapa(a)).filter(x => cat == null || (x.praga.categoria || 'Sem categoria') === cat).forEach(x => { const n = v ? Sev.nivelIndicador(v, x.ind, a.metodologia) : null, L = limDe(x.ind, a), sc = n == null ? -1 : Sev.ORDEM[n] * 1000 + Math.min(999, (Sev.resultado(v, x.ind, a.metodologia).v || 0) / (L && L.d ? L.d : 1) * 100); if (sc > bs) { bs = sc; best = x; } });
  if (cat != null) return best || INDSmapa(a).find(x => (x.praga.categoria || 'Sem categoria') === cat) || null;
  return best || INDSmapa(a)[0] || INDSde(a)[0] || INDS()[0];
}
/* o indicador que o filtro do mapa mostra na gaveta: o escolhido, ou o pior da categoria, ou o pior de todos */
const indDoFiltro = (a, v) => (/^cat:/.test(S.indG) ? piorInd(a, v, S.indG.slice(4)) : S.indG === 'mosca' ? null : S.indG !== 'todas' ? INDS().find(i => i.id === S.indG) : piorInd(a, v));
const indSelA = a => { const x = INDS().find(i => i.id === S.indA); return x || piorInd(a, Sev.ultimaVisita(D.visitas, a.id)); }; /* revisor 20: o dia inteiro */
const padSheet = () => (innerWidth >= 900 ? { paddingTopLeft: [30, 70], paddingBottomRight: [400, 30] } : { paddingTopLeft: [30, 70], paddingBottomRight: [30, 270] });
const prox = ev => prazoTxt(ev, true);

/* ---- Mapa geral ---- */
T.mapa = () => '<div class="tela" data-s="mapa">' + topoRaiz((D.cfg.fazenda || (Mon.ponte ? 'Monitoramento' : 'Fazenda Demonstração')), (D.cfg.local || (Mon.ponte ? 'Talhões do Cwork' : 'Dados inventados')), /* v0.7.0 */ '<button class="ib" data-act="go" data-v="ativ" aria-label="Atividades" title="Atividades recentes e tabela dos talhões">' + ico('lista') + '</button>') + '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sobre mon-ctl" style="top:auto;bottom:30px"><button class="ib" data-act="medir" aria-pressed="false" aria-label="Medir distância e área" title="Medir distância e área">' + ico('regua') + '</button><button class="ib" data-act="haloAb" aria-pressed="false" aria-label="Halos" title="Halos (faixas em volta dos talhões)">' + ico('halo') + '</button><button class="ib" data-act="verTodos" aria-label="Ver todos os talhões" title="Ver todos os talhões">' + ico('enquadra') + '</button><button class="ib" data-act="euVai" aria-label="Onde estou" title="Onde estou">' + ico('gps') + '</button></div>' + medBarHTML() +
  '<div class="sobre mon-ab" id="mab" role="status" aria-live="polite"></div><div class="sobre" style="left:8px;top:8px;width:min(340px,calc(100% - 16px))"><div class="dd" data-dd="filtro"><button class="ddb" data-act="dd" data-id="filtro">' + ico('filtro') + '<b id="fsum"></b>' + ico('desce', 'ch') + '</button>' +
  '<div class="ddl" style="padding:12px;overflow:visible;max-height:none"><div style="display:flex;flex-direction:column;gap:10px"><div id="f-cam" class="cam-pp"></div><div id="f-cult"></div><div id="f-ind"></div><div style="display:flex;align-items:center;gap:10px;min-height:44px"><span style="flex:1;font-size:15px">Só atrasados</span><button class="sw2" id="f-atr" data-act="sw" data-id="atr" aria-label="Só atrasados"></button></div><div style="display:flex;align-items:center;gap:10px;min-height:44px"><span style="flex:1;font-size:15px">Mostrar encerrados</span><button class="sw2" id="f-enc" data-act="sw" data-id="enc" aria-label="Mostrar encerrados"></button></div><div style="display:flex;align-items:center;gap:10px;min-height:44px"><span style="flex:1;font-size:15px">Fazenda e estruturas</span><button class="sw2" id="f-fz" data-act="sw" data-id="fz" aria-label="Fazenda e estruturas"></button></div>' +
  '<div style="border-top:1px solid var(--abd);padding-top:10px"><div class="tag" style="margin-bottom:6px" id="f-legt">Cores, pelo último monitoramento</div><div id="f-leg" style="display:flex;flex-direction:column;gap:6px;font-size:14px"></div></div></div></div></div></div><div class="sheet" id="sh"></div></div></div>';
function filtroGeral() {
  if (!itensGerais().some(x => x[0] === S.indG)) S.indG = 'todas';
  const i = INDS().find(x => x.id === S.indG);
  /* v0.7.31 · ITEM 937 (OPÇÃO 1): "Pintar por" no topo; com outra camada, o resumo começa por ela e o Indicador some */
  const cn = CAM_OPS.find(o => o[0] === S.camPor), cultT = S.cult === 'Todas' ? 'Todas as culturas' : S.cult;
  $('#fsum').textContent = camNovo() ? cn[1] + ' · ' + cultT : cultT + ' · ' + (i ? i.nome : S.indG === 'mosca' ? 'Mosca-das-frutas (MAD)' : /^cat:/.test(S.indG) ? S.indG.slice(4) : 'Todas as pragas');
  $('#f-cam').innerHTML = ddHTML('camPor', 'Pintar por', CAM_OPS, S.camPor); $('#f-ind').hidden = camNovo();
  const culturas = [...new Set(D.areas.map(a => a.cultura))].sort();
  $('#f-cult').innerHTML = ddHTML('cult', 'Cultura', [['Todas', 'Todas']].concat(culturas.map(c => [c, c])), S.cult);
  $('#f-ind').innerHTML = ddHTML('indG', 'Indicador', itensGerais(), S.indG);
  $('#f-atr').classList.toggle('on', S.atr); $('#f-enc').classList.toggle('on', S.enc); $('#f-fz').classList.toggle('on', S.fz);
  const L = i ? Sev.limitesDe(i.ind, 'padrao') : null, li = (c, t) => '<div style="display:flex;gap:8px;align-items:center"><i class="sw ' + c + '"></i>' + t + '</div>';
  const legAntes = $('#f-leg').innerHTML, rolVelha = $('#f-leg .rol'), rolFoco = !!rolVelha && rolVelha.contains(document.activeElement); /* v0.7.32: a roleta fica, com o foco */
  if (camNovo()) { const lg = camLegenda(); $('#f-legt').textContent = lg.tit; $('#f-leg').innerHTML = lg.itens.map(x => camLi(x[1], x[0])).join(''); camCartao(); return; } /* v0.7.31: a legenda troca com a camada */
  $('#f-legt').textContent = 'Cores, pelo último monitoramento'; camCartao();
  $('#f-leg').innerHTML = (L ? li('E', 'Equilíbrio: abaixo de ' + fmtV(L.c, i.ind)) + li('C', 'Controle: de ' + fmtV(L.c, i.ind) + ' a menos de ' + fmtV(L.d, i.ind)) + li('D', 'Dano: ' + fmtV(L.d, i.ind) + ' ou mais') : li('E', 'Equilíbrio') + li('C', 'Controle') + li('D', 'Dano')) +
    '<div style="display:flex;gap:8px;align-items:center"><i class="sw S"></i>Monitorado, sem situação</div><div style="display:flex;gap:8px;align-items:center"><i class="sw" style="background:var(--mX)"></i>' + (limDias() ? 'Sem visita, ou visita com mais de ' + limDias() + (limDias() === 1 ? ' dia' : ' dias') : 'Sem visita') + '</div>' + (S.enc ? '<div style="display:flex;gap:8px;align-items:center"><i class="sw F"></i>Encerrado</div>' : '') + '<div class="rol-lin"><span>Cor mostra visitas de até</span>' + rolHTML() + '</div><div style="color:var(--atx3);font-size:12.5px">' + (L ? 'Cada área mostra o resultado da última visita (' + (Sev.tipoDe(i.ind) === 'media' ? 'média das plantas' : Sev.tipoDe(i.ind) === 'presenca' ? '% das plantas' : 'porcentagem') + ').' : 'Cada área mostra o pior resultado entre as pragas, na última visita.') + '</div>';
  /* v0.6.5 · M60-07: só as linhas de cor que mudaram entram suave (revisor J: o botão tocado não pisca) */
  if (legAntes) { const d = document.createElement('div'); d.innerHTML = legAntes; const velhas = [...d.children].map(x => x.outerHTML); [...$('#f-leg').children].forEach((x, k) => { if (velhas[k] !== x.outerHTML && !x.querySelector('[data-act=ldias]')) entra(x); }); }
  rolPoe(rolVelha, rolFoco);
}
function desenhaGeral() {
  const m = S.mapa; m.limpar(true); /* v0.6.5 · M60-07: troca suave (só quando já havia desenho) */
  m.areas((S.enc ? (D.encerradas || []) : []).concat(D.areas, D.pousio || []), /* v0.6.26 · revisor f: o encerrado (ex.: a parte dividida) fica por baixo */ { estado: (lg => a => (a.encerrado ? { nivel: 'F', dias: null, rot: a.pousio ? 'em pousio' : 'encerrado' } : camNovo() ? { nivel: 'K', cor: camCor(a, lg), dias: estado(a).dias } : { nivel: nivelFiltro(a, S.indG), dias: estado(a).dias }))(camNovo() ? camLegenda() : null), /* v0.7.31: a camada escolhida pinta */ centroSetor, esmaecer: a => !a.encerrado && ((S.cult !== 'Todas' && a.cultura !== S.cult) || (S.atr && !(estado(a).venc < 0))), onClick: a => (a.encerrado ? toast(a.nome + (a.pousio ? ' está em pousio' : ' está encerrado')) : a.tipo === 'setor' ? go('pivo', { id: a.pivoId, sel: a.id }) : abrirResumo(a)), agrupar: true /* v0.6.11 · ITEM 353 */ });
  m.fixos(D.fixos, iconeFixo);
  /* v0.6.7: contorno da fazenda e estruturas, discretos, com o botão do filtro (sem toque: o mapa geral é dos talhões) */
  m.fazenda(S.fz ? fazContorno() : null, S.fz ? estruturasLista() : [], { icone: c => ico(estIco(c)), nomes: false, suave: true });
  desenhaHalos(); /* v0.6.9 */ haloAquece(); /* v0.6.11 */
  camCartao(); /* v0.7.31: o cartão da legenda (também ao abrir o mapa com a camada guardada) */
}
/* v0.4.0: visita guardada para continuar depois (almoço) aparece como aviso no mapa, com Continuar */
function avisoAberta() {
  const el = $('#mab'); if (!el) return; const g = SO_PC() ? null : guardada(), a = g && g.deixada ? area(g.areaId) : null;
  if (!a) { el.classList.remove('on'); return; } /* some com o fade; o conteúdo fica até a próxima vez (sem troca seca) */
  const n = (g.pontos || []).length, de = g.executor && g.executor !== usuario() ? ' · de ' + g.executor : '';
  el.innerHTML = '<div class="mon-ab-t"><b>Visita do ' + esc(a.nome) + ' em aberto</b><small>Guardada ' + esc(quandoGuardou(g.em)) + (n ? ' · ' + n + (n === 1 ? ' ponto' : ' pontos') : '') + esc(de) + '</small></div><button class="btn pr sm" data-act="retomaAb">' + ico('play') + 'Continuar</button>';
  el.classList.add('on');
}
/* v0.6.10 · pedido do dono (23/11, 19h15: "abrir o mapa mais perto dos meus lotes"; escolha: "Onde parei"): o mapa geral abre no lugar
   e no zoom em que foi deixado neste aparelho. Na primeira vez (ou sem lugar guardado), enquadra só os talhões, de perto, sem contar
   pontos fixos e estruturas, e com folga para o filtro em cima. Sem talhão nenhum, nada é guardado. */
const VISTA_CH = 'monitoramento-vista' + SUF_LOCAL;
function vistaLe() { try { const v = JSON.parse(localStorage.getItem(VISTA_CH) || 'null'); if (v && Array.isArray(v.c) && v.c.length === 2 && isFinite(v.c[0]) && isFinite(v.c[1]) && Math.abs(v.c[0]) <= 90 && Math.abs(v.c[1]) <= 180 && isFinite(v.z) && v.z >= 3 && v.z <= 20) return v; } catch (e) {} return null; }
/* revisor 8: grava assim que o mapa para (sair logo depois de mexer não perde o lugar) */
function vistaGuarda(m) { if (S.mapa !== m || !D.areas.length) return; const c = m.map.getCenter(); try { localStorage.setItem(VISTA_CH, JSON.stringify({ c: [+c.lat.toFixed(6), +c.lng.toFixed(6)], z: +m.map.getZoom().toFixed(2) })); } catch (e) {} }
/* revisor 1: folga só para o filtro em cima (64 px) e 8 px nos lados; os botões ficam no canto de baixo e não pedem folga */
const enquadraTalhoes = (m, animar) => { const p = talhoesPoly(); if (p.length) m.fit(p, { animar, maxZoom: 18, paddingTopLeft: [8, 64], paddingBottomRight: [8, 8] }); };
/* revisor 2: o lugar guardado vale se algum talhão aparece nele, mesmo sem nenhum canto à vista (zoom no meio de um talhão grande) */
const vistaTemTalhao = b => D.areas.some(a => L.latLngBounds(a.aneis && a.aneis.length > 1 ? a.aneis.flat() : a.poly).intersects(b));
I.mapa = n => { MED.on = false; MED.g = null; if (n) n._fim = () => { euDesliga(); medirFecha(); }; const lv = abreLe(), vs = lv || vistaLe(); /* v0.7.3: o último lugar visto em qualquer mapa */ S.mapa = Mapa.criar($('#mm'), vs ? { centro: vs.c, zoom: vs.z, giro: true } : Object.assign(abreInicio(15), { giro: true })); /* v0.7.3: sem o ponto fixo antigo */ S.mapa.giroBotoes($('#mp .mon-ctl'), { primeiro: true }); /* v0.6.19 · ITEM 420: abre sempre com o norte para cima */ filtroGeral(); desenhaGeral();
  /* o lugar guardado só vale se mostra pelo menos um talhão (senão o mapa abriria num lugar vazio, longe dos lotes) */
  if (!vs || (!lv && D.areas.length && !vistaTemTalhao(S.mapa.map.getBounds()))) enquadraTalhoes(S.mapa, false);
  { const m = S.mapa; m.map.on('moveend', () => vistaGuarda(m)); abreEmMim(m, 17); /* v0.7.3: vai até a pessoa quando o GPS chegar */ } S.mapa.map.on('click', ev => { fecharDDs(); if (MED.on) medirPonto([ev.latlng.lat, ev.latlng.lng]); });
  /* revisor 11: com o filtro aberto, o toque só fecha o filtro (vê antes de o clique fechar) */
  $('#mm').addEventListener('pointerdown', () => { MED.ddAberto = !!document.querySelector('.dd.open'); }, true); avisoAberta(); };
/* v0.6.0 · C12 · Limite de dias (como na legenda da Cropwise): fica na configuração geral, vale para todos */
const PASSOS_DIAS = [0, 3, 5, 7, 10, 14, 21, 30, 45, 60];
function mudaLimDias(d) {
  const k = PASSOS_DIAS.indexOf(limDias()), i = Math.max(0, Math.min(PASSOS_DIAS.length - 1, (k < 0 ? 0 : k) + d)), n = PASSOS_DIAS[i]; if (n === limDias()) return;
  const g = Object.assign({}, D.cfg); delete g.usuario; delete g.srv; g.limiteDias = n; D.cfg.limiteDias = n; if (nvPodeFazenda()) nvCfg(g, { limiteDias: n }, 'Limite de dias'); refGeral(); /* v0.7.2: o colaborador muda só na tela dele */
}
const refGeral = () => { if (S.mapa && $('#fsum')) { filtroGeral(); desenhaGeral(); avisoAberta(); } };

/* ---- Resumo (gaveta de baixo) ---- */
function resumoHTML(a) {
  const v = Sev.ultimaVisita(D.visitas, a.id), est = estado(a), noMapa = ['mapa', 'pivo'].includes(S.stack[S.stack.length - 1].t), x = noMapa ? indDoFiltro(a, v) : piorInd(a, v);
  const lei = v && x ? Sev.resultado(v, x.ind, a.metodologia) : { v: null, n: null }, nv = noMapa ? nivelFiltro(a, S.indG) : est.nivel;
  return '<div class="grip"></div><div class="sh-h"><div style="flex:1;min-width:0"><h2>' + esc(a.nome) + '</h2><small>' + esc(a.cultura) + (a.pivoId && pivo(a.pivoId) ? ' · ' + esc(pivo(a.pivoId).nome) : '') + ' · ' + virg(a.haDig || a.ha) + ' ha' + (v ? ' · ' + v.pontos.length + (v.pontos.length === 1 ? ' ponto' : ' pontos') : '') + '</small></div><span class="pil ' + nv + '">' + NOMESEV[nv] + '</span><button class="ib" style="margin:-8px -8px 0 0" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div>' +
    '<div class="sh-b">' + (noMapa && S.indG === 'mosca' ? '<div style="color:var(--atx3)">' + (est.mosca ? (est.mosca.nivel ? 'A cor vem do MAD da armadilha.' : 'Sem limite do MAD para ' + esc(a.cultura || 'esta cultura') + ': a cor não muda.') : 'Nenhuma leitura de armadilha valendo neste talhão.') + '</div>' : v && x && lei.v != null ? regua(lei.v, lei.ind || x.ind, x.nome + (Sev.tipoDe(x.ind) === 'media' ? ' · média de ' : ' · em ') + lei.amostras + (lei.amostras === 1 ? ' ponto' : ' pontos'), a) : (v ? '<div style="color:var(--atx3)">' + (nv === 'S' ? 'Nesta visita não foi avaliada nenhuma praga com Controle e Dano.' : 'Este indicador não foi avaliado nesta visita.') + '</div>' : '<div style="color:var(--atx3)">Sem visita registrada.</div>')) +
    '<div class="kv"><span>Última visita</span><b>' + (v ? (est.dias === 0 ? 'hoje' : est.dias === 1 ? 'ontem' : 'há ' + est.dias + ' dias') + ' (' + fmtD(v.data) + ')' : '—') + '</b><span>Próxima</span><b>' + (v ? prox(est.venc) : 'agora') + '</b>' + (typeof arLinhaResumo === 'function' ? arLinhaResumo(est.mosca) : '') + '</div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="abrir" data-v="' + esc(a.id) + '">' + ico('mapa') + 'Abrir ' + (a.tipo === 'setor' ? 'setor' : 'talhão') + '</button><button class="btn pr" data-act="monit" data-v="' + esc(a.id) + '">' + ico('play') + 'Monitorar</button></div></div>';
}
function abrirResumo(a) { sheetTroca('sh', resumoHTML(a), () => {}); }

/* ---- Pivô ---- */
T.pivo = p => { const pv = pivo(p.id); return '<div class="tela" data-s="pivo">' + topo(pv.nome, (l => [...new Set(l.map(a => a.pousio ? 'Pousio' : capital(a.cultura)))].join(', ') + ' · ' + l.length + (l.length === 1 ? ' área' : ' áreas'))(D.areas.concat(D.pousio || []).filter(a => a.pivoId === pv.id))) + '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sobre" style="left:8px;top:8px;width:min(340px,calc(100% - 16px))" id="pind"></div><div class="sheet" id="sh"></div></div></div>'; };
function desenhaPivo() {
  const m = S.mapa, pv = S.pv; m.limpar();
  m.areas(D.areas.concat(D.pousio || []).filter(a => a.pivoId === pv.id), { estado: a => (a.pousio ? { nivel: 'F', dias: null, rot: 'em pousio' } : { nivel: nivelFiltro(a, S.indG), dias: estado(a).dias }), centroSetor, sel: S.pvSel, esmaecer: a => S.pvSel && a.id !== S.pvSel, rotulos: !S.pvSel, onClick: a => (a.pousio ? toast(a.nome + ' está em pousio') : zoomSetor(a)) }); /* v0.6.25: a parte em pousio aparece, sem toque para monitorar */
  if (S.pvSel && !area(S.pvSel)) S.pvSel = null;
  if (S.pvSel) { const a = area(S.pvSel), v = Sev.ultimaVisita(D.visitas, a.id), x = indDoFiltro(a, v); if (v && x) m.pinos(v.pontos, { agrupar: true /* v0.6.10 */, nivelDe: pt => nivelPt(pt, x.ind, a), cor: true, num: !v._visitas, /* revisor 20: com duas pessoas os números repetiriam */ onClick: () => {} }); }
}
I.pivo = (n, p) => {
  S.pv = pivo(p.id); S.pvSel = null; S.mapa = Mapa.criar($('#mm'), { centro: S.pv.centro, zoom: 16, giro: true }); S.mapa.giroBotoes(null, { pos: 'top:8px' }); /* v0.6.21 · ITEM 442 */ $('#pind').innerHTML = ddHTML('indG', '', itensGerais(), S.indG);
  desenhaPivo(); S.mapa.fit(polyPivo(S.pv), { animar: false, padding: [30, 30] }); if (p.sel) setTimeout(() => zoomSetor(area(p.sel)), 350);
};
function zoomSetor(a) {
  S.pvSel = a.id; desenhaPivo(); S.mapa.fit(a.poly, padSheet());
  sheetTroca('sh', resumoHTML(a), () => { S.pvSel = null; desenhaPivo(); S.mapa.fit(polyPivo(S.pv), { padding: [30, 30] }); });
}

/* ---- Setor / Talhão ---- */
const VIS = a => visitasDe(a.id);
/* v0.6.8 · a área é vista por DIA, como na Cropwise: as visitas do mesmo dia (uma por pessoa) entram juntas, cada pessoa
   com a sua trilha; a faixa do tempo, embaixo do mapa, mostra os dias com monitoramento. S.visita = índice do dia (0 = o mais novo). */
const CORES_PES = ['#ffffff', '#5cc8ff', '#ff8ad8', '#b49bff', '#7ef0e0', '#ffd28a'];
/* revisor 21: os dias são calculados uma vez por mudança dos dados (D.visitas é trocada a cada aviso do banco) */
const DIA_C = { vis: null, m: {} };
const diaCache = () => { if (DIA_C.vis !== D.visitas) { DIA_C.vis = D.visitas; DIA_C.m = {}; } return DIA_C.m; };
const DIAS = a => { const c = diaCache(), k = 'ds|' + a.id; if (!c[k]) { const ds = []; VIS(a).forEach(v => { if (ds.indexOf(v.data) < 0) ds.push(v.data); }); c[k] = ds; } return c[k]; };
function diaDe(a, k) {
  const c = diaCache(), key = a.id + '|' + k; if (c[key] !== undefined) return c[key];
  const d = DIAS(a)[k]; if (!d) return (c[key] = null);
  const vs = Sev.ordemDia(VIS(a).filter(v => v.data === d)), pes = [], nm = v => v.executor || 'Sem nome';
  vs.forEach(v => { let q = pes.find(z => z.nome === nm(v)); if (!q) { q = { nome: nm(v), cor: CORES_PES[pes.length % CORES_PES.length], n: 0, vs: [] }; pes.push(q); } q.vs.push(v); });
  /* i = número único na tela; ordem = a ordem na trilha da pessoa (revisor 4: continua nas duas rodadas da mesma pessoa); _key não muda quando chega visita nova */
  let g = 0; const pontos = [];
  pes.forEach(q => { let o = 0; q.vs.forEach(v => (v.pontos || []).forEach(p => pontos.push(Object.assign({}, p, { i: ++g, ordem: ++o, _v: v, _pes: q.nome, _key: v.id + '#' + p.i })))); q.n = o; });
  return (c[key] = { data: d, vs, pes, pontos, v: Object.assign({}, Sev.juntaDia(vs), { pontos }) });
}
const diaSel = () => (S.A ? diaDe(S.A, S.visita) : null);
/* nível do dia na faixa do tempo: o pior entre as pragas (o mesmo do mapa geral) */
const nivelDia = (a, k) => { const d = diaDe(a, k); return d ? Sev.nivelArea(d.v, D.pragas, a.metodologia) || 'S' : 'X'; };
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function faixaDias(a) {
  const ds = DIAS(a); if (!ds.length) return ''; let mes = '', ano = ds[0].slice(0, 4);
  return '<div class="fd-in" role="group" aria-label="Dias com monitoramento">' + ds.map((d, k) => k).reverse().map(k => {
    const d = ds[k], m = d.slice(0, 7), lb = m !== mes ? (mes = m, '<span class="fd-m">' + MES[+d.slice(5, 7) - 1] + (d.slice(0, 4) !== ano ? ' ' + d.slice(0, 4) : '') + '</span>') : '', n = diaDe(a, k).pes.length, nv = nivelDia(a, k);
    return lb + '<button class="fd-d' + (k === S.visita ? ' sel' : '') + '" aria-pressed="' + (k === S.visita) + '" data-act="fdia" data-v="' + k + '" aria-label="Monitoramento de ' + d.split('-').reverse().join('/') + ', ' + NOMESEV[nv] + (n > 1 ? ', ' + n + ' pessoas' : '') + '"><b>' + (+d.slice(8, 10)) + '</b><i class="fd-p ' + nv + '"></i></button>';
  }).join('') + '</div>';
}
/* revisor 18: ao abrir, a faixa vai direto ao dia (sem rolagem animada) */
function marcaDia(direto) { const f = $('#fdias'); if (!f) return; f.querySelectorAll('.fd-d').forEach(b => { const on = +b.dataset.v === S.visita; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); }); const s = f.querySelector('.fd-d.sel'); if (s) s.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: direto || REDUZ_MOV() ? 'auto' : 'smooth' }); }
function semDias() { const f = $('#fdias'); if (!f) return; const vazio = !DIAS(S.A).length; f.classList.toggle('vazio', vazio); const t = f.closest('.tela'); if (t) t.classList.toggle('sem-dias', vazio); } /* revisor 19: sem :has */
/* revisor 2: num dia com duas ou mais pessoas, as trilhas aparecem sozinhas (a não ser que a pessoa tenha mexido na chave) */
function autoCam() { if (S.camManual) return; const d = diaSel(), dois = !!(d && d.pes.length > 1); if (dois && !S.o.cam) { S.o.cam = 1; S.camAuto = true; } else if (!dois && S.camAuto) { S.o.cam = 0; S.camAuto = false; } }
/* revisor 10: fecha a gaveta da área pelo caminho certo (tira a camada do Voltar) */
function fechaShArea() { const i = layers.findIndex(f => f.sheet === 'sh'); if (i >= 0) layers.splice(i, 1)[0](); else { const e = $('#sh'); if (e) e.classList.remove('open'); } }
function escolheDia(k) { S.visita = k; S.diaData = DIAS(S.A)[k] || null; S.oculto = {}; fechaShArea(); S.pt = null; S.ptKey = null; autoCam(); marcaDia(); $('#camp').innerHTML = camPanel(); desenhaArea(); }
/* revisor 3: chegou visita de outro aparelho com a tela aberta: continua no mesmo DIA e no mesmo ponto */
function refArea() {
  const a = S.A; if (!a) return; const ds = DIAS(a); let k = S.diaData ? ds.indexOf(S.diaData) : 0; if (k < 0) { k = 0; S.pt = null; S.ptKey = null; }
  S.visita = k; S.diaData = ds[k] || null;
  if (S.ptKey && S.pt !== 'res') { const d = diaSel(), q = d && d.pontos.find(x => x._key === S.ptKey); S.pt = q ? q.i : null; }
  const f = $('#fdias'); if (f) { const sl = f.scrollLeft; f.innerHTML = faixaDias(a); semDias(); f.scrollLeft = sl; marcaDia(true); }
  autoCam(); const cp = $('#camp'); if (cp) cp.innerHTML = camPanel(); desenhaArea(); if (S.pt === 'res') abrirResumoArea();
}
T.area = p => { const a = area(p.id); return '<div class="tela" data-s="area">' + topo(a.nome, a.cultura + (a.pivoId && pivo(a.pivoId) ? ' · ' + pivo(a.pivoId).nome : ''), '<button class="ib" data-act="resumoA" aria-label="Resumo">' + ico('info') + '</button>') +
  '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sobre" style="left:8px;top:8px;right:8px;display:flex;gap:8px"><div id="sind" style="flex:1;min-width:0"></div>' +
  '<div class="dd" data-dd="cam"><button class="ib" style="background:var(--ab1);border:1px solid var(--abd);box-shadow:0 2px 8px rgba(20,15,5,.1)" data-act="dd" data-id="cam" aria-label="Camadas">' + ico('camadas') + '</button><div class="ddl" style="right:0;left:auto;width:min(300px,calc(100vw - 16px));padding:12px;overflow:visible;max-height:none" id="camp"></div></div></div><div class="leg" id="leg"></div><div class="sobre mon-dias" id="fdias"></div><div class="sheet" id="sh"></div></div></div>'; };
function camPanel() {
  const o = S.o, sw = (k, t) => '<div style="display:flex;align-items:center;gap:10px;min-height:44px"><span style="flex:1;font-size:15px">' + t + '</span><button class="sw2 ' + (o[k] ? 'on' : '') + '" data-act="sw" data-id="' + k + '" aria-label="' + t + '"></button></div>';
  return '<div class="tag" style="margin-bottom:2px">Pinos</div>' + sw('cor', 'Cor da severidade') + sw('val', 'Valor ao lado do pino') + sw('num', 'Número da ordem do caminho') + '<div class="tag" style="margin:8px 0 2px">Mapa</div>' + sw('cam', 'Caminho percorrido') + '<div style="margin-top:6px">' + ddHTML('calor', 'Mapa de calor', [['off', 'Desligado'], ['cont', 'Contínuo'], ['zona', 'Zonas']], o.calor) + '</div>' + camPessoas();
}
/* v0.6.8 · caminhamentos por pessoa: com duas ou mais pessoas no dia, cada uma liga e desliga a sua trilha e as suas amostras */
function camPessoas() {
  const d = diaSel(); if (!d || d.pes.length < 2) return '';
  return '<div class="tag" style="margin:10px 0 2px">Caminhamentos</div>' + d.pes.map(q => '<div style="display:flex;align-items:center;gap:10px;min-height:44px"><i class="pes-c" style="background:' + q.cor + '"></i><span style="flex:1;font-size:15px;min-width:0">' + esc(q.nome) + '<small style="display:block;color:var(--atx3);font-size:12.5px">' + q.n + (q.n === 1 ? ' ponto' : ' pontos') + '</small></span><button class="sw2 ' + (S.oculto && S.oculto[q.nome] ? '' : 'on') + '" data-act="swp" data-v="' + esc(q.nome) + '" aria-label="Mostrar ' + esc(q.nome) + '"></button></div>').join('');
}
const legPes = d => (d && d.pes.length > 1 ? '<div class="tag" style="margin:8px 0 4px">Caminhamentos</div><div style="display:flex;flex-direction:column;gap:3px">' + d.pes.map(q => '<span' + (S.oculto && S.oculto[q.nome] ? ' style="opacity:.45"' : '') + '><i class="pes-c" style="background:' + q.cor + '"></i> ' + esc(q.nome) + ' · ' + q.n + '</span>').join('') + '</div>' : '');
/* v0.5.0 · a legenda mostra os limites no formato do indicador (0,5 folha por planta, 20 %) e vale para cada planta */
function legArea(x, a) { const L = limDe(x.ind, a); if (!L) return '<div class="tag">' + esc(x.ind.nome) + '</div><div>Sem limite definido</div>'; const f = v => fmtV(v, x.ind); return '<div class="tag" style="margin-bottom:5px">' + esc(x.ind.nome) + ' · cada planta</div><div style="display:flex;flex-direction:column;gap:3px"><span><i class="sw E"></i> abaixo de ' + f(L.c) + '</span><span><i class="sw C"></i> de ' + f(L.c) + ' a menos de ' + f(L.d) + '</span><span><i class="sw D"></i> ' + f(L.d) + ' ou mais</span></div>'; }
I.area = (n, p) => {
  const a = area(p.id); S.A = a; S.visita = 0; S.diaData = DIAS(a)[0] || null; S.pt = null; S.ptKey = null; S.indA = null; S.oculto = {};
  if (p.dia) { const k = DIAS(a).indexOf(p.dia); if (k >= 0) { S.visita = k; S.diaData = p.dia; } } /* v0.6.10: aberta pelas Atividades, já no dia tocado */
  autoCam(); const x = indSelA(a);
  S.mapa = Mapa.criar($('#mm'), { centro: Geo.centro(a.poly), zoom: 17, giro: true }); S.mapa.giroBotoes(null, { pos: 'top:64px' }); /* v0.6.21 · ITEM 442: debaixo do botão das camadas */ $('#sind').innerHTML = ddHTML('indA', '', itensInd(a, x), x.id); $('#camp').innerHTML = camPanel();
  const f = $('#fdias'); f.innerHTML = faixaDias(a); semDias(); marcaDia(true);
  /* revisor 7: no PC, a rodinha do mouse rola a faixa para os lados */
  f.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && f.scrollWidth > f.clientWidth) { f.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  desenhaArea(); const aF = areaNoDia(a, diaSel()) || a; /* revisor I3: abre enquadrando o desenho do dia */ S.mapa.fit(aF.aneis && aF.aneis.length > 1 ? aF.aneis.flat() : aF.poly, { animar: false, paddingTopLeft: [40, 70], paddingBottomRight: [40, 112] }); /* revisor 9: a faixa do tempo e a legenda ficam embaixo */
};
function desenhaArea() {
  const a = S.A, m = S.mapa; if (!m || !a) return; const dia = diaSel(), x = indSelA(a), o = S.o; m.limpar(true); /* v0.6.5 · revisor L: troca suave também na tela da área */
  const oc = S.oculto || {}, v = dia && { pontos: dia.pontos.filter(p => !oc[p._pes]) };
  const aD = areaNoDia(a, dia); /* v0.6.16: visita de antes de uma correção aparece com o desenho do dia dela */
  m.areas([aD || a], { estado: () => ({ nivel: 'X', dias: null }), rotulos: false, neutro: true, onClick: () => {} });
  /* o contorno fica neutro: a cor vem dos pinos e do calor */
  if (v) {
    const pts = v.pontos || [];
    if (o.calor !== 'off' && pts.some(p => valPt(p, x.ind) !== null)) m.calor({ pontos: pts.filter(p => valPt(p, x.ind) !== null).map(p => ({ lat: p.lat, lng: p.lng, v: Sev.escalaAmostra(valPt(p, x.ind), x.ind) || 0 })), poly: (aD || a).poly, limites: limDe(x.ind, a) || { c: 1, d: 2 }, espM: Math.sqrt((aD || a).ha * 10000 / Math.max(4, pts.filter(p => valPt(p, x.ind) !== null).length)), modo: o.calor });
    /* v0.6.8 · uma trilha por visita; com duas ou mais pessoas no dia, cada pessoa tem a sua cor */
    if (o.cam) dia.pes.forEach(q => { if (oc[q.nome]) return; const cor = dia.pes.length > 1 ? q.cor : null; q.vs.forEach(vv => {
      if (vv.caminho && vv.caminho.length) { const cam = typeof vv.caminho === 'string' ? (Geo.decodifica(vv.caminho)[0] || []) : vv.caminho; const cs = [0].concat(vv.cortes || [], [cam.length]); for (let k = 1; k < cs.length; k++) m.caminho(cam.slice(cs[k - 1], cs[k]), cor); }
      else m.caminho((vv.pontos || []).map(p => [p.lat, p.lng]), cor); }); });
    m.pinos(pts, { agrupar: true /* v0.6.10 */, nivelDe: pt => nivelPt(pt, x.ind, a), valorDe: pt => valPt(pt, x.ind), cor: !!o.cor, num: !!o.num, val: !!o.val, sel: S.pt && S.pt !== 'res' ? S.pt : null, onClick: pt => abrirPonto(pt.i) });
  }
  $('#leg').innerHTML = legArea(x, a) + legPes(dia) + legHist(aD);
}
/* valor de UMA planta: "3", "3 de 6 ramos", "Sim" */
const valTxt = (v, ind) => { if (v === null) return 'Não avaliado'; const t = Sev.tipoDe(ind); return t === 'presenca' ? (v ? 'Sim' : 'Não') : t === 'porcentagem' ? (Sev.semBase(ind) ? v + ' ' + (ind.unidade || 'atacados') : v + ' de ' + Sev.baseDe(ind) + (ind.unidade ? ' ' + ind.unidade : '')) : String(v); };
const indTab = (vals, a, jaEscala) => S.viz === 'tab'
  ? '<div class="tbw"><table><tr><th>Indicador</th><th class="n">Valor</th><th>Situação</th></tr>' + INDSarea(a, vals).map(x => { const na = vals[x.id] === null, v = na ? null : vals[x.id] || 0, s = na ? null : Sev.nivel(jaEscala ? v : Sev.escalaAmostra(v, x.ind), limDe(x.ind, a)) || 'S'; return '<tr><td>' + esc(x.praga.nome) + '<small style="display:block;color:var(--atx3);font-size:12.5px">' + esc(x.ind.nome) + '</small></td><td class="n"><b>' + esc(na ? 'Não avaliado' : jaEscala ? fmtV(v, x.ind) : valTxt(v, x.ind)) + '</b></td><td>' + (na ? '—' : '<span class="pil ' + s + '">' + NOMESEV[s] + '</span>') + '</td></tr>'; }).join('') + '</table></div>'
  : INDSarea(a, vals).map(x => vals[x.id] === null ? regua(null, x.ind, x.nome, a) : jaEscala ? regua(vals[x.id] || 0, x.ind, x.nome, a) : regua(Sev.escalaAmostra(vals[x.id] || 0, x.ind), x.ind, x.nome + (Sev.tipoDe(x.ind) === 'porcentagem' ? ' · ' + valTxt(vals[x.id] || 0, x.ind) : ''), a)).join('');
const vizDD = () => ddHTML('viz', 'Ver como', [['reg', 'Réguas'], ['tab', 'Tabela']], S.viz);
function abrirPonto(i) {
  const a = S.A, dia = diaSel(), p = dia && dia.pontos.find(q => q.i === i), x = indSelA(a); if (!p) return; const v = p._v, nP = (dia.pes.find(q => q.nome === p._pes) || { n: 0 }).n; S.pt = i; S.ptKey = p._key; desenhaArea();
  /* v0.7.6: na nuvem a foto mora no seu registro (p.fotoIds); vem só agora, ao tocar o ponto (memória, celular ou nuvem) */
  const ids = !(p.fotos && p.fotos.length) && p.fotoIds && p.fotoIds.length ? p.fotoIds : null, jaVeio = ids && typeof Fv !== 'undefined' ? Fv.naMemoria(ids[0]) : null;
  const fotos = p.fotos && p.fotos.length ? p.fotos : jaVeio ? [jaVeio] : null, val = valPt(p, x.ind);
  const ftBt = src => '<button class="pt-ft leaf" data-act="fotoG" data-v="' + i + '" style="display:block;width:100%"><img src="' + src + '" alt="Foto do ponto ' + p.ordem + '" style="width:100%;display:block">' + '<span class="cap">' + esc(x.ind.nome) + ': ' + esc(valTxt(val, x.ind)) + '</span></button>';
  const ftTx = t => '<div class="pt-ft" id="ptft"' + (ids ? ' data-fid="' + esc(ids[0]) + '"' : '') + ' style="padding:16px;text-align:center;color:var(--atx3);font-size:14px;background:var(--ab2)"><span style="display:inline-block;width:28px;height:28px">' + ico('cam') + '</span><div>' + esc(t) + '</div></div>';
  if (ids && !fotos) setTimeout(() => Fv.foto(ids[0]).then(r => { const e = $('#ptft'); if (!e || e.getAttribute('data-fid') !== ids[0]) return; e.outerHTML = r.img ? ftBt(r.img) : ftTx(Fv.motivo(r.erro)); }), 0);
  const ft = ids && !fotos ? ftTx('Abrindo a foto') : fotos ? '<button class="pt-ft leaf" data-act="fotoG" data-v="' + i + '" style="display:block;width:100%"><img src="' + fotos[0] + '" alt="Foto do ponto ' + p.ordem + '" style="width:100%;display:block">' + '<span class="cap">' + esc(x.ind.nome) + ': ' + esc(valTxt(val, x.ind)) + '</span></button>'
    : p.foto ? '<button class="pt-ft leaf" data-act="fotoG" data-v="' + i + '" style="display:block;width:100%">' + fotoSVG(val, i + a.id.length) + '<span class="cap">' + esc(x.ind.nome) + ': ' + esc(valTxt(val, x.ind)) + ' · imagem ilustrativa</span></button>'
    : ftTx('Sem foto neste ponto'); /* v0.7.6: o ícone da câmera ficava do tamanho do quadro e escondia o texto */
  const ek = estVisita(v, p), est = ek == null ? 'Não anotado' : ESTADIOS[ek][1], estRot = p.estadio != null ? 'Estádio da planta' : 'Estádio da área'; /* v0.7.36 · ITEM 965: o ponto antigo mostra o seu; o novo, o da visita */
  sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><div style="flex:1"><h2>Ponto ' + p.ordem + ' de ' + nP + '</h2><small>' + esc(a.nome) + ' · visita ' + fmtD(v.data) + ' · ' + esc(p.hora || '') + (dia.pes.length > 1 ? ' · ' + esc(p._pes) : '') + '</small></div><span class="pil ' + (nivelPt(p, x.ind, a)) + '">' + NOMESEV[nivelPt(p, x.ind, a)] + '</span><button class="ib" style="margin:-8px -8px 0 0" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div>' +
    '<div class="sh-b">' + ft + regua(val === null ? null : Sev.escalaAmostra(val, x.ind), x.ind, x.nome + ' · esta planta' + (Sev.tipoDe(x.ind) === 'porcentagem' ? ' (' + valTxt(val, x.ind) + ')' : ''), a) + '<div id="ptv">' + vizDD() + '</div><div id="ptb">' + indTab(p.v || {}, a) + '</div><div class="kv"><span>Local</span><b>' + p.lat.toFixed(5) + ', ' + p.lng.toFixed(5) + '</b><span>Executor</span><b>' + esc(v.executor || '—') + '</b><span>' + estRot + '</span><b>' + est + '</b></div></div>', () => { S.pt = null; desenhaArea(); });
}
/* Resumo da área: o layout da v0.4.1 (ITEM 258 reprovado em 22/11: "o outro está melhor"); o valor de cada indicador
   é o RESULTADO DA VISITA (média), pela regra aprovada no ITEM 256. */
function abrirResumoArea() {
  const a = S.A, dia = diaSel(), v = dia && dia.v; if (!v) { toast('Esta área ainda não tem visita'); return; } S.pt = 'res';
  const vals = valsVisita(a, v);
  sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><div style="flex:1"><h2>Resumo de ' + esc(a.nome) + '</h2><small>Média de cada indicador · visita ' + fmtD(v.data) + (ek => ek == null ? '' : ' · ' + ESTADIOS[ek][1])(estVisita(v, null)) + /* v0.7.36 · ITEM 965 */ (ap => ap ? ' · depois da aplicação de ' + fmtD(ap.data) : '')(evoDepoisDe(a, v)) + '</small></div><button class="ib" style="margin:-8px -8px 0 0" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div><div class="sh-b">' + evoCard(a, indSelA(a)) /* v0.7.30 · ITEM 929 (OPÇÃO 1): a evolução no topo; as Réguas continuam embaixo */ + cartaoMon(a, dia) + '<div id="ptv">' + vizDD() + '</div><div id="ptb">' + indTab(vals, a, true) + '</div></div><div class="sh-f"><div class="lin"><button class="btn" data-act="go" data-v="semana">' + ico('semana') + 'Semana</button><button class="btn pr" data-act="monit" data-v="' + esc(a.id) + '">' + ico('play') + 'Monitorar</button></div></div>', () => { S.pt = null; });
}
/* v0.6.8 · cartão "Monitoramento" (como na Cropwise): responsáveis, horário, pontos, distância, tempo na área,
   tempo médio por ponto e pontos por área (v0.6.30: "1 ponto a cada X ha"). O tempo é o de dentro da área (minDentro);
   visita antiga sem ele usa o tempo total (minutos). */
const fmtMin = m => { if (!(m > 0)) return '—'; let t = Math.round(m * 60); if (t >= 600) t = Math.round(t / 60) * 60; /* revisor 13: arredonda (de 10 min para cima, ao minuto) */
  const h = Math.floor(t / 3600), mi = Math.floor(t % 3600 / 60), sg = t % 60; return h ? h + ' h ' + String(mi).padStart(2, '0') + ' min' : mi ? mi + ' min' + (sg ? ' ' + sg + ' s' : '') : sg + ' s'; };
const fmtDist = m => (!(m > 0) ? '—' : Math.round(m) >= 1000 ? virg(m / 1000, 1) + ' km' : Math.round(m) + ' m');
const horaDe = s => { if (!s) return ''; const d = new Date(s); return isNaN(d) ? '' : String(d.getHours()).padStart(2, '0') + 'h' + String(d.getMinutes()).padStart(2, '0'); };
/* "7:05" ou "07:05:33" → "07h05" */
const horaPt = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? m[1].padStart(2, '0') + 'h' + m[2] : ''; };
function dadosMon(a, dia) {
  /* tempo de cada visita: o de dentro da área; sem ele (visita antiga) ou zerado, o tempo total (revisor 5) */
  const vs = dia.vs, n = dia.pontos.length, tempo = vs.reduce((t, v) => t + (+(v.minDentro > 0 ? v.minDentro : v.minutos) || 0), 0), dist = vs.reduce((t, v) => t + (+v.distM || 0), 0);
  const hs = v => (v.pontos || []).map(p => horaPt(p.hora)).filter(Boolean).sort();
  /* revisor 12: o começo é o mais cedo e o fim é o mais tarde (não a última amostra da lista) */
  const ini = vs.map(v => horaDe(v.inicio) || hs(v)[0] || '').filter(Boolean).sort()[0] || '', fim = vs.map(v => horaDe(v.fim) || hs(v).pop() || '').filter(Boolean).sort().pop() || '';
  return { n, tempo, dist, porAm: n ? tempo / n : 0, dens: n ? (a.haDig || a.ha) / n : 0, pes: dia.pes.map(q => q.nome), ini, fim };
}
function cartaoMon(a, dia) {
  const d = dadosMon(a, dia), pl = (n, s, p) => n + ' ' + (n === 1 ? s : p);
  return '<div class="cart-mon"><div class="tag">Monitoramento</div><div class="kv"><span>' + (d.pes.length > 1 ? 'Responsáveis' : 'Responsável') + '</span><b>' + esc(Sev.listaNomes(d.pes)) + '</b>' +
    '<span>Horário</span><b>' + (d.ini ? d.ini + (d.fim && d.fim !== d.ini ? ' às ' + d.fim : '') : '—') + '</b><span>Plantas olhadas</span><b>' + d.n + '</b>' + /* v0.7.38 · ITEM 966 */
    '<span>Distância andada</span><b>' + fmtDist(d.dist) + '</b><span>' + (d.pes.length > 1 ? 'Tempo na área (soma das pessoas)' : 'Tempo na área') + '</span><b>' + fmtMin(d.tempo) + '</b><span>Tempo médio por ponto</span><b>' + fmtMin(d.porAm) + '</b>' +
    '<span>Pontos</span><b>' + (d.n ? 'um ponto a cada ' + virg(d.dens, d.dens < 0.1 ? 3 : 2) + ' ha' : '—') + '</b></div></div>'; /* v0.6.30 · ITEM 472 */
}

