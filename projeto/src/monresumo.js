/* EFCwork · monresumo.js — Relatórios › Monitoramento (v0.6.96). Prefixo: mr.
   Ideia 892 do segundo levantamento (aprovada em 07/12): o resumo do dia do monitoramento de pragas, em texto pronto para o WhatsApp
   (sem foto), com Copiar e Compartilhar. Na proposta de 09/12 (ITEM 951) ficava no Monitoramento; o Elias pediu em 09/12 11:33:
   "esse resumo aí ele vai ser no Cwork; essa parte mais administrativa pode ser tudo no Cwork". Questionário de 10/12: Relatórios ›
   Monitoramento (escolhe o dia e vê o resumo); quem vê: quem tem o Monitoramento (mnLiga).
   Só leitura: lê mon_visitas (dos últimos 180 dias) e mon_pragas (o que o Monitoramento grava) e sv2_talhoes (código e metodologia), só com a aba aberta.
   Revisor novo de 10/12 (A1 a A10): talhões pela própria escuta, nova tentativa em erro, escuta desligada fora da aba, ordem das pragas e de quem foi.
   "Tempo" é a soma do tempo de cada visita (duas pessoas ao mesmo tempo contam as duas). Nada novo no
   Firebase. A situação usa a mesma regra do Monitoramento (monsev.js, Sev): o talhão fica com a pior praga do dia (as visitas do mesmo
   dia e talhão entram juntas); "acima do limite" = praga em Controle ou Dano. Diferença conhecida: o histórico dos limites (mon_historico)
   não entra; vale o limite de hoje. */
const mrVe = () => typeof mnLiga === 'function' && mnLiga();
Object.assign(S, { mr: { dia: '', vis: null, pragas: null, tal: null, moscas: null, fixos: null, cfg: null, err: {}, ouv: null } }); /* v0.6.99: moscas, fixos e cfg para a parte Mosca (monmosca.js) */
const MR_DIAS = 60, MR_JANELA = 180, MR_SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const mrDiaTxt = d => MR_SEM[new Date(d + 'T12:00:00').getDay()] + ', ' + d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4);
const mrHoras = m => { m = Math.round(+m || 0); return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; };
/* revisor A1: os talhões vêm da própria escuta (quem tem só o Monitoramento não carrega o cadastro de Coletas; todo usuário ativo lê sv2_talhoes) */
const mrTal = id => (S.mr.tal || S.talhoes || []).find(t => t.id === id) || null;
const mrNaAba = () => S.rota.area === 'relatorios' && S.rota.aba === 'monitoramento';

/* escuta só enquanto a aba está aberta (revisor A3): ao sair da aba, da conta ou perder o acesso, desliga.
   As visitas vêm só dos últimos 180 dias (a lista mostra os 60 dias mais novos com visita). Erro da nuvem: avisa e tenta de novo em 15 s (revisor A2). */
function mrLiga() {
  if (S.mr.ouv || !mrVe()) return; const offs = []; let vivo = true, tenta = null;
  const re = () => { if (vivo && mrNaAba()) render(); };
  const ouve = (col, k, o) => {
    let off = null;
    const liga = () => { if (!vivo) return; try { off = Data.col(col).watch(l => { S.mr[k] = l || []; delete S.mr.err[k]; re(); }, Object.assign({}, o || {}, { onError: e => { off = null; S.mr.err[k] = String((e && e.code) || 'erro'); re(); clearTimeout(tenta); tenta = setTimeout(() => { if (vivo) liga(); }, 15000); } })); } catch (e) { S.mr.err[k] = 'erro'; re(); } };
    liga(); offs.push(() => { try { off && off(); } catch (e) {} });
  };
  ouve('mon_visitas', 'vis', { order: 'data', desde: addDias(hojeISO(), -MR_JANELA) }); ouve('mon_pragas', 'pragas'); ouve('sv2_talhoes', 'tal');
  ouve('mon_moscas', 'moscas', { order: 'data', desde: addDias(hojeISO(), -365) }); ouve('mon_fixos', 'fixos'); ouve('mon_config', 'cfg'); /* v0.6.99: a parte Mosca */
  S.mr.ouv = () => { vivo = false; clearTimeout(tenta); offs.forEach(f => f()); S.mr.ouv = null; S.mr.vis = null; S.mr.pragas = null; S.mr.tal = null; S.mr.moscas = null; S.mr.fixos = null; S.mr.cfg = null; S.mr.err = {}; };
}
const mrDesliga = () => { if (S.mr.ouv && (!mrVe() || !mrNaAba())) S.mr.ouv(); };
window.addEventListener('hashchange', () => setTimeout(mrDesliga, 0));
setInterval(mrDesliga, 3000);
/* os dias com visita, do mais novo para o mais velho (até 60) */
function mrDias() {
  const n = {}; (S.mr.vis || []).forEach(v => { if (v && v.areaId && /^\d{4}-\d\d-\d\d$/.test(v.data || '')) n[v.data] = (n[v.data] || 0) + 1; });
  return Object.keys(n).sort().reverse().slice(0, MR_DIAS);
}
/* o resumo de um dia */
function mrDados(d) {
  const vs = (S.mr.vis || []).filter(v => v && v.data === d && v.areaId), por = {}, pragas = S.mr.pragas || [];
  vs.forEach(v => (por[v.areaId] = por[v.areaId] || []).push(v));
  const tal = Object.keys(por).map(id => { const t = mrTal(id); return { id, nome: t ? (t.codigo || id) : (por[id][0].areaNome || id), met: (t && t.metodologia) || 'padrao' }; })
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR', { numeric: true }));
  const pts = vs.reduce((s, v) => s + ((v.pontos || []).length), 0), min = vs.reduce((s, v) => s + (+v.minutos || 0), 0);
  const dano = [], acima = {}, ordemP = [];
  tal.forEach(a => {
    const j = Sev.juntaDia(por[a.id]);
    if (Sev.nivelArea(j, pragas, a.met) === 'D') dano.push(a.nome);
    pragas.forEach(g => { const n = Sev.nivelPraga(j, g, a.met); if (n !== 'C' && n !== 'D') return; if (!acima[g.nome]) { acima[g.nome] = []; ordemP.push(g.nome); } acima[g.nome].push(a.nome + ' (' + Sev.NOMES[n] + ')'); });
  });
  /* revisor A4: primeiro as pragas com algum talhão em Dano, depois as outras, em ordem de nome */
  const temD = k => acima[k].some(x => / \(Dano\)$/.test(x)); ordemP.sort((x, y) => (temD(y) - temD(x)) || String(x).localeCompare(String(y), 'pt-BR'));
  /* revisor A6: "Quem foi" na ordem da hora de início, como o Monitoramento junta o dia */
  const quem = []; vs.slice().sort((x, y) => String(x.inicio || '\uffff').localeCompare(String(y.inicio || '\uffff')) || String(x.id).localeCompare(String(y.id))).forEach(v => { const q = String(v.executor || '').trim(); if (q && quem.indexOf(q) < 0) quem.push(q); });
  return { d, tal, pts, min, dano, acima, ordemP, quem };
}
function mrTexto(d) {
  const r = mrDados(d), L = [], e = S.empresa || {};
  L.push('Monitoramento de pragas' + (e.nome ? ' · ' + e.nome : '')); L.push(mrDiaTxt(d)); L.push('');
  L.push('Talhões visitados: ' + r.tal.length + (r.tal.length ? ' (' + r.tal.map(a => a.nome).join(', ') + ')' : ''));
  L.push('Pontos: ' + r.pts); L.push('Tempo: ' + mrHoras(r.min));
  L.push('Em Dano: ' + (r.dano.length ? r.dano.join(', ') : 'nenhum'));
  L.push('Acima do limite:' + (r.ordemP.length ? '' : ' nenhuma praga'));
  r.ordemP.forEach(k => L.push('- ' + k + ': ' + r.acima[k].join(', ')));
  if (r.quem.length) { L.push(''); L.push('Quem foi: ' + r.quem.join(', ')); }
  return L.join('\n');
}

/* v0.6.99 · Mosca na Cwork (decisões de 15/12): a aba Monitoramento tem duas partes, Resumo do dia e Mosca, uma por vez, trocadas pela
   lista da própria aba (a mesma das tabelas com partes, v0.6.92); abre na última escolhida, neste aparelho (cw-tbparte-mr-pt) */
TB['mr-pt'] = { id: 'mr-pt', titulo: 'Monitoramento', linhas: [], grupos: { v: () => null, ordem: [['dia', 'Resumo do dia'], ['mosca', 'Mosca-das-frutas']], semN: true, semTodos: true } };
const mrParte = () => tbParte(TB['mr-pt']);
const MR_MARCA = '<i class="tb-pdm" data-tbpd="mr-pt" style="display:none"></i>';
function mrTela() {
  mrLiga(); const f = S.mr, mosca = mrParte() === 'mosca';
  const c = mosca ? cabecalho({ titulo: 'Mosca-das-frutas', abaNome: 'Monitoramento' }) + MR_MARCA : cabecalho({ titulo: 'Resumo do dia do monitoramento', abaNome: 'Monitoramento' }) + MR_MARCA;
  const er = Object.keys(f.err).filter(k => (mosca ? ['moscas', 'fixos', 'cfg', 'tal'] : ['vis', 'pragas', 'tal']).indexOf(k) >= 0).map(k => f.err[k]);
  if (er.indexOf('permission-denied') >= 0) return c + '<section class="pn"><div class="vazio">' + ic('nuvem') + '<b>A nuvem recusou a leitura do Monitoramento.</b><span>Falta colar as regras do Monitoramento no Firebase (Firestore › Regras). Tentando de novo a cada 15 segundos.</span></div></section>';
  if (er.length) return c + '<section class="pn"><div class="vazio">' + ic('nuvem') + '<b>Não deu para ler o Monitoramento agora.</b><span>Tentando de novo a cada 15 segundos.</span></div></section>';
  if (mosca) return f.moscas == null || f.fixos == null || f.cfg == null || f.tal == null ? c + '<section class="pn"><div class="vazio">' + ic('relogio') + '<b>Buscando as armadilhas…</b></div></section>' : mmTela(MR_MARCA);
  if (f.vis == null || f.pragas == null || f.tal == null) return c + '<section class="pn"><div class="vazio">' + ic('relogio') + '<b>Buscando as visitas…</b></div></section>';
  const dias = mrDias();
  if (!dias.length) return c + '<section class="pn"><div class="vazio">' + ic('lista') + '<b>Nenhuma visita do monitoramento ainda.</b><span>As visitas são feitas no Monitoramento.</span></div></section>';
  if (dias.indexOf(f.dia) < 0) f.dia = dias[0];
  const ops = dias.map(d => { const n = (S.mr.vis || []).filter(v => v.data === d && v.areaId).map(v => v.areaId).filter((x, i, l) => l.indexOf(x) === i).length; return [d, (d === hojeISO() ? 'Hoje, ' : '') + mrDiaTxt(d) + ' · ' + n + (n === 1 ? ' talhão' : ' talhões')]; });
  const t = mrTexto(f.dia);
  return c + '<div class="mr">' +
    '<div class="sm-bar"><div class="mr-dia" role="group" aria-label="Dia do resumo">' + ddHTML('mr:dia', f.dia, ops) + '</div></div>' +
    '<section class="pn mr-pn"><div class="mr-txt" id="mr-txt">' + esc(t) + '</div>' +
    '<div class="mr-bts"><button type="button" class="bt" data-act="mr-copia">' + ic('copia') + 'Copiar</button><button type="button" class="bt pr" data-act="mr-comp">' + ic('envia') + 'Compartilhar</button></div></section></div>';
}
const mrQual = TELAS.relatorios;
TELAS.relatorios = aba => aba === 'monitoramento' ? (mrVe() ? mrTela() : '') : (mrQual ? mrQual(aba) : '');

/* ---------- Copiar e Compartilhar ---------- */
function mrCopiaTxt(t) {
  const fb = () => { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); return ok; };
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => true, () => fb());
  return Promise.resolve(fb());
}
const mrNaTela = () => { const e = document.getElementById('mr-txt'); return e ? e.textContent : mrTexto(S.mr.dia); }; /* revisor A8: o que a pessoa está vendo */
function mrCopia() { const t = mrNaTela(); return mrCopiaTxt(t).then(ok => aviso(ok ? 'Resumo copiado. Cole no WhatsApp.' : 'Não deu para copiar. Selecione o texto e copie.')); }
function mrComp() {
  const t = mrNaTela();
  if (navigator.share) return navigator.share({ text: t }).catch(e => { if (!(e && e.name === 'AbortError')) return mrCopia(); });
  return mrCopia(); /* sem a lista do aparelho (PC): copia */
}
DD_AO.mr = (k, v) => { if (k !== 'dia') return; S.mr.dia = v; render(); };
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-act^="mr-"]'); if (!t) return;
  const a = t.getAttribute('data-act');
  if (a === 'mr-copia') mrCopia(); else if (a === 'mr-comp') mrComp();
});
