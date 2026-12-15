/* ===== ui.js ===== */
/* Monitoramento · ui.js — estado, dados em memória, componentes e roteador (Esc/voltar fecham uma camada por vez). */
const HEX = Mapa.HEX, NOMESEV = Sev.NOMES;
const D = { historico: [], pragas: [], pivos: [], talhoes: [], areas: [], visitas: [], notas: [], fixos: [], estruturas: [], aplicacoes: [], chuva: [], moscas: [], cfg: {} }; /* v0.7.34: moscas = leituras das armadilhas */
/* C2: o cadastro é o talhão (formato do sv2_talhoes + desenho codificado). As "áreas" do mapa são os talhões ativos com desenho.
   Código em maiúsculas como no EFClaudian (ACEROLA); na tela aparece "Acerola". */
const capital = s => { s = String(s || '').trim().toLowerCase(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; };
const talhaoAtivo = t => t.ativo !== false && !t.fim;
/* revisor 4 (v0.6.12): a conta das partes sem cultivo é guardada pelo desenho, ruas e centro (a lista e o mapa pedem a mesma área várias vezes).
   revisor 9: rua toda fora do talhão não muda nada (menos de 1 m² dentro). */
const UTIL_CACHE = new Map();
function utilCache(t, ruas, cen, an) { const k = t.geo + '|' + JSON.stringify(ruas) + '|' + (cen ? cen.c.join(',') + ':' + cen.r : ''); if (UTIL_CACHE.has(k)) return UTIL_CACHE.get(k);
  let u = Cultivo.util(an, ruas, cen); if (u && !(u.m2.fora >= 1)) u = null; if (UTIL_CACHE.size > 400) UTIL_CACHE.clear(); UTIL_CACHE.set(k, u); return u; }
/* v0.6.25: vale o hectare digitado (o do talhão, o mesmo do cadastro do Cwork). Um "contrato" digitado antes da v0.6.25 (contratoHa,
   guardado no pivô) ainda vale até a parte ser salva no editor novo (aí o talhão ganha haHist e o número passa para ele) */
const haDig = t => { if (t && Array.isArray(t.haHist) && t.haHist.length) return +t.hectares || 0; const pv = t && t.pivoGeo ? pivo(t.pivoGeo.pivoId) : null, c = pv && pv.contratoHa && t.id ? +pv.contratoHa[t.id] : 0; return c > 0 ? c : +t.hectares || 0; };
function areaDeTalhao(t) {
  const an = Geo.decodifica(t.geo), pg = t.pivoGeo || null, haDes = t.geoHa != null ? t.geoHa : +Geo.areaHaAneis(an).toFixed(2);
  /* v0.6.12 · ITEM 344 (b): ruas e centro do pivô saem da área. Os hectares passam a ser os cultivados (a mesma proporção sobre os
     hectares do desenho); haDesenho guarda o total do desenho, util os pedaços cultivados e semCult as partes sem cultivo. */
  const pv = pg ? pivo(pg.pivoId) : null, ruas = Cultivo.ruasDe(t).concat(pg && pv ? Cultivo.ruasSetor(pv, pg.rumo0, pg.rumo1) : []), /* v0.6.18: estradas do pivô e das divisas */ cen = pv && +pv.centroM > 0 && pv.centro ? { c: pv.centro, r: +pv.centroM } : null;
  const u = (ruas.length || cen) && an.length ? utilCache(t, ruas, cen, an) : null, ha = u && u.m2.desenho > 0 ? +(haDes * u.m2.util / u.m2.desenho).toFixed(2) : haDes;
  return { id: t.id, nome: t.codigo, tipo: pg ? 'setor' : 'talhao', pivoId: pg ? pg.pivoId : null, rumo0: pg ? pg.rumo0 : null, rumo1: pg ? pg.rumo1 : null,
    poly: an[0] || [], aneis: an, ha, haDig: (h => (h > 0 ? h : ha))(haDig(t)), /* v0.6.27 · ITEM 439: o que as listas e o mapa mostram (o digitado; sem ele, o do desenho) */ haDesenho: haDes, util: u ? u.aneis : null, semCult: u && u.fora.length ? u.fora : null, ruas, hectares: t.hectares, cultura: capital(t.cultura), variedade: capital(t.variedade),
    metodologia: t.metodologia || 'padrao', prazoDias: t.prazoDias || 7, fazenda: t.fazenda || '', pivo: t.pivo || '' };
}
/* v0.6.2 · forma que aparece no mapa (o que fica gravado não muda):
   - setor de pivô: o arco refeito a cada 1,5° (ITEM 279: o giro do pivô aparecia quadrado, com quinas a cada 6°);
   - talhão juntado: todos os pedaços (M60-01). */
const PASSO_ARCO = 1.5;
function formaArea(a) {
  if (a.tipo === 'setor' && a.rumo0 != null) { const pv = pivo(a.pivoId), R = pv && (pv.raioM || pv.raio);
    if (pv && R && pv.centro) { const k = pv.centro.join(',') + ':' + R + ':' + a.rumo0 + ':' + a.rumo1; if (a._fk !== k) { a._fk = k; a._forma = Geo.setor(pv.centro, R, a.rumo0, a.rumo1, PASSO_ARCO); } return a._forma; } }
  return a.aneis && a.aneis.length > 1 ? a.aneis.map(r => [r]) : a.poly;
}
Mapa.forma = formaArea;
/* v0.6.6 · miniatura do formato da área (como na lista da Cropwise): o desenho de verdade, norte para cima, cabe num quadro de
   36 px. No pivô, mostra em que parte do círculo o setor fica. Sem lugar no mapa: um quadro tracejado. */
function miniForma(a, cor, titulo) {
  const f = a ? formaArea(a) : null, aneis = !f || !f.length ? [] : Array.isArray(f[0][0]) ? (Array.isArray(f[0][0][0]) ? f.map(x => x[0]) : f) : [f];
  const rot = titulo ? ' role="img" aria-label="' + esc(titulo) + '"' : ' aria-hidden="true"', vazio = '<i class="mini-f vazio"' + rot + '><svg viewBox="0 0 36 36"><rect x="8" y="8" width="20" height="20" rx="3"/></svg></i>';
  /* revisor 12: no setor de pivô, o círculo do pivô aparece em traço fino, para ver em que parte dele o setor fica */
  let circ = null; if (a && a.tipo === 'setor' && a.pivoId) { const pv = pivo(a.pivoId), R = pv && (pv.raioM || pv.raio); if (pv && R && pv.centro) { circ = []; for (let g = 0; g < 360; g += 10) circ.push(Geo.destino(pv.centro, g, R)); } }
  const pts = aneis.flat().concat(circ || []); if (pts.length < 3) return vazio;
  /* revisor 7: sem Math.min(...lista) (lista enorme estoura a pilha) */
  let lat0 = 0; for (const p of pts) lat0 += p[0]; lat0 /= pts.length; const k = Math.cos(lat0 * Math.PI / 180), xy = p => [p[1] * k, -p[0]];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of pts) { const q = xy(p); if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
  const lado = Math.max(x1 - x0, y1 - y0); if (!(lado > 1e-9)) return vazio; /* revisor 10: todos os pontos iguais */
  const e2 = 28 / lado, dx = 18 - (x0 + x1) / 2 * e2, dy = 18 - (y0 + y1) / 2 * e2, cam = r => r.map((p, i) => { const q = xy(p); return (i ? 'L' : 'M') + (q[0] * e2 + dx).toFixed(1) + ' ' + (q[1] * e2 + dy).toFixed(1); }).join('') + 'Z';
  return '<i class="mini-f"' + rot + '><svg viewBox="0 0 36 36">' + (circ ? '<path class="pv" d="' + cam(circ) + '"/>' : '') + '<path d="' + aneis.map(cam).join('') + '" style="fill:' + (cor || 'var(--aa)') + '"/></svg></i>';
}
/* v0.6.25 · parte em pousio (cultura POUSIO, o mesmo campo do cadastro do Cwork): fica no mapa, fora das listas de monitorar */
const emPousio = t => /^pousio$/i.test(String((t && t.cultura) || '').trim());
const areasDeTalhoes = l => l.filter(t => talhaoAtivo(t) && t.geo && !emPousio(t)).map(areaDeTalhao);
/* revisor 5: contas de lugar (setor ocupado, rótulos, enquadrar) contam a parte em pousio; as listas de monitorar não */
const areasGeo = () => D.areas.concat(D.pousio || []);
const areasPousio = l => l.filter(t => talhaoAtivo(t) && t.geo && emPousio(t)).map(t => Object.assign(areaDeTalhao(t), { encerrado: true, pousio: true }));
/* v0.6.0 · C12 · talhões encerrados (inativos ou com fim): só aparecem no mapa com "Mostrar encerrados" ligado, em cinza-escuro, sem toque */
const areasEncerradas = l => l.filter(t => !talhaoAtivo(t) && t.geo).map(t => Object.assign(areaDeTalhao(t), { encerrado: true }));
const limDias = () => +((D.cfg && D.cfg.limiteDias) || 0);
let DB = null;
/* v0.6.2 · M60-16: o tema fica guardado; na primeira vez segue o do aparelho */
const temaInicial = () => { try { const t = localStorage.getItem('monitoramento-tema'); if (t === 'claro' || t === 'escuro') return t; } catch (e) {} return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'; };
/* v0.6.23 (ITEM 484, 30/11): aberto pelo Cwork (quadro do mesmo site), o tema é o do Cwork, que marca <html data-tema="claro|escuro">.
   Troca junto quando o Cwork troca; o botão de tema fica apagado e a escolha do aparelho não muda. Aberto sozinho, continua com o tema dele. */
const temaDoCwork = () => { try { if (window.parent === window) return null; const t = window.parent.document.documentElement.getAttribute('data-tema'); return t === 'claro' || t === 'escuro' ? t : null; } catch (e) { return null; } };
const S = { tema: temaDoCwork() || temaInicial(), stack: [], indG: 'todas', enc: false, fz: true, indA: null, cult: 'Todas', atr: false, visita: 0, viz: 'reg', o: { cor: 1, val: 0, num: 1, cam: 0, calor: 'off' }, pt: null, dsel: -1 };
const layers = [];
/* v0.6.2 · toda gaveta ou lista que abre ou fecha acerta o histórico do Voltar do celular (inclusive as que não usam sheet) */
{ const _push = layers.push.bind(layers), _pop = layers.pop.bind(layers);
  layers.push = (...a) => { const r = _push(...a); setTimeout(() => typeof syncHist === 'function' && syncHist(), 0); return r; };
  layers.pop = () => { const r = _pop(); setTimeout(() => typeof syncHist === 'function' && syncHist(), 0); return r; }; }
const T = {}, I = {};
const hojeStr = () => { const m = /[?&]hoje=(\d{4}-\d\d-\d\d)/.exec(location.search); if (m) return m[1]; const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmtD = s => s.slice(8, 10) + '/' + s.slice(5, 7);
const addDias = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const f1 = n => (+n).toFixed(1);
const virg = (n, c) => (+n).toFixed(c == null ? 1 : c).replace('.', ',');

/* ---- consultas sobre os dados ---- */
const area = id => D.areas.find(a => a.id === id);
const pivo = id => D.pivos.find(p => p.id === id);
const visitasDe = id => D.visitas.filter(v => v.areaId === id).sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
/* v0.6.14 · ITEM 383: na tela da área, os indicadores aparecem como eram no dia escolhido (limites, tipo e base daquela época) */
const dataVista = () => { const t = S.stack[S.stack.length - 1]; if (!t || t.t !== 'area' || typeof diaSel !== 'function') return null; const d = diaSel(); return d ? d.data : null; };
/* revisor N3: num dia antigo, o indicador que depois foi tirado do cadastro também aparece (ele ainda conta na cor daquele dia) */
const INDS = () => { const o = [], dv = dataVista(); D.pragas.forEach(p => (p.indicadores || []).concat(dv ? (p._tirados || []).filter(t => dv < t._ate) : []).forEach(i => { const x = Sev.naData(i, dv); o.push({ id: i.id, nome: p.nome + ' · ' + x.nome, praga: p, ind: x }); })); return o; };
/* v0.6.13 · ITEM 373: os indicadores das pragas que valem para a cultura da área (praga sem culturas vale para todas) */
const INDSde = a => INDS().filter(x => !a || !a.cultura || Catalogo.daCultura(x.praga, a.cultura));
const indDe = id => { const x = INDS().find(i => i.id === id); return x ? x.ind : null; };
const limDe = (ind, a) => Sev.limitesDe(ind, a && a.metodologia);
const estado = a => { const e = Sev.estadoArea(a, D.visitas, D.pragas, hojeStr(), limDias()); return typeof arSitArea === 'function' ? arSitArea(e, a) : e; }; /* v0.7.43 · ITEM 953: a mosca entra na situação (armadilha.js) */
/* nível da área para o filtro do mapa geral: 'todas' = pior entre as pragas; senão, o indicador escolhido */
function nivelFiltro(a, indId) {
  if (a.encerrado) return 'F';
  /* v0.7.43 · ITEM 953: "Mosca-das-frutas" mostra só a mosca; "Todas as pragas" junta a mosca às pragas */
  const ms = (indId === 'todas' || indId === 'mosca') && typeof arMosca === 'function' ? arMosca(a) : null;
  if (indId === 'mosca') return ms ? (ms.nivel || 'S') : 'X';
  const jm = n => (indId === 'todas' && ms ? arJunta(n, ms) : n);
  const v = Sev.ultimaVisita(D.visitas, a.id); if (!v) return jm('X');
  if (Sev.vencida(Sev.diasDesde(v.data, hojeStr()), limDias())) return jm('V');
  if (indId === 'todas') return jm(Sev.nivelArea(v, D.pragas, a.metodologia));
  if (/^cat:/.test(indId)) return Sev.nivelCategoria(v, D.pragas, indId.slice(4), a.metodologia) || 'S';
  const ind = indDe(indId); if (!ind) return 'X'; const n = Sev.nivelIndicador(v, ind, a.metodologia); return n == null ? 'S' : n;
}
/* nível de um ponto para um indicador */
const nivelPt = (p, ind, a) => Sev.nivelPonto(p, ind, a.metodologia) || 'S';
const valPt = (p, ind) => (p.v && p.v[ind.id] === null ? null : p.v && typeof p.v[ind.id] === 'number' ? p.v[ind.id] : 0); /* v0.6.15: null = "Não olhei" */
const centroSetor = a => { const pv = pivo(a.pivoId); if (!pv) return Geo.centro(a.poly); const n = areasGeo().filter(x => x.pivoId === a.pivoId).length; const larg = ((a.rumo1 - a.rumo0) % 360 + 360) % 360 || 360; return Geo.destino(pv.centro, a.rumo0 + larg / 2, pv.raioM * (n > 2 ? .62 : .5)); };
const polyPivo = pv => areasGeo().filter(a => a.pivoId === pv.id).flatMap(a => a.poly);
const talhoesPoly = () => D.areas.flatMap(a => (a.aneis && a.aneis.length > 1 ? a.aneis.flat() : a.poly)); /* v0.6.10 */
const todosPoly = () => talhoesPoly().concat(D.fixos.map(f => f.pos));

/* ---- componentes ---- */
function ddHTML(id, rot, itens, sel, op) {
  op = op || {}; const it = itens.find(x => x[0] === sel) || itens[0] || ['', ''];
  return '<div class="dd ' + (op.sobe ? 'sobe' : '') + '" data-dd="' + id + '" style="' + (op.st || '') + '"><button class="ddb" data-act="dd" data-id="' + id + '" aria-haspopup="listbox"' + (op.aria ? ' aria-label="' + esc(op.aria) + '"' : '') + '>' + (rot ? '<span>' + rot + '</span>' : '') + '<b>' + esc(it[1]) + '</b>' + ico('desce', 'ch') + '</button><div class="ddl" role="listbox">' + itens.map(x => '<button data-act="ddsel" data-id="' + id + '" data-v="' + esc(x[0]) + '" aria-selected="' + (x[0] === sel) + '">' + esc(x[1]) + ico('check') + '</button>').join('') + '</div></div>';
}
/* v0.5.0 · número no formato do tipo do indicador: média com 2 casas, porcentagem com 1 casa e % */
const fmtV = (v, ind) => { if (typeof v !== 'number') return '—'; const t = Sev.tipoDe(ind); return t === 'media' ? (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ',')) : v.toFixed(1).replace('.', ',') + ' %'; };
/* v0.6.14 · ITEM 383: a régua de um dia antigo avisa quando os limites daquele dia não são os de hoje */
function epocaTxt(ind) {
  const e = ind && ind._epoca; if (!e) return '';
  const fmt = d => d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
  return '<div class="reg-ep">' + ico('relogio') + '<span>Parâmetros que valiam em ' + fmt(e.data) + '. Hoje são outros (veja o histórico da praga).</span></div>';
}
function regua(v, ind, rot, a) {
  if (v === null) return '<div class="reg"><div class="l"><span>' + esc(rot || ind.nome) + '</span><b>Não avaliado</b></div><div class="t" style="color:var(--atx3);padding-bottom:8px">Fica fora da média</div></div>'; /* v0.6.15 */
  const L = limDe(ind, a), t = Sev.tipoDe(ind), mx = !L ? 10 : t === 'media' ? (ind.max && ind.max > L.d ? ind.max : L.d * 2) : Math.min(100, L.d * 2); if (!L) return '<div class="reg">' + epocaTxt(ind) + '<div class="l"><span>' + esc(rot || ind.nome) + '</span><b>' + fmtV(v, ind) + '</b></div><div class="t" style="color:var(--atx3)">Sem limite definido para este indicador</div></div>';
  const pc = x => (Math.min(100, x / mx * 100)).toFixed(1) + '%', s = Sev.nivel(v, L);
  return '<div class="reg">' + epocaTxt(ind) + '<div class="l"><span>' + esc(rot || ind.nome) + '</span><b>' + fmtV(v, ind) + ' <span class="pil ' + s + '" style="margin-left:6px">' + NOMESEV[s] + '</span></b></div><div class="b"><i style="width:' + pc(L.c) + ';background:var(--mE)"></i><i style="width:' + ((L.d - L.c) / mx * 100).toFixed(1) + '%;background:var(--mC)"></i><i style="flex:1;background:var(--mD)"></i><u style="left:' + pc(v) + '"></u></div><div class="t"><span style="left:0">0</span><span style="left:' + pc(L.c) + '">' + fmtV(L.c, ind) + '</span><span style="left:' + pc(L.d) + '">' + fmtV(L.d, ind) + '</span></div></div>';
}
/* foto do ponto: a real (reduzida) ou, na demonstração, um desenho ilustrativo */
function fotoSVG(v, seed) {
  const R = (s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296)(seed * 97 + 3);
  let s = '<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Imagem ilustrativa da demonstração" style="width:100%;height:auto"><rect width="300" height="200" fill="#46613a"/><rect y="120" width="300" height="80" fill="#3a5230"/><path d="M40 190C70 90 130 40 180 30c40 40 40 110-10 150z" fill="#5e8a45"/><path d="M40 190C100 120 140 80 180 30" stroke="#3b5e2b" stroke-width="3" fill="none"/><path d="M170 190c10-50 60-90 110-100-5 50-40 100-110 100z" fill="#6c9a4f"/>';
  for (let i = 0; i < Math.max(1, v * 2); i++) { const x = 70 + R() * 150, y = 60 + R() * 110; s += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (4 + R() * 7).toFixed(1) + '" ry="' + (3 + R() * 5).toFixed(1) + '" fill="#c9b266" opacity=".85"/>'; }
  return s + '</svg>';
}
/* v0.6.5 · M60-07: entrada curta (opacidade, 150 ms) do que acabou de trocar; e sumir suave antes de esconder */
function entra(el) { if (!el || REDUZ_MOV()) return; el.classList.remove('mon-entra'); void el.offsetWidth; el.classList.add('mon-entra'); setTimeout(() => el.classList.remove('mon-entra'), 160); }
/* revisor I: mudar de ideia no meio (esconder e logo mostrar) cancela o esconder pendente */
function escondeSuave(el, esconde) {
  if (!el) return; clearTimeout(el._someT);
  if (!esconde) { if (el.classList.contains('mon-sai')) { el.classList.remove('mon-sai'); entra(el); } else if (el.hidden) { el.hidden = false; entra(el); } return; }
  if (el.hidden || el.classList.contains('mon-sai')) return; if (REDUZ_MOV()) { el.hidden = true; return; }
  el.classList.add('mon-sai'); el._someT = setTimeout(() => { el.hidden = true; el.classList.remove('mon-sai'); }, 150);
}
/* v0.6.5 · M40-12: o aviso não cobre a faixa da visita, o filtro do mapa nem o aviso da visita em aberto: desce para logo abaixo deles */
const TOAST_EVITA = '.mon-fx, [data-dd=filtro], #mab.on, .mon-dist'; /* v0.6.28 · ITEM 457 */
/* revisor K: só conta o que está à vista (não coberto por uma gaveta) e que fica embaixo do aviso também na horizontal */
function toastTopo(e) {
  e.style.top = ''; const base = parseFloat(getComputedStyle(e).top) || 0, tr = e.getBoundingClientRect(); let topo = base; const tela = view() && view().lastElementChild;
  if (tela) tela.querySelectorAll(TOAST_EVITA).forEach(x => { const r = x.getBoundingClientRect(); if (!r.height || r.top >= Math.max(base, topo) + 60 || r.bottom <= 0) return; /* v0.6.28 · ITEM 457: um embaixo do outro (faixa de duas linhas e a etiqueta) */
    if (r.right < tr.left || r.left > tr.right) return; const q = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, (Math.max(r.left, tr.left) + Math.min(r.right, tr.right)) / 2)), r.top + r.height / 2); if (q && !x.contains(q)) return;
    topo = Math.max(topo, r.bottom + 8); });
  if (topo !== base) e.style.top = Math.round(topo) + 'px';
}
/* revisor F: um aviso novo com o anterior ainda à vista recalcula o lugar; se o lugar muda, o anterior sai e o novo entra (sem pulo seco) */
let toastT; function toast(t) { const e = $('#toast'); clearTimeout(toastT);
  if (e.classList.contains('on')) { const antes = e.style.top; e.textContent = t; toastTopo(e); if (e.style.top !== antes) { const novo = e.style.top; e.style.top = antes; e.classList.remove('on'); setTimeout(() => { e.style.top = novo; e.classList.add('on'); }, 250); } }
  else { e.textContent = t; toastTopo(e); e.classList.add('on'); }
  toastT = setTimeout(() => e.classList.remove('on'), t.length > 60 ? 5000 : 2400); }
const syncIc = () => { const n = DB ? DB.fila.lista().length : 0, on = DB ? DB.online.get() : true; return '<button class="ib" data-act="go" data-v="sync" aria-label="Sincronização" title="Sincronização: o que falta enviar" id="syncb">' + ico(on ? 'sync' : 'offline') + (n ? '<span class="badge ' + (on ? '' : 'off') + '">' + n + '</span>' : '') + '</button>'; };
const temaIc = () => '<button class="ib" data-act="tema" aria-label="Tema"' + (temaDoCwork() ? ' disabled title="Aberto pelo Cwork: o tema é o do Cwork (troque no Cwork)"' : '') + '>' + ico(S.tema === 'claro' ? 'lua' : 'sol') + '</button>';
/* v0.7.25 · ITENS 876 a 884 (versão 3, aprovada em 07/12): o cabeçalho padrão da Cwork. Em cima, a faixa com o voltar, o caminho e a
   sincronização; embaixo, o nome grande com o traço dourado e o ícone de informação (o texto pequeno e os números vão para ele, ITEM 877).
   Telas de mapa: uma linha só (ITEM 882, OPÇÃO 1). Dentro da Cwork o botão do tema sai (o tema é o da Cwork). A classe "top" fica no bloco. */
const CAB_MAPA = ['mapa', 'pivo', 'area', 'pontos', 'monitorar', 'piv', 'tal', 'pfx', 'semc'];
const CAB_INFO = {};   /* tela -> (el da tela) => [[nome, valor, vermelho?], ...]: os números do ícone de informação */
const CAB_TX = {};     /* tela -> () => texto que vai para o ícone de informação */
const CAB_NOMES = { mapa: 'Mapa', semana: 'Semana', notas: 'Anotações', mais: 'Mais', ativ: 'Atividades', tals: 'Talhões', prg: 'Pragas', sync: 'Sincronização', faz: 'Fazenda', amos: 'Pontos da visita', sobre: 'Sobre', limpa: 'Dados de teste' }; /* nome de uma tela da pilha que ainda não foi desenhada */
let CAB_FORA = false;  /* desenhando uma tela fora da pilha (janela lateral): não grava o nome na pilha */
function cab(tit, sub, dir, raiz) {
  const st = S.stack, cur = st[st.length - 1] || {}, s = cur.t || '', mapa = CAB_MAPA.indexOf(s) >= 0;
  if (s === 'mapa') { sub = [tit, sub].filter(Boolean).join(' · '); tit = 'Mapa'; }
  if (!CAB_FORA) cur.tit = tit;
  let res = '', bts = dir || '';
  const m = /<button class="ib" data-act="resumoA"[^>]*>[\s\S]*?<\/button>/.exec(bts); if (m) { res = m[0].replace('class="ib"', 'class="mh-i"'); bts = bts.replace(m[0], ''); }
  const temInfo = !!(sub || CAB_INFO[s] || CAB_TX[s]);
  const ci = res ? '<span class="mh-ci">' + res + '</span>' : temInfo ? '<span class="mh-ci"><button type="button" class="mh-i" data-act="cabInfo" aria-label="Informações da página" aria-expanded="false"' + (sub ? ' data-sub="' + esc(sub) + '"' : '') + '>' + ico('info') + '</button></span>' : '';
  const nm = '<div class="mh-nm"><h1>' + esc(tit) + '</h1>' + ci + '</div>';
  const volta = raiz ? '<span class="mh-sem"></span>' : '<button class="ib" data-act="back" aria-label="Voltar">' + ico('voltar') + '</button>';
  const cam = st.length > 1 ? st.map(e => e.tit || CAB_NOMES[e.t] || '') : ['Monitoramento', tit];
  const dirFim = (raiz && !temaDoCwork() ? temaIc() : '') + syncIc();
  if (mapa) return '<div class="top mh mh-1">' + '<div class="mh-bar">' + volta + nm + '<span class="mh-esp"></span>' + bts + dirFim + '</div></div>';
  return '<div class="top mh"><div class="mh-bar">' + volta + '<div class="mh-bc">' + cam.map((x, k) => k < cam.length - 1 ? '<b>' + esc(x) + '</b>' : esc(x)).join(' / ') + '</div>' + dirFim + '</div>' + nm +
    (bts ? '<div class="mh-acts">' + bts + '</div>' : '') + '</div>';
}
const topo = (tit, sub, dir) => cab(tit, sub, dir, false);
const topoRaiz = (tit, sub, extra) => cab(tit, sub, extra, true);
/* o painel do ícone de informação: um número por linha (o zero aparece), depois os textos */
function cabPainel(b) {
  const tl = b.closest('.tela'), s = tl ? tl.dataset.s : '', L = [];
  if (CAB_INFO[s]) (CAB_INFO[s](tl) || []).forEach(x => L.push('<div class="mh-l' + (x[2] ? ' cr' : '') + '"><span>' + esc(x[0]) + '</span><b>' + esc(String(x[1])) + '</b></div>'));
  const sub = b.dataset.sub; if (sub && !(CAB_INFO[s] && /^\d/.test(sub))) L.push('<div class="mh-tx">' + esc(sub) + '</div>');
  const tx = CAB_TX[s] && CAB_TX[s](); if (tx) L.push('<div class="mh-tx">' + esc(tx) + '</div>');
  return L.join('');
}
function cabFecha() { $$('.mh-pn').forEach(p => { const i = p.parentNode.querySelector('.mh-i'); if (i) { i.classList.remove('on'); i.setAttribute('aria-expanded', 'false'); } p.classList.remove('on'); setTimeout(() => p.remove(), 150); }); }
function cabAbre(b) {
  const ci = b.parentNode, ja = ci.querySelector('.mh-pn'); cabFecha(); if (ja) return;
  const pn = document.createElement('div'); pn.className = 'mh-pn'; pn.setAttribute('role', 'note'); pn.innerHTML = cabPainel(b); ci.appendChild(pn);
  b.classList.add('on'); b.setAttribute('aria-expanded', 'true');
  const r = pn.getBoundingClientRect(), W = document.documentElement.clientWidth; if (r.right > W - 8) pn.style.left = (pn.offsetLeft - (r.right - W + 8)) + 'px';
  requestAnimationFrame(() => pn.classList.add('on'));
}
document.addEventListener('click', ev => { if (!ev.target.closest || !ev.target.closest('.mh-ci')) cabFecha(); }, true);
/* ITEM 880: no celular, ao rolar a lista, o nome encolhe de 28 para 18 px; no topo, volta (no PC o CSS não muda o tamanho) */
document.addEventListener('scroll', ev => { const e = ev.target; if (!e || !e.closest) return; const tl = e.closest('.tela'); if (!tl || e === tl) return;
  const y = e.scrollTop || 0; if (y > 24) tl.classList.add('mh-rolou'); else if (y < 4) tl.classList.remove('mh-rolou'); }, true);
function refSync() { const b = $('#syncb'); if (b) b.outerHTML = syncIc(); }

/* ---- roteador ---- */
/* v0.6.0 · ITEM 251: no PC (sem toque) não se monitora; a visita é feita no celular, dentro da área. Desenhar o talhão à mão continua no PC. */
const SO_PC = () => !((navigator.maxTouchPoints || 0) > 0 || (window.matchMedia && matchMedia('(any-pointer: coarse)').matches));
document.documentElement.classList.toggle('pc', SO_PC()); document.documentElement.dataset.t = S.tema;
/* v0.6.23: acompanha as trocas de tema do Cwork */
const temaAplica = t => { if (!t || t === S.tema) return; S.tema = t; document.documentElement.dataset.t = t; document.querySelectorAll('[data-act=tema]').forEach(b => { b.innerHTML = ico(t === 'claro' ? 'lua' : 'sol'); }); };
try { if (temaDoCwork()) new MutationObserver(() => temaAplica(temaDoCwork())).observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ['data-tema'] }); } catch (e) {}
/* v0.6.1 · "Onde estou": o ponto azul liga o GPS enquanto a tela está aberta e desliga ao sair dela (não grava nada) */
const EU = { w: null, m: null, pos: null, prec: null, t: 0, erro: null, cb: null, voou: false, esperando: false };
function euLiga(m, cb) {
  const ab = EU.m === m && EU.abre; euDesliga(); if (!navigator.geolocation || !m) return false; EU.m = m; EU.cb = cb || null; EU.abre = ab;
  EU.w = navigator.geolocation.watchPosition(p => { try { Rumo.gps(p.coords); } catch (e) {} EU.pos = [p.coords.latitude, p.coords.longitude]; EU.prec = Math.round(p.coords.accuracy); EU.t = Date.now(); EU.erro = null; if (S.mapa === EU.m) EU.m.eu(EU.pos, EU.prec); if (EU.cb) EU.cb(); },
    e => { EU.erro = e.code; if (e.code !== 3) EU.pos = null; const cb = EU.cb; if (cb) cb();
      /* permissão negada: o GPS desliga, e o próximo "Onde estou" pede de novo (a pessoa pode ter liberado) */
      if (e.code === 1 && EU.w != null) { navigator.geolocation.clearWatch(EU.w); EU.w = null; EU.m = null; EU.esperando = false; } }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  return true;
}
function euDesliga() { if (EU.w != null && navigator.geolocation) navigator.geolocation.clearWatch(EU.w); if (EU.m && EU.m.euSai) { try { EU.m.euSai(); } catch (e) {} } Object.assign(EU, { w: null, m: null, pos: null, prec: null, t: 0, erro: null, cb: null, voou: false, esperando: false, abre: false }); }
/* posição boa para usar agora: chegou há menos de 15 s */
/* v0.6.30 · ITEM 465: dias por extenso ("há 3 dias", "atrasado 14 dias") */
const plDias = n => n + (n === 1 ? ' dia' : ' dias');
const haDias = n => (n < 0 ? 'data à frente' : n === 0 ? 'hoje' : n === 1 ? 'ontem' : 'há ' + plDias(n));
const prazoTxt = (v, fem) => (v < 0 ? 'atrasad' + (fem ? 'a ' : 'o ') + plDias(-v) : v === 0 ? (fem ? 'vence hoje' : 'hoje') : 'em ' + plDias(v));
const euFresco = () => !!EU.pos && Date.now() - EU.t < 15000;
/* v0.6.29 · ITEM 467: vibrar no campo (chave "Vibrar no campo" em Mais, ligada no começo). No iPhone o navegador não vibra. */
const VIBRA_K = 'monitoramento-vibrar', podeVibrar = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
let vibraMem = null; /* revisor R6: sem poder gravar no celular, a escolha vale nesta sessão */
const vibrarLigado = () => { if (vibraMem != null) return vibraMem; try { return localStorage.getItem(VIBRA_K) !== 'nao'; } catch (e) { return true; } };
function vibrarMuda(on) { vibraMem = on; try { localStorage.setItem(VIBRA_K, on ? 'sim' : 'nao'); } catch (e) {} }
function vibra(p) { if (!vibrarLigado() || !podeVibrar()) return false; try { return navigator.vibrate(p); } catch (e) { return false; } }
/* v0.6.29 · ITENS 469 e 475: em qual área a pessoa está, pela mesma regra da trava (dentro, ou até a folga da borda); dentro de verdade ganha */
function areaOnde(pos) {
  if (!pos) return null; const folga = (typeof Motor !== 'undefined' && Motor.PADRAO.folga) || 10; let melhor = null, md = Infinity;
  D.areas.forEach(a => { (a.aneis && a.aneis.length ? a.aneis : [a.poly]).forEach(P => { if (!P || P.length < 3) return; const d = Geo.dentro(pos, P) ? -1 : Motor.aBorda(pos, P); if (d <= folga && d < md) { md = d; melhor = a; } }); });
  return melhor;
}
/* a posição de agora: a da visita ou a do "Onde estou", se for recente; senão pede uma leitura ao GPS (no PC não pede) */
/* revisor R1: só a visita em andamento conta (a guardada para depois não diz onde a pessoa está agora) */
const visitaViva = () => !!(M.mo && M.ativa && !M.salvo && !M.deixada);
const PREC_ONDE = 30; /* revisor R3: leitura pior que ±30 m não afirma o talhão (talhões encostados) */
function posAgora(cb) {
  if (visitaViva() && M.pos && !M.semGps && (M.prec || 0) <= PREC_ONDE) return cb(M.pos); if (euFresco() && (EU.prec || 0) <= PREC_ONDE) return cb(EU.pos);
  if (!navigator.geolocation || SO_PC()) return cb(null);
  try { navigator.geolocation.getCurrentPosition(p => cb(p.coords.accuracy <= PREC_ONDE ? [p.coords.latitude, p.coords.longitude] : null), () => cb(null), { enableHighAccuracy: true, maximumAge: 15000, timeout: 10000 }); } catch (e) { cb(null); }
}
/* zoom pela precisão: posição grosseira (PC pela internet) não vai até o zoom de rua */
const euZoom = (m, prec) => (prec > 100 ? Math.min(m.map.getZoom(), 15) : Math.max(m.map.getZoom(), 17));
const euErroTxt = () => (EU.erro === 1 ? 'A localização está bloqueada para este app. Libere nas configurações do navegador' : 'Sem sinal do GPS agora');
/* botão "Onde estou": leva o mapa até você; na primeira vez liga o GPS e espera a primeira posição */
function euVai() {
  const m = S.mapa; if (!m) return; if (!navigator.geolocation) { toast('Este aparelho não tem GPS'); return; }
  const voa = () => { m.map.setView(EU.pos, euZoom(m, EU.prec), { animate: !REDUZ_MOV() }); if (EU.prec > 100) toast('Posição aproximada (±' + (EU.prec >= 1000 ? virg(EU.prec / 1000, 1).replace(/,0$/, '') + ' km' : EU.prec + ' m') + ')'); };
  if (EU.m === m && euFresco()) { voa(); return; }
  if (EU.esperando && EU.m === m) return; /* já está procurando: um toque basta */
  const antes = EU.m === m ? EU.cb : null;
  if (EU.m !== m || EU.w == null) euLiga(m); /* v0.7.3: o GPS do abrir pode ter parado depois do voo */ EU.voou = false; EU.esperando = true; toast('Procurando sua posição');
  EU.cb = () => { if (antes) antes(); if (!EU.esperando) return; if (EU.pos) { EU.esperando = false; EU.voou = true; voa(); } else if (EU.erro != null && EU.erro !== 3) { EU.esperando = false; toast(euErroTxt()); } };
}
const NAV = [['mapa', 'mapa', 'Mapa'], ['semana', 'semana', 'Semana'], ['mon', null, 'Monitorar'], ['notas', 'nota', 'Notas'], ['mais', 'menu', 'Mais']];
const navHTML = () => NAV.map(n => n[0] === 'mon' ? '<button class="mon" data-act="mon"><i>' + ico('play') + '</i><span>Monitorar</span></button>' : '<button data-act="root" data-v="' + n[0] + '" data-n="' + n[0] + '">' + ico(n[1]) + n[2] + '</button>').join('');
const railHTML = () => '<div class="logo">Monitoramento<small>' + esc((D.cfg && D.cfg.fazenda) || (Mon.ponte ? 'Talhões do Cwork' : 'Demonstração')) + '</small></div>' + NAV.map(n => '<button class="it" data-act="' + (n[0] === 'mon' ? 'mon' : 'root') + '" data-v="' + n[0] + '" data-n="' + n[0] + '">' + ico(n[1] || 'play') + n[2] + '</button>').join('') + '<button class="it" data-act="go" data-v="ativ" data-n="ativ">' + ico('lista') + 'Atividades</button>'; /* v0.6.31 · ITEM 478 */
const setNav = () => { const r = S.stack[0] && S.stack[0].t, k = S.stack.some((e, i) => i > 0 && e.t === 'ativ') ? 'ativ' : r; $$('[data-n]').forEach(b => b.classList.toggle('on', b.dataset.n === (b.closest('#rail') ? k : r))); }; /* v0.6.31: as Atividades têm botão próprio na barra do PC */
const view = () => $('#view');
function matarTela(old) {
  if (!old) return; if (old._fim) { try { old._fim(); } catch (e) {} }
  old.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); old.classList.add('sai'); old.style.pointerEvents = 'none'; setTimeout(() => old.remove(), 150);
}
function mostrar(dir) {
  const cur = S.stack[S.stack.length - 1], old = $('.tela', view());
  if (S.mapa) { try { S.mapa.destroy(); } catch (e) {} S.mapa = null; } S.mini = null;
  const el = document.createElement('div'); el.innerHTML = T[cur.t](cur.p || {}); const n = el.firstElementChild;
  if (dir < 0) n.style.animationName = 'entR';
  matarTela(old); view().appendChild(n); layers.length = 0; setNav(); setTimeout(syncHist, 0);
  requestAnimationFrame(() => { if (I[cur.t]) I[cur.t](n, cur.p || {}); });
}
const go = (t, p) => { S.stack.push({ t, p }); mostrar(1); };
const root = t => { S.stack = [{ t }]; mostrar(1); };
/* v0.6.2 · M60-03: o Voltar do celular faz o mesmo que o Voltar do app (pergunta antes de sair da visita; com a trava, não faz nada).
   Enquanto há tela ou gaveta aberta, fica uma entrada a mais no histórico; na tela de início ela sai e o Voltar fecha o app como sempre. */
const HIST = { on: false, ignora: false };
function syncHist() {
  const precisa = S.stack.length > 1 || layers.length > 0;
  if (precisa && !HIST.on) { try { history.pushState({ monitoramento: 1 }, ''); HIST.on = true; } catch (e) {} }
  else if (!precisa && HIST.on) { HIST.on = false; HIST.ignora = true; try { history.back(); } catch (e) { HIST.ignora = false; } }
}
window.addEventListener('popstate', () => {
  if (HIST.ignora) { HIST.ignora = false; return; }
  HIST.on = false;
  if (!(typeof M !== 'undefined' && M.trava) && !(typeof BATV !== 'undefined' && BATV.tela)) voltar(); /* v0.6.4: com a tela da bateria, o Voltar não mexe no que está atrás */
  setTimeout(syncHist, 0);
});
function voltar() {
  if (layers.length) { layers.pop()(); return; }
  const cur = S.stack[S.stack.length - 1]; if (cur.guard && cur.guard()) return;
  if (S.stack.length > 1) { S.stack.pop(); mostrar(-1); }
}
const push = fn => layers.push(fn);
function sheet(id, html, aoFechar) {
  const e = $('#' + id); if (html != null) e.innerHTML = html; requestAnimationFrame(() => e.classList.add('open')); setTimeout(syncHist, 0);
  const f = () => { e.classList.remove('open'); if (aoFechar) aoFechar(); setTimeout(syncHist, 0); }; f.sheet = id; layers.push(f);
}
/* troca o conteúdo de uma gaveta já aberta, sem empilhar outra camada */
function sheetTroca(id, html, aoFechar) {
  const e = $('#' + id); e.innerHTML = html; const i = layers.findIndex(f => f.sheet === id);
  if (i >= 0) { layers[i] = Object.assign(() => { e.classList.remove('open'); if (aoFechar) aoFechar(); }, { sheet: id }); } else sheet(id, null, aoFechar); e.classList.add('open');
}
/* v0.7.24 · ITEM 730 OPÇÃO 1 (dono, 05/12 09:14: "ninguém precisa daquele dicionário"): as explicações longas embaixo dos campos saem da
   tela e ficam atrás do ícone de informação do título; tocou, sobe a janela com as explicações daquela tela. Avisos (com id ou classe aviso)
   continuam aparecendo onde estão. */
const AJ = { tit: '', txt: [] };
const ajBotao = () => '<button class="ib aj-ib" data-act="ajuda" aria-label="Explicações desta tela" title="Explicações desta tela" hidden>' + ico('info') + '</button>';
function ajRecolhe(raiz, tit) {
  if (!raiz) return; const ps = [...raiz.querySelectorAll('p.dica:not([id])')]; AJ.tit = tit || 'Explicações'; AJ.txt = ps.map(p => p.innerHTML); ps.forEach(p => p.remove());
  const t = raiz.closest('.tela'), b = t && t.querySelector('.aj-ib'); if (b) b.hidden = !AJ.txt.length;
}
function ajAbre() { if (!AJ.txt.length) return; sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>' + esc(AJ.tit) + '</h2></div><div class="sh-b aj-b">' + AJ.txt.map(t => '<p>' + t + '</p>').join('') + '</div>'); }


