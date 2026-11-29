/* EFCwork · aguafila.js — COLETAS › ÁGUA: a FILA do rodízio dos bebedouros (v0.6.54). Prefixo: af.
   Regras do Elias (28/11/2026, questionários; dossiê):
   - Cada bebedouro tem a "vez": a data da última coleta que conta no rodízio (rodízio ou recoleta). A MESCLADA não conta (não mexe na fila)
     e a avulsa também não. A fila é a ordem: quem entrou de novo no rodízio (bebedouro novo ou que voltou) primeiro; depois quem está há
     mais tempo sem a vez (entre os que entraram, o que entrou por último vai primeiro); empate: o não conforme mais recente; empate de novo: o que mais deu não conforme na história; depois o código.
   - A mesclada (uma amostra com a água de todos) vem depois que TODOS os bebedouros ativos passaram uma vez desde a última mesclada
     (5 bebedouros, 2 por vez: 2, 2, 1 + o mais antigo, mesclada).
   - Não conforme: a recoleta repete só o ponto não conforme e vem junto o próximo da fila (fica o número da vez; dá para marcar mais um).
     Mesclada não conforme: recoleta de todos, um por um, no mesmo envio (dá para tirar). A recoleta conta como a vez do ponto.
   - Coleta confirmada (transporte alinhado; água tem 24 h até o laboratório) guarda a lista dela. Bebedouro que volta ao rodízio entra na
     primeira coleta ainda não confirmada; bebedouro que sai é trocado pelo próximo da fila, mesmo numa coleta confirmada.
   - Tirar e voltar ao rodízio: Coletas › Cadastros › Pontos de água (só mexe na água; o bebedouro continua no Cloro). Em manutenção no Cloro
     sai da água sozinho (agBebs só olha os ativos). Dados no projeto "legado" (sv2_aguaproj): pontos, entradas { id: ts }, saidas { id: {...} }.
   Nada disso grava a fila: ela é calculada das coletas e do projeto a cada vez. */
const AF_N = 4; /* as próximas 4 coletas (decisão de 28/11) */
const afConta = c => c.situacao !== 'cancelada' && (c.tipoColeta === 'rodizio' || c.tipoColeta === 'recoleta');
/* revisor da v0.6.54: as contas valem só durante o mesmo desenho de tela (somem na próxima tarefa do navegador), para não pesar no celular */
const AF_MEMO = {}; let _afMemoVivo = false;
function afMemo(k, fn) { if (!_afMemoVivo) { _afMemoVivo = true; Promise.resolve().then(() => { Object.keys(AF_MEMO).forEach(x => delete AF_MEMO[x]); _afMemoVivo = false; }); } return k in AF_MEMO ? AF_MEMO[k] : (AF_MEMO[k] = fn()); }
const afVezes = () => afMemo('vezes', () => { const m = {}; agAtivas().forEach(c => { if (afConta(c)) agBebIds(c).forEach(id => { if (!m[id] || c.data > m[id]) m[id] = c.data; }); }); return m; });
function afVez(bebId) { return afVezes()[bebId] || ''; }
function afEntrada(b) {
  const L = pjLegado(), e = (L.entradas || {})[b.id];
  return [e, b.ativoDesde, b.criadoEm].filter(Boolean).map(x => agDia(x)).sort().pop() || '';
}
function afNC() { return afMemo('nc', afNC0); }
function afNC0() { /* não conforme por bebedouro: o mais recente e quantos na história (a mesclada não diz de qual veio) */
  const m = {};
  agAtivas().filter(c => agNC(c) && c.tipoColeta !== 'mesclada').forEach(c => agBebIds(c).forEach(id => {
    const d = c.laudoEm || c.data, x = m[id] = m[id] || { ult: '', n: 0 }; x.n++; if (d > x.ult) x.ult = d; }));
  return m;
}
const afUltMesclada = () => agAtivas().filter(c => c.tipoColeta === 'mesclada').map(c => c.data).sort().pop() || '';
/* ordem da fila com as vezes do momento (v), entradas (e) e não conformes (nc) */
function afOrdena(bebs, v, e, nc) {
  const pr = b => e[b.id] && (!v[b.id] || e[b.id] > v[b.id]) ? 1 : 0;
  return bebs.slice().sort((a, b) => pr(b) - pr(a) || (pr(a) && pr(b) ? String(e[b.id]).localeCompare(String(e[a.id])) : 0) || (v[a.id] || '0000').localeCompare(v[b.id] || '0000') ||
    ((nc[b.id] || {}).ult || '').localeCompare((nc[a.id] || {}).ult || '') || ((nc[b.id] || {}).n || 0) - ((nc[a.id] || {}).n || 0) || agCmp(a.codigo, b.codigo));
}
function afOrdem() { const bs = agBebs(), v = {}, e = {}; bs.forEach(b => { v[b.id] = afVez(b.id); e[b.id] = afEntrada(b); }); return afOrdena(bs, v, e, afNC()); }
/* recoletas do rodízio, uma por bebedouro (a mesclada abre uma para cada um que ainda não foi recoletado) */
function afRecs() {
  const ids = agBebs().map(b => b.id), out = [];
  agRecoletasPend().forEach(r => { if (r.beb ? ids.indexOf(r.beb) >= 0 : agBebIds(r.c).some(id => ids.indexOf(id) >= 0)) out.push(r); });
  return out;
}
const afRecBebs = r => r.beb ? [r.beb] : agBebIds(r.c);
/* as próximas n coletas do rodízio: { oc, data, hora, sit, tipo, bebs[], junto[], recs[], troca[], aguardando } */
function afFila(n) { n = n || AF_N; return afMemo('fila' + n, () => afFila0(n)); }
function afFila0(n) {
  const L = pjLegado(), bebs = agBebs(), porVez = agPorVez(), mesc = L.mesclada !== false, nc = afNC(), ocs = pjPendentes(L, n);
  if (!bebs.length) return [];
  const v = {}, e = {}, porId = {}; bebs.forEach(b => { v[b.id] = afVez(b.id); e[b.id] = afEntrada(b); porId[b.id] = b; });
  let ultM = afUltMesclada(), recs = afRecs(); const out = [];
  const passou = () => bebs.every(b => v[b.id] && v[b.id] > ultM);
  const guardados = i => { const g = new Set(); ocs.slice(i + 1).forEach(y => { const c2 = (L.confirmadas || {})[y.oc]; if (c2 && Array.isArray(c2.bebIds) && c2.tipo !== 'mesclada') c2.bebIds.forEach(id => g.add(id)); }); return g; };
  const pendCiclo = () => agAtivas().some(c => afConta(c) && c.data > ultM && c.resultado === 'PENDENTE' && agBebIds(c).some(id => porId[id]));
  ocs.forEach((x, i) => {
    const cf = (L.confirmadas || {})[x.oc], fixo = cf && Array.isArray(cf.bebIds) ? cf : null, it = Object.assign({ tipo: 'rodizio', bebs: [], junto: [], recs: [], troca: [], aguardando: false }, x);
    const gd = guardados(i);
    const tira = l => { const usados = new Set(l.concat(fixo ? fixo.bebIds : [])), livres = bebs.filter(b => !usados.has(b.id)), fora = livres.filter(b => !gd.has(b.id));
      return afOrdena(fora, v, e, nc).concat(afOrdena(livres.filter(b => gd.has(b.id)), v, e, nc)); }; /* os guardados numa confirmada mais adiante só entram se faltar gente */
    if (fixo && fixo.tipo === 'mesclada') { it.tipo = 'mesclada'; it.bebs = bebs.map(b => b.id); ultM = x.data; }
    else if (fixo) { /* confirmada: a lista fica; quem saiu do rodízio é trocado pelo próximo da fila */
      it.tipo = fixo.tipo === 'recoleta' ? 'recoleta' : 'rodizio';
      const sd = L.saidas || {}, foi = id => !porId[id] || (sd[id] && String(sd[id].ts || '') > String(cf.ts || '')); /* saiu depois de confirmar: não volta para esta, mesmo que volte ao rodízio */
      const fica = fixo.bebIds.filter(id => !foi(id)), saiu = fixo.bebIds.filter(foi);
      const entra = tira(fica).slice(0, saiu.length).map(b => b.id);
      saiu.forEach((id, k) => { if (entra[k]) it.troca.push({ sai: id, entra: entra[k] }); });
      it.bebs = fica.concat(entra);
      if (it.tipo === 'recoleta') { const rk = new Set(fixo.recKeys || []); it.recs = recs.filter(r => rk.has(r.key)); recs = recs.filter(r => !rk.has(r.key)); it.junto = it.bebs.filter(id => !it.recs.some(r => afRecBebs(r).indexOf(id) >= 0)); if (!it.recs.length) { it.tipo = 'rodizio'; it.junto = []; } }
    } else if (recs.length) { /* recoleta: só os pontos não conformes + o próximo da fila até o número da vez */
      it.tipo = 'recoleta'; it.recs = recs; recs = [];
      const rb = Array.from(new Set(it.recs.reduce((a, r) => a.concat(afRecBebs(r)), []))).filter(id => porId[id]);
      it.junto = tira(rb).slice(0, Math.max(0, porVez - rb.length)).map(b => b.id); it.bebs = rb.concat(it.junto);
    } else if (mesc && bebs.length > 1 && passou() && !ocs.slice(i + 1).some(y => ((L.confirmadas || {})[y.oc] || {}).tipo === 'mesclada')) { /* não põe outra mesclada antes de uma já confirmada */ it.tipo = 'mesclada'; it.bebs = bebs.map(b => b.id); it.aguardando = i === 0 && pendCiclo(); ultM = x.data; }
    else it.bebs = tira([]).slice(0, porVez).map(b => b.id);
    if (it.tipo !== 'mesclada') it.bebs.forEach(id => { v[id] = x.data; e[id] = ''; }); /* revisor: a coleta atrasada não pode deixar quem voltou na frente duas vezes */
    it.bebs = it.bebs.map(id => porId[id]).filter(Boolean); it.junto = it.junto.map(id => porId[id]).filter(Boolean);
    it.troca = it.troca.map(t => ({ sai: (S.bebs || []).find(b => b.id === t.sai) || { codigo: '?' }, entra: porId[t.entra] }));
    out.push(it);
  });
  return out;
}
function afItem(oc) { const l = pjPendentes(pjLegado(), 60), i = l.findIndex(x => x.oc === oc); return i < 0 ? null : afFila(Math.max(AF_N, i + 1))[i] || null; }
/* recoleta: o próximo da fila que vai junto (só os pontos rk já marcados) */
function afJunto(rk) { const rs = agRecoletasPend().filter(r => rk[r.key]), rb = new Set(rs.reduce((a, r) => a.concat(afRecBebs(r)), [])), rod = agBebs().filter(b => rb.has(b.id)).length;
  return rod ? afOrdem().filter(b => !rb.has(b.id)).slice(0, Math.max(0, agPorVez() - rod)) : []; }
/* o que a confirmação guarda (aguapj.js, pj-conf do projeto legado) */
function afCongela(oc) { const it = afItem(oc); return it ? { tipo: it.tipo, bebIds: it.bebs.map(b => b.id), recKeys: it.recs.map(r => r.key) } : {}; }
const afCods = l => l.map(b => b.codigo).join(', ');
function afTxt(it) {
  if (!it) return 'nenhum bebedouro';
  if (it.tipo === 'mesclada') return 'Mesclada · todos os bebedouros (' + it.bebs.length + ')';
  if (it.tipo === 'recoleta') return 'Recoleta · ' + (afCods(it.bebs.filter(b => it.junto.indexOf(b) < 0)) || '—') + (it.junto.length ? ' + ' + afCods(it.junto) + ' da fila' : '');
  return 'Rodízio · ' + (afCods(it.bebs) || 'nenhum bebedouro');
}
/* gaveta do projeto "Rodízio dos bebedouros": as próximas 4 */
function afFilaHTML() {
  const l = afFila(AF_N); if (!l.length) return '';
  return '<p class="gv-h">Próximas coletas</p><div class="af-l">' + l.map(it => '<div class="pj-oc af-i ' + esc(it.sit) + '"><span class="pj-ot"><b>' + esc(pjDataTxt(it)) + '</b><small>' + esc(afTxt(it)) + '</small>' +
    (it.troca.length ? '<small class="af-tr">' + esc(it.troca.map(t => t.sai.codigo + ' saiu do rodízio: entra ' + (t.entra ? t.entra.codigo : '—')).join(' · ')) + '</small>' : '') +
    (it.aguardando ? '<small class="af-tr">espera os resultados da volta</small>' : '') + '</span>' + pjSitPill(it) + '</div>').join('') + '</div>' +
    '<p class="ag-dc">A fila se refaz sozinha: quem está há mais tempo sem coleta vai primeiro; a mesclada vem depois que todos passaram; a confirmada guarda a lista.</p>';
}

/* ======================= Pontos de água: bebedouros no rodízio ======================= */
const afClSit = b => ((typeof CL_SIT_BEB !== 'undefined' && CL_SIT_BEB[b.situacao]) || [b.situacao || 'Inativo'])[0];
const afBebSit = b => agBebs().some(x => x.id === b.id) ? ['No rodízio', 'ok'] : b.situacao !== 'ativo' ? [afClSit(b) + ' no Cloro', ''] : ['Fora do rodízio', 'wa'];
function afBebsLinhas() { /* linhas da tabela Coletas › Cadastros › Pontos de água (cadcol.js, ccPontos) */
  return (S.bebs || []).filter(b => b.situacao !== 'recusado' && b.situacao !== 'pendente').sort((a, b) => agCmp(a.codigo, b.codigo))
    .map(b => ({ id: 'beb:' + b.id, nome: b.codigo, tipo: 'bebedouro', local: b.local || '', ativo: b.situacao === 'ativo', _beb: b }));
}
function afBebAbre(id) { /* tocar na linha de um bebedouro: só o ativo no Cloro muda na água */
  if (String(id).indexOf('beb:') !== 0) return false; const b = (S.bebs || []).find(x => x.id === id.slice(4));
  if (b && b.situacao === 'ativo' && isSup(S.user)) lcAbrir({ k: 'afMx', id: b.id, sai: agBebs().some(x => x.id === b.id), motivo: '' }, null);
  else if (b) aviso(b.codigo + ' está em "' + afClSit(b) + '" no Cloro: volta à água quando voltar a Ativo lá.');
  return true;
}
LC_FORM.afMx = f => { const b = (S.bebs || []).find(x => x.id === f.id); if (!b) return null; const sai = f.sai;
  return { ico: 'frasco', sub: b.codigo + (b.local ? ' · ' + b.local : ''), titulo: sai ? 'Tirar do rodízio da água' : 'Voltar ao rodízio da água', corpo: lcMsg() +
    lcAv(sai ? 'Sai da fila da água. Se estava numa coleta, mesmo confirmada, o próximo da fila entra no lugar. Continua no Cloro.' : 'Volta à fila da água e vai na primeira coleta ainda não confirmada.') +
    agBl('Motivo', lcTx('motivo', f.motivo, 'obrigatório')), rodape: lcPe('af-mx-ok', sai ? 'Tirar do rodízio' : 'Voltar ao rodízio') }; };
async function afMxOk() {
  const f = S.fm, b = f && (S.bebs || []).find(x => x.id === f.id); if (!b || !isSup(S.user)) return;
  const mot = String(f.motivo || '').trim(); if (mot.length < 5) return lcErro('Escreva o motivo.');
  if (!lcTravar()) return;
  try {
    const p = await pjGarantir(pjLegado()), ref = 'beb:' + b.id, ts = nowISO(), quem = { motivo: mot, porId: S.user.id, porNome: S.user.nome, ts: ts };
    const pontos = (p.pontos || []).filter(r => r !== ref).concat(f.sai ? [] : [ref]);
    const o = { pontos: pontos, atualizadoEm: ts };
    if (f.sai) o.saidas = Object.assign({}, p.saidas || {}, { [b.id]: quem }); else o.entradas = Object.assign({}, p.entradas || {}, { [b.id]: ts });
    await Data.col('sv2_aguaproj').update(p.id, o); Object.assign(p, o);
    Audit.log({ acao: f.sai ? 'agua_rodizio_tirar' : 'agua_rodizio_voltar', entidade: 'agua_projeto', entidadeId: p.id, resumo: (f.sai ? 'Tirou ' : 'Voltou ') + b.codigo + (f.sai ? ' do' : ' ao') + ' rodízio da água: ' + mot });
    lcFim(); aviso(f.sai ? b.codigo + ' saiu do rodízio da água.' : b.codigo + ' voltou ao rodízio da água.');
  } catch (e) { lcErro(svErro(e)); }
}
document.addEventListener('click', ev => {
  const t = ev.target.closest && ev.target.closest('[data-act^="af-"]'); if (!t) return;
  const a = t.getAttribute('data-act');
  if (a === 'af-mx-ok') afMxOk();
});
