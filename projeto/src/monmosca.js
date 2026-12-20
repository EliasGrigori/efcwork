/* EFCwork · monmosca.js — Relatórios › Monitoramento › Mosca (v0.6.99). Prefixo: mm.
   Decisões do Elias por questionário (15/12/2026), antes do desenho:
   - limites do MAD por cultura com dois níveis, Controle e Dano, como as pragas; os números quem põe é ele (nada vem preenchido);
   - a tela dos limites fica aqui (botão Limites); a lista de culturas vem dos talhões cadastrados; só o Líder ★ ou o Administrador muda;
   - o relatório mostra a coleta mais nova de cada armadilha (sugestão aceita: "a que você sugerir"); tocar na linha abre o histórico dela;
   - texto pronto para o WhatsApp, com Copiar e Compartilhar, como o resumo do dia;
   - a leitura vale pelo mesmo "Limite de dias" das visitas; passou, fica Vencida e não pinta o talhão (no Monitoramento v0.7.43, ITEM 953);
   - talhão com várias armadilhas: vale o maior MAD (no Monitoramento).
   Lê mon_moscas, mon_fixos e mon_config (o que o Monitoramento grava) e sv2_talhoes (cultura e desenho), só com a aba aberta (monresumo.js).
   Grava só madLimites em mon_config/geral, pela porta do Monitoramento (as regras já deixam o Líder gravar a configuração: nada novo no Firebase). */
const MM_SIT = { E: ['Equilíbrio', 'ok'], C: ['Controle', 'wa'], D: ['Dano', 'cr'], V: ['Vencida', ''], L: ['Sem limite', ''], P: ['Primeira coleta', ''] };
const mmChave = c => String(c || '').trim().toUpperCase();
const mmNum = v => (v == null || !isFinite(v) ? '—' : String(Math.round(v * 100) / 100).replace('.', ','));
const mmCfg = () => (S.mr.cfg && S.mr.cfg.find(x => x.id === 'geral')) || {};
const mmLimDias = () => +(mmCfg().limiteDias || 0);
function mmLimite(cultura) { const L = mmCfg().madLimites || {}, x = L[mmChave(cultura)]; return x && typeof x.c === 'number' && typeof x.d === 'number' && x.c <= x.d ? x : null; }
const mmPodeLim = () => !!S.user && isSup(S.user);
/* o desenho do talhão (o mesmo código do Monitoramento: geo.js, dec1 e dentro) */
function mmDec1(str) {
  const out = []; let i = 0, la = 0, lo = 0;
  const num = () => { let r = 0, sh = 0, b; do { if (i >= str.length) { i = str.length + 1; return NaN; } b = str.charCodeAt(i++) - 63; r += (b & 0x1f) * Math.pow(2, sh); sh += 5; } while (b >= 0x20); return r % 2 ? -(r + 1) / 2 : r / 2; };
  while (i < str.length) { la += num(); if (i >= str.length) return null; lo += num(); out.push([la / 1e6, lo / 1e6]); }
  return i !== str.length ? null : out;
}
function mmAnel(t) {
  if (!t || typeof t.geo !== 'string') return null; if (t._mmGeo === t.geo) return t._mmAnel;
  const r = t.geo.split(' ').filter(Boolean)[0], a = r && /^[\x3f-\x7e]+$/.test(r) ? mmDec1(r) : null;
  const ok = a && a.length > 2 && a.every(p => isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180) ? a : null;
  try { Object.defineProperty(t, '_mmGeo', { value: t.geo, writable: true, configurable: true }); Object.defineProperty(t, '_mmAnel', { value: ok, writable: true, configurable: true }); } catch (e) {}
  return ok;
}
function mmDentro(p, P) { let w = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const yi = P[i][0], xi = P[i][1], yj = P[j][0], xj = P[j][1]; if (((yi > p[0]) !== (yj > p[0])) && (p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi)) w = !w; } return w; }
/* como o Monitoramento: só talhão ativo, com desenho e fora do pousio */
const mmTalAtivo = t => t && t.ativo !== false && !t.fim && t.geo && !/^pousio$/i.test(String(t.cultura || '').trim());
function mmTalhaoDe(f) { if (!f || !Array.isArray(f.pos)) return null; return (S.mr.tal || []).find(t => { if (!mmTalAtivo(t)) return false; const a = mmAnel(t); return !!a && mmDentro(f.pos, a); }) || null; }
const mmVivo = x => x && !x.apagado;
const mmArmadilhas = () => (S.mr.fixos || []).filter(f => mmVivo(f) && f.tipo === 'Armadilha' && Array.isArray(f.pos));
const mmLeituras = id => (S.mr.moscas || []).filter(x => mmVivo(x) && x.fixoId === id && /^\d{4}-\d\d-\d\d$/.test(x.data || '')).sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : String(b.criado || '').localeCompare(String(a.criado || ''))));
const mmDias = (de, ate) => Math.round((Date.UTC(+ate.slice(0, 4), +ate.slice(5, 7) - 1, +ate.slice(8, 10)) - Date.UTC(+de.slice(0, 4), +de.slice(5, 7) - 1, +de.slice(8, 10))) / 86400000);
/* uma linha por armadilha, com a coleta mais nova */
function mmLinhas() {
  const hoje = hojeISO(), lim = mmLimDias();
  return mmArmadilhas().map(f => {
    const t = mmTalhaoDe(f), ls = mmLeituras(f.id), x = ls[0] || null, L = t ? mmLimite(t.cultura) : null, idade = x ? mmDias(x.data, hoje) : null;
    let sit = '';
    if (x) sit = x.mad == null ? 'P' : lim > 0 && idade > lim ? 'V' : !L ? 'L' : (x.mad >= L.d ? 'D' : x.mad >= L.c ? 'C' : 'E');
    return { id: f.id, nome: f.nome || 'Armadilha', modelo: f.modelo || '', tal: t ? (t.codigo || t.id) : '', talId: t ? t.id : '', cultura: t ? mmChave(t.cultura) : '', lim: L, x, ls, sit, idade };
  });
}
const mmPill = r => (r.sit ? '<span class="pill ' + esc(MM_SIT[r.sit][1]) + '">' + esc(MM_SIT[r.sit][0]) + '</span>' : '<span class="pill">Sem coleta</span>');
const mmSitNome = r => (r.sit ? MM_SIT[r.sit][0] : 'Sem coleta');

/* ---------- a parte Mosca ---------- */
function mmTela(marca) {
  const ls = mmLinhas(), sup = mmPodeLim();
  const acima = ls.filter(r => r.sit === 'C' || r.sit === 'D'), dano = ls.filter(r => r.sit === 'D');
  const meta = [metaN('Armadilhas', ls.length), metaN('Acima do limite', acima.length, acima.length ? 'wa' : ''), metaN('Em Dano', dano.length, dano.length ? 'cr' : '')];
  const acoes = '<div class="mm-acs">' + (sup ? '<button type="button" class="bt" data-act="mm-lim">' + ic('lapis') + 'Limites</button>' : '') +
    (ls.some(r => r.x) ? '<button type="button" class="bt" data-act="mm-copia">' + ic('copia') + 'Copiar</button><button type="button" class="bt pr" data-act="mm-comp">' + ic('envia') + 'Compartilhar</button>' : '') + '</div>';
  const c = cabecalho({ titulo: 'Mosca-das-frutas', abaNome: 'Monitoramento', meta: meta, acoes: acoes }) + marca;
  if (!ls.length) return c + '<section class="pn"><div class="vazio">' + ic('lista') + '<b>Nenhuma armadilha ainda.</b><span>As armadilhas se cadastram no Monitoramento, em Mais › Pontos fixos.</span></div></section>';
  const cols = [{ k: 'ar', rot: 'Armadilha', fixa: true, v: r => r.nome, cls: 'forte' },
    { k: 'ta', rot: 'Talhão', v: r => r.tal || 'fora dos talhões' },
    { k: 'cu', rot: 'Cultura', v: r => r.cultura },
    { k: 'dt', rot: 'Última coleta', tipo: 'data', v: r => (r.x ? r.x.data : '') },
    { k: 'mo', rot: 'Moscas', tipo: 'num', v: r => (r.x ? r.x.moscas : null) },
    { k: 'di', rot: 'Dias', tipo: 'num', v: r => (r.x && r.x.dias != null ? r.x.dias : null) },
    { k: 'md', rot: 'MAD', tipo: 'num', v: r => (r.x && r.x.mad != null ? r.x.mad : null), html: r => esc(r.x && r.x.mad != null ? mmNum(r.x.mad) : '—') },
    { k: 'st', rot: 'Situação', v: mmSitNome, html: mmPill }];
  return c + tbHTML({ id: 'mm-lista', titulo: 'Mosca-das-frutas', unidade: 'armadilhas', unidade1: 'armadilha', linhas: ls, aoClicar: mmAbre,
    busca: r => [r.nome, r.tal, r.cultura, r.modelo, mmSitNome(r)].join(' '), vazio: 'Nada com este filtro.', cols: cols });
}

/* ---------- a janela da armadilha: o histórico ---------- */
function mmAbre(id) { S.mmId = id; gvAbrir(mmGaveta); }
function mmGaveta() {
  const r = mmLinhas().find(x => x.id === S.mmId); if (!r) return null;
  const lim = r.lim ? 'Controle a partir de ' + mmNum(r.lim.c) + ' · Dano a partir de ' + mmNum(r.lim.d) : (r.cultura ? 'sem limite para ' + r.cultura : '');
  const ult = r.ls.slice(0, 12);
  const hist = ult.length ? '<p class="gv-h">Coletas</p><div class="mm-hist">' + ult.map(x => '<span>' + esc(fmtD(x.data)) + '</span><span class="num">' + esc(x.moscas + (x.moscas === 1 ? ' mosca' : ' moscas')) + '</span><span class="num">' + esc(x.dias != null ? x.dias + (x.dias === 1 ? ' dia' : ' dias') : 'primeira') + '</span><b class="num">' + esc(x.mad != null ? 'MAD ' + mmNum(x.mad) : '—') + '</b>').join('') + '</div>' : '<p class="gv-h">Ainda sem coleta.</p>';
  return { ico: 'monitora', sub: 'Mosca-das-frutas' + (r.modelo ? ' · ' + r.modelo : ''), titulo: r.nome, pill: mmPill(r),
    corpo: gvCampos([['Talhão', r.tal || 'fora dos talhões'], ['Cultura', r.cultura], ['Limite do MAD', lim], ['Leitura', r.x ? (r.idade === 0 ? 'hoje' : r.idade === 1 ? 'ontem' : 'há ' + r.idade + ' dias') + (r.sit === 'V' ? ', passou do limite de dias' : '') : '']]) + hist,
    rodape: '<button type="button" class="bt" data-act="gv-fecha">' + ic('x') + 'Fechar</button>' };
}

/* ---------- os limites por cultura ---------- */
function mmCulturas() { const s = {}; (S.mr.tal || []).forEach(t => { if (mmTalAtivo(t) || (t && t.ativo !== false && !t.fim && t.cultura && !/^pousio$/i.test(String(t.cultura).trim()))) { const k = mmChave(t.cultura); if (k) s[k] = 1; } }); Object.keys(mmCfg().madLimites || {}).forEach(k => { s[k] = 1; }); return Object.keys(s).sort((a, b) => a.localeCompare(b, 'pt-BR')); }
function mmLimAbre() {
  if (!mmPodeLim()) return aviso('Só o Líder ★ ou o Administrador muda os limites');
  const cs = mmCulturas(), L = mmCfg().madLimites || {}, f = { k: 'mmLim', cs: cs };
  cs.forEach((k, i) => { const x = L[k]; f['c' + i] = x && x.c != null ? mmNum(x.c) : ''; f['d' + i] = x && x.d != null ? mmNum(x.d) : ''; });
  lcAbrir(f);
}
LC_FORM.mmLim = f => {
  const linhas = f.cs.map((k, i) => '<div class="mm-lr"><b>' + esc(k) + '</b>' + lcIn('c' + i, f['c' + i], ' inputmode="decimal" aria-label="Controle de ' + esc(k) + '" placeholder="—"') + lcIn('d' + i, f['d' + i], ' inputmode="decimal" aria-label="Dano de ' + esc(k) + '" placeholder="—"') + '</div>').join('');
  return { ico: 'lapis', sub: 'Mosca-das-frutas · MAD (moscas por armadilha por dia)', titulo: 'Limites por cultura',
    corpo: lcMsg() + (f.cs.length ? '<div class="mm-lim"><div class="mm-lr mm-lh"><span>Cultura</span><span>Controle</span><span>Dano</span></div>' + linhas + '</div>' : lcAv('Nenhuma cultura nos talhões. A cultura se escreve em Coletas › Cadastros › Talhões.')),
    rodape: lcPe('mm-lim-ok', 'Salvar') };
};
function mmLimOk() {
  const f = S.fm; if (!f || f.k !== 'mmLim') return; const L = {};
  const n = s => { s = String(s == null ? '' : s).trim().replace(',', '.'); return s === '' ? null : /^\d+(\.\d+)?$/.test(s) ? +s : NaN; };
  for (let i = 0; i < f.cs.length; i++) {
    const k = f.cs[i], c = n(f['c' + i]), d = n(f['d' + i]);
    if (c == null && d == null) continue;
    if (c == null || d == null) return lcErro(k + ': escreva Controle e Dano (ou deixe os dois vazios).');
    if (isNaN(c) || isNaN(d)) return lcErro(k + ': use só números (ex.: 0,5).');
    if (c > d) return lcErro(k + ': o Controle não pode passar do Dano.');
    L[k] = { c: c, d: d };
  }
  const P = window.CworkPonteMonitoramento && window.CworkPonteMonitoramento.nuvem; if (!P) return lcErro('O Monitoramento não está ligado neste Cwork.');
  const uid = S.user && S.user.id, junta = () => Object.assign({}, mmCfg(), { madLimites: L });
  return P.update('config', 'geral', { madLimites: L }, uid).catch(e => { if ((e && e.code) === 'not-found' || /No document|not.?found/i.test(String(e && e.message))) { const g = junta(); delete g.id; delete g.srv; return P.set('config', 'geral', g, uid); } throw e; })
    .then(() => { try { Audit.log({ acao: 'monitoramento_mad', entidade: 'mon_config', entidadeId: 'geral', resumo: 'Mudou os limites do MAD: ' + (Object.keys(L).map(k => k + ' ' + mmNum(L[k].c) + '/' + mmNum(L[k].d)).join(', ') || 'nenhum') }); } catch (e) {} gvFechar(); aviso('Limites guardados.'); },
      e => lcErro((e && e.code) === 'permission-denied' ? 'A nuvem recusou: falta colar as regras do Monitoramento no Firebase.' : 'Não deu para guardar: ' + String((e && e.message) || e)));
}

/* ---------- o texto para o WhatsApp ---------- */
function mmTexto() {
  const ls = mmLinhas(), e = S.empresa || {}, L = [], hoje = hojeISO();
  L.push('Mosca-das-frutas' + (e.nome ? ' · ' + e.nome : '')); L.push('Situação em ' + fmtD(hoje)); L.push('');
  const com = ls.filter(r => r.x), ac = com.filter(r => r.sit === 'C' || r.sit === 'D').sort((a, b) => (b.x.mad || 0) - (a.x.mad || 0));
  L.push('Armadilhas com coleta: ' + com.length + ' de ' + ls.length);
  L.push('Acima do limite:' + (ac.length ? '' : ' nenhuma'));
  ac.forEach(r => L.push('- ' + r.nome + (r.tal ? ' (' + r.tal + ')' : '') + ': MAD ' + mmNum(r.x.mad) + ', ' + MM_SIT[r.sit][0]));
  const tal = {}; com.forEach(r => { if (!r.tal || r.x.mad == null || r.sit === 'V') return; if (!tal[r.tal] || r.x.mad > tal[r.tal]) tal[r.tal] = r.x.mad; });
  const ks = Object.keys(tal).sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
  if (ks.length) { L.push(''); L.push('MAD por talhão (o maior):'); ks.forEach(k => L.push('- ' + k + ': ' + mmNum(tal[k]))); }
  return L.join('\n');
}
function mmCopia() { return mrCopiaTxt(mmTexto()).then(ok => aviso(ok ? 'Texto copiado. Cole no WhatsApp.' : 'Não deu para copiar.')); }
function mmComp() { const t = mmTexto(); if (navigator.share) return navigator.share({ text: t }).catch(e => { if (!(e && e.name === 'AbortError')) return mmCopia(); }); return mmCopia(); }
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act^="mm-"]'); if (!t) return;
  const a = t.getAttribute('data-act');
  if (a === 'mm-lim') mmLimAbre(); else if (a === 'mm-lim-ok') mmLimOk(); else if (a === 'mm-copia') mmCopia(); else if (a === 'mm-comp') mmComp();
});
