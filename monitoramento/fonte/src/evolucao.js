/* ===== evolucao.js ===== */
/* Monitoramento · evolucao.js — v0.7.30 · a evolução do indicador no talhão, as aplicações e a chuva. Prefixo: evo.
   Aprovado em 08/12 (página dos ITENS 929 a 931; questionário de 18:2x):
   - ITEM 929 (887), OPÇÃO 1: no topo do Resumo da área, um gráfico do indicador escolhido nas últimas visitas: a bolinha de cada
     visita na cor da situação, com o valor; o fundo Equilíbrio, Controle e Dano; a linha tracejada do nível de controle. Não
     substitui nada: as Réguas (ou a Tabela) continuam embaixo, e a faixa dos dias do mapa continua como era;
   - ITEM 930 (891): marcar a aplicação no talhão (dia, produto escrito livre, alvo, observação), sem estoque, receita nem dose.
     Vai para a nuvem (mon_aplicacoes) e aparece no gráfico como o traço dourado com a letra A, sempre à vista; a visita seguinte
     mostra "depois da aplicação de dd/mm". Quem marcou ou o Líder tira (o registro fica, marcado como tirado);
   - ITEM 931 (895): anotar a chuva no pluviômetro (Mais › Pontos fixos, tocar no pluviômetro): o dia e os milímetros (mon_chuva).
     O gráfico do talhão mostra a chuva do pluviômetro mais perto dele, em barrinhas azuis. */
const EVO_N = 8; /* quantas visitas o gráfico mostra */
const EVO_W = 360, EVO_H = 196, EVO_HC = 26; /* o desenho é em 360 de largura e estica até a largura do Resumo */
const evoVivo = x => x && !x.apagado;
const evoApls = a => (D.aplicacoes || []).filter(x => evoVivo(x) && x.areaId === a.id).sort((p, q) => (p.data < q.data ? -1 : p.data > q.data ? 1 : 0));
const evoPluvs = () => (D.fixos || []).filter(f => f.tipo === 'Pluviômetro' && Array.isArray(f.pos));
/* o pluviômetro mais perto do talhão (do meio do desenho) */
function evoPluvDe(a) {
  const ps = evoPluvs(); if (!ps.length || !a || !a.poly || !a.poly.length) return null; const c = Geo.centro(a.poly);
  return ps.map(p => ({ p, d: Geo.dist(c, p.pos) })).sort((x, y) => x.d - y.d)[0].p;
}
/* a chuva de cada dia num pluviômetro: { 'aaaa-mm-dd': mm } (duas anotações no mesmo dia somam) */
function evoChuvaDe(pl) {
  const o = {}; if (!pl) return o;
  (D.chuva || []).filter(x => evoVivo(x) && x.fixoId === pl.id && +x.mm > 0).forEach(x => { o[x.data] = Math.round(((o[x.data] || 0) + +x.mm) * 10) / 10; });
  return o;
}
/* "depois da aplicação de 26/11": a aplicação mais nova entre a visita anterior e esta (no dia da visita também conta) */
function evoDepoisDe(a, v) {
  if (!a || !v) return null; const vs = D.visitas.filter(x => x.areaId === a.id && x.data < v.data).map(x => x.data).sort(), ant = vs.length ? vs[vs.length - 1] : '';
  const l = evoApls(a).filter(x => x.data <= v.data && x.data > ant); return l.length ? l[l.length - 1] : null;
}
const evoMeu = x => !!Mon.lider || !Mon.nuvem || (x && x.autor && x.autor === usuario());
/* o gráfico (SVG); null quando tem menos de duas visitas com valor */
function evoSVG(a, x) {
  const vs = D.visitas.filter(v => v.areaId === a.id && (v.pontos || []).length).sort((p, q) => (p.data < q.data ? -1 : 1));
  const rs = vs.map(v => ({ v, r: Sev.resultado(v, x.ind, a.metodologia) })).filter(o => o.r.v != null).slice(-EVO_N);
  if (rs.length < 2) return null;
  const hoje = hojeStr(), ini = rs[0].v.data, dias = Math.max(14, Sev.diasDesde(ini, hoje) + 1), L = Sev.limitesDe(x.ind, a.metodologia) || {};
  const pl = evoPluvDe(a), chuva = evoChuvaDe(pl), temC = Object.keys(chuva).some(d => d >= ini), aps = evoApls(a).filter(p => p.data >= ini && p.data <= hoje);
  const W = EVO_W, H = EVO_H - (temC ? 0 : EVO_HC), pe = 36, pd = 14, pt = 24, pb = 22, ch = temC ? EVO_HC : 0, gh = H - pt - pb - ch;
  const ymax = Math.max(L.d != null ? L.d * 1.35 : 0, ...rs.map(o => o.r.v * 1.18)) || 1;
  const X = d => pe + (W - pe - pd) * (1 - Sev.diasDesde(d, hoje) / dias), Y = v => pt + gh - gh * Math.min(v, ymax) / ymax, fx = n => +n.toFixed(1);
  const dx = W - pe - pd; let s = '<svg class="evo-g" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc('Evolução de ' + x.nome + ' nas últimas ' + rs.length + ' visitas') + '">';
  if (L.c != null && L.d != null) {
    s += '<rect x="' + pe + '" y="' + fx(Y(L.c)) + '" width="' + dx + '" height="' + fx(Y(0) - Y(L.c)) + '" class="evo-fE"/>' +
      '<rect x="' + pe + '" y="' + fx(Y(L.d)) + '" width="' + dx + '" height="' + fx(Y(L.c) - Y(L.d)) + '" class="evo-fC"/>' +
      '<rect x="' + pe + '" y="' + pt + '" width="' + dx + '" height="' + fx(Y(L.d) - pt) + '" class="evo-fD"/>' +
      '<line x1="' + pe + '" x2="' + (W - pd) + '" y1="' + fx(Y(L.c)) + '" y2="' + fx(Y(L.c)) + '" class="evo-lim"/>' +
      '<text x="' + (pe - 5) + '" y="' + fx(Y(L.c) + 4) + '" text-anchor="end" class="evo-t">' + virg(L.c) + '</text>' +
      '<text x="' + (pe - 5) + '" y="' + fx(Y(L.d) + 4) + '" text-anchor="end" class="evo-t">' + virg(L.d) + '</text>';
  }
  s += '<text x="' + (pe - 5) + '" y="' + fx(Y(0) + 4) + '" text-anchor="end" class="evo-t">0</text>';
  aps.forEach(p => { const xx = fx(X(p.data)); s += '<line x1="' + xx + '" x2="' + xx + '" y1="' + pt + '" y2="' + fx(Y(0)) + '" class="evo-apl"/><rect x="' + fx(xx - 9) + '" y="' + (pt - 20) + '" width="18" height="16" rx="4" class="evo-apr"/><text x="' + xx + '" y="' + (pt - 8) + '" text-anchor="middle" class="evo-a">A</text>'; });
  s += '<polyline class="evo-ln" points="' + rs.map(o => fx(X(o.v.data)) + ',' + fx(Y(o.r.v))).join(' ') + '"/>';
  rs.forEach(o => { const xx = fx(X(o.v.data)), yy = fx(Y(o.r.v)); s += '<circle cx="' + xx + '" cy="' + yy + '" r="5" fill="' + HEX[o.r.n || 'S'] + '" class="evo-p" data-d="' + o.v.data + '"/><text x="' + xx + '" y="' + fx(yy - 9) + '" text-anchor="middle" class="evo-v">' + virg(o.r.v) + '</text><text x="' + xx + '" y="' + (H - ch - 6) + '" text-anchor="middle" class="evo-t">' + fmtD(o.v.data) + '</text>'; });
  if (temC) { const mx = Math.max(10, ...Object.values(chuva)), base = H - 3;
    Object.keys(chuva).filter(d => d >= ini && d <= hoje).forEach(d => { const h = Math.max(2, (ch - 8) * chuva[d] / mx), xx = X(d); s += '<rect x="' + fx(xx - 3) + '" y="' + fx(base - h) + '" width="6" height="' + fx(h) + '" rx="1.5" class="evo-ch" data-mm="' + chuva[d] + '"/>'; });
    s += '<text x="' + (pe - 5) + '" y="' + (H - 6) + '" text-anchor="end" class="evo-t">mm</text>'; }
  return s + '</svg>';
}
/* o cartão no topo do Resumo */
function evoCard(a, x) {
  const g = evoSVG(a, x), aps = evoApls(a).slice(-4).reverse(), pl = evoPluvDe(a);
  return '<div class="evo-card" id="evo"><div class="evo-h"><b>Evolução</b><small>' + esc(x.nome) + '</small></div>' +
    (g ? g + '<div class="evo-lg"><span><i class="evo-li"></i>Nível de controle</span>' + (evoApls(a).length ? '<span><i class="evo-li evo-la"></i>Aplicação</span>' : '') + (pl && Object.keys(evoChuvaDe(pl)).length ? '<span><i class="evo-li evo-lr"></i>Chuva · ' + esc(pl.nome || 'pluviômetro') + '</span>' : '') + '</div>'
      : '<p class="evo-vz">O gráfico aparece a partir de duas visitas com este indicador.</p>') +
    (aps.length ? '<div class="evo-ap">' + aps.map(p => '<button type="button" class="evo-ai" data-act="evoAplVe" data-v="' + esc(p.id) + '"><b>' + fmtD(p.data) + '</b><span>' + esc(p.produto) + (p.alvo ? ' · alvo: ' + esc(p.alvo) : '') + '</span></button>').join('') + '</div>' : '') +
    '<div class="lin evo-bt"><button class="btn" data-act="evoApl">' + ico('mais') + 'Aplicação</button><button class="btn" data-act="evoChuva">' + ico('chuva') + 'Chuva</button></div></div>';
}
/* ---- marcar a aplicação ---- */
function evoAplForm() {
  const a = S.A; if (!a) return; const nomes = [...new Set(D.pragas.filter(p => !a.cultura || Catalogo.daCultura(p, a.cultura)).map(p => p.nome))].sort((x, y) => x.localeCompare(y, 'pt-BR'));
  S.evoAlvo = ''; sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><div style="flex:1"><h2>Aplicação no ' + esc(a.nome) + '</h2><small>Só a marca no gráfico: sem estoque, receita ou dose</small></div><button class="ib" style="margin:-8px -8px 0 0" data-act="evoVolta" aria-label="Voltar ao resumo">' + ico('fecha') + '</button></div>' +
    '<div class="sh-b"><div class="form" style="padding:0"><label class="fld"><span>Dia</span><input class="inp" type="date" id="evo-dia" value="' + hojeStr() + '" max="' + hojeStr() + '"></label>' +
    '<label class="fld"><span>Produto</span><input class="inp" id="evo-prod" placeholder="Nome do produto" autocomplete="off" maxlength="80"></label>' +
    '<div id="evo-alvo">' + ddHTML('evoAlvo', 'Alvo', [['', 'Escolha']].concat(nomes.map(n => [n, n])).concat([['Outro', 'Outro']]), '') + '</div>' +
    '<label class="fld"><span>Observação</span><input class="inp" id="evo-obs" placeholder="Opcional" autocomplete="off" maxlength="200"></label></div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="evoVolta">Cancelar</button><button class="btn pr" data-act="evoAplSalva">' + ico('check') + 'Salvar</button></div></div>');
}
function evoAplSalva() {
  const a = S.A, dia = $('#evo-dia').value, prod = $('#evo-prod').value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia > hojeStr()) { toast('Escolha o dia da aplicação (hoje ou antes)'); return; }
  if (!prod) { toast('Escreva o produto'); $('#evo-prod').focus(); return; }
  const doc = { areaId: a.id, data: dia, produto: prod, alvo: S.evoAlvo || '', obs: $('#evo-obs').value.trim(), autor: usuario(), criado: new Date().toISOString() };
  nvGrava('aplicacoes', doc, 'Aplicação no ' + a.nome).catch(() => toast('A aplicação não foi guardada: tente de novo'));
  toast('Aplicação de ' + fmtD(dia) + ' marcada'); setTimeout(abrirResumoArea, 120);
}
function evoAplVe(id) {
  const p = (D.aplicacoes || []).find(x => x.id === id); if (!p) return; const pode = evoMeu(p);
  sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><div style="flex:1"><h2>Aplicação de ' + fmtD(p.data) + '</h2><small>' + esc(p.autor || '') + '</small></div><button class="ib" style="margin:-8px -8px 0 0" data-act="evoVolta" aria-label="Voltar ao resumo">' + ico('fecha') + '</button></div>' +
    '<div class="sh-b"><div class="kv"><span>Produto</span><b>' + esc(p.produto) + '</b><span>Alvo</span><b>' + esc(p.alvo || '—') + '</b><span>Observação</span><b>' + esc(p.obs || '—') + '</b></div></div>' +
    '<div class="sh-f"><div class="lin">' + (pode ? '<button class="btn cr" data-act="evoAplTira" data-v="' + esc(p.id) + '">' + ico('lixo') + 'Tirar do gráfico</button>' : '') + '<button class="btn" data-act="evoVolta">Voltar</button></div></div>');
}
function evoAplTira(id) {
  const p = (D.aplicacoes || []).find(x => x.id === id); if (!p || !evoMeu(p)) return;
  Promise.resolve(DB.col('aplicacoes').update(id, { apagado: true }, 'Tirou a aplicação de ' + fmtD(p.data))).catch(e => toast('Não deu para tirar: ' + (MOTIVO[(e && e.code) || ''] || 'tente de novo')));
  toast('Aplicação tirada do gráfico'); setTimeout(abrirResumoArea, 120);
}
/* ---- anotar a chuva ---- */
function evoChuvaForm(fixoId, deOnde) {
  const pl = fixoId ? (D.fixos || []).find(f => f.id === fixoId) : evoPluvDe(S.A);
  if (!pl) { toast('Marque um pluviômetro em Mais › Pontos fixos'); return; }
  S.evoDe = deOnde || 'resumo'; const ult = Object.entries(evoChuvaDe(pl)).sort((x, y) => (x[0] < y[0] ? 1 : -1)).slice(0, 5);
  sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><div style="flex:1"><h2>Chuva no ' + esc(pl.nome || 'pluviômetro') + '</h2><small>Pluviômetro</small></div><button class="ib" style="margin:-8px -8px 0 0" data-act="evoVolta" aria-label="Fechar">' + ico('fecha') + '</button></div>' +
    '<div class="sh-b"><div class="form" style="padding:0"><label class="fld"><span>Dia</span><input class="inp" type="date" id="evo-cdia" value="' + hojeStr() + '" max="' + hojeStr() + '"></label>' +
    '<label class="fld"><span>Milímetros</span><input class="inp" type="number" inputmode="decimal" min="0" max="500" step="0.1" id="evo-mm" placeholder="0"></label></div>' +
    (ult.length ? '<div class="tag" style="margin:14px 0 4px">Últimas anotações</div><div class="kv">' + ult.map(([d, mm]) => '<span>' + fmtD(d) + '</span><b>' + virg(mm) + ' mm</b>').join('') + '</div>' : '') + '</div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="evoVolta">Cancelar</button><button class="btn pr" data-act="evoChuvaSalva" data-v="' + esc(pl.id) + '">' + ico('check') + 'Salvar</button></div></div>');
}
function evoChuvaSalva(fixoId) {
  const pl = (D.fixos || []).find(f => f.id === fixoId), dia = $('#evo-cdia').value, mm = +String($('#evo-mm').value).replace(',', '.');
  if (!pl) return; if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia > hojeStr()) { toast('Escolha o dia (hoje ou antes)'); return; }
  if (!(mm > 0) || mm > 500) { toast('Escreva quantos milímetros choveu'); $('#evo-mm').focus(); return; }
  nvGrava('chuva', { fixoId: pl.id, data: dia, mm: Math.round(mm * 10) / 10, autor: usuario(), criado: new Date().toISOString() }, 'Chuva no ' + (pl.nome || 'pluviômetro')).catch(() => toast('A chuva não foi guardada: tente de novo'));
  toast(virg(Math.round(mm * 10) / 10) + ' mm em ' + fmtD(dia) + ' no ' + (pl.nome || 'pluviômetro')); evoVolta();
}
function evoVolta() { if (S.evoDe === 'pfx') { S.evoDe = ''; voltar(); return; } setTimeout(abrirResumoArea, 0); }

