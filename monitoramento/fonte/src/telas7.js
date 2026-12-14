/* ===== telas7.js ===== */
/* Monitoramento · telas7.js — v0.6.10 · Atividades: os monitoramentos e anotações recentes, por dia, e a tabela dos talhões.
   Função vista na Cropwise (Protector › Linha do tempo: "Atividades recentes" e "Tabela"); o visual é o do app. Prefixo: AT/at. */
const AT = { aba: 'rec', busca: '' };
const AT_DIAS = 30;
/* busca sem acento e sem maiúscula ("acai" acha "Açaí") */
const semAcento = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const atBate = (...ts) => { const q = semAcento(AT.busca).trim(); return !q || ts.some(t => semAcento(t).indexOf(q) >= 0); };
const plantasTxt = n => n + (n === 1 ? ' ponto' : ' pontos'); /* v0.6.30 · ITEM 472 */
const haCult = a => virg(a.haDig || a.ha) + ' ha' /* v0.6.27 · ITEM 439: os digitados */ + (a.cultura ? ' · ' + a.cultura : '');
/* nome do dia no cabeçalho: Hoje, Ontem, ou "sex, 21/11" */
function atDiaTxt(d) {
  const n = Sev.diasDesde(d, hojeStr());
  return (n === 0 ? 'Hoje' : n === 1 ? 'Ontem' : NS[new Date(d + 'T12:00:00Z').getUTCDay()]) + ', ' + fmtD(d);
}
/* as atividades dos últimos 30 dias: um monitoramento por área e por dia (as visitas do mesmo dia juntas, como na tela da área)
   e cada anotação. A mais recente primeiro. */
function atividadesRecentes() {
  const hoje = hojeStr(), lim = addDias(hoje, -(AT_DIAS - 1)), m = {}, l = [];
  /* revisor 11: talhão encerrado continua nas Recentes (sem abrir a área, que não existe mais no mapa) */
  const acha = id => area(id) || (D.encerradas || []).concat(D.pousio || []).find(x => x.id === id) || null;
  D.visitas.forEach(v => { if (!v.data || v.data < lim || v.data > hoje) return; const a = acha(v.areaId); if (!a) return;
    const k = v.data + '|' + a.id; (m[k] = m[k] || { tipo: 'mon', data: v.data, a, vs: [] }).vs.push(v); });
  Object.keys(m).forEach(k => { const x = m[k], j = Sev.juntaDia(x.vs);
    x.n = (j.pontos || []).length; x.nivel = Sev.nivelArea(j, D.pragas, x.a.metodologia) || 'S';
    x.hora = x.vs.reduce((h, v) => (String(v.fim || v.inicio || '') > h ? String(v.fim || v.inicio || '') : h), ''); l.push(x); });
  D.notas.forEach(n => { if (!n.data || n.data < lim || n.data > hoje) return; const t = n.areaId ? D.talhoes.find(x => x.id === n.areaId) : null; l.push({ tipo: 'nota', data: n.data, a: n.areaId ? acha(n.areaId) : null, onde: t ? t.codigo : n.areaId || '', nota: n, hora: '' }); });
  /* revisor 10: a anotação não tem hora; no mesmo dia, vem depois dos monitoramentos */
  return l.sort((x, y) => (x.data < y.data ? 1 : x.data > y.data ? -1 : x.hora < y.hora ? 1 : x.hora > y.hora ? -1 : 0));
}
function atRecentesHTML() {
  const l = atividadesRecentes().filter(x => (x.tipo === 'mon' ? atBate(x.a.nome, x.a.cultura) : atBate(x.nota.assunto, x.a && x.a.nome)));
  if (!l.length) return '<div class="at-vazio">' + (AT.busca ? 'Nada encontrado com essa busca nos últimos ' + AT_DIAS + ' dias.' : 'Nenhum monitoramento nem anotação nos últimos ' + AT_DIAS + ' dias.') + '</div>';
  let dia = '', h = '';
  l.forEach(x => {
    if (x.data !== dia) { dia = x.data; h += '<div class="gr">' + atDiaTxt(dia) + '</div>'; }
    /* revisor 7: a situação aparece escrita (pílula), não só pela cor; à esquerda, o ícone da atividade */
    if (x.tipo === 'mon') { const enc = !!x.a.encerrado, tag = enc ? 'div' : 'button';
      h += '<' + tag + ' class="row"' + (enc ? '' : ' data-act="atAbre" data-v="' + esc(x.a.id) + '" data-d="' + x.data + '"') + '><span class="at-ic" aria-hidden="true">' + ico('pino') + '</span><div class="g"><b>' + esc(x.a.nome) + '</b><small>' + esc(enc ? 'encerrado · ' + plantasTxt(x.n) : haCult(x.a) + ' · ' + plantasTxt(x.n)) + '</small></div><span class="pil ' + x.nivel + '">' + NOMESEV[x.nivel] + '</span></' + tag + '>'; }
    else h += '<div class="row at-nota"><span class="at-ic" aria-hidden="true">' + ico('nota') + '</span><div class="g"><b>' + esc(x.nota.assunto) + '</b><small>Anotação · ' + esc(x.a ? x.a.nome : x.onde || 'sem área') + '</small></div></div>';
  });
  return h;
}
/* ---- tabela dos talhões: v0.7.27 (ITENS 906 e 908) · a TABELA PADRÃO da Cwork (tabela.js): as colunas separadas, o filtro e a ordem
   no título de cada coluna, a largura que se arrasta; os filtros soltos (Cultura e Situação) saíram ---- */
const atPivo = a => { const pv = a.pivoId && pivo(a.pivoId); if (pv) return pv.nome || ''; const t = (D.talhoes || []).find(x => x.id === a.id || x.codigo === a.nome); return (t && t.pivo) || ''; };
function atLinhas() {
  return D.areas.map(a => {
    const ds = DIAS(a), d = ds.length ? diaDe(a, 0) : null, nv = nivelFiltro(a, 'todas');
    return { id: a.id, a, data: d ? d.data : '', n: d ? d.pontos.length : 0, nivel: nv, est: d ? estVisita(d.v, null) : null }; /* v0.7.40: o estádio da área */
  });
}
const AT_PESO = { D: 0, C: 1, E: 2, S: 3, V: 4, X: 5, F: 6 };
const atHa = a => +(a.haDig || a.ha) || 0; /* v0.6.27 · ITEM 439: os digitados */
const atQuando = d => { const dd = Sev.diasDesde(d, hojeStr()); return dd < 0 ? 'data à frente' : dd === 0 ? 'hoje' : dd === 1 ? 'ontem' : 'há ' + plDias(dd); };
const atNomeCmp = (x, y) => String(x.a.nome).localeCompare(String(y.a.nome), 'pt-BR', { numeric: true });
function atCfg() {
  return { id: 'ativ', titulo: 'Atividades', comPragas: true, unidade: 'talhões', unidade1: 'talhão', vazio: 'Nenhum talhão com lugar no mapa ainda.', ocultasCel: ['cul', 'piv', 'ha', 'est'],
    linhas: atLinhas().filter(r => atBate(r.a.nome, r.a.cultura)), chave: r => r.id,
    /* sem ordem escolhida: a visita mais recente primeiro */
    ordemPadrao: (x, y) => (x.data < y.data ? 1 : x.data > y.data ? -1 : atNomeCmp(x, y)),
    cols: [
      { k: 'nome', rot: 'Talhão', fixa: true, v: r => r.a.nome, html: r => '<b class="tb-nm">' + esc(r.a.nome) + '</b>', cls: 'forte' },
      { k: 'cul', rot: 'Cultura', v: r => r.a.cultura || '' },
      { k: 'piv', rot: 'Pivô', v: r => atPivo(r.a) },
      { k: 'ha', rot: 'Hectares', tipo: 'num', dec: 2, v: r => atHa(r.a) || null },
      { k: 'ult', rot: 'Última', tipo: 'data', v: r => r.data || '', html: r => r.data ? fmtD(r.data) + '<small>' + atQuando(r.data) + '</small>' : '<span class="tb-nada">sem visita</span>' },
      { k: 'pts', rot: 'Pontos', tipo: 'num', v: r => r.data ? r.n : null },
      { k: 'est', rot: 'Estádio', v: r => (r.est == null ? '' : ESTADIOS[r.est][1]) }, /* v0.7.40: o estádio da área da última visita (vai para a planilha) */
      { k: 'sit', rot: 'Situação', v: r => NOMESEV[r.nivel] || '', ord: r => AT_PESO[r.nivel], html: r => '<span class="pil ' + r.nivel + '">' + NOMESEV[r.nivel] + '</span>' }],
    aoClicar: id => { const r = atLinhas().find(x => x.id === id); if (!r || r.a.encerrado) return; layers.length = 0; S.stack.push({ t: 'area', p: { id, dia: r.data || null } }); mostrar(1); },
    redesenha: () => atLista() };
}
const atTabelaHTML = () => tbHTML(atCfg());
T.ativ = () => '<div class="tela" data-s="ativ">' + topo('Atividades', 'Monitoramentos dos últimos ' + AT_DIAS + ' dias e talhões') +
  '<div class="at-bar"><div class="seg2 at-seg" role="group" aria-label="Ver como"><button data-act="atAba" data-v="rec">Recentes</button><button data-act="atAba" data-v="tab">Tabela</button></div>' +
  '<label class="at-q">' + ico('lupa') + '<input class="inp" id="at-q" type="search" placeholder="Buscar" aria-label="Buscar talhão ou anotação" autocomplete="off"></label></div>' +
  /* v0.7.25 · ITENS 879 e 881: as abas e a busca ficam paradas com o cabeçalho; os filtros rolam e somem; o título das colunas fica preso */
  '<div class="at-rola" id="at-r"><div class="lista" id="at-l"></div></div></div>';
/* ITEM 877: na aba Tabela, os números do que está na tabela (com os filtros das colunas) */
CAB_INFO.ativ = () => { if (AT.aba !== 'tab' || !TB.ativ) return []; const l = tbFiltrar(TB.ativ); return [['Talhões', l.length], ['Hectares', virg(l.reduce((s, r) => s + atHa(r.a), 0))]]; };
function atLista(anima) {
  const l = $('#at-l'), r = $('#at-r'); if (!l) return;
  $$('.at-seg button').forEach(b => { const on = b.dataset.v === AT.aba; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
  if (r) r.classList.toggle('at-tab', AT.aba === 'tab');
  /* a tabela redesenhada guarda a rolagem dela (filtrar no menu da coluna não pode mandar a tabela para o topo) */
  const w = l.querySelector('.tb-w'), sx = w ? w.scrollLeft : 0, sy = w ? w.scrollTop : 0;
  /* revisor 6: trocar de aba e buscar fazem a lista entrar em 150 ms (opacidade); dado novo chegando troca sem piscar */
  const novo = AT.aba === 'tab' ? atTabelaHTML() : atRecentesHTML(); if (l.innerHTML === novo) return; l.innerHTML = novo;
  const w2 = l.querySelector('.tb-w'); if (w2 && !anima) { w2.scrollLeft = sx; w2.scrollTop = sy; }
  if (anima) entra(l);
}
/* troca de aba: a lista entra suave (opacidade, 150 ms) e volta ao topo */
function atAba(v) { if (v === AT.aba) return; AT.aba = v; const l = $('#at-r'); if (l) l.scrollTop = 0; atLista(true); }
const refAtiv = () => atLista();
I.ativ = n => {
  const q = $('#at-q'); q.value = AT.busca; let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { AT.busca = q.value; atLista(true); }, 150); });
  atLista();
};

