/* EFCwork · tabela.js — a TABELA PADRÃO, a GAVETA de detalhe e a JANELA RETRÁTIL usadas por todas as áreas. Prefixos: tb, gv, dd.
   Tabela: busca, menu em cada coluna (ordenar, filtrar, travar, mover — v0.4.8), colunas (lembradas no aparelho),
   planilha .xlsx e impressora (só ícones), números à direita, total no rodapé, "mostrar mais".
   cfg = { id, titulo, linhas, cols:[{k, rot, v:r=>valor, html?:r=>html, tipo:'num'|'data'|'txt', fixa?, total?:'soma'|fn}], chave:r=>id,
           aoClicar:'nome da função global' , busca:r=>texto, filtros:[{k, rot, opcoes:[[v, rot]], teste:(r, v)=>bool}], selecionado, vazio, rodape } */
const TB = {}; S.tb = S.tb || {};
/* v0.4.8 (pedido de 08/11 14:12): sem botão Filtro; cada coluna tem um menu no cabeçalho (aparece ao passar o mouse; no celular fica sempre à vista):
   ordenar crescente/decrescente/padrão, busca por texto, lista de valores com caixinhas, mínimo e máximo nos números, mover a coluna, e TRAVAR
   (a coluna fica assim, mesmo depois de sair do app, até destravar). Coluna com filtro, ordem ou trava mostra o símbolo no cabeçalho.
   As colunas também se reorganizam arrastando o cabeçalho. O total fica numa faixa logo acima do cabeçalho, alinhado com cada coluna. */
function tbLeJ(k, pad) { try { const v = JSON.parse(Store.get(k) || 'null'); return v == null ? pad : v; } catch { return pad; } }
const TB_OCULTAS_PADRAO = {};
function tbEstado(id) {
  if (!S.tb[id]) {
    const oc = tbLeJ('cw-tbcol-' + id, []), co = tbLeJ('cw-tbord-' + id, []), tv = tbLeJ('cw-tbtrava-' + id, {});
    const st = S.tb[id] = { busca: '', filtros: {}, ordem: null, ocultas: Array.isArray(oc) ? oc : [], limite: 100, cf: {}, trava: {}, colOrd: Array.isArray(co) ? co : [], parte: tbLeJ('cw-tbparte-' + id, null) /* v0.6.92: última parte escolhida, neste aparelho */ };
    if (TB_OCULTAS_PADRAO[id] && Store.get('cw-tbcol-' + id) == null) st.ocultas = TB_OCULTAS_PADRAO[id].slice(); /* colunas que começam escondidas (o usuário liga em "Colunas"; a escolha dele fica lembrada) */
    Object.keys(tv || {}).forEach(k => { const t = tv[k] || {}; st.trava[k] = true; if (t.ordem) st.ordem = { k: k, dir: t.ordem }; if (t.cf) st.cf[k] = t.cf; Object.keys(t.pre || {}).forEach(fk => { st.filtros[fk] = t.pre[fk]; }); });
  }
  return S.tb[id];
}
function tbSalvaTrava(id) {
  const st = tbEstado(id), cfg = TB[id], o = {};
  Object.keys(st.trava).forEach(k => { if (!st.trava[k]) return; const pre = {}; tbPresetsDe(cfg, k).forEach(f => { if (st.filtros[f.k] != null && st.filtros[f.k] !== '') pre[f.k] = st.filtros[f.k]; });
    o[k] = { ordem: st.ordem && st.ordem.k === k ? st.ordem.dir : null, cf: tbCfAtivo(st.cf[k]) ? st.cf[k] : null, pre: pre }; });
  try { if (Object.keys(o).length) Store.set('cw-tbtrava-' + id, JSON.stringify(o)); else Store.del('cw-tbtrava-' + id); } catch {}
}
const tbNorm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/* v0.6.35: busca do menu por palavras, em qualquer ordem, e número sem zero à esquerda ("isopor 5l" acha "CAIXA TERMICA ISOPOR 05L") */
const tbBNum = s => tbNorm(s).replace(/(^|[^\d.,])0+(?=\d)/g, '$1');
/* revisor: número da busca casa inteiro pelo começo ("5l" não acha "15l"); o fim pode continuar ("5" acha "5l") */
function tbAcha(lab, q) { const l = tbBNum(lab); return tbBNum(q).split(/\s+/).filter(Boolean).every(w => { let i = l.indexOf(w); while (i >= 0) { if (!/\d/.test(w[0]) || i === 0 || !/[\d.,]/.test(l[i - 1])) return true; i = l.indexOf(w, i + 1); } return false; }); }
/* texto que a célula mostra (é o que aparece na lista de valores do menu) */
function tbRot(c, r) { const v = c.v(r); if (v == null || v === '') return ''; if (c.txt) return String(c.txt(r)); if (c.tipo === 'data') return fmtD(v); if (c.tipo === 'num' && typeof v === 'number') return c.fmtTotal ? c.fmtTotal(v) : numBR(v, c.dec); return String(v); }
const tbVazio = x => x == null || x === '';
const tbCfAtivo = f => !!f && (!!(f.txt && String(f.txt).trim()) || !!f.sel || !tbVazio(f.min) || !tbVazio(f.max));
function tbPassaCol(c, f, r) {
  if (!tbCfAtivo(f)) return true; const lab = tbRot(c, r);
  /* v0.6.35 (pedido do Elias 26/11 14:24): com itens escolhidos, a busca do menu só serve para achar na lista; quem filtra é a escolha */
  if (f.sel) { if (f.sel.indexOf(lab) < 0) return false; } else if (f.txt && !tbAcha(lab, f.txt)) return false;
  if (!tbVazio(f.min) || !tbVazio(f.max)) { const v = c.v(r); if (typeof v !== 'number') return false; if (!tbVazio(f.min) && v < Number(f.min)) return false; if (!tbVazio(f.max) && v > Number(f.max)) return false; }
  return true;
}
/* os filtros prontos de cada tela (Situação, Local…) moram no menu da coluna correspondente */
function tbColDoPreset(cfg, f) { const cs = cfg.cols || []; return (cs.find(c => c.k === f.k) || cs.find(c => tbNorm(c.rot) === tbNorm(f.rot)) || cs.find(c => !c.fixa) || cs[0] || {}).k; }
const tbPresetsDe = (cfg, k) => cfg ? (cfg.filtros || []).filter(f => tbColDoPreset(cfg, f) === k) : [];
function tbFiltrar(cfg, o) {
  o = o || {}; const st = tbEstado(cfg.id), pal = tbNorm(st.busca).split(/\s+/).filter(Boolean);
  let l = (cfg.linhas || []).filter(r => (cfg.filtros || []).every(f => { if (o.semCol && tbColDoPreset(cfg, f) === o.semCol) return true; const v = st.filtros[f.k]; return v == null || v === '' || f.teste(r, v); }));
  (cfg.cols || []).forEach(c => { if (c.k === o.semCol || !tbCfAtivo(st.cf[c.k])) return; l = l.filter(r => tbPassaCol(c, st.cf[c.k], r)); });
  if (!o.semParte) { const pt = tbParte(cfg); if (pt !== '*') l = l.filter(r => cfg.grupos.v(r) === pt); } /* v0.6.92 (ITEM 854): só a parte escolhida */
  if (pal.length) l = l.filter(r => { const t = tbNorm(cfg.busca ? cfg.busca(r) : cfg.cols.map(c => c.v(r)).join(' ')); return pal.every(p => t.indexOf(p) >= 0); });
  if (st.ordem && !o.semOrdem) {
    const c = cfg.cols.find(x => x.k === st.ordem.k);
    if (c) { const s = st.ordem.dir === 'desc' ? -1 : 1; l = l.slice().sort((a, b) => { const x = c.v(a), y = c.v(b); if (typeof x === 'number' && typeof y === 'number') return (x - y) * s; return TXT_COL.compare(String(x == null ? '' : x), String(y == null ? '' : y)) * s; /* v0.6.86 */ }); }
  }
  /* v0.5 (pedido de 09/11 18:25): grupos separados (ex.: Formulários e Regulatórios); a ordem escolhida vale dentro de cada grupo */
  if (cfg.grupos && !o.semOrdem) { const ord = cfg.grupos.ordem.map(x => x[0]), gi = r => { const i = ord.indexOf(cfg.grupos.v(r)); return i < 0 ? ord.length : i; }; l = l.slice().sort((a, b) => gi(a) - gi(b)); }
  return l;
}
function tbOrdenadas(cfg) {
  const o = tbEstado(cfg.id).colOrd; if (!o || !o.length) return cfg.cols.slice();
  return cfg.cols.map((c, i) => [c, i]).sort((a, b) => { const ia = o.indexOf(a[0].k), ib = o.indexOf(b[0].k); return (ia < 0 ? 1000 + a[1] : ia) - (ib < 0 ? 1000 + b[1] : ib); }).map(x => x[0]);
}
const tbVisiveis = cfg => { const st = tbEstado(cfg.id), pt = cfg.grupos ? tbParte(cfg) : '*'; return tbOrdenadas(cfg).filter(c => (c.fixa || st.ocultas.indexOf(c.k) < 0) && (!c.partes || c.partes.indexOf(pt) >= 0)); }; /* v0.6.93: coluna com c.partes só aparece nessas partes */
/* v0.6.15 (Grok D9): "1 impresso", não "1 impressos" — a unidade vai para o singular quando o número é 1 (só a 1ª palavra) */
function tbSing(u) { /* cada palavra até a primeira preposição: "itens ativos" → "item ativo"; "pontos de água" → "ponto de água" */
  const um = w => /ões$/.test(w) ? w.replace(/ões$/, 'ão') : /ãos$/.test(w) ? w.slice(0, -1) : /ais$/.test(w) ? w.replace(/ais$/, 'al') : /éis$/.test(w) ? w.replace(/éis$/, 'el') : /ns$/.test(w) ? w.replace(/ns$/, 'm') : /[rz]es$/.test(w) ? w.slice(0, -2) : w.replace(/s$/, '');
  let para = false; return String(u || '').split(' ').map(w => { if (para || /^(de|da|do|das|dos|d’|d'|em|no|na|com|para|e)$/i.test(w) || /^d[’']/.test(w)) { para = true; return w; } return um(w); }).join(' '); }
const tbUn = (cfg, n) => { const u = cfg.unidade || 'registros'; return n === 1 ? (cfg.unidade1 || tbSing(u)) : u; };
function tbFmt(c, r) {
  if (c.html) return c.html(r);
  const v = c.v(r);
  if (v == null || v === '') return ''; /* célula sem dado fica em branco (pedido de 06/11 17:54) */
  if (c.tipo === 'data') return esc(fmtD(v));
  if (c.tipo === 'num') return esc(typeof v === 'number' ? numBR(v, c.dec) : v);
  return esc(v);
}
const numBR = (n, dec) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec == null ? 3 : dec });
const brl = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* filtro ativo em cada coluna (filtro pronto ou do menu) */
function tbColFiltrada(cfg, k) { const st = tbEstado(cfg.id); return tbCfAtivo(st.cf[k]) || tbPresetsDe(cfg, k).some(f => !tbVazio(st.filtros[f.k])); }
/* v0.6.15.3: lista que só carregou os N registros mais recentes (teto: {n, act, de}); avisa na barra e oferece carregar todos */
/* ITEM 50 (15/11): sem texto de aviso, só o botão, e só quando passou do teto */
const tbTetoHTML = cfg => cfg.teto ? '<button type="button" class="bt lk tb-tetob" data-act="' + esc(cfg.teto.act) + '" title="' + esc('Foram carregadas as ' + cfg.teto.n.toLocaleString('pt-BR') + ' ' + (cfg.teto.de || tbUn(cfg, 2)) + ' mais recentes') + '">Carregar todas</button>' : '';
function tbTemFiltro(cfg) { const st = tbEstado(cfg.id); return !!st.busca || (cfg.cols || []).some(c => tbColFiltrada(cfg, c.k)); }
/* total (v0.4.8, refeito 08/11 15:00): na barra de cima, na linha dos ícones; cada valor fica exatamente acima da sua coluna
   e à esquerda vai "Total · N itens". As posições são medidas na tela (tbAlinhaTot); se não couber, ficam em sequência. */
function tbTotal(cfg, cols, todas, filtrado) {
  const cs = cols.filter(c => c.total); if (!cs.length) return '';
  return '<div class="tb-tots" data-tbtot="' + esc(cfg.id) + '"><span class="tb-tl" title="' + (filtrado ? 'Soma só do que está filtrado · ' : 'Soma de toda a lista · ') + todas.length + ' ' + esc(tbUn(cfg, todas.length)) + '"><b>Total</b></span>' +
    cs.map(c => { const v = typeof c.total === 'function' ? c.total(todas) : todas.reduce((s, r) => s + (Number(c.v(r)) || 0), 0); return '<span class="tb-tv" data-k="' + esc(c.k) + '" title="Total de ' + esc(c.rot) + '"><b>' + esc(c.fmtTotal ? c.fmtTotal(v) : numBR(v, c.dec)) + '</b></span>'; }).join('') + '</div>';
}
/* cada valor fica acima da sua coluna, na largura dela; se o número for maior que a coluna, a caixa cresce para a ESQUERDA (nunca por cima do rótulo "Total") */
function tbAlinhaTot() {
  $$('.tb-tots').forEach(t => {
    const tb = t.closest('.tb'), bar = t.parentElement, br = bar.getBoundingClientRect(), tvs = Array.from(t.querySelectorAll('.tb-tv')), lb = t.querySelector('.tb-tl');
    t.classList.remove('tb-tots-fluxo', 'tb-tots-linha'); t.style.top = ''; bar.style.paddingBottom = ''; t.style.width = br.width + 'px'; lb.style.right = '';
    tvs.forEach(v => { v.style.left = ''; v.style.width = 'auto'; });
    let ok = innerWidth >= 600, min = 1e9, max = 0;
    tvs.forEach(v => { const th = tb.querySelector('thead th[data-tbk="' + v.getAttribute('data-k') + '"]'); if (!th) { ok = false; return; }
      const r = th.getBoundingClientRect(), w = Math.max(r.width, v.offsetWidth), x = r.right - br.left - w; v.style.width = w + 'px'; v.style.left = x + 'px'; min = Math.min(min, x); max = Math.max(max, x + w); });
    if (ok) lb.style.right = (br.width - min + 6) + 'px';
    const esq = Array.from(bar.children).filter(x => x !== t && !x.classList.contains('tb-sp') && x.getBoundingClientRect().width && x.getBoundingClientRect().right <= br.left + min).reduce((m, x) => Math.max(m, x.getBoundingClientRect().right - br.left), 0);
    const dir = Array.from(bar.querySelectorAll('.ic-so')).reduce((m, x) => Math.min(m, x.getBoundingClientRect().left - br.left), br.width);
    /* v0.5.3 (Elias, 10/11: "espaço muito grande entre a tabela e o painel; o total deve estar no mesmo nível dos botões"):
       acabou a linha própria da v0.4.13. Se a coluna do total fica embaixo dos ícones, o total fica na MESMA linha, logo antes deles. */
    if (!ok || min - 6 - lb.offsetWidth < esq + 8 || max > dir - 8) { t.classList.add('tb-tots-fluxo'); t.style.width = ''; tvs.concat(lb).forEach(x => { x.style.left = ''; x.style.right = ''; x.style.width = ''; }); }
  });
}
/* v0.6.15 (pedido do Elias, 14/11: "rolagem só fica para a tabela, com o cabeçalho para cima congelado"): no PC a tabela da tela
   tem altura até o fim da janela e rola por dentro; o cabeçalho dela fica parado (th sticky). No celular a página rola como antes. */
/* v0.6.15 (Elias, 14/11: "a página não rola; só a tabela, do cabeçalho para cima congelado e sem se mexer; a tabela desce até o fundo"):
   no PC, com uma tabela na tela, ela vai até o fim da janela e a página fica travada (html.pag-fixa). Se o que fica acima
   da tabela for alto demais (sobram menos de 240 px), a página rola como antes e a tabela tem no máximo a altura da janela. */
function tbAltura() {
  /* v0.6.89 (Elias, 07/12: congelamento em dois níveis, ITENS 821 a 827): a página rola inteira e a tabela não rola mais por dentro; o topo
     fica parado (cabpad.js) e o título das colunas fica preso logo abaixo dele. Aqui só se desfaz a altura antiga. */
  document.documentElement.classList.remove('pag-fixa');
  $$('.cs-ct .tb-w').filter(w => !w.closest('.gv')).forEach(w => { if (w.style.height) w.style.height = ''; if (w.style.maxHeight) w.style.maxHeight = ''; });
}
/* v0.6.15: com uma tabela só na tela, o total/resumo vira pílula no cabeçalho e (no PC) as ferramentas sobem para a linha das abas */
function tbSobe() {
  const tbs = $$('.cs-ct .tb').filter(t => !t.closest('.gv')); if (tbs.length !== 1) return;
  const tb = tbs[0], bar = tb.querySelector('.tb-bar'); if (!bar) return;
  let res = {}; try { res = JSON.parse(tb.getAttribute('data-res') || '{}'); } catch (e) { res = {}; }
  const pht = $('.cs-ct .cs-pht');
  if (pht && !tb.classList.contains('tb-carr')) { /* carregando: sem total (ainda não há número de verdade) */
    let meta = pht.querySelector('.cs-meta'); if (!meta) { meta = document.createElement('div'); meta.className = 'cs-meta'; pht.appendChild(meta); }
    (res.tot || []).forEach(t => {
      const ja = Array.from(meta.children).find(x => !x.classList.contains('tb-tp') && x.textContent.indexOf(t.geral) >= 0);
      if (ja) { ja.classList.add('tb-tp'); if (res.fl) { ja.textContent = t.val + ' · total filtrado'; ja.classList.add('fl'); } }
      else meta.insertAdjacentHTML('beforeend', '<span class="cs-pl tb-tp' + (res.fl ? ' fl' : '') + '" title="' + esc(t.rot) + '">' + esc(t.val) + (res.fl ? ' · total filtrado' : ' no total') + '</span>');
    });
    if (res.rod) meta.insertAdjacentHTML('beforeend', '<span class="cs-pl tb-tp">' + res.rod + '</span>');
  }
  const tots = bar.querySelector('.tb-tots'); if (tots) tots.remove();
  const abas = $('.cs-ct .cs-abas');
  if (abas && innerWidth >= 900) { const w = document.createElement('div'); w.className = 'cs-abas-l'; abas.parentNode.insertBefore(w, abas); w.appendChild(abas); bar.classList.add('tb-bar-sobe'); w.appendChild(bar); if (TB_RO) TB_RO.observe(w); }
  tbAperta();
}
/* gaveta aberta ou janela estreita: se as abas não cabem, a contagem ("6 itens") sai da linha para as abas caberem */
/* v0.6.78 (visto na v0.6.74): no PC, abrir a gaveta estreita a tela sem mudar o tamanho da janela, e a conta acima só rodava ao
   montar a tabela ou ao mudar a janela: a aba "Cadastros" ficava cortada. Agora a linha das abas é vigiada: mudou a largura, confere. */
const TB_RO = typeof ResizeObserver === 'function' ? (() => { const larg = new WeakMap(); let q = 0; return new ResizeObserver(l => { if (!l.some(e => { const w = Math.round(e.contentRect.width), m = larg.get(e.target) !== w; larg.set(e.target, w); return m; })) return; cancelAnimationFrame(q); q = requestAnimationFrame(tbAperta); }); })() : null;
function tbAperta() { $$('.cs-abas-l').forEach(w => { w.classList.remove('aperta', 'desce'); const a = w.querySelector('.cs-abas'), nao = () => a && a.scrollWidth > a.clientWidth + 1;
  if (nao()) w.classList.add('aperta'); if (nao()) w.classList.add('desce'); }); } /* ainda não cabe: os ícones descem para baixo das abas (todas as abas à vista) */
/* mais linhas carregam sozinhas quando o fim da tabela aparece (no lugar do "Mostrar mais") */
let tbFimObs = null;
function tbFimVigia() {
  if (tbFimObs) tbFimObs.forEach(o => o.disconnect()); tbFimObs = []; if (typeof IntersectionObserver !== 'function') return;
  const chega = (es, o) => es.forEach(e => { if (!e.isIntersecting) return; const id = e.target.getAttribute('data-tb'), st = tbEstado(id); o.unobserve(e.target); st.limite += 100; render(); });
  /* a tabela que rola por dentro é a "janela" do vigia (funciona também dentro de um quadro); senão, a página */
  $$('.tb-fim').forEach(x => { const w = x.closest('.tb-w'), raiz = w && (w.style.height || w.style.maxHeight) ? w : null, o = new IntersectionObserver(es => chega(es, o), { root: raiz, rootMargin: '0px 0px 200px 0px' }); o.observe(x); tbFimObs.push(o); });
}
addEventListener('resize', () => { tbAlinhaTot(); tbAperta(); tbAltura(); }); addEventListener('scroll', e => { if (e.target && e.target.classList && e.target.classList.contains('tb-w')) tbAlinhaTot(); }, true);
function tbMarcas(cfg, c) {
  const st = tbEstado(cfg.id), o = st.ordem && st.ordem.k === c.k ? st.ordem.dir : '', f = tbColFiltrada(cfg, c.k), t = !!st.trava[c.k];
  return (f ? '<i class="tb-mf" title="Filtrada">' + ic('filtro') + '</i>' : '') + (o ? '<i class="tb-mo" title="' + (o === 'asc' ? 'Crescente' : 'Decrescente') + '">' + ic(o === 'asc' ? 'ordAsc' : 'ordDesc') + '</i>' : '') + (t ? '<i class="tb-mt" title="Travada">' + ic('cadeado') + '</i>' : '');
}
function tbHTML(cfg) {
  TB[cfg.id] = cfg; const st = tbEstado(cfg.id), cols = tbVisiveis(cfg), todas = tbFiltrar(cfg), l = todas.slice(0, st.limite), fl = tbTemFiltro(cfg);
  const chave = cfg.chave || (r => r.id), mn = S.tbMenu && S.tbMenu.id === cfg.id && S.tbMenu.h === location.hash ? S.tbMenu.k : null;
  /* v0.6.15 (Elias, 14/11): o total e o resumo do rodapé sobem para as pílulas do cabeçalho da tela (tbSobe); "total filtrado" quando há filtro */
  const totC = tbVisiveis(cfg).filter(c => c.total), fmtT = (c, rs) => { const v = typeof c.total === 'function' ? c.total(rs) : rs.reduce((s, r) => s + (Number(c.v(r)) || 0), 0); return c.fmtTotal ? c.fmtTotal(v) : numBR(v, c.dec); };
  const base = tbBase(cfg), pt = tbParte(cfg); /* v0.6.92: com partes, a conta é da parte escolhida (trocar de parte não é filtro) */
  const res = { fl: fl && todas.length !== base.length, tot: totC.map(c => ({ rot: c.rot, geral: fmtT(c, cfg.linhas || []), val: fmtT(c, todas) })), rod: cfg.rodape ? cfg.rodape(todas) : '' };
  let h = '<div class="tb" data-tb="' + esc(cfg.id) + '"' + (tbPdTem(cfg) ? ' data-tbpd="' + esc(cfg.id) + '" data-tbpt="' + esc(pt) + '"' : '') + ' data-res="' + esc(JSON.stringify(res)) + '"><div class="tb-bar">' +
    (cfg.aEsquerda ? cfg.aEsquerda(todas) : '<span class="tb-cont">' + todas.length + (todas.length !== base.length ? ' de ' + base.length : '') +  ' ' + esc(tbUn(cfg, base.length)) + '</span>') + tbTetoHTML(cfg) + '<span class="tb-sp"></span>' + tbTotal(cfg, cols, todas, fl) + (cfg.antesIcones || '') +
    '<button type="button" class="bt ic-so" data-act="tb-cols" data-tb="' + esc(cfg.id) + '" title="Escolher colunas" aria-label="Escolher colunas">' + ic('colunas') + '</button>' +
    '<button type="button" class="bt ic-so" data-act="tb-xlsx" data-tb="' + esc(cfg.id) + '" title="Baixar planilha (.xlsx)" aria-label="Baixar planilha (.xlsx)">' + ic('planilha') + '</button>' +
    '<button type="button" class="bt ic-so" data-act="tb-imp" data-tb="' + esc(cfg.id) + '" title="Imprimir" aria-label="Imprimir">' + ic('impressora') + '</button></div>';
  if (st.colsAberto) h += '<div class="tb-painel tb-colsp"><span class="tb-pt">Colunas que aparecem</span>' + tbOrdenadas(cfg).filter(c => !c.fixa).map(c => '<label class="tb-ck"><input type="checkbox" data-tbcol="' + esc(cfg.id) + '" value="' + esc(c.k) + '"' + (st.ocultas.indexOf(c.k) < 0 ? ' checked' : '') + '>' + esc(c.rot) + '</label>').join('') + (st.colOrd.length ? '<button type="button" class="bt lk" data-act="tb-ordpad" data-tb="' + esc(cfg.id) + '">Voltar à ordem original das colunas</button>' : '') + '</div>';
  const lw = {}; cols.forEach(c => { const w = tbLarg(cfg.id, c.k); if (w) lw[c.k] = w; }); /* v0.6.88 (ITEM 795): largura escolhida pela pessoa, guardada no aparelho */
  h += '<div class="tb-w"><table class="tb-t"><thead><tr class="tb-cab">' + cols.map(c => {
    const o = st.ordem && st.ordem.k === c.k ? st.ordem.dir : '', mk = tbMarcas(cfg, c), ab = mn === c.k;
    return '<th class="' + (c.tipo === 'num' ? 'n ' : '') + (mk ? 'tb-at ' : '') + (ab ? 'tb-ab' : '') + (lw[c.k] ? ' tb-cl' : '') + '" data-tbk="' + esc(c.k) + '"' + tbLargSt(lw[c.k]) + (o ? ' aria-sort="' + (o === 'asc' ? 'ascending' : 'descending') + '"' : '') + '><div class="tb-thi">' +
      '<button type="button" class="tb-thr" data-act="tb-menu" data-tb="' + esc(cfg.id) + '" data-k="' + esc(c.k) + '" title="Opções da coluna · arraste para mudar de lugar">' + esc(c.rot) + '</button>' +
      '<button type="button" class="tb-hm' + (mk ? ' on' : '') + '" data-act="tb-menu" data-tb="' + esc(cfg.id) + '" data-k="' + esc(c.k) + '" aria-haspopup="dialog" aria-expanded="' + ab + '" aria-label="Opções da coluna ' + esc(c.rot) + '">' + (mk || '') + '<i class="tb-hv">' + ic('abre') + '</i></button></div><span class="tb-rz" data-tb="' + esc(cfg.id) + '" data-k="' + esc(c.k) + '" title="Arraste para mudar a largura · dois cliques: do tamanho do maior texto" aria-hidden="true"></span></th>';
  }).join('') + '</tr></thead><tbody>';
  const carr = !l.length && !(cfg.linhas || []).length && S._carga > 0; /* v0.6.15 (ITEM 16): ainda carregando, não "Nada encontrado." */
  if (carr) h = h.replace('<div class="tb" ', '<div class="tb tb-carr" ').replace(/<span class="tb-cont">[^<]*<\/span>/, '<span class="tb-cont">Carregando…</span>') + tbEsqueleto(cols);
  else if (!l.length) h += '<tr><td colspan="' + cols.length + '" class="tb-vz">' + esc(pt !== '*' && !base.length ? 'Nada em ' + tbPdNome(cfg, pt) + '.' : cfg.vazio || 'Nada encontrado.') + '</td></tr>';
  /* v0.6.15 (Grok D4): coluna de texto com algum valor comprido (mais de 60 letras) corta com "…" */
  const lg = {}; cols.forEach(c => { if (!c.html && c.tipo !== 'num' && l.slice(0, 300).some(r => { const v = c.v(r); return typeof v === 'string' && v.length > 60; })) lg[c.k] = 1; });
  if (l.length) h += l.map((r, n) => { const id = chave(r); return tbGrupoLinha(cfg, todas, l, n, cols.length) + '<tr' + (cfg.aoClicar ? ' data-act="tb-lin" data-tb="' + esc(cfg.id) + '" data-id="' + esc(id) + '" tabindex="0"' : '') + (cfg.selecionado === id ? ' class="sel"' : '') + '>' + cols.map(c => '<td class="' + (c.tipo === 'num' ? 'n' : '') + (c.cls ? ' ' + c.cls : '') + (c.longo || lg[c.k] ? ' tb-lg' : '') + (lw[c.k] ? ' tb-cl' : '') + '"' + tbLargSt(lw[c.k]) + (c.titulo ? ' title="' + esc(c.titulo(r)) + '"' : c.longo || lg[c.k] ? ' title="' + esc(String(c.v(r) || '')) + '"' : '') + '>' + tbFmt(c, r) + '</td>').join('') + '</tr>'; }).join('');
  h += '</tbody></table>' + (todas.length > l.length ? '<div class="tb-fim" data-tb="' + esc(cfg.id) + '" aria-hidden="true">Carregando mais…</div>' : '') + '</div>';
  h += '<div class="tb-pe" hidden><span>' + (carr ? 'Carregando…' : 'Mostrando <b>' + l.length + '</b> de ' + todas.length) + '</span>' + (cfg.rodape ? '<span>' + cfg.rodape(todas) + '</span>' : '') + (todas.length > l.length ? '<button type="button" class="bt" data-act="tb-mais" data-tb="' + esc(cfg.id) + '">Mostrar mais ' + Math.min(100, todas.length - l.length) + '</button>' : '') + '</div>';
  requestAnimationFrame(() => { tbAlinhaTot(); tbAltura(); });
  if (mn) { const ch = cfg.id + '|' + mn, fica = S._tbMnVisto === ch; /* v0.6.35: redesenho com o menu aberto (marcar um item): o menu fica parado, sem entrar de novo */
    h += (innerWidth < 600 ? '<div class="tb-mn-fundo' + (fica ? ' tb-mn-fica' : '') + '" data-act="tb-mn-x"></div>' : '') + tbMenuHTML(cfg, mn).replace('<div class="tb-mn"', '<div class="tb-mn' + (fica ? ' tb-mn-fica' + (S._tbMnFolha ? ' tb-mn-folha' : '') + (S._tbMnCima ? ' tb-mn-cima' : '') + '" style="' + esc(S._tbMnSt || '') : '') + '"');
    requestAnimationFrame(() => { tbPosMenu(); tbMnRestaura(); S._tbMnVisto = ch; }); }
  return h + '</div>';
}
function tbEsqueleto(cols) { const w = [62, 78, 54, 70, 46, 66, 58, 74]; let h = ''; for (let i = 0; i < 6; i++) h += '<tr class="tb-esq" aria-hidden="true">' + cols.map((c, j) => '<td' + (c.tipo === 'num' ? ' class="n"' : '') + '><i style="width:' + w[(i + j) % w.length] + '%"></i></td>').join('') + '</tr>'; return h; }
/* cabeçalho do grupo (v0.5): aparece antes da primeira linha de cada grupo, com o nome e quantos há nele */
function tbGrupoLinha(cfg, todas, l, n, ncol) {
  const g = cfg.grupos; if (!g || tbParte(cfg) !== '*') return ''; /* v0.6.92: numa parte só, sem a faixa do nome (o nome está na aba) */
  const k = g.v(l[n]); if (n > 0 && g.v(l[n - 1]) === k) return '';
  const par = g.ordem.find(x => x[0] === k), rot = par ? par[1] : ''; if (!rot) return '';
  return '<tr class="tb-gr"><td colspan="' + ncol + '"><b>' + esc(rot) + '</b><span>' + todas.filter(r => g.v(r) === k).length + '</span></td></tr>';
}
/* v0.6.93 (ITEM 865): uma linha do ícone de informação com nome e número dados pela tela (zero aparece como zero) */
const metaN = (rot, n, c) => '<span class="' + esc(c || '') + '" data-rot="' + esc(rot) + '" data-val="' + esc(n) + '">' + esc(n) + ' ' + esc(String(rot).toLowerCase()) + '</span>';
/* ---------- v0.6.92 · uma parte por vez (ITENS 854 a 862, aprovados pelo Elias em 07/12) ----------
   Tabela com partes (cfg.grupos: Formulários/Regulatórios/Desativados…) mostra só a parte escolhida. A aba aberta mostra o nome da parte
   com a setinha; tocar nela abre a lista das partes (número, bolinha vermelha onde cfg.grupos.alerta acusa algo, visto na escolhida) e,
   no fim, "Todos", que mostra a tabela como antes, com as faixas das partes. Esc, o voltar do celular e tocar fora fecham só a lista.
   A escolha fica guardada NESTE APARELHO (cw-tbparte-<id>, como a largura das colunas); nada vai para o Firebase.
   Sem escolha guardada (ou a parte não existe mais), abre na primeira parte que tem algo. */
const tbPdTem = cfg => !!(cfg && cfg.grupos && cfg.grupos.ordem && cfg.grupos.ordem.length > 1);
function tbPdNome(cfg, k) { if (k === '*') return 'Todos'; const g = cfg.grupos, p = g.ordem.find(x => x[0] === k); return (g.nomes && g.nomes[k]) || (p && p[1]) || ''; }
function tbParte(cfg) {
  if (!tbPdTem(cfg)) return '*';
  const st = tbEstado(cfg.id), g = cfg.grupos, ks = g.ordem.map(x => x[0]);
  if ((st.parte === '*' && !g.semTodos) || (st.parte != null && ks.indexOf(st.parte) >= 0)) return st.parte;
  const l = cfg.linhas || [], k = ks.find(x => l.some(r => g.v(r) === x)); return k != null ? k : ks[0];
}
function tbBase(cfg) { const l = cfg.linhas || [], pt = tbParte(cfg); return pt === '*' ? l : l.filter(r => cfg.grupos.v(r) === pt); }
/* mostrar uma parte sem guardar a escolha (ex.: "ver os treinamentos de uma pessoa" procura em todas) */
function tbPdMostra(id, k) { const st = tbEstado(id); st.parte = k; st.limite = 100; }
function tbPdEscolhe(id, k) { const st = tbEstado(id); st.parte = k; st.limite = 100; try { Store.set('cw-tbparte-' + id, JSON.stringify(k)); } catch {} render(); }
function tbPdLista(cfg) {
  const g = cfg.grupos, at = tbParte(cfg), l = g.semN ? [] : tbFiltrar(cfg, { semParte: true, semOrdem: true }); /* v0.6.99: semN e semTodos = partes de uma tela que não é uma tabela só (Relatórios › Monitoramento) */
  const li = (k, n, bl) => '<li role="option" data-act="dd-v" data-v="' + esc(k) + '" aria-selected="' + (k === at) + '" tabindex="0"' + (k === '*' ? ' class="tb-pd-tod"' : '') + '>' +
    '<span class="tb-pd-t">' + esc(tbPdNome(cfg, k)) + '</span>' + (bl ? '<i class="tb-pd-bl" title="' + esc(g.alertaNome || 'Tem vencido') + '"></i>' : '') + (g.semN ? '' : '<span class="tb-pd-n num">' + n + '</span>') + (k === at ? ic('ok') : '<i class="tb-pd-vz"></i>') + '</li>';
  return g.ordem.filter(x => tbPdNome(cfg, x[0])).map(x => { const rs = l.filter(r => g.v(r) === x[0]); return li(x[0], rs.length, !!g.alerta && rs.some(g.alerta)); }).join('') + (g.semTodos ? '' : li('*', l.length, false));
}
/* quem abre a lista: a aba aberta da tela; sem abas, um botão no começo da barra da tabela */
const tbPdAlvo = () => $('[data-act="tb-parte"]');
function tbPdAba() {
  const tbs = $$('.cs-ct .tb[data-tbpd], .cs-ct .tb-pdm[data-tbpd]').filter(t => !t.closest('.gv')); /* v0.6.99: tb-pdm = marca das partes de uma tela (Relatórios › Monitoramento) */
  if (tbs.length !== 1) { if (S._tbPdAb) ddFecha(); return; }
  const id = tbs[0].getAttribute('data-tbpd'), cfg = TB[id]; if (!cfg) return;
  const nome = tbPdNome(cfg, tbParte(cfg)), aberta = S._tbPdAb === id;
  let a = $('.cs-ct .cs-abas a.on[aria-current="page"]');
  if (a) { if (!a.hasAttribute('data-tbpa')) a.setAttribute('data-tbpa', (a.firstChild && a.firstChild.nodeType === 3 ? a.firstChild.nodeValue : a.textContent).trim()); a.setAttribute('aria-label', a.getAttribute('data-tbpa') + ', parte ' + nome); }
  else { const bar = tbs[0].querySelector('.tb-bar'); if (!bar) return; a = document.createElement('button'); a.type = 'button'; a.className = 'bt tb-pdb'; a.setAttribute('aria-label', 'Parte ' + nome); bar.insertBefore(a, bar.firstChild); }
  a.setAttribute('data-act', 'tb-parte'); a.setAttribute('data-tb', id); a.setAttribute('aria-haspopup', 'listbox'); a.setAttribute('aria-expanded', String(aberta)); a.setAttribute('title', 'Trocar de parte');
  const ct = a.querySelector('.mo-ct'); a.classList.toggle('tb-pd-ab', aberta); a.innerHTML = esc(nome) + ic('seta', 'tb-ps') + (ct ? ct.outerHTML : '');
  if (aberta) tbPdDesenha(cfg, true); else if (S._tbPdAb) ddFecha();
}
function tbPdDesenha(cfg, fica) {
  let d = $('.tb-pdd'); if (!d) { d = document.createElement('div'); d.className = 'dd tb-pdd'; document.body.appendChild(d); }
  d.setAttribute('data-dd', 'tbp:' + cfg.id);
  d.innerHTML = '<ul class="dd-l' + (fica ? ' tb-pd-fica' : '') + '" role="listbox" aria-label="Partes de ' + esc(cfg.titulo || '') + '">' + tbPdLista(cfg) + '</ul>';
  tbPdPos(); requestAnimationFrame(tbPdPos); /* as abas ainda mudam de lugar depois do desenho (tbSobe, cabeçalho preso) */
}
function tbPdPos() {
  const d = $('.tb-pdd'), a = tbPdAlvo(); if (!d || !a) return;
  const r = a.getBoundingClientRect(), w = d.offsetWidth || 220;
  d.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - w - 8))) + 'px'; d.style.top = Math.round(r.bottom + 4) + 'px';
}
function tbPdAbre(id) {
  const cfg = TB[id], a = tbPdAlvo(); if (!cfg || !a) return;
  S._tbPdAb = id; tbPdDesenha(cfg, false); a.setAttribute('aria-expanded', 'true'); a.classList.add('tb-pd-ab');
  S._tbPdCam = true; csCamadaAbre('tbparte', () => { S._tbPdCam = false; ddFecha(); }); /* o voltar do celular fecha só a lista */
  const s = $('.tb-pdd li[aria-selected="true"]') || $('.tb-pdd li'); if (s) s.focus({ preventScroll: true });
}
/* chamada pela ddFecha (Esc, tocar fora, escolher): some a lista e devolve o histórico */
function tbPdFechou() {
  if (!S._tbPdAb) return; S._tbPdAb = null;
  $$('.tb-pdd').forEach(x => x.remove()); $$('[data-act="tb-parte"]').forEach(a => { a.setAttribute('aria-expanded', 'false'); a.classList.remove('tb-pd-ab'); });
  if (S._tbPdCam) { S._tbPdCam = false; csCamadaSaiu('tbparte'); }
}
/* tocar fora só fecha a lista (o toque não abre a linha nem troca de tela: fecha uma camada) */
document.addEventListener('click', e => {
  if (!S._tbPdAb || !e.target.closest) return;
  if (e.target.closest('.tb-pdd') || e.target.closest('[data-act="tb-parte"]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); ddFecha();
}, true);
addEventListener('scroll', () => { if (S._tbPdAb) tbPdPos(); }, { passive: true, capture: true });
addEventListener('resize', () => { if (S._tbPdAb) tbPdPos(); });
addEventListener('hashchange', () => { if (S._tbPdAb) { S._tbPdCam = false; S.camadas = S.camadas.filter(c => c.nome !== 'tbparte'); ddFecha(); } });
/* ---------- menu da coluna ---------- */
function tbValores(cfg, c) {
  const m = new Map(); tbFiltrar(cfg, { semCol: c.k, semOrdem: true }).forEach(r => { const lab = tbRot(c, r), x = m.get(lab); if (x) x.n++; else m.set(lab, { lab: lab, v: c.v(r), n: 1 }); });
  return Array.from(m.values()).sort((a, b) => a.lab === '' ? 1 : b.lab === '' ? -1 : typeof a.v === 'number' && typeof b.v === 'number' ? a.v - b.v : c.tipo === 'data' ? String(a.v).localeCompare(String(b.v)) : a.lab.localeCompare(b.lab, 'pt-BR', { numeric: true }));
}
function tbMenuHTML(cfg, k) {
  const st = tbEstado(cfg.id), c = cfg.cols.find(x => x.k === k); if (!c) return '';
  const f = st.cf[k] || {}, tr = !!st.trava[k], dis = tr ? ' disabled' : '', o = st.ordem && st.ordem.k === k ? st.ordem.dir : '', id = esc(cfg.id);
  const nomes = c.tipo === 'num' ? ['Menor para o maior', 'Maior para o menor'] : c.tipo === 'data' ? ['Mais antiga primeiro', 'Mais recente primeiro'] : ['De A a Z', 'De Z a A'];
  const vals = tbValores(cfg, c), bq = tbNorm(f.txt).trim(), vis = bq ? vals.filter(x => tbAcha(x.lab, f.txt)) : vals, sel = f.sel;
  const pos = tbVisiveis(cfg).findIndex(x => x.k === k), nv = tbVisiveis(cfg).length;
  const lin = (act, ico, txt, on, extra) => '<button type="button" class="tb-mn-o' + (on ? ' on' : '') + '" data-act="' + act + '" data-tb="' + id + '" data-k="' + esc(k) + '"' + (extra || '') + dis + '>' + ic(ico) + '<span>' + txt + '</span>' + (on ? '<i>' + ic('ok') + '</i>' : '') + '</button>';
  let h = '<div class="tb-mn" data-tbmn="' + id + '" data-k="' + esc(k) + '" role="dialog" aria-label="Coluna ' + esc(c.rot) + '">' +
    '<i class="tb-mn-pt"></i><div class="tb-mn-cab"><div class="tb-mn-t"><b>' + esc(c.rot) + '</b><small>' + vals.reduce((q, x) => q + x.n, 0) + ' ' + esc(tbUn(cfg, vals.reduce((q, x) => q + x.n, 0))) + ' · ' + vals.length + (vals.length === 1 ? ' valor' : ' valores') + '</small></div>' +
    '<button type="button" class="tb-mn-tr' + (tr ? ' on' : '') + '" data-act="tb-trava" data-tb="' + id + '" data-k="' + esc(k) + '" aria-pressed="' + tr + '" title="' + (tr ? 'Destravar: volta a poder mudar' : 'Travar: a ordem e o filtro desta coluna ficam assim, mesmo ao sair do app, até você destravar') + '">' + ic('cadeado') + '<span>' + (tr ? 'Travada' : 'Travar') + '</span></button></div>' +
    (tr ? '<p class="tb-mn-av">' + ic('cadeado') + 'Travada. Destrave para mudar a ordem ou o filtro.</p>' : '') +
    '<div class="tb-mn-corpo"><div class="tb-mn-g tb-mn-ord"><div class="tb-mn-hh"><span class="tb-mn-h">Ordenar</span><button type="button" class="bt lk tb-mn-lp" data-act="tb-mnlimpa" data-tb="' + id + '" data-k="' + esc(k) + '"' + (tbColFiltrada(cfg, k) && !tr ? '' : ' disabled') + '>Limpar esta coluna</button></div>' + '<button type="button" class="tb-mn-o tb-mn-ci' + (o ? ' on' : '') + '" data-act="tb-ociclo" data-tb="' + id + '" data-k="' + esc(k) + '"' + dis + ' title="Cada toque troca: ordem padrão, ' + nomes[0].toLowerCase() + ', ' + nomes[1].toLowerCase() + '">' + ic(o === 'asc' ? 'ordAsc' : o === 'desc' ? 'ordDesc' : 'ordPad') + '<span>' + (o === 'asc' ? nomes[0] : o === 'desc' ? nomes[1] : 'Ordem padrão') + '</span><em>' + (o === 'asc' ? 'toque: inverte' : o === 'desc' ? 'toque: volta ao padrão' : 'toque: ordena') + '</em></button></div>';
  const pre = tbPresetsDe(cfg, k);
  if (pre.length) h += '<div class="tb-mn-g"><span class="tb-mn-h">Filtros prontos</span>' + pre.map(p => '<div class="tb-mn-pre' + (tr ? ' tb-mn-off' : '') + '">' + (pre.length > 1 || p.rot !== c.rot ? '<small>' + esc(p.rot) + '</small>' : '') + ddHTML('tbf:' + cfg.id + ':' + p.k, st.filtros[p.k] == null ? '' : st.filtros[p.k], [['', 'Todos']].concat(p.opcoes)) + '</div>').join('') + '</div>';
  h += '<div class="tb-mn-g tb-mn-fg"><span class="tb-mn-h">Filtrar</span><label class="tb-mn-bs">' + ic('lupa') + '<input type="search" data-tbmnbusca="' + id + '" data-k="' + esc(k) + '" value="' + esc(f.txt || '') + '" placeholder="Buscar em ' + esc(c.rot) + '" aria-label="Buscar em ' + esc(c.rot) + '"' + dis + '></label>';
  if (c.tipo === 'num') h += '<div class="tb-mn-nr"><label><small>De</small><input type="number" inputmode="decimal" data-tbmnmin="' + id + '" data-k="' + esc(k) + '" value="' + esc(f.min == null ? '' : f.min) + '" placeholder="mínimo"' + dis + '></label><label><small>Até</small><input type="number" inputmode="decimal" data-tbmnmax="' + id + '" data-k="' + esc(k) + '" value="' + esc(f.max == null ? '' : f.max) + '" placeholder="máximo"' + dis + '></label></div>';
  /* buscando sem nada escolhido: a lista vem desmarcada para escolher (busca "isopor 5l", marca; busca "ph10", marca…) */
  const chk = x => sel ? sel.indexOf(x.lab) >= 0 : !bq;
  const todosMarc = vis.length && vis.every(chk), algum = vis.some(chk);
  h += '<div class="tb-mn-l">' + (vis.length ? '<label class="tb-mn-li tb-mn-all"><input type="checkbox" data-tbmnall="' + id + '" data-k="' + esc(k) + '"' + (todosMarc ? ' checked' : '') + (!todosMarc && algum ? ' data-meio="1"' : '') + dis + '><span>' + (bq ? 'Marcar os encontrados' : 'Marcar todos') + '</span><em>' + vis.reduce((s, x) => s + x.n, 0) + '</em></label>' : '') +
    vis.slice(0, 400).map(x => '<label class="tb-mn-li"><input type="checkbox" data-tbmnv="' + id + '" data-k="' + esc(k) + '" value="' + esc(x.lab) + '"' + (chk(x) ? ' checked' : '') + dis + '><span' + (x.lab === '' ? ' class="tb-mn-vz"' : '') + '>' + esc(x.lab === '' ? '(em branco)' : x.lab) + '</span><em>' + x.n + '</em></label>').join('') +
    (!vis.length ? '<p class="tb-mn-nd">Nada com “' + esc(f.txt || '') + '”.</p>' : '') + '</div></div></div>';
  return h;
}
/* a rolagem da lista do menu é guardada quando o usuário rola e devolvida só depois de redesenhar (antes, cada rolagem a devolvia ao ponto antigo e a lista "travava") */
function tbMnRestaura() { const m = document.querySelector('.tb-mn'); if (!m) return; const l = m.querySelector('.tb-mn-l'), cp = m.querySelector('.tb-mn-corpo'); if (cp && S._tbMnCorpo) cp.scrollTop = S._tbMnCorpo; if (l && S._tbMnScroll) l.scrollTop = S._tbMnScroll; }
function tbRolador(el) { for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) { const o = getComputedStyle(e).overflowY; if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight) return e; } return document.scrollingElement || document.documentElement; }
/* o menu nasce embaixo da própria coluna, com a pontinha apontando para ela; se faltar espaço embaixo, a página sobe um pouco (pedido de 08/11 15:00) */
function tbPosMenu() {
  const m = document.querySelector('.tb-mn'); if (!m) return;
  const meio = m.querySelector('[data-meio]'); if (meio) meio.indeterminate = true;
  const th = document.querySelector('.tb[data-tb="' + m.getAttribute('data-tbmn') + '"] th[data-tbk="' + m.getAttribute('data-k') + '"]');
  if (!th || innerWidth < 600) { m.classList.add('tb-mn-folha'); tbMnGuarda(m); return; }
  m.classList.remove('tb-mn-folha'); m.style.maxHeight = '';
  let r = hpRectTh(th); const w = m.offsetWidth, hh = Math.min(m.scrollHeight, 640);
  const falta = r.bottom + 10 + hh - (innerHeight - 8);
  if (falta > 0 && !S._tbMnRolou) { S._tbMnRolou = true; const sob = Math.min(falta, Math.max(0, r.top - 72)); if (sob > 0) { tbRolador(th).scrollBy(0, sob); r = hpRectTh(th); } }
  let x = r.left /* v0.6.94: a coluna de número também começa na esquerda */; x = Math.max(8, Math.min(x, innerWidth - w - 8));
  const baixo = innerHeight - r.bottom - 18, cima = r.top - 72, sobe = hh > baixo && cima > baixo;
  m.classList.toggle('tb-mn-cima', sobe);
  const alt = Math.min(hh, sobe ? cima : baixo), y = sobe ? r.top - 8 - alt : r.bottom + 8;
  m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.maxHeight = Math.max(200, alt) + 'px';
  m.style.setProperty('--tb-pt', Math.max(14, Math.min(w - 14, r.left + Math.min(r.width, 160) / 2 - x)) + 'px');
  tbMnGuarda(m);
}
/* guarda onde o menu está, para o próximo desenho já nascer no mesmo lugar */
function tbMnGuarda(m) { S._tbMnSt = m.getAttribute('style') || ''; S._tbMnFolha = m.classList.contains('tb-mn-folha'); S._tbMnCima = m.classList.contains('tb-mn-cima'); }
addEventListener('resize', tbPosMenu); addEventListener('scroll', e => {
  if (!S.tbMenu) return; const t = e.target;
  if (t && t.classList && t.closest && t.closest('.tb-mn')) { if (t.classList.contains('tb-mn-l')) S._tbMnScroll = t.scrollTop; else if (t.classList.contains('tb-mn-corpo')) S._tbMnCorpo = t.scrollTop; return; }
  tbPosMenu();
}, true);
function tbMenuAbre(id, k) {
  if (S.tbMenu && S.tbMenu.id === id && S.tbMenu.k === k) { tbMenuFecha(); return; }
  const ja = !!S.tbMenu; if (ja) tbMnAoFechar(); S.tbMenu = { id: id, k: k, h: location.hash }; S._tbMnVisto = ''; S._tbMnScroll = 0; S._tbMnCorpo = 0; S._tbMnRolou = false;
  /* no celular o menu é uma folha com camada do "voltar"; no computador não usa o histórico (era ele que engolia o 1º toque ao trocar de aba) */
  if (!ja && innerWidth < 600) { S._tbMnCam = true; csCamadaAbre('tbmn', () => { S._tbMnCam = false; tbMnAoFechar(); S.tbMenu = null; render(); tbMnRepassa(); }); }
  render(); setTimeout(() => { const i = document.querySelector('.tb-mn [data-tbmnbusca]'); if (i && innerWidth >= 600 && !i.disabled) i.focus(); }, 30);
}
/* v0.5.1 (Grok v0.4.11 A2): no celular, tocar no fundo escuro fecha a folha e o mesmo toque segue para o botão ou a aba que estava embaixo
   (linha da tabela não: só fecha, como no computador). Só botões e abas do conteúdo da página: a barra de cima (busca, tema, sino),
   o menu de baixo e campos de digitar não recebem o toque (tocar ali só fecha a folha, sem abrir teclado nem busca por engano) */
const TB_REPASSA = 'button, a[href], [role="tab"], [data-act]';
function tbMnAlvo(x, y) { const el = document.elementFromPoint(x, y), b = el && el.closest && el.closest(TB_REPASSA); if (!b || !b.closest('.cs-ct') || b.closest('tr[data-act="tb-lin"]') || b.closest('.tb-mn') || b.classList.contains('tb-mn-fundo') || b.disabled) return null; return b; }
function tbMnRepassa() { const p = S._tbMnPt; S._tbMnPt = null; if (!p) return; requestAnimationFrame(() => { const b = tbMnAlvo(p.x, p.y); if (b) b.click(); }); }
function tbMnAoFechar() {
  const m = S.tbMenu; S._tbMnVisto = ''; if (!m) return; const st = tbEstado(m.id), f = st.cf[m.k];
  if (f && f.txt && (f.sel || !f.txt.trim())) { f.txt = ''; tbSalvaTrava(m.id); }
}
function tbMenuFecha() { if (!S.tbMenu) return; if (S._tbMnCam && S.camadas.length && S.camadas[S.camadas.length - 1].nome === 'tbmn') csVolta(); else { tbMnAoFechar(); S.tbMenu = null; S._tbMnCam = false; render(); } }
/* toque fora (computador): some com o menu sem redesenhar a tela nem mexer no histórico; o toque segue para o que foi tocado */
function tbMenuFechaSolto() { const m = document.querySelector('.tb-mn'); if (m) m.remove(); $$('th.tb-ab').forEach(x => x.classList.remove('tb-ab')); $$('.tb-hm[aria-expanded="true"]').forEach(x => x.setAttribute('aria-expanded', 'false')); tbMnAoFechar(); S.tbMenu = null; }
window.addEventListener('hashchange', () => { if (S.tbMenu) { tbMnAoFechar(); S.tbMenu = null; S._tbMnCam = false; S.camadas = S.camadas.filter(c => c.nome !== 'tbmn'); } });
function tbMuda(id, fn) { const st = tbEstado(id); fn(st); st.limite = 100; tbSalvaTrava(id); render(); }
function tbMove(id, k, alvo, depois) {
  const cfg = TB[id], st = tbEstado(id); let o = tbOrdenadas(cfg).map(c => c.k).filter(x => x !== k);
  let i = o.indexOf(alvo); if (i < 0) return; o.splice(depois ? i + 1 : i, 0, k);
  st.colOrd = o; try { Store.set('cw-tbord-' + id, JSON.stringify(o)); } catch {} render();
}
function tbMoveLado(id, k, d) { const v = tbVisiveis(TB[id]).map(c => c.k), i = v.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= v.length) return; tbMove(id, k, v[j], d > 0); }
/* arrastar o cabeçalho para mudar a coluna de lugar (mouse) */
let tbDr = null;
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('.tb-thr'); if (!b || e.button !== 0 || e.pointerType === 'touch') return;
  const th = b.closest('th'); tbDr = { id: b.getAttribute('data-tb'), k: b.getAttribute('data-k'), x: e.clientX, y: e.clientY, th: th, on: false };
});
document.addEventListener('pointermove', e => {
  if (!tbDr) return;
  if (!tbDr.on) { if (Math.abs(e.clientX - tbDr.x) < 7 && Math.abs(e.clientY - tbDr.y) < 7) return; tbDr.on = true; tbDr.th.classList.add('tb-pega'); document.body.classList.add('tb-arrastando');
    tbDr.f = document.createElement('div'); tbDr.f.className = 'tb-fant'; tbDr.f.innerHTML = ic('arrasta') + '<span>' + esc(tbDr.th.textContent.trim()) + '</span>'; document.body.appendChild(tbDr.f); }
  tbDr.f.style.left = (e.clientX + 12) + 'px'; tbDr.f.style.top = (e.clientY + 10) + 'px';
  $$('.tb-alvo-e,.tb-alvo-d').forEach(x => x.classList.remove('tb-alvo-e', 'tb-alvo-d')); tbDr.alvo = null;
  const el = document.elementFromPoint(e.clientX, e.clientY), th = el && el.closest && el.closest('.tb[data-tb="' + tbDr.id + '"] th[data-tbk]');
  if (th && th !== tbDr.th) { const r = th.getBoundingClientRect(), dep = e.clientX > r.left + r.width / 2; th.classList.add(dep ? 'tb-alvo-d' : 'tb-alvo-e'); tbDr.alvo = { k: th.getAttribute('data-tbk'), dep: dep }; }
});
document.addEventListener('pointerup', () => {
  if (!tbDr) return; const d = tbDr; tbDr = null; if (!d.on) return;
  if (d.f) d.f.remove(); d.th.classList.remove('tb-pega'); document.body.classList.remove('tb-arrastando'); $$('.tb-alvo-e,.tb-alvo-d').forEach(x => x.classList.remove('tb-alvo-e', 'tb-alvo-d'));
  S._tbEngole = true; setTimeout(() => { S._tbEngole = false; }, 0);
  if (d.alvo) tbMove(d.id, d.k, d.alvo.k, d.alvo.dep);
});

/* ---------- v0.6.88 (ITEM 795, pedido do Elias: "como no Excel") · largura das colunas ----------
   Arrastar a borda do título muda a largura (mínimo 48 px; o que não cabe ganha reticências); dois cliques (dois toques no
   celular) deixam a coluna do tamanho do maior texto. A largura fica guardada neste aparelho, por tela e por coluna. */
const TB_LARG_K = 'cw-larg', TB_LARG_MIN = 48, TB_LARG_MAX = 640;
function tbLargChave(id) { return (S.rota.area || '') + '/' + (S.rota.aba || '') + '|' + id; }
function tbLarg(id, k) { const t = tbLeJ(TB_LARG_K, {}), c = t && t[tbLargChave(id)]; const w = c && Number(c[k]); return w >= TB_LARG_MIN ? Math.min(TB_LARG_MAX, Math.round(w)) : 0; }
function tbLargGuarda(id, k, w) { const t = tbLeJ(TB_LARG_K, {}) || {}, c = tbLargChave(id); t[c] = Object.assign({}, t[c]); t[c][k] = Math.round(w); try { Store.set(TB_LARG_K, JSON.stringify(t)); } catch (e) {} }
function tbLargSt(w) { return w ? ' style="width:' + w + 'px;min-width:' + w + 'px;max-width:' + w + 'px"' : ''; }
function tbLargCelulas(th) { const tr = th.parentNode, i = Array.prototype.indexOf.call(tr.children, th), n = tr.children.length, t = th.closest('table');
  return [th].concat(Array.from(t.querySelectorAll('tbody tr')).filter(r => r.children.length === n).map(r => r.children[i])); }
function tbLargAplica(th, w) { tbLargCelulas(th).forEach(el => { el.style.width = el.style.minWidth = el.style.maxWidth = w + 'px'; el.classList.add('tb-cl'); }); }
function tbLargMede(th) { /* o maior texto da coluna, sem limite de largura */
  let m = 0; tbLargCelulas(th).forEach(el => { const c = el.cloneNode(true); c.removeAttribute('id'); c.classList.remove('tb-cl', 'tb-lg'); c.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;width:auto;min-width:0;max-width:none;white-space:nowrap'; c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('.tb-rz').forEach(z => z.remove()); el.parentNode.appendChild(c); m = Math.max(m, c.scrollWidth); c.remove(); });
  return Math.max(TB_LARG_MIN, Math.min(TB_LARG_MAX, Math.ceil(m) + 4)); }
function tbLargAjusta(z) { const th = z.closest('th'); if (!th) return; const w = tbLargMede(th); tbLargAplica(th, w); tbLargGuarda(z.getAttribute('data-tb'), z.getAttribute('data-k'), w); }
let tbRz = null;
/* a coluna mudou de largura debaixo do dedo: o toque que o celular manda logo depois cairia no título e abriria o menu */
function tbRzEngole() { S._tbEngole = true; clearTimeout(S._tbEngT); S._tbEngT = setTimeout(() => { S._tbEngole = false; }, 450); }
document.addEventListener('pointerdown', e => {
  const z = e.target.closest && e.target.closest('.tb-rz'); if (!z || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault(); e.stopPropagation(); const th = z.closest('th'); if (!th) return;
  const agora = Date.now(), ch = z.getAttribute('data-tb') + '|' + z.getAttribute('data-k'), tq = S._tbRzToque; S._tbRzToque = null;
  if (e.pointerType !== 'mouse' && tq && tq.ch === ch && agora - tq.t < 400) { tbLargAjusta(z); tbRzEngole(); return; } /* dois toques */
  tbRz = { z: z, th: th, ch: ch, x: e.clientX, w0: th.getBoundingClientRect().width, mexeu: false, toque: e.pointerType !== 'mouse' };
  z.classList.add('on'); try { z.setPointerCapture(e.pointerId); } catch (er) {}
}, true);
document.addEventListener('pointermove', e => {
  if (!tbRz) return; const dx = e.clientX - tbRz.x; if (!tbRz.mexeu && Math.abs(dx) < 3) return;
  if (!tbRz.mexeu) { tbRz.mexeu = true; document.body.classList.add('tb-larg'); }
  e.preventDefault(); tbLargAplica(tbRz.th, Math.max(TB_LARG_MIN, Math.min(TB_LARG_MAX, Math.round(tbRz.w0 + dx))));
}, true);
function tbRzSolta() {
  const r = tbRz; if (!r) return; tbRz = null; r.z.classList.remove('on'); document.body.classList.remove('tb-larg');
  if (r.mexeu) { tbLargGuarda(r.z.getAttribute('data-tb'), r.z.getAttribute('data-k'), r.th.getBoundingClientRect().width); tbRzEngole(); }
  else if (r.toque) S._tbRzToque = { ch: r.ch, t: Date.now() };
}
document.addEventListener('pointerup', tbRzSolta, true);
document.addEventListener('pointercancel', tbRzSolta, true);
document.addEventListener('dblclick', e => { const z = e.target.closest && e.target.closest('.tb-rz'); if (!z) return; e.preventDefault(); e.stopPropagation(); tbLargAjusta(z); }, true);
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.tb-rz')) { e.preventDefault(); e.stopPropagation(); } }, true);

/* ---------- janela retrátil (escolha de opção) ---------- */
/* o = { remover: true } → as opções podem sair da lista: segurar 1,5 s e arrastar até a lixeira que aparece ao lado (DD_RM[prefixo]) */
function ddHTML(id, valor, opcoes, o) {
  const at = opcoes.find(x => x[0] === valor) || opcoes[0], rm = o && o.remover;
  return '<div class="dd" data-dd="' + esc(id) + '"><button type="button" class="dd-b" data-act="dd-abre" aria-haspopup="listbox" aria-expanded="false"><span>' + esc(at[1]) + '</span>' + ic('seta', 'dd-s') + '</button>' +
    '<ul class="dd-l" role="listbox" hidden>' + opcoes.map(x => '<li role="option" data-act="dd-v" data-v="' + esc(x[0]) + '"' + (rm && x[0] && x[0].indexOf('__') !== 0 ? ' data-rm="1"' : '') + ' aria-selected="' + (x[0] === at[0]) + '" tabindex="0">' + esc(x[1]) + (x[0] === at[0] ? ic('ok') : '') + '</li>').join('') +
    (rm && opcoes.some(x => x[0] && x[0].indexOf('__') !== 0) ? '<li class="dd-dica" aria-hidden="true">Para tirar da lista: segure 1,5 s e arraste até a lixeira</li>' : '') + '</ul></div>';
}
const DD_AO = {}; /* DD_AO['prefixo'] = (resto do id, valor) => ... */
DD_AO.tbp = (id, v) => tbPdEscolhe(id, v); /* v0.6.92: a lista das partes */
const DD_RM = {}; /* DD_RM['prefixo'] = (resto do id, valor) => ... (tirou da lista) */
/* segurar e arrastar para a lixeira (mouse e dedo) */
const DD_SEGURA = 1500;
let ddPr = null;
function ddPrLimpa() { if (!ddPr) return; clearTimeout(ddPr.t); if (ddPr.fant) ddPr.fant.remove(); if (ddPr.lixo) ddPr.lixo.remove(); if (ddPr.li) ddPr.li.classList.remove('dd-pega'); document.body.classList.remove('dd-arrastando'); ddPr = null; }
function ddPrComeca() {
  const p = ddPr; if (!p) return; p.drag = true;
  try { if (navigator.vibrate) navigator.vibrate(30); } catch {}
  p.li.classList.add('dd-pega'); document.body.classList.add('dd-arrastando');
  const r = p.li.closest('.dd-l').getBoundingClientRect(), lx = document.createElement('div'); lx.className = 'dd-lixo'; lx.innerHTML = ic('lixo') + '<span>Solte aqui</span>';
  document.body.appendChild(lx); const lw = lx.offsetWidth || 96, lh = lx.offsetHeight || 64;
  let x = r.right + 12, y = r.top + Math.min(r.height, 220) / 2 - lh / 2;
  if (x + lw > innerWidth - 8) { x = Math.max(8, Math.min(innerWidth - lw - 8, r.left + r.width / 2 - lw / 2)); y = r.bottom + 12; if (y + lh > innerHeight - 8) y = Math.max(8, r.top - lh - 12); }
  lx.style.left = x + 'px'; lx.style.top = y + 'px'; p.lixo = lx;
  const f = document.createElement('div'); f.className = 'dd-fant'; f.textContent = p.li.textContent; document.body.appendChild(f); p.fant = f; ddPrMove(p.x, p.y);
}
function ddPrMove(x, y) {
  const p = ddPr; if (!p || !p.drag) return; p.x = x; p.y = y;
  p.fant.style.left = (x + 10) + 'px'; p.fant.style.top = (y - 18) + 'px';
  const r = p.lixo.getBoundingClientRect(); p.sobre = x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6; p.lixo.classList.toggle('on', p.sobre);
}
document.addEventListener('pointerdown', e => {
  const li = e.target.closest && e.target.closest('.dd-l li[data-rm]'); if (!li || (e.pointerType === 'mouse' && e.button !== 0)) return;
  ddPrLimpa(); ddPr = { li: li, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, drag: false }; ddPr.t = setTimeout(ddPrComeca, DD_SEGURA);
});
document.addEventListener('pointermove', e => { if (!ddPr) return; if (ddPr.drag) { e.preventDefault(); ddPrMove(e.clientX, e.clientY); } else if (Math.abs(e.clientX - ddPr.x0) > 8 || Math.abs(e.clientY - ddPr.y0) > 8) ddPrLimpa(); });
document.addEventListener('touchmove', e => { if (ddPr && ddPr.drag) { e.preventDefault(); const t = e.touches[0]; if (t) ddPrMove(t.clientX, t.clientY); } }, { passive: false });
document.addEventListener('pointerup', () => {
  if (!ddPr) return; const p = ddPr;
  if (p.drag) { S._ddEngole = true; setTimeout(() => { S._ddEngole = false; }, 0); } /* o clique que vem junto com o soltar não escolhe a opção */
  if (p.drag && p.sobre) { const dd = p.li.closest('.dd'), nome = dd.getAttribute('data-dd'), v = p.li.getAttribute('data-v'), pf = nome.split(':')[0]; ddPrLimpa(); ddFecha(); if (DD_RM[pf]) DD_RM[pf](nome.slice(pf.length + 1), v); return; }
  ddPrLimpa();
});
document.addEventListener('pointercancel', () => { if (ddPr && !ddPr.drag) ddPrLimpa(); });
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.dd-l li[data-rm]')) e.preventDefault(); });
function ddFecha() { $$('.dd-l').forEach(l => { l.hidden = true; const b = l.previousElementSibling; if (b) b.setAttribute('aria-expanded', 'false'); }); tbPdFechou(); }

/* ---------- gaveta de detalhe (PC: à direita; celular: tela cheia) ---------- */
S.gv = null; S.gvForm = false;
/* gaveta de formulário (S.gvForm): não é redesenhada quando os dados mudam, para não perder o que a pessoa digita; só com gvDesenha(true) */
function gvAbrir(fn, form) { if (!S.camadas.length) csCamadaAbre('gv', gvFecharSo); S.gv = fn; S.gvForm = !!form; gvDesenha(true); }
/* fechar como a pessoa fecha (X, Esc): volta uma camada */
function gvFechar() { if (S.camadas.length) csVolta(); else gvFecharSo(); }
function gvFecharSo() {
  S.gv = null; S.gvForm = false; S.fm = null; S._alSel = null; const g = $('#gv');
  const fz = Mov.ms('--panel-close-dur', 350); gvAnim(fz + 40); if (g) { if (csMovimento()) { g.id = ''; g.classList.add('gv-sai'); g.setAttribute('aria-hidden', 'true'); setTimeout(() => g.remove(), fz - 10); } else g.remove(); } /* fecha deslizando de volta */
  document.body.classList.remove('gv-aberta'); try { render(); } catch {}
}
/* v0.6.3: corta o lado da página só enquanto a gaveta desliza */
function gvAnim(ms) { const h = document.documentElement; h.classList.add('gv-anim'); clearTimeout(S._gvAnimT); if (ms) S._gvAnimT = setTimeout(() => { if (!S.gv) h.classList.remove('gv-anim'); }, ms); }
const csMovimento = () => !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function gvDesenha(forca) {
  let g = $('#gv'); if (!S.gv) { if (g) g.remove(); return; }
  if (S.gvForm && g && !forca) return;
  let o; try { o = S.gv(); } catch (e) { console.error(e); o = null; }
  if (!o) { S.gv = null; if (g) g.remove(); return; }
  const nova = !g, rol = g && g.querySelector('.gv-corpo') ? g.querySelector('.gv-corpo').scrollTop : 0, mesma = g && g._gvFn === S.gv;
  if (!g) { g = document.createElement('aside'); g.id = 'gv'; g.className = 'gv gv-entra'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'false'); document.body.appendChild(g); setTimeout(() => g.classList.remove('gv-entra'), Mov.ms('--panel-open-dur', 400) + 20); }
  gvAnim(0); /* gaveta aberta: o lado da página fica cortado até ela terminar de sair */ /* abre deslizando da lateral (pedido de 06/11) */
  if (g._gvFn !== S.gv) S._gvAj = false; /* v0.6.93 (ITEM 874): a explicação começa fechada em cada janela */
  g._gvFn = S.gv;
  document.body.classList.add('gv-aberta');
  g.setAttribute('aria-label', o.titulo || 'Detalhe');
  g.innerHTML = '<div class="gv-cab">' + (o.ico ? '<span class="ico' + (o.icoCls ? ' ' + o.icoCls : '') + '">' + ic(o.ico) + '</span>' : '') + '<div class="gv-tx"><small></small><h2>' + esc(o.titulo || '') + (o.ajuda ? '<button type="button" class="ci-i gv-aj-b" data-act="gv-aj" aria-expanded="' + !!S._gvAj + '" aria-label="Explicação" title="Explicação">' + ic('info') + '</button>' : '') + '</h2>' + (o.pill || '') + (o.sub ? '<span class="gv-det">' + esc(o.sub) + '</span>' : '') + '</div>' +
    (o.cabAcoes || '') + (o.lixeira ? (function (x) { x = typeof x === 'string' ? { act: x } : x; return '<button type="button" class="bt ic-so gv-lx" data-act="' + esc(x.act) + '"' + (x.id ? ' data-id="' + esc(x.id) + '"' : '') + ' title="' + esc(x.titulo || 'Excluir') + '" aria-label="' + esc(x.titulo || 'Excluir') + '">' + ic('lixo') + '</button>'; })(o.lixeira) : '') +
    '<button type="button" class="bt ic-so" data-act="gv-fecha" title="Fechar" aria-label="Fechar">' + ic('x') + '</button></div><div class="gv-corpo">' + (o.ajuda ? '<p class="gv-aj"' + (S._gvAj ? '' : ' hidden') + '>' + o.ajuda + '</p>' : '') + (o.corpo || '') + '</div>' + (o.rodape ? '<div class="gv-pe">' + o.rodape + '</div>' : '');
  if (mesma && rol) { const c = g.querySelector('.gv-corpo'); if (c) c.scrollTop = rol; } /* redesenho da mesma gaveta não volta a rolagem para o topo */
  GV_DEPOIS.forEach(f => { try { f(g, nova || !mesma); } catch (e) { console.error(e); } });
}
const GV_DEPOIS = []; /* funções chamadas depois de desenhar a gaveta: (elemento, abriuAgora) */
/* v0.6.93 (ITEM 868): o texto pequeno embaixo do nome que desce para a linha de baixo não começa com "·" */
function gvDetLinha(g) { (g || document).querySelectorAll('.gv-tx>.gv-det').forEach(d => { const a = d.previousElementSibling; if (a) d.classList.toggle('gv-det-ln', d.getBoundingClientRect().top > a.getBoundingClientRect().top + 6); }); }
GV_DEPOIS.push(g => { gvDetLinha(g); requestAnimationFrame(() => gvDetLinha(g)); });
addEventListener('resize', () => gvDetLinha());
const gvNums = l => '<div class="gv-kv">' + l.map(x => '<div' + (x[2] ? ' class="' + x[2] + '"' : '') + '><b class="num">' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></div>').join('') + '</div>';
const gvCampos = l => '<dl class="gv-fl">' + l.filter(x => x[1] != null && x[1] !== '').map(x => '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>').join('') + '</dl>';
const gvLinha = l => l.length ? '<ol class="gv-tl">' + l.map(x => '<li><span>' + esc(x[0]) + '</span><small>' + esc(x[1]) + '</small></li>').join('') + '</ol>' : '<p class="tb-nada">Sem registros.</p>';

/* ---------- planilha e impressão da tabela ---------- */
function tbLinhasTexto(cfg) {
  const cols = tbVisiveis(cfg), l = tbFiltrar(cfg);
  return { cab: cols.map(c => c.rot), linhas: l.map(r => cols.map(c => { const v = c.v(r); if (c.tipo === 'num' && typeof v === 'number') return v; if (c.tipo === 'data') return v ? fmtD(v) : ''; return v == null ? '' : (c.txt ? c.txt(r) : String(v)); })) };
}
function tbPlanilha(id) {
  const cfg = TB[id]; if (!cfg) return; const d = tbLinhasTexto(cfg);
  const nome = APP_NOME + '-' + tbNorm(cfg.titulo).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + hojeISO() + '.xlsx';
  plBaixar(plXlsx(cfg.titulo, d.cab, d.linhas), nome); aviso('Planilha baixada: ' + nome);
}
function tbImprimir(id) {
  const cfg = TB[id]; if (!cfg) return; if (cfg.imprimir) { cfg.imprimir(); return; } /* tela com relatório próprio (ex.: Bugs e sugestões) */
  const d = tbLinhasTexto(cfg), e = S.empresa || {};
  let p = $('#tb-imp'); if (!p) { p = document.createElement('div'); p.id = 'tb-imp'; document.body.appendChild(p); }
  p.innerHTML = '<div class="imp-cab"><b>' + esc(cfg.titulo) + '</b><span>' + esc(e.nome || '') + ' · ' + esc(fmtD(hojeISO())) + ' · ' + d.linhas.length + ' ' + esc(tbUn(cfg, d.linhas.length)) + '</span></div><table><thead><tr>' + d.cab.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    d.linhas.map(l => '<tr>' + l.map(v => '<td' + (typeof v === 'number' ? ' class="n"' : '') + '>' + esc(typeof v === 'number' ? numBR(v) : v) + '</td>').join('') + '</tr>').join('') + '</tbody></table><div class="imp-pe">' + APP_APELIDO + '</div>';
  document.body.classList.add('imprimindo'); setTimeout(() => { try { window.print(); } catch {} document.body.classList.remove('imprimindo'); }, 50);
}

/* ---------- eventos ---------- */
document.addEventListener('input', e => {
  const t = e.target; if (!t || !t.getAttribute) return;
  const mb = t.getAttribute('data-tbmnbusca') || t.getAttribute('data-tbmnmin') || t.getAttribute('data-tbmnmax');
  if (mb) { const k = t.getAttribute('data-k'), campo = t.hasAttribute('data-tbmnbusca') ? 'txt' : t.hasAttribute('data-tbmnmin') ? 'min' : 'max', sel = '[data-tbmn' + (campo === 'txt' ? 'busca' : campo) + '="' + mb + '"]', st = tbEstado(mb);
    const f = st.cf[k] = st.cf[k] || {}; f[campo] = t.value; st.limite = 100;
    clearTimeout(S._tbT); S._tbT = setTimeout(() => { const pos = t.selectionStart; tbSalvaTrava(mb); S._tbMnScroll = 0; render(); const n = document.querySelector(sel); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }, 180); return; }
  const id = t.getAttribute('data-tbbusca'); if (!id) return;
  const st = tbEstado(id); st.busca = t.value; st.limite = 100;
  clearTimeout(S._tbT); S._tbT = setTimeout(() => { const pos = t.selectionStart; render(); const n = document.querySelector('[data-tbbusca="' + id + '"]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch {} } }, 160);
});
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.getAttribute) return;
  const mv = t.getAttribute('data-tbmnv') || t.getAttribute('data-tbmnall');
  if (mv) {
    const cfg = TB[mv], k = t.getAttribute('data-k'), c = cfg.cols.find(x => x.k === k), st = tbEstado(mv), f = st.cf[k] = st.cf[k] || {};
    const vals = tbValores(cfg, c).map(x => x.lab), bq = tbNorm(f.txt).trim(), vis = bq ? vals.filter(x => tbAcha(x, f.txt)) : vals;
    let sel = f.sel ? f.sel.slice() : bq ? [] : vals.slice(); /* buscando sem nada escolhido: começa a escolher do zero */
    if (t.hasAttribute('data-tbmnall')) { if (t.checked) vis.forEach(x => { if (sel.indexOf(x) < 0) sel.push(x); }); else sel = sel.filter(x => vis.indexOf(x) < 0); }
    else { const v = t.value; if (t.checked) { if (sel.indexOf(v) < 0) sel.push(v); } else sel = sel.filter(x => x !== v); }
    f.sel = vals.every(x => sel.indexOf(x) >= 0) ? null : sel; /* revisor: desmarcar o último buscando deixa nada escolhido (não volta a filtrar pela busca) */
    const l = document.querySelector('.tb-mn-l'), cp = document.querySelector('.tb-mn-corpo'); S._tbMnScroll = l ? l.scrollTop : 0; S._tbMnCorpo = cp ? cp.scrollTop : 0;
    tbMuda(mv, () => {}); return;
  }
  const id = t.getAttribute('data-tbcol'); if (!id) return;
  const st = tbEstado(id), cfg = TB[id], k = t.value;
  if (t.checked) st.ocultas = st.ocultas.filter(x => x !== k);
  else { const vis = cfg.cols.filter(c => !c.fixa && st.ocultas.indexOf(c.k) < 0); if (vis.length <= 1) { t.checked = true; aviso('Deixe pelo menos uma coluna.'); return; } st.ocultas.push(k); delete st.cf[k]; if (st.ordem && st.ordem.k === k) st.ordem = null; delete st.trava[k]; tbSalvaTrava(id); }
  try { if (st.ocultas.length) Store.set('cw-tbcol-' + id, JSON.stringify(st.ocultas)); else Store.del('cw-tbcol-' + id); } catch {}
  render();
});
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act]');
  if (S.tbMenu && !S._tbMnCam && !(e.target.closest && (e.target.closest('.tb-mn') || e.target.closest('[data-act="tb-menu"]')))) { const linha = e.target.closest && e.target.closest('tr[data-act="tb-lin"]'); tbMenuFechaSolto(); if (linha) return; /* v0.4.11 (Grok B7): clicar fora numa linha só fecha o menu, não abre a linha */ }
  if (!t || !/^(tb-|dd-|gv-)/.test(t.getAttribute('data-act'))) { if (!(e.target.closest && e.target.closest('.dd'))) ddFecha(); return; }
  const a = t.getAttribute('data-act'), id = t.getAttribute('data-tb');
  if (a === 'dd-abre') { const l = t.nextElementSibling, ab = l.hidden; ddFecha(); l.hidden = !ab; t.setAttribute('aria-expanded', String(ab)); if (ab) { const s = l.querySelector('[aria-selected="true"]') || l.querySelector('li'); if (s) s.focus(); } return; }
  if (a === 'dd-v') {
    if (S._ddEngole) return; /* foi segurar e arrastar, não escolher */
    const dd = t.closest('.dd'), nome = dd.getAttribute('data-dd'), v = t.getAttribute('data-v'); ddFecha();
    if (nome.indexOf('tbf:') === 0) { const p = nome.split(':'); tbMuda(p[1], st => { st.filtros[p[2]] = v; }); return; }
    const pf = nome.split(':')[0]; if (DD_AO[pf]) DD_AO[pf](nome.slice(pf.length + 1), v); return;
  }
  if (a === 'gv-fecha') { gvFechar(); return; }
  if (a === 'gv-aj') { const p = document.querySelector('#gv .gv-aj'); if (p) { p.hidden = !p.hidden; S._gvAj = !p.hidden; t.setAttribute('aria-expanded', String(S._gvAj)); } return; } /* v0.6.93 (ITEM 874) */
  if (a === 'tb-parte') { e.preventDefault(); if (S._tbPdAb === id) ddFecha(); else { ddFecha(); tbPdAbre(id); } return; } /* v0.6.92 (ITEM 855): tocar na aba já aberta abre a lista das partes */
  const st = id ? tbEstado(id) : null;
  const k = t.getAttribute('data-k'), cfg = id ? TB[id] : null;
  if (a === 'tb-mn-x') {
    if (t.classList.contains('tb-mn-fundo') && e.clientX != null) { t.style.pointerEvents = 'none'; const b = tbMnAlvo(e.clientX, e.clientY); t.style.pointerEvents = ''; S._tbMnPt = b ? { x: e.clientX, y: e.clientY } : null; }
    tbMenuFecha(); if (!S._tbMnCam) tbMnRepassa();
  }
  else if (a === 'tb-menu') { if (S._tbEngole) return; tbMenuAbre(id, k); }
  else if (a === 'tb-ociclo') { const at = st.ordem && st.ordem.k === k ? st.ordem.dir : ''; if (st.ordem && st.ordem.k !== k && st.trava[st.ordem.k]) { aviso('A ordem está travada na coluna ' + (cfg.cols.find(c => c.k === st.ordem.k) || {}).rot + '. Destrave lá para ordenar por esta.'); return; } tbMuda(id, s => { s.ordem = !at ? { k: k, dir: 'asc' } : at === 'asc' ? { k: k, dir: 'desc' } : null; }); }
  else if (a === 'tb-oasc' || a === 'tb-odesc') { if (st.ordem && st.ordem.k !== k && st.trava[st.ordem.k]) { aviso('A ordem está travada na coluna ' + (cfg.cols.find(c => c.k === st.ordem.k) || {}).rot + '. Destrave lá para ordenar por esta.'); return; } tbMuda(id, s => { s.ordem = { k: k, dir: a === 'tb-oasc' ? 'asc' : 'desc' }; }); }
  else if (a === 'tb-opad') tbMuda(id, s => { if (s.ordem && s.ordem.k === k) s.ordem = null; });
  else if (a === 'tb-trava') tbMuda(id, s => { if (s.trava[k]) delete s.trava[k]; else s.trava[k] = true; });
  else if (a === 'tb-mnlimpa') { const l = document.querySelector('.tb-mn-l'); tbMuda(id, s => { delete s.cf[k]; tbPresetsDe(cfg, k).forEach(f => { delete s.filtros[f.k]; }); }); }
  else if (a === 'tb-mvesq' || a === 'tb-mvdir') tbMoveLado(id, k, a === 'tb-mvesq' ? -1 : 1);
  else if (a === 'tb-ordpad') { st.colOrd = []; try { Store.del('cw-tbord-' + id); } catch {} render(); }
  else if (a === 'tb-cols') { st.colsAberto = !st.colsAberto; render(); }
  else if (a === 'tb-mais') { st.limite += 100; render(); }
  else if (a === 'tb-xlsx') tbPlanilha(id);
  else if (a === 'tb-imp') tbImprimir(id);
  else if (a === 'tb-lin') { const cfg = TB[id]; if (cfg && cfg.aoClicar) cfg.aoClicar(t.getAttribute('data-id')); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($$('.dd-l:not([hidden]):not(.dd-fant)').length) { ddFecha(); return; } if (S.tbMenu) { e.preventDefault(); tbMenuFecha(); return; } if (S.camadas.length) { e.preventDefault(); csVolta(); } }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-act="dd-v"], tr[data-act="tb-lin"]')) { e.preventDefault(); e.target.click(); }
});
