/* EFCwork · ptsam.js — v0.6.80 · os pontos de coleta vão junto com a amostra (pedido do Elias, 04/12). Prefixo: ptc.
   O Monitoramento guarda NESTE CELULAR os pontos marcados de cada programação (localStorage, mesmo endereço do Cwork, uma chave
   por pessoa; entrada = id da programação). Ao lançar "Coletado", o Cwork copia para cada amostra o campo
   pontosCol = { n, ok, modo, talId, itens: [{ k, la, lo (o ponto previsto), em, gla, glo, prec, dist (a marca) }], just }.
   (Lista de objetos: o Firestore não aceita lista dentro de lista.) Sem marcas ou com pontos faltando, dá para lançar assim mesmo,
   com a justificativa obrigatória, que fica na amostra. Só vale para a programação que tem o botão "Pontos no mapa". */
const PTC_JUST_MIN = 5;
const ptcChaveLS = () => 'monitoramento-pontos' + (S.user && S.user.id ? ':cwork-' + String(S.user.id).replace(/[^\w-]/g, '') : '');
/* a chave da entrada é o id da programação. No plano o id leva o código do talhão: depois de uma troca de código, as marcas
   feitas com o código de antes continuam valendo (revisor da v0.6.80). */
function ptcIds(p) {
  const ids = [String(p.id)];
  if (ids[0].indexOf('rz~') === 0 && typeof tcAntes === 'function') {
    const t = pgTalhao(p.talhao), cod = String(p.talhao || ''), base = cod && ids[0].slice(-cod.length) === cod ? ids[0].slice(0, ids[0].length - cod.length) : ids[0].slice(0, ids[0].lastIndexOf('~') + 1); /* v0.6.85: o código pode ter ~ */
    tcAntes(t).forEach(x => { const id = base + x.cod; if (ids.indexOf(id) < 0) ids.push(id); });
  }
  return ids;
}
function ptcEntrada(p) {
  try {
    const g = JSON.parse(localStorage.getItem(ptcChaveLS()) || '{}') || {}, ids = ptcIds(p);
    for (let i = 0; i < ids.length; i++) { const e = g[ids[i]]; if (e && typeof e === 'object') return e; }
  } catch (x) { /* nada guardado que dê para ler */ }
  return null;
}
const ptcNum = (v, casas) => { const x = Number(v); return v == null || v === '' || !isFinite(x) ? null : +x.toFixed(casas); };
/* a programação pede pontos? Talhão desenhado, material que tem ponto e quantidade maior que zero (coleta direta do plano e avulsa
   não têm programação). Não depende de quem está lançando: quem não tem o Monitoramento escreve a justificativa. */
const ptcPrecisa = p => { if (!p || !p.id || p._direta) return false; const t = pgTalhao(p.talhao); return !!t && !!t.geo && !pgSoComposto(p.tipo) && pgPtsN(p) > 0; };
/* v0.6.80 (revisor): marca feita antes disto é de outra coleta e não vale: a programação foi criada, a recoleta foi liberada, a
   coleta foi desfeita ou uma amostra desta programação foi cancelada. 10 minutos de folga na criação (relógios diferentes). */
function ptcCorte(p) {
  const ts = [], add = (v, folga) => { const x = Date.parse(v || ''); if (!isNaN(x)) ts.push(x - (folga || 0)); };
  add(p.criadoEm, 600000); add(p.coletadaDesfeita && p.coletadaDesfeita.em);
  const canc = S.coletas.filter(c => c.situacao === 'cancelada');
  if (p._rz) {
    const z = p._rz, lib = rzLib(z.r, z.p, z.a), mats = pgGera(z.r.tipo); add(lib && lib.ts);
    canc.forEach(c => { if (mats.indexOf(c.tipo) >= 0 && tcMesmo(c.talhao, z.a) && c.data >= z.p.ini && c.data <= z.p.fim) add(c.canceladaEm); });
  } else canc.forEach(c => { if (c.progId === p.id) add(c.canceladaEm); });
  return ts.length ? new Date(Math.max.apply(null, ts)).toISOString() : '';
}
const ptcMesmoLugar = (a, b) => Array.isArray(a) && Array.isArray(b) && Math.abs(a[0] - b[0]) < 2e-6 && Math.abs(a[1] - b[1]) < 2e-6;
/* o que este celular tem marcado para a programação */
function ptcDe(p) {
  const t = pgTalhao(p.talhao), e = ptcEntrada(p), ped = pgPtsN(p);
  /* a quantidade pedida mudou depois de aberto o mapa: os pontos guardados são de outra divisão do talhão */
  const mudou = !!e && e.ped != null && Number(e.ped) !== ped;
  const alvo = !mudou && e && Array.isArray(e.alvo) ? e.alvo.filter(q => q && Number(q.k) > 0) : [];
  const n = alvo.length || ped, corte = Date.parse(ptcCorte(p));
  const feitos = (!mudou && e && e.feitos) || {}, itens = [], dias = []; let ok = 0;
  for (let k = 1; k <= n; k++) {
    const q = alvo.find(x => Number(x.k) === k), m = feitos[k], pos = q && Array.isArray(q.pos) ? q.pos : [];
    const it = { k: k, la: ptcNum(pos[0], 7), lo: ptcNum(pos[1], 7) };
    const em = m && typeof m.em === 'string' ? Date.parse(m.em) : NaN;
    /* a marca guarda o ponto em que foi feita: se o ponto de número k mudou de lugar, ela não é dele */
    if (!isNaN(em) && !(em <= corte) && (!Array.isArray(m.alvo) || ptcMesmoLugar(m.alvo, pos))) {
      const g = Array.isArray(m.pos) ? m.pos : [], dia = fmtD(rzDia(m.em)).slice(0, 5);
      Object.assign(it, { em: m.em.slice(0, 30), gla: ptcNum(g[0], 7), glo: ptcNum(g[1], 7), prec: ptcNum(m.prec, 0), dist: ptcNum(m.dist, 0) }); ok++;
      if (dias.indexOf(dia) < 0) dias.push(dia);
    }
    itens.push(it);
  }
  return { n: n, ok: ok, modo: e && e.modo === 'sorteio' ? 'sorteio' : 'fixos', talId: t ? t.id : '', itens: itens, dias: dias, mudou: mudou };
}
const ptcJust = f => String((f && f.ptcJust) || '').trim().slice(0, 300);
const ptcFalta = ps => ps.filter(ptcPrecisa).map(p => ({ p: p, d: ptcDe(p) })).filter(x => x.d.ok < x.d.n);
/* o bloco do formulário: ps = só as áreas que vão gravar amostra */
function ptcFormHTML(f, ps) {
  const l = ps.filter(ptcPrecisa).map(p => ({ p: p, d: ptcDe(p) })); if (!l.length) return '';
  const falta = l.filter(x => x.d.ok < x.d.n).length;
  return '<p class="gv-h">Pontos no mapa <small>marcados neste celular</small></p><ul class="ptc-l">' +
    l.map(x => '<li class="' + (x.d.ok < x.d.n ? 'falta' : 'cheio') + '"><span><b>' + esc(x.p.talhao) + '</b> <small>' + esc([x.p.tipo, x.d.dias.length ? 'marcados em ' + x.d.dias.join(' e ') : '', x.d.mudou ? 'a quantidade mudou: abra o mapa e marque de novo' : ''].filter(Boolean).join(' · ')) + '</small></span><span class="ptc-q">' + ic(x.d.ok < x.d.n ? 'alerta' : 'ok') + x.d.ok + ' de ' + x.d.n + (x.d.n === 1 ? ' ponto' : ' pontos') + '</span></li>').join('') + '</ul>' +
    (falta ? '<p class="cg-ob">Se os pontos foram marcados em outro celular ou com outro login, lance a coleta por lá.</p>' +
      lcBl('Justificativa para lançar sem todos os pontos', lcTx('ptcJust', f.ptcJust, 'Ex.: a bateria do celular acabou').replace('<textarea ', '<textarea maxlength="300" ').replace('<input ', '<input maxlength="300" '), 'obrigatória; fica na amostra') : '');
}
/* antes de gravar: '' ou o texto do que falta */
function ptcErro(f, ps) {
  const falta = ptcFalta(ps); if (!falta.length || ptcJust(f).length >= PTC_JUST_MIN) return '';
  const q = falta.slice(0, 3).map(x => x.p.talhao + ' (' + x.d.ok + ' de ' + x.d.n + ')').join(', ') + (falta.length > 3 ? ' e mais ' + (falta.length - 3) : '');
  return 'Faltam pontos em ' + q + '. Marque no mapa ou escreva a justificativa (pelo menos ' + PTC_JUST_MIN + ' letras) para lançar assim.';
}
/* o que vai na amostra (null = esta programação não pede pontos) */
function ptcPara(f, p) {
  if (!ptcPrecisa(p)) return null; const d = ptcDe(p);
  delete d.dias; delete d.mudou;
  d.just = d.ok < d.n ? ptcJust(f) : '';
  return d;
}
/* coleta avulsa não pode concluir, sem as marcas, a área programada do plano (revisor da v0.6.80) */
function ptcAvulsaBarra(mat, tal, data) {
  const p = pgPendentes().find(p => p._rz && ptcPrecisa(p) && tcMesmo(p.talhao, tal) && pgGera(p._rz.r.tipo).indexOf(mat) >= 0 && data >= p._rz.p.ini && data <= p._rz.p.fim);
  return p ? tal + ' tem coleta programada no plano, com pontos no mapa. Lance pelo botão Coletado da programação: é por lá que vão as marcas ou a justificativa.' : '';
}
const ptcResumo = d => d ? ' · pontos ' + d.ok + ' de ' + d.n + (d.just ? ' (sem a marcação: ' + d.just + ')' : '') : '';

/* ---------- v0.6.81 · os pontos na ficha da amostra (pedido do Elias, 04/12) ----------
   O desenho do talhão com os pontos coletados em verde e os que faltaram em cinza, "12 de 12 pontos", a justificativa e, numa
   janela que abre e fecha, hora, distância e precisão de cada marca. Tudo vem do campo pontosCol da amostra (dado da nuvem:
   cada número é conferido antes de desenhar). */
const ptcOk = (la, lo) => typeof la === 'number' && typeof lo === 'number' && isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180;
function ptcItens(pc) {
  return (pc && Array.isArray(pc.itens) ? pc.itens : []).slice(0, 300).filter(x => x && typeof x === 'object' && Number(x.k) > 0)
    .map(x => {
      const feito = typeof x.em === 'string' && !isNaN(Date.parse(x.em)), previsto = ptcOk(x.la, x.lo), gps = feito && ptcOk(x.gla, x.glo);
      return { k: Math.round(Number(x.k)), feito: feito, em: feito ? x.em : '', dist: ptcNum(x.dist, 0), prec: ptcNum(x.prec, 0), pos: previsto ? [x.la, x.lo] : gps ? [x.gla, x.glo] : null };
    }).sort((a, b) => a.k - b.k);
}
function ptcTalhaoDe(c) { const pc = c.pontosCol || {}; return (S.talhoes || []).find(t => t.id === pc.talId) || pgTalhao(c.talhao); }
/* o desenho (norte para cima), em vetor: o contorno do talhão e um círculo por ponto */
function ptcMapaSVG(aneis, itens) {
  const com = itens.filter(q => q.pos), todos = [].concat.apply([], aneis).concat(com.map(q => q.pos)); if (!todos.length) return '';
  const k = Math.cos(todos[0][0] * Math.PI / 180), xy = q => [q[1] * k, -q[0]], P = todos.map(xy);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; P.forEach(v => { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); });
  const L = 320, M = 18, w = Math.max(x1 - x0, 1e-7), h = Math.max(y1 - y0, 1e-7), s = Math.min((L - 2 * M) / w, (L - 2 * M) / h);
  const W = L, H = Math.max(140, Math.round(h * s + 2 * M)), ox = (W - w * s) / 2, oy = (H - h * s) / 2;
  const em = q => { const v = xy(q); return [(ox + (v[0] - x0) * s).toFixed(1), (oy + (v[1] - y0) * s).toFixed(1)]; };
  const num = itens.length <= 40, r = num ? 9 : itens.length <= 120 ? 4.5 : 3;
  return '<svg class="ptc-mapa" viewBox="0 0 ' + esc(W) + ' ' + esc(H) + '" role="img" aria-label="Mapa dos pontos de coleta, norte para cima">' +
    aneis.map(a => '<polygon class="ptc-tal" points="' + a.map(q => em(q).join(',')).join(' ') + '"/>').join('') +
    com.map(q => { const v = em(q.pos); return '<g class="ptc-pt ' + (q.feito ? 'ok' : 'nao') + '"><circle cx="' + esc(v[0]) + '" cy="' + esc(v[1]) + '" r="' + esc(r) + '"/>' + (num ? '<text x="' + esc(v[0]) + '" y="' + esc(v[1]) + '" dy="4.2">' + esc(q.k) + '</text>' : '') + '</g>'; }).join('') + '</svg>';
}
const ptcHora = iso => { const d = new Date(iso); return isNaN(d) ? '' : fmtD(rzDia(iso)).slice(0, 5) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function ptcFichaHTML(c) {
  const pc = c && c.pontosCol; if (!pc || typeof pc !== 'object') return '';
  const itens = ptcItens(pc), n = Math.max(0, Math.round(Number(pc.n) || itens.length)); if (!n) return '';
  const feitos = itens.filter(q => q.feito), ok = feitos.length;
  const t = ptcTalhaoDe(c), aneis = t ? mlAneis(t.geo) : [], semLugar = n - itens.filter(q => q.pos).length;
  const svg = ptcMapaSVG(aneis, itens), just = typeof pc.just === 'string' ? pc.just.trim() : '';
  return '<p class="gv-h">Pontos de coleta</p><div class="ptc-f">' +
    '<p class="ptc-tt ' + (ok >= n ? 'cheio' : 'falta') + '">' + ic(ok >= n ? 'ok' : 'alerta') + '<b>' + esc(ok) + ' de ' + n + (n === 1 ? ' ponto' : ' pontos') + '</b>' + (pc.modo === 'sorteio' ? '<small>sorteados nesta coleta</small>' : '') + '</p>' +
    (just ? '<p class="ptc-just"><span>Justificativa</span>' + esc(just) + '</p>' : '') + svg +
    (svg ? '<p class="ptc-leg"><span><i class="ok"></i>coletado</span>' + (ok < n && itens.some(q => !q.feito && q.pos) ? '<span><i class="nao"></i>faltou</span>' : '') + '<span class="ptc-n">norte para cima</span></p>' : '') +
    (semLugar > 0 ? '<p class="cg-ob">' + (semLugar === 1 ? '1 ponto não aparece' : semLugar + ' pontos não aparecem') + ' no desenho: o mapa dos pontos não foi aberto neste celular.</p>' : '') +
    (feitos.length ? '<details class="ptc-det"><summary><span>Hora e distância de cada marca</span>' + ic('baixo') + '</summary><ul>' + feitos.map(q => '<li><b>Ponto ' + esc(q.k) + '</b><span>' + esc([ptcHora(q.em), q.dist != null ? 'a ' + q.dist + ' m' : '', q.prec != null ? 'GPS ±' + q.prec + ' m' : ''].filter(Boolean).join(' · ')) + '</span></li>').join('') + '</ul></details>' : '') + '</div>';
}
