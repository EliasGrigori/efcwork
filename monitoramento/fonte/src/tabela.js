/* ===== tabela.js ===== */
/* Monitoramento · tabela.js — v0.7.27. A TABELA PADRÃO da Cwork (projeto/src/tabela.js da Cwork v0.6.93) trazida para o Monitoramento.
   Pedido do dono em 08/12 (comentários dos ITENS 906 e 908): "faz a tabela igual à tabela lá do Cwork", "colunas que aumentam e
   diminuem", "filtros idênticos com todas as funções do Cwork"; os filtros soltos (Cultura e Situação) saem e vão para o título da coluna.
   Mesmas funções da Cwork: menu em cada coluna (ordenar com um toque que troca padrão, crescente e decrescente; filtrar por busca, pela
   lista de valores com caixinhas e por "de/até" nos números; limpar a coluna; travar), marcas no título (filtro, ordem, trava), arrastar
   o título para mudar a coluna de lugar (mouse), arrastar a borda para mudar a largura e dois cliques para ficar do tamanho do maior
   texto (guardada no aparelho), escolher colunas, faixas dos grupos, título preso, números à direita, "mostrar mais".
   v0.7.33: planilha e impressora (ITENS 949 e 950); a ligação com o Vértice fica para a conversa do Vértice. Prefixo: tb.
   cfg = { id, cols:[{k, rot, v:r=>valor, html?:r=>html, txt?:r=>texto do filtro, ord?:r=>chave de ordenar, tipo:'num'|'data'|'txt', dec, fixa}], linhas, chave:r=>id, aoClicar:id=>...,
           grupos?:{ v:r=>k, ordem:[[k, nome]] }, ordemPadrao?:(a,b)=>n, ocultasCel?:[k], ocultasPadrao?:[k] (escondidas até a pessoa marcar em Colunas), unidade, unidade1, vazio, redesenha:()=>... } */
const TB = {}; S.tb = S.tb || {};
const TB_K = 'monitoramento-tb-';
const tbLeJ = (k, pad) => { try { const v = JSON.parse(localStorage.getItem(TB_K + k) || 'null'); return v == null ? pad : v; } catch (e) { return pad; } };
const tbGrava = (k, v) => { try { if (v == null) localStorage.removeItem(TB_K + k); else localStorage.setItem(TB_K + k, JSON.stringify(v)); } catch (e) {} };
const tbNorm = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const tbAcha = (lab, q) => { const l = tbNorm(lab); return tbNorm(q).split(/\s+/).filter(Boolean).every(w => l.indexOf(w) >= 0); };
const tbVazio = x => x == null || x === '';
const tbCfAtivo = f => !!f && (!!(f.txt && String(f.txt).trim()) || !!f.sel || !tbVazio(f.min) || !tbVazio(f.max));
const TB_TXT = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
function tbEstado(id) {
  if (!S.tb[id]) {
    const cfg = TB[id] || {}, oc = tbLeJ('col-' + id, null), tv = tbLeJ('trava-' + id, {});
    const st = S.tb[id] = { filtros: {}, ordem: null, cf: {}, trava: {}, limite: 100, colOrd: tbLeJ('ord-' + id, []), ocultas: Array.isArray(oc) ? oc : (innerWidth < 900 && cfg.ocultasCel ? cfg.ocultasCel.slice() : (cfg.ocultasPadrao || []).slice()) };
    Object.keys(tv || {}).forEach(k => { const t = tv[k] || {}; st.trava[k] = true; if (t.ordem) st.ordem = { k, dir: t.ordem }; if (t.cf) st.cf[k] = t.cf; });
  }
  return S.tb[id];
}
function tbSalvaTrava(id) {
  const st = tbEstado(id), o = {};
  Object.keys(st.trava).forEach(k => { if (st.trava[k]) o[k] = { ordem: st.ordem && st.ordem.k === k ? st.ordem.dir : null, cf: tbCfAtivo(st.cf[k]) ? st.cf[k] : null }; });
  tbGrava('trava-' + id, Object.keys(o).length ? o : null);
}
const tbNum = (n, dec) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec == null ? 3 : dec });
function tbRot(c, r) { const v = c.v(r); if (v == null || v === '') return ''; if (c.txt) return String(c.txt(r)); if (c.tipo === 'data') return fmtD(String(v)); if (c.tipo === 'num' && typeof v === 'number') return tbNum(v, c.dec); return String(v); }
function tbPassaCol(c, f, r) {
  if (!tbCfAtivo(f)) return true; const lab = tbRot(c, r);
  if (f.sel) { if (f.sel.indexOf(lab) < 0) return false; } else if (f.txt && !tbAcha(lab, f.txt)) return false;
  if (!tbVazio(f.min) || !tbVazio(f.max)) { const v = c.v(r); if (typeof v !== 'number') return false; if (!tbVazio(f.min) && v < Number(f.min)) return false; if (!tbVazio(f.max) && v > Number(f.max)) return false; }
  return true;
}
function tbFiltrar(cfg, o) {
  o = o || {}; const st = tbEstado(cfg.id); let l = (cfg.linhas || []).slice();
  cfg.cols.forEach(c => { if (c.k === o.semCol || !tbCfAtivo(st.cf[c.k])) return; l = l.filter(r => tbPassaCol(c, st.cf[c.k], r)); });
  if (o.semOrdem) return l;
  /* sem ordem escolhida, vale a ordem padrão da tela (na Semana: a prioridade) */
  if (st.ordem) { const c = cfg.cols.find(x => x.k === st.ordem.k);
    if (c) { const s = st.ordem.dir === 'desc' ? -1 : 1, kv = c.ord || c.v; l.sort((a, b) => { const x = kv(a), y = kv(b); if (tbVazio(x) !== tbVazio(y)) return tbVazio(x) ? 1 : -1; if (typeof x === 'number' && typeof y === 'number') return (x - y) * s; return TB_TXT.compare(String(x == null ? '' : x), String(y == null ? '' : y)) * s; }); } }
  else if (cfg.ordemPadrao) l.sort(cfg.ordemPadrao);
  if (cfg.grupos) { const ord = cfg.grupos.ordem.map(x => x[0]), gi = r => { const i = ord.indexOf(cfg.grupos.v(r)); return i < 0 ? ord.length : i; }; l = l.map((r, i) => [r, i]).sort((a, b) => gi(a[0]) - gi(b[0]) || a[1] - b[1]).map(x => x[0]); }
  return l;
}
function tbOrdenadas(cfg) { const o = tbEstado(cfg.id).colOrd; if (!o || !o.length) return cfg.cols.slice();
  return cfg.cols.map((c, i) => [c, i]).sort((a, b) => { const ia = o.indexOf(a[0].k), ib = o.indexOf(b[0].k); return (ia < 0 ? 1000 + a[1] : ia) - (ib < 0 ? 1000 + b[1] : ib); }).map(x => x[0]); }
const tbVisiveis = cfg => { const st = tbEstado(cfg.id); return tbOrdenadas(cfg).filter(c => c.fixa || st.ocultas.indexOf(c.k) < 0); };
const tbColFiltrada = (cfg, k) => tbCfAtivo(tbEstado(cfg.id).cf[k]);
const tbUn = (cfg, n) => n === 1 ? (cfg.unidade1 || 'linha') : (cfg.unidade || 'linhas');
function tbMarcas(cfg, c) {
  const st = tbEstado(cfg.id), o = st.ordem && st.ordem.k === c.k ? st.ordem.dir : '', f = tbColFiltrada(cfg, c.k), t = !!st.trava[c.k];
  return (f ? '<i class="tb-mf" title="Filtrada">' + ico('tbFiltro') + '</i>' : '') + (o ? '<i class="tb-mo" title="' + (o === 'asc' ? 'Crescente' : 'Decrescente') + '">' + ico(o === 'asc' ? 'tbAsc' : 'tbDesc') + '</i>' : '') + (t ? '<i class="tb-mt" title="Travada">' + ico('tbCadeado') + '</i>' : '');
}
/* largura escolhida pela pessoa (arrastando a borda do título), guardada neste aparelho por tabela e coluna */
const TB_LMIN = 48, TB_LMAX = 640;
const tbLarg = (id, k) => { const t = tbLeJ('larg', {}), w = t && t[id] && Number(t[id][k]); return w >= TB_LMIN ? Math.min(TB_LMAX, Math.round(w)) : 0; };
const tbLargGuarda = (id, k, w) => { const t = tbLeJ('larg', {}) || {}; t[id] = Object.assign({}, t[id]); t[id][k] = Math.round(w); tbGrava('larg', t); };
const tbLargSt = w => w ? ' style="width:' + w + 'px;min-width:' + w + 'px;max-width:' + w + 'px"' : '';
function tbFmt(c, r) { if (c.html) return c.html(r); const t = tbRot(c, r); return t === '' ? '<span class="tb-nada">—</span>' : esc(t); }
function tbHTML(cfg) {
  TB[cfg.id] = cfg; const st = tbEstado(cfg.id), cols = tbVisiveis(cfg), todas = tbFiltrar(cfg), l = todas.slice(0, st.limite), base = (cfg.linhas || []).length;
  const chave = cfg.chave || (r => r.id), mn = S.tbMenu && S.tbMenu.id === cfg.id ? S.tbMenu.k : null, lw = {};
  cols.forEach(c => { const w = tbLarg(cfg.id, c.k); if (w) lw[c.k] = w; });
  let h = '<div class="tb" data-tb="' + esc(cfg.id) + '"><div class="tb-bar"><span class="tb-cont">' + todas.length + (todas.length !== base ? ' de ' + base : '') + ' ' + esc(tbUn(cfg, base)) + '</span><span class="tb-sp"></span>' +
    '<button type="button" class="tb-ib" data-act="tb-cols" data-tb="' + esc(cfg.id) + '" title="Escolher colunas" aria-label="Escolher colunas" aria-expanded="' + !!st.colsAberto + '">' + ico('tbColunas') + '</button>' +
    /* v0.7.33 · ITENS 949 e 950 (ideia 894): planilha e impressora, iguais aos da Cwork */
    '<button type="button" class="tb-ib" data-act="tb-xlsx" data-tb="' + esc(cfg.id) + '" title="Baixar planilha (.xlsx)" aria-label="Baixar planilha (.xlsx)">' + ico('planilha') + '</button>' +
    '<button type="button" class="tb-ib" data-act="tb-imp" data-tb="' + esc(cfg.id) + '" title="Imprimir" aria-label="Imprimir">' + ico('impressora') + '</button></div>';
  if (st.colsAberto) h += '<div class="tb-painel"><span class="tb-pt">Colunas que aparecem</span>' + tbOrdenadas(cfg).filter(c => !c.fixa).map(c => '<label class="tb-ck"><input type="checkbox" data-tbcol="' + esc(cfg.id) + '" value="' + esc(c.k) + '"' + (st.ocultas.indexOf(c.k) < 0 ? ' checked' : '') + '><i class="tb-cx" aria-hidden="true"></i><span>' + esc(c.rot) + '</span></label>').join('') + (st.colOrd.length ? '<button type="button" class="tb-lk" data-act="tb-ordpad" data-tb="' + esc(cfg.id) + '">Voltar à ordem original das colunas</button>' : '') + '</div>';
  h += '<div class="tb-w"><table class="tb-t"><thead><tr class="tb-cab">' + cols.map(c => {
    const o = st.ordem && st.ordem.k === c.k ? st.ordem.dir : '', mk = tbMarcas(cfg, c), ab = mn === c.k;
    return '<th class="' + (c.tipo === 'num' ? 'n ' : '') + (mk ? 'tb-at ' : '') + (ab ? 'tb-ab' : '') + (lw[c.k] ? ' tb-cl' : '') + '" data-tbk="' + esc(c.k) + '"' + tbLargSt(lw[c.k]) + (o ? ' aria-sort="' + (o === 'asc' ? 'ascending' : 'descending') + '"' : '') + '><div class="tb-thi">' +
      '<button type="button" class="tb-thr" data-act="tb-menu" data-tb="' + esc(cfg.id) + '" data-k="' + esc(c.k) + '" title="Opções da coluna · arraste para mudar de lugar">' + esc(c.rot) + '</button>' +
      '<button type="button" class="tb-hm' + (mk ? ' on' : '') + '" data-act="tb-menu" data-tb="' + esc(cfg.id) + '" data-k="' + esc(c.k) + '" aria-haspopup="dialog" aria-expanded="' + ab + '" aria-label="Opções da coluna ' + esc(c.rot) + '">' + (mk || '') + '<i class="tb-hv">' + ico('tbAbre') + '</i></button></div>' +
      '<span class="tb-rz" data-tb="' + esc(cfg.id) + '" data-k="' + esc(c.k) + '" title="Arraste para mudar a largura · dois cliques: do tamanho do maior texto" aria-hidden="true"></span></th>';
  }).join('') + '</tr></thead><tbody>';
  if (!l.length) h += '<tr><td colspan="' + cols.length + '" class="tb-vz">' + esc(base ? 'Nada com esse filtro.' : cfg.vazio || 'Nada ainda.') + '</td></tr>';
  else h += l.map((r, n) => { const id = chave(r), g = cfg.grupos, gk = g && g.v(r), gp = g && n > 0 ? g.v(l[n - 1]) : null;
    const faixa = g && gk !== gp ? (p => p ? '<tr class="tb-gr"><td colspan="' + cols.length + '"><b>' + esc(p[1]) + '</b><span>' + todas.filter(x => g.v(x) === gk).length + '</span></td></tr>' : '')(g.ordem.find(x => x[0] === gk)) : '';
    return faixa + '<tr' + (cfg.aoClicar ? ' data-act="tb-lin" data-tb="' + esc(cfg.id) + '" data-id="' + esc(id) + '" tabindex="0"' : '') + '>' + cols.map(c => '<td class="' + (c.tipo === 'num' ? 'n' : '') + (c.cls ? ' ' + c.cls : '') + (lw[c.k] ? ' tb-cl' : '') + '"' + tbLargSt(lw[c.k]) + '>' + tbFmt(c, r) + '</td>').join('') + '</tr>'; }).join('');
  h += '</tbody></table></div>';
  if (todas.length > l.length) h += '<div class="tb-pe"><span>Mostrando <b>' + l.length + '</b> de ' + todas.length + '</span><button type="button" class="btn sm" data-act="tb-mais" data-tb="' + esc(cfg.id) + '">Mostrar mais ' + Math.min(100, todas.length - l.length) + '</button></div>';
  if (mn) { const fica = S._tbMnVisto === cfg.id + '|' + mn;
    h += (innerWidth < 600 ? '<div class="tb-mn-fundo' + (fica ? ' tb-mn-fica' : '') + '" data-act="tb-mn-x"></div>' : '') + tbMenuHTML(cfg, mn).replace('<div class="tb-mn"', '<div class="tb-mn' + (fica ? ' tb-mn-fica' + (S._tbMnFolha ? ' tb-mn-folha' : '') + (S._tbMnCima ? ' tb-mn-cima' : '') + '" style="' + esc(S._tbMnSt || '') : '') + '"');
    requestAnimationFrame(() => { tbPosMenu(); tbMnRestaura(); S._tbMnVisto = cfg.id + '|' + mn; }); }
  return h + '</div>';
}
/* redesenha só a tabela (a tela continua) */
function tbDesenha(id) { const cfg = TB[id]; if (!cfg) return; if (cfg.redesenha) cfg.redesenha(); }
function tbValores(cfg, c) {
  const m = new Map(); tbFiltrar(cfg, { semCol: c.k, semOrdem: true }).forEach(r => { const lab = tbRot(c, r), x = m.get(lab); if (x) x.n++; else m.set(lab, { lab, v: c.v(r), n: 1 }); });
  return [...m.values()].sort((a, b) => a.lab === '' ? 1 : b.lab === '' ? -1 : typeof a.v === 'number' && typeof b.v === 'number' ? a.v - b.v : c.tipo === 'data' ? String(a.v).localeCompare(String(b.v)) : TB_TXT.compare(a.lab, b.lab));
}
function tbMenuHTML(cfg, k) {
  const st = tbEstado(cfg.id), c = cfg.cols.find(x => x.k === k); if (!c) return '';
  const f = st.cf[k] || {}, tr = !!st.trava[k], dis = tr ? ' disabled' : '', o = st.ordem && st.ordem.k === k ? st.ordem.dir : '', id = esc(cfg.id), kk = esc(k);
  const nomes = c.tipo === 'num' ? ['Menor para o maior', 'Maior para o menor'] : c.tipo === 'data' ? ['Mais antiga primeiro', 'Mais recente primeiro'] : ['De A a Z', 'De Z a A'];
  const vals = tbValores(cfg, c), bq = tbNorm(f.txt).trim(), vis = bq ? vals.filter(x => tbAcha(x.lab, f.txt)) : vals, sel = f.sel, tot = vals.reduce((q, x) => q + x.n, 0);
  let h = '<div class="tb-mn" data-tbmn="' + id + '" data-k="' + kk + '" role="dialog" aria-label="Coluna ' + esc(c.rot) + '"><i class="tb-mn-pt"></i>' +
    '<div class="tb-mn-cab"><div class="tb-mn-t"><b>' + esc(c.rot) + '</b><small>' + tot + ' ' + esc(tbUn(cfg, tot)) + ' · ' + vals.length + (vals.length === 1 ? ' valor' : ' valores') + '</small></div>' +
    '<button type="button" class="tb-mn-tr' + (tr ? ' on' : '') + '" data-act="tb-trava" data-tb="' + id + '" data-k="' + kk + '" aria-pressed="' + tr + '" title="' + (tr ? 'Destravar: volta a poder mudar' : 'Travar: a ordem e o filtro desta coluna ficam assim, mesmo ao sair do app, até você destravar') + '">' + ico('tbCadeado') + '<span>' + (tr ? 'Travada' : 'Travar') + '</span></button></div>' +
    (tr ? '<p class="tb-mn-av">' + ico('tbCadeado') + 'Travada. Destrave para mudar a ordem ou o filtro.</p>' : '') +
    '<div class="tb-mn-corpo"><div class="tb-mn-g"><div class="tb-mn-hh"><span class="tb-mn-h">Ordenar</span><button type="button" class="tb-lk tb-mn-lp" data-act="tb-mnlimpa" data-tb="' + id + '" data-k="' + kk + '"' + (tbColFiltrada(cfg, k) && !tr ? '' : ' disabled') + '>Limpar esta coluna</button></div>' +
    '<button type="button" class="tb-mn-o tb-mn-ci' + (o ? ' on' : '') + '" data-act="tb-ociclo" data-tb="' + id + '" data-k="' + kk + '"' + dis + ' title="Cada toque troca: ordem padrão, ' + nomes[0].toLowerCase() + ', ' + nomes[1].toLowerCase() + '">' + ico(o === 'asc' ? 'tbAsc' : o === 'desc' ? 'tbDesc' : 'tbPad') + '<span>' + (o === 'asc' ? nomes[0] : o === 'desc' ? nomes[1] : 'Ordem padrão') + '</span><em>' + (o === 'asc' ? 'toque: inverte' : o === 'desc' ? 'toque: volta ao padrão' : 'toque: ordena') + '</em></button></div>';
  h += '<div class="tb-mn-g tb-mn-fg"><span class="tb-mn-h">Filtrar</span><label class="tb-mn-bs">' + ico('lupa') + '<input type="search" data-tbmnbusca="' + id + '" data-k="' + kk + '" value="' + esc(f.txt || '') + '" placeholder="Buscar em ' + esc(c.rot) + '" aria-label="Buscar em ' + esc(c.rot) + '"' + dis + '></label>';
  if (c.tipo === 'num') h += '<div class="tb-mn-nr"><label><small>De</small><input type="number" inputmode="decimal" data-tbmnmin="' + id + '" data-k="' + kk + '" value="' + esc(f.min == null ? '' : f.min) + '" placeholder="mínimo"' + dis + '></label><label><small>Até</small><input type="number" inputmode="decimal" data-tbmnmax="' + id + '" data-k="' + kk + '" value="' + esc(f.max == null ? '' : f.max) + '" placeholder="máximo"' + dis + '></label></div>';
  const chk = x => sel ? sel.indexOf(x.lab) >= 0 : !bq, todos = vis.length && vis.every(chk), algum = vis.some(chk);
  h += '<div class="tb-mn-l">' + (vis.length ? '<label class="tb-mn-li tb-mn-all"><input type="checkbox" data-tbmnall="' + id + '" data-k="' + kk + '"' + (todos ? ' checked' : '') + (!todos && algum ? ' data-meio="1"' : '') + dis + '><i class="tb-cx" aria-hidden="true"></i><span>' + (bq ? 'Marcar os encontrados' : 'Marcar todos') + '</span><em>' + vis.reduce((s, x) => s + x.n, 0) + '</em></label>' : '') +
    vis.slice(0, 400).map(x => '<label class="tb-mn-li"><input type="checkbox" data-tbmnv="' + id + '" data-k="' + kk + '" value="' + esc(x.lab) + '"' + (chk(x) ? ' checked' : '') + dis + '><i class="tb-cx" aria-hidden="true"></i><span' + (x.lab === '' ? ' class="tb-mn-vz"' : '') + '>' + esc(x.lab === '' ? '(em branco)' : x.lab) + '</span><em>' + x.n + '</em></label>').join('') +
    (!vis.length ? '<p class="tb-mn-nd">Nada com “' + esc(f.txt || '') + '”.</p>' : '') + '</div></div></div></div>';
  return h;
}
function tbMnRestaura() { const m = $('.tb-mn'); if (!m) return; const l = m.querySelector('.tb-mn-l'), cp = m.querySelector('.tb-mn-corpo'); if (cp && S._tbMnCorpo) cp.scrollTop = S._tbMnCorpo; if (l && S._tbMnScroll) l.scrollTop = S._tbMnScroll; }
/* o menu nasce embaixo da própria coluna, com a pontinha apontando para ela; no celular é uma folha que sobe de baixo */
function tbPosMenu() {
  const m = $('.tb-mn'); if (!m) return; const meio = m.querySelector('[data-meio]'); if (meio) meio.indeterminate = true;
  const th = $('.tb[data-tb="' + m.dataset.tbmn + '"] th[data-tbk="' + m.dataset.k + '"]');
  if (!th || innerWidth < 600) { m.classList.add('tb-mn-folha'); tbMnGuarda(m); return; }
  m.classList.remove('tb-mn-folha'); m.style.maxHeight = '';
  const r = th.getBoundingClientRect(), w = m.offsetWidth, hh = Math.min(m.scrollHeight, 640);
  let x = r.left; /* v0.7.29: a coluna de número também começa na esquerda */ x = Math.max(8, Math.min(x, innerWidth - w - 8));
  const baixo = innerHeight - r.bottom - 18, cima = r.top - 18, sobe = hh > baixo && cima > baixo; m.classList.toggle('tb-mn-cima', sobe);
  const alt = Math.min(hh, sobe ? cima : baixo), y = sobe ? r.top - 8 - alt : r.bottom + 8;
  m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.maxHeight = Math.max(200, alt) + 'px';
  m.style.setProperty('--tb-pt', Math.max(14, Math.min(w - 14, r.left + Math.min(r.width, 160) / 2 - x)) + 'px'); tbMnGuarda(m);
}
function tbMnGuarda(m) { S._tbMnSt = m.getAttribute('style') || ''; S._tbMnFolha = m.classList.contains('tb-mn-folha'); S._tbMnCima = m.classList.contains('tb-mn-cima'); }
addEventListener('resize', tbPosMenu);
addEventListener('scroll', e => { if (!S.tbMenu) return; const t = e.target;
  if (t && t.closest && t.closest('.tb-mn')) { if (t.classList.contains('tb-mn-l')) S._tbMnScroll = t.scrollTop; else if (t.classList.contains('tb-mn-corpo')) S._tbMnCorpo = t.scrollTop; return; }
  tbPosMenu(); }, true);
const tbCamada = Object.assign(() => tbMenuFecha(true), { tbmn: true }); /* no celular o Voltar fecha a folha */
function tbMenuAbre(id, k) {
  if (S.tbMenu && S.tbMenu.id === id && S.tbMenu.k === k) { tbMenuFecha(); return; }
  if (S.tbMenu) tbMnAoFechar(); S.tbMenu = { id, k }; S._tbMnVisto = ''; S._tbMnScroll = 0; S._tbMnCorpo = 0;
  if (innerWidth < 600 && layers.indexOf(tbCamada) < 0) layers.push(tbCamada);
  tbDesenha(id); setTimeout(() => { const i = $('.tb-mn [data-tbmnbusca]'); if (i && innerWidth >= 600 && !i.disabled) i.focus(); }, 30);
}
function tbMnAoFechar() { const m = S.tbMenu; S._tbMnVisto = ''; if (!m) return; const f = tbEstado(m.id).cf[m.k]; if (f && f.txt && (f.sel || !f.txt.trim())) { f.txt = ''; tbSalvaTrava(m.id); } }
function tbMenuFecha(peloVoltar) { if (!S.tbMenu) return; const id = S.tbMenu.id; tbMnAoFechar(); S.tbMenu = null; if (!peloVoltar) { const i = layers.indexOf(tbCamada); if (i >= 0) layers.splice(i, 1); } tbDesenha(id); }
/* toque fora (computador): some com o menu sem redesenhar a tabela */
function tbMenuFechaSolto() { const m = $('.tb-mn'); if (m) m.remove(); $$('th.tb-ab').forEach(x => x.classList.remove('tb-ab')); $$('.tb-hm[aria-expanded="true"]').forEach(x => x.setAttribute('aria-expanded', 'false')); tbMnAoFechar(); S.tbMenu = null; const i = layers.indexOf(tbCamada); if (i >= 0) layers.splice(i, 1); }
function tbMuda(id, fn) { const st = tbEstado(id); fn(st); st.limite = 100; tbSalvaTrava(id); tbDesenha(id); }
function tbMove(id, k, alvo, depois) { const st = tbEstado(id); const o = tbOrdenadas(TB[id]).map(c => c.k).filter(x => x !== k); const i = o.indexOf(alvo); if (i < 0) return; o.splice(depois ? i + 1 : i, 0, k); st.colOrd = o; tbGrava('ord-' + id, o); tbDesenha(id); }
/* arrastar o título para mudar a coluna de lugar (mouse) */
let tbDr = null;
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.tb-thr'); if (!b || e.button !== 0 || e.pointerType === 'touch') return; tbDr = { id: b.dataset.tb, k: b.dataset.k, x: e.clientX, y: e.clientY, th: b.closest('th'), on: false }; });
document.addEventListener('pointermove', e => {
  if (!tbDr) return;
  if (!tbDr.on) { if (Math.abs(e.clientX - tbDr.x) < 7 && Math.abs(e.clientY - tbDr.y) < 7) return; tbDr.on = true; tbDr.th.classList.add('tb-pega'); document.body.classList.add('tb-arrastando');
    tbDr.f = document.createElement('div'); tbDr.f.className = 'tb-fant'; tbDr.f.innerHTML = ico('tbArrasta') + '<span>' + esc(tbDr.th.textContent.trim()) + '</span>'; document.body.appendChild(tbDr.f); }
  tbDr.f.style.left = (e.clientX + 12) + 'px'; tbDr.f.style.top = (e.clientY + 10) + 'px';
  $$('.tb-alvo-e,.tb-alvo-d').forEach(x => x.classList.remove('tb-alvo-e', 'tb-alvo-d')); tbDr.alvo = null;
  const el = document.elementFromPoint(e.clientX, e.clientY), th = el && el.closest && el.closest('.tb[data-tb="' + tbDr.id + '"] th[data-tbk]');
  if (th && th !== tbDr.th) { const r = th.getBoundingClientRect(), dep = e.clientX > r.left + r.width / 2; th.classList.add(dep ? 'tb-alvo-d' : 'tb-alvo-e'); tbDr.alvo = { k: th.dataset.tbk, dep }; }
});
document.addEventListener('pointerup', () => { if (!tbDr) return; const d = tbDr; tbDr = null; if (!d.on) return;
  if (d.f) d.f.remove(); d.th.classList.remove('tb-pega'); document.body.classList.remove('tb-arrastando'); $$('.tb-alvo-e,.tb-alvo-d').forEach(x => x.classList.remove('tb-alvo-e', 'tb-alvo-d'));
  S._tbEngole = true; setTimeout(() => { S._tbEngole = false; }, 0); if (d.alvo) tbMove(d.id, d.k, d.alvo.k, d.alvo.dep); });
/* a largura das colunas ("como no Excel"): arrastar a borda do título; dois cliques (dois toques no celular): do tamanho do maior texto */
function tbLargCelulas(th) { const tr = th.parentNode, i = [...tr.children].indexOf(th), n = tr.children.length; return [th].concat([...th.closest('table').querySelectorAll('tbody tr')].filter(r => r.children.length === n).map(r => r.children[i])); }
function tbLargAplica(th, w) { tbLargCelulas(th).forEach(el => { el.style.width = el.style.minWidth = el.style.maxWidth = w + 'px'; el.classList.add('tb-cl'); }); }
function tbLargMede(th) { let m = 0; tbLargCelulas(th).forEach(el => { const c = el.cloneNode(true); c.classList.remove('tb-cl'); c.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;width:auto;min-width:0;max-width:none;white-space:nowrap'; c.querySelectorAll('.tb-rz').forEach(z => z.remove()); el.parentNode.appendChild(c); m = Math.max(m, c.scrollWidth); c.remove(); }); return Math.max(TB_LMIN, Math.min(TB_LMAX, Math.ceil(m) + 4)); }
function tbLargAjusta(z) { const th = z.closest('th'); if (!th) return; const w = tbLargMede(th); tbLargAplica(th, w); tbLargGuarda(z.dataset.tb, z.dataset.k, w); }
let tbRz = null;
const tbRzEngole = () => { S._tbEngole = true; clearTimeout(S._tbEngT); S._tbEngT = setTimeout(() => { S._tbEngole = false; }, 450); };
document.addEventListener('pointerdown', e => {
  const z = e.target.closest && e.target.closest('.tb-rz'); if (!z || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault(); e.stopPropagation(); const th = z.closest('th'); if (!th) return;
  const agora = Date.now(), ch = z.dataset.tb + '|' + z.dataset.k, tq = S._tbRzToque; S._tbRzToque = null;
  if (e.pointerType !== 'mouse' && tq && tq.ch === ch && agora - tq.t < 400) { tbLargAjusta(z); tbRzEngole(); return; }
  tbRz = { z, th, ch, x: e.clientX, w0: th.getBoundingClientRect().width, mexeu: false, toque: e.pointerType !== 'mouse' }; z.classList.add('on'); try { z.setPointerCapture(e.pointerId); } catch (er) {}
}, true);
document.addEventListener('pointermove', e => { if (!tbRz) return; const dx = e.clientX - tbRz.x; if (!tbRz.mexeu && Math.abs(dx) < 3) return;
  if (!tbRz.mexeu) { tbRz.mexeu = true; document.body.classList.add('tb-larg'); } e.preventDefault(); tbLargAplica(tbRz.th, Math.max(TB_LMIN, Math.min(TB_LMAX, Math.round(tbRz.w0 + dx)))); }, true);
function tbRzSolta() { const r = tbRz; if (!r) return; tbRz = null; r.z.classList.remove('on'); document.body.classList.remove('tb-larg');
  if (r.mexeu) { tbLargGuarda(r.z.dataset.tb, r.z.dataset.k, r.th.getBoundingClientRect().width); tbRzEngole(); } else if (r.toque) S._tbRzToque = { ch: r.ch, t: Date.now() }; }
document.addEventListener('pointerup', tbRzSolta, true); document.addEventListener('pointercancel', tbRzSolta, true);
document.addEventListener('dblclick', e => { const z = e.target.closest && e.target.closest('.tb-rz'); if (!z) return; e.preventDefault(); e.stopPropagation(); tbLargAjusta(z); }, true);
/* ---- eventos ---- */
document.addEventListener('input', e => {
  const t = e.target; if (!t || !t.getAttribute) return; const mb = t.getAttribute('data-tbmnbusca') || t.getAttribute('data-tbmnmin') || t.getAttribute('data-tbmnmax'); if (!mb) return;
  const k = t.dataset.k, campo = t.hasAttribute('data-tbmnbusca') ? 'txt' : t.hasAttribute('data-tbmnmin') ? 'min' : 'max', sel = '[data-tbmn' + (campo === 'txt' ? 'busca' : campo) + '="' + mb + '"]', st = tbEstado(mb);
  (st.cf[k] = st.cf[k] || {})[campo] = t.value; st.limite = 100;
  clearTimeout(S._tbT); S._tbT = setTimeout(() => { const pos = t.selectionStart; tbSalvaTrava(mb); S._tbMnScroll = 0; tbDesenha(mb); const n = $(sel); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} } }, 180);
});
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.getAttribute) return; const mv = t.getAttribute('data-tbmnv') || t.getAttribute('data-tbmnall');
  if (mv) { const cfg = TB[mv], k = t.dataset.k, c = cfg.cols.find(x => x.k === k), st = tbEstado(mv), f = st.cf[k] = st.cf[k] || {};
    const vals = tbValores(cfg, c).map(x => x.lab), bq = tbNorm(f.txt).trim(), vis = bq ? vals.filter(x => tbAcha(x, f.txt)) : vals; let sel = f.sel ? f.sel.slice() : bq ? [] : vals.slice();
    if (t.hasAttribute('data-tbmnall')) { if (t.checked) vis.forEach(x => { if (sel.indexOf(x) < 0) sel.push(x); }); else sel = sel.filter(x => vis.indexOf(x) < 0); }
    else { if (t.checked) { if (sel.indexOf(t.value) < 0) sel.push(t.value); } else sel = sel.filter(x => x !== t.value); }
    f.sel = vals.every(x => sel.indexOf(x) >= 0) ? null : sel; const l = $('.tb-mn-l'), cp = $('.tb-mn-corpo'); S._tbMnScroll = l ? l.scrollTop : 0; S._tbMnCorpo = cp ? cp.scrollTop : 0; tbMuda(mv, () => {}); return; }
  const id = t.getAttribute('data-tbcol'); if (!id) return; const st = tbEstado(id), cfg = TB[id], k = t.value;
  if (t.checked) st.ocultas = st.ocultas.filter(x => x !== k);
  else { if (cfg.cols.filter(c => !c.fixa && st.ocultas.indexOf(c.k) < 0).length <= 1) { t.checked = true; toast('Deixe pelo menos uma coluna.'); return; } st.ocultas.push(k); delete st.cf[k]; if (st.ordem && st.ordem.k === k) st.ordem = null; delete st.trava[k]; tbSalvaTrava(id); }
  tbGrava('col-' + id, st.ocultas); tbDesenha(id);
});
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act]');
  if (S.tbMenu && innerWidth >= 600 && !(e.target.closest && (e.target.closest('.tb-mn') || e.target.closest('[data-act="tb-menu"]')))) { const linha = e.target.closest && e.target.closest('tr[data-act="tb-lin"]'); tbMenuFechaSolto(); if (linha) { e.stopPropagation(); return; } }
  if (!t || !/^tb-/.test(t.dataset.act)) return;
  e.stopPropagation(); const a = t.dataset.act, id = t.dataset.tb, k = t.dataset.k, st = id ? tbEstado(id) : null, cfg = id ? TB[id] : null;
  if (a === 'tb-mn-x') tbMenuFecha();
  else if (a === 'tb-menu') { if (S._tbEngole) return; tbMenuAbre(id, k); }
  else if (a === 'tb-ociclo') { const at = st.ordem && st.ordem.k === k ? st.ordem.dir : ''; if (st.ordem && st.ordem.k !== k && st.trava[st.ordem.k]) { toast('A ordem está travada na coluna ' + (cfg.cols.find(c => c.k === st.ordem.k) || {}).rot + '. Destrave lá para ordenar por esta.'); return; } tbMuda(id, s => { s.ordem = !at ? { k, dir: 'asc' } : at === 'asc' ? { k, dir: 'desc' } : null; }); }
  else if (a === 'tb-trava') tbMuda(id, s => { if (s.trava[k]) delete s.trava[k]; else s.trava[k] = true; });
  else if (a === 'tb-mnlimpa') tbMuda(id, s => { delete s.cf[k]; });
  else if (a === 'tb-ordpad') { st.colOrd = []; tbGrava('ord-' + id, null); tbDesenha(id); }
  else if (a === 'tb-cols') { st.colsAberto = !st.colsAberto; tbDesenha(id); }
  else if (a === 'tb-xlsx') tbPlanilha(id);
  else if (a === 'tb-imp') tbImprimir(id);
  else if (a === 'tb-mais') { st.limite += 100; tbDesenha(id); }
  else if (a === 'tb-lin') { if (cfg && cfg.aoClicar) cfg.aoClicar(t.dataset.id); }
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && S.tbMenu) { e.preventDefault(); e.stopPropagation(); tbMenuFecha(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr[data-act="tb-lin"]')) { e.preventDefault(); e.target.click(); }
}, true);

/* ---------- v0.7.33 · planilha e impressão da tabela (ITENS 949 e 950, ideia 894), como na Cwork ---------- */
const tbDataLonga = d => (d && /^\d{4}-\d\d-\d\d/.test(d) ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : d || '');
const tbNumTxt = (v, dec) => (dec ? v.toFixed(dec) : String(Math.round(v * 100) / 100)).replace('.', ',');
/* o que está na tela: as colunas que aparecem, o filtro e a ordem; números ficam número na planilha */
function tbLinhasTexto(cfg) {
  const cols = tbVisiveis(cfg), l = tbFiltrar(cfg);
  return { cols, l, cab: cols.map(c => c.rot), linhas: l.map(r => cols.map(c => { const v = c.v(r); if (c.tipo === 'num') return typeof v === 'number' && isFinite(v) ? v : ''; if (c.tipo === 'data') return tbDataLonga(v); const t = tbRot(c, r); return t == null ? '' : String(t); })) };
}
/* ITEM 949 OPÇÃO 2: nas tabelas de talhões, mais uma coluna por indicador de praga, com o valor da última visita (a média dos pontos, como no Resumo) */
function tbPragasColunas(d) {
  if (!d.l.length || !d.l[0].a) return;
  const inds = []; (D.pragas || []).forEach(g => (g.indicadores || []).forEach(i => inds.push({ g, i })));
  inds.forEach(x => d.cab.push(x.g.nome + ((x.g.indicadores || []).length > 1 ? ' (' + x.i.nome + ')' : '')));
  d.l.forEach((r, k) => { let dia = null; try { dia = DIAS(r.a).length ? diaDe(r.a, 0) : null; } catch (e) { dia = null; }
    inds.forEach(x => { let v = ''; if (dia) { const rs = Sev.resultado({ pontos: dia.pontos, data: dia.data }, x.i, r.a.metodologia); if (rs && typeof rs.v === 'number' && isFinite(rs.v)) v = Math.round(rs.v * 100) / 100; } d.linhas[k].push(v); }); });
}
const tbArqNome = cfg => 'monitoramento-' + String(cfg.titulo || cfg.id).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + hojeStr() + '.xlsx';
function tbPlanilha(id) {
  const cfg = TB[id]; if (!cfg) return; const d = tbLinhasTexto(cfg); if (cfg.comPragas) tbPragasColunas(d);
  const nome = tbArqNome(cfg); plBaixar(plXlsx(cfg.titulo || 'Planilha', d.cab, d.linhas), nome); toast('Planilha baixada: ' + nome);
}
/* ITEM 950: a folha da Cwork (A4 deitada, título, fazenda, data e quantos; sem cor; números à esquerda) */
function tbImprimir(id) {
  const cfg = TB[id]; if (!cfg) return; const d = tbLinhasTexto(cfg), n = d.linhas.length; const fz = FAZ_NOME() === 'Fazenda' ? '' : FAZ_NOME(); /* sem nome de fazenda gravado, não inventa um */
  let p = document.getElementById('tb-imp'); if (!p) { p = document.createElement('div'); p.id = 'tb-imp'; document.body.appendChild(p); }
  p.innerHTML = '<div class="imp-cab"><b>' + esc(cfg.titulo || '') + '</b><span>' + (fz ? esc(fz) + ' · ' : '') + esc(tbDataLonga(hojeStr())) + ' · ' + n + ' ' + esc(n === 1 ? (cfg.unidade1 || cfg.unidade) : cfg.unidade) + '</span></div><table><thead><tr>' + d.cab.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    d.linhas.map(l => '<tr>' + l.map((v, i) => '<td>' + esc(typeof v === 'number' ? tbNumTxt(v, d.cols[i].dec) : v) + '</td>').join('') + '</tr>').join('') + '</tbody></table><div class="imp-pe">Monitoramento · EFCwork</div>';
  document.body.classList.add('imprimindo'); setTimeout(() => { try { window.print(); } catch (e) {} document.body.classList.remove('imprimindo'); }, 50);
}

