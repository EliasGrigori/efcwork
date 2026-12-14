/* ===== telas10.js ===== */
/* Monitoramento · telas10.js — v0.6.14: histórico dos parâmetros, situação das pragas e importação dos limites revisados.
   ITEM 382: toda mudança de parâmetro vira um registro (mon_historico), com "vale a partir de", quem, quando e motivo.
   ITEM 383: o histórico da praga e a consulta "o que valia numa data".
   ITEM 385: situação da praga: "a conferir" (veio como Conferir) e "falta preencher" (limite ou base em branco).
   ITEM 386: Pragas › Importar abre o arquivo da planilha revisada, mostra o que vai mudar e só grava com o Gravar. */

/* ---- situação ---- */
/* falta o limite: veio em branco e ninguém decidiu "sem limite"; falta a base: porcentagem sem avaliados por planta */
const faltaLim = i => !!i.aPreencher && !i.semLimite && !Sev.limitesDe(i, 'padrao');
const prgSit = p => ({ falta: !Sev.naoPinta(p) && (p.indicadores || []).some(i => faltaLim(i) || Sev.semBase(i)), conferir: !!p.conferir });
/* na lista, um selo só (no máximo duas informações por linha): a conferir, depois falta preencher, depois sem limite */
function prgSelos(p) {
  const s = prgSit(p);
  return s.conferir ? '<span class="prg-sl cf">a conferir</span>' : s.falta ? '<span class="prg-sl">falta preencher</span>' : semLimite(p) ? '<span class="prg-sl">sem limite</span>' : '';
}
const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
function prgAvisos(p) {
  const s = prgSit(p), inds = p.indicadores || [], semL = inds.filter(faltaLim).length, semB = inds.filter(i => Sev.semBase(i)).length;
  let h = prgDiverge(p);
  if (s.conferir) h += '<div class="aviso C prg-av"><div class="prg-av-t">' + ico('selo') + '<span><b>A conferir pelo agrônomo.</b> Veio marcada como Conferir na revisão dos limites.</span></div><div class="lin"><button class="btn" data-act="prgConf" data-v="' + esc(p.id) + '">' + ico('check') + 'Marcar como conferida</button></div></div>';
  if (s.falta) h += '<div class="aviso prg-av"><div class="prg-av-t">' + ico('lapis') + '<span><b>Falta preencher:</b> ' + [semL ? 'Controle e Dano em ' + plural(semL, 'indicador', 'indicadores') : '', semB ? 'avaliados por planta em ' + plural(semB, 'indicador', 'indicadores') : ''].filter(Boolean).join('; ') + '.</span></div>' +
    '<div class="lin"><button class="btn" data-act="prgEd" data-v="' + esc(p.id) + '">' + ico('lapis') + 'Preencher</button>' + (semL ? '<button class="btn" data-act="prgSemLim" data-v="' + esc(p.id) + '">Deixar sem limite</button>' : '') + '</div></div>';
  return h;
}

/* revisor B1: o cadastro e o histórico têm de dizer a mesma coisa para hoje; se não batem (duas edições ao mesmo tempo, ou uma gravação que falhou), avisa */
function prgDiverge(p) {
  const h = hojeStr(), l = (p.indicadores || []).filter(i => (i._hist || []).length && !Hist.igual(Hist.paramsDe(i), Hist.paramsDe(Sev.naData(i, h))));
  return l.length ? '<div class="aviso D prg-av"><div class="prg-av-t">' + ico('info') + '<span><b>O cadastro e o histórico não batem</b> em ' + esc(l.map(i => i.nome).join(', ')) + '. Pode ter sido uma edição feita em dois aparelhos ao mesmo tempo. Abra Editar, confira os números e salve: a mudança acerta os dois.</span></div></div>' : '';
}
/* ---- registro no histórico ---- */
function histRegistra(praga, ev, itens, op) {
  op = op || {};
  const r = { praga: praga.id, nomePraga: praga.nome, ev: ev, origem: op.origem || 'edicao', desde: op.desde || hojeStr(), em: new Date().toISOString(), por: usuario(), motivo: op.motivo || '', itens: itens || [] };
  return DB.col('historico').add(r, 'Histórico ' + praga.nome).catch(() => toast('O histórico não foi gravado'));
}
const fmtDA = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '';
const fmtHora = iso => { const d = new Date(iso); return isNaN(d) ? '' : String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const diaLocal = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function histItemHTML(r) {
  const dia = diaLocal(r.em), its = (r.itens || []).map(i => { const d = i.ev === 'semLimite' ? ['Fica sem limite (não pinta o mapa)'] : Hist.difs(i); return d.length ? '<div class="hl-ind"><b>' + esc(i.nome) + '</b>' + d.map(x => '<span>' + esc(x) + '</span>').join('') + '</div>' : ''; }).join('');
  return '<div class="hl-i"><div class="hl-t"><b>' + esc(Hist.EV[r.ev] || r.ev) + '</b><small>' + fmtDA(dia) + ' · ' + fmtHora(r.em) + (r.por ? ' · ' + esc(r.por) : '') + '</small></div>' +
    (r.desde && r.desde !== dia && (r.itens || []).length ? '<div class="hl-v">' + ico('relogio') + 'Vale a partir de ' + fmtDA(r.desde) + '</div>' : '') + its +
    (r.motivo ? '<div class="hl-m">Motivo: ' + esc(r.motivo) + '</div>' : '') + '</div>';
}
function prgHistResumo(p) {
  const l = Hist.daPraga(D.historico, p.id);
  return '<div class="hist-res"><div class="hist-h"><b>Histórico</b>' + (l.length ? '<button class="btn" data-act="prgHist" data-v="' + esc(p.id) + '">' + ico('historico') + 'Ver tudo (' + l.length + ')</button>' : '') + '</div>' +
    (l.length ? '<div class="hl">' + l.slice(0, 2).map(histItemHTML).join('') + '</div>' : '<p class="dica">Nenhuma mudança registrada ainda. Daqui para a frente, toda mudança fica guardada aqui, com a data em que passou a valer.</p>') + '</div>';
}
/* o histórico inteiro e a consulta de uma data */
function abrirHist(id) {
  const p = D.pragas.find(x => x.id === id); if (!p) return; const l = Hist.daPraga(D.historico, id), h = hojeStr();
  sheetTroca('sh', '<div class="top"><button class="ib" data-act="prgAb" data-v="' + esc(id) + '" aria-label="Voltar">' + ico('voltar') + '</button><h1>Histórico<small>' + esc(p.nome) + '</small></h1></div><div class="form larg">' +
    '<div class="hist-cons"><label class="fld"><span>O que valia numa data</span><input class="inp" type="date" id="hist-dt" value="' + h + '" max="' + h + '"></label><div id="hist-tb">' + histConsulta(p, h) + '</div></div>' +
    '<div class="gr0">Mudanças, da mais nova para a mais antiga</div><div class="hl">' + (l.length ? l.map(histItemHTML).join('') : '<p class="dica">Nenhuma mudança registrada.</p>') + '</div></div>');
  const dt = $('#hist-dt'); if (dt) dt.onchange = () => { const d = /^\d{4}-\d\d-\d\d$/.test(dt.value) && dt.value <= h ? dt.value : h; const tb = $('#hist-tb'); tb.innerHTML = histConsulta(p, d); entra(tb); };
}
function histConsulta(p, d) {
  const existia = i => { const h = i._hist || [], pr = h[0]; return !(pr && !pr.antes && pr.desde > d) && !(i._ate && d >= i._ate); };
  return '<div class="tbw"><table><tr><th>Indicador</th><th>Valia em ' + fmtDA(d) + '</th></tr>' + (p.indicadores || []).concat(p._tirados || []).filter(existia).map(i => { const x = Sev.naData(i, d); return '<tr><td>' + esc(x.nome) + '<small class="tb-s">' + esc(descInd(x)) + '</small></td><td>' + esc(limTxt(x)) + '</td></tr>'; }).join('') + '</table></div>';
}

/* ---- registro da mudança no formulário (praga que já existe) ---- */
function pgMudancaHTML() {
  const h = hojeStr();
  return '<div class="pg-mud"><div class="gr0">Registro da mudança</div><label class="fld"><span>Vale a partir de</span><input class="inp" type="date" id="pg-desde" value="' + h + '" max="' + h + '"></label>' +
    '<label class="fld"><span>Motivo</span><input class="inp" id="pg-motivo" placeholder="Ex.: época de chuva" autocomplete="off"></label><div id="pg-ret"></div>' +
    '<p class="dica">Vale para todos os parâmetros do formulário, a partir dessa data (inclusive as visitas desse dia). Os anteriores ficam guardados no histórico, e as visitas de antes continuam com eles.</p></div>';
}
function pgMudancaLe() {
  const h = hojeStr(), d = ($('#pg-desde') || {}).value || '', m = (($('#pg-motivo') || {}).value || '').trim();
  return { desde: /^\d{4}-\d\d-\d\d$/.test(d) && d <= h ? d : h, motivo: m };
}
function pgMudancaLiga() {
  const dt = $('#pg-desde'); if (!dt) return;
  dt.onchange = () => {
    const w = $('#pg-ret'), h = hojeStr(), d = pgMudancaLe().desde, p = D.pragas.find(x => x.id === PG.id); if (!w) return;
    if (!p) { w.innerHTML = ''; return; }
    const ids = (p.indicadores || []).map(i => i.id), n = D.visitas.filter(v => v.data >= d && (v.pontos || []).some(q => q.v && ids.some(k => q.v[k] != null))).length;
    /* revisor I3: a vigência é por dia; as visitas de hoje (feitas antes de salvar) também passam a usar os parâmetros novos */
    w.innerHTML = n ? '<div class="aviso C">' + plural(n, 'visita', 'visitas') + (d === h ? ' de hoje' : ' desde ' + fmtDA(d)) + ' passa' + (n === 1 ? '' : 'm') + ' a ser avaliada' + (n === 1 ? '' : 's') + ' com os parâmetros novos. As de antes continuam como estão.</div>' : ''; if (n) entra(w);
  };
}

/* ---- conferida e sem limite (ITEM 385) ---- */
function prgConfere(id) {
  const p = D.pragas.find(x => x.id === id); if (!p) return;
  DB.col('pragas').update(id, { conferir: false }, 'Praga ' + p.nome).catch(() => toast('Não foi salvo')); histRegistra(p, 'conferida', []);
  toast('Praga marcada como conferida'); setTimeout(() => prgReabre(id), 120);
}
function prgSemLim(id) {
  const p = D.pragas.find(x => x.id === id); if (!p) return; const itens = [];
  const inds = (p.indicadores || []).map(i => { if (!faltaLim(i)) return i; const o = Object.assign({}, i, { semLimite: true }); if (!Sev.semBase(o)) delete o.aPreencher; const P = Hist.paramsDe(i); itens.push({ ind: i.id, nome: i.nome, ev: 'semLimite', antes: P, depois: P }); return o; });
  if (!itens.length) return;
  DB.col('pragas').update(id, { indicadores: inds }, 'Praga ' + p.nome).catch(() => toast('A praga não foi salva: confira a conexão e tente de novo')); histRegistra(p, 'semLimite', itens);
  toast('Fica sem limite: é contada, mas não pinta o mapa'); setTimeout(() => prgReabre(id), 120);
}

/* ---- importar a planilha revisada (ITEM 386) ---- */
const IMP = { j: null, plano: null, arq: '', gravando: false };
function impAbre() { const f = $('#imp-arq'); if (f) { f.value = ''; f.click(); } }
async function impEscolhido(arq) {
  if (!arq) return; let j = null;
  try { j = JSON.parse(await arq.text()); } catch (e) { j = null; }
  const erros = j ? Carga.valida(j) : ['Não deu para ler o arquivo. Ele precisa ser o .json gerado da planilha de revisão.'];
  if (erros.length) { sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Importar limites<small>' + esc(arq.name) + '</small></h1></div><div class="form larg"><div class="aviso D"><b>O arquivo não pode ser importado.</b><br>' + erros.slice(0, 12).map(esc).join('<br>') + (erros.length > 12 ? '<br>e mais ' + (erros.length - 12) : '') + '</div></div><div class="rodape"><button class="btn" data-act="fecha">Fechar</button></div>'); return; }
  IMP.j = j; IMP.arq = arq.name; IMP.plano = Carga.plano(j, D.pragas, DB.novoId); impPrevia();
}
function impPrevia() {
  const pl = IMP.plano, r = pl.resumo, novas = pl.itens.filter(x => x.acao === 'nova'), atual = pl.itens.filter(x => x.acao === 'atualiza'), conf = pl.itens.filter(x => x.conflitos.length);
  const linha = x => { const d = x.doc || Object.assign({}, x.alvo, x.patch), s = prgSit(d); return '<div class="imp-l"><div class="g"><b>' + esc(x.nome) + '</b><small>' + esc(culturasTxt(d).replace(/^t/, 'T') + ' · ' + plural(x.acao === 'nova' ? d.indicadores.length : x.reg.length, 'indicador', 'indicadores')) + '</small></div>' + (s.conferir ? '<span class="prg-sl cf">a conferir</span>' : s.falta ? '<span class="prg-sl">falta preencher</span>' : '') + '</div>'; };
  const P = v => (Hist.TIPOS[v.tipo] || v.tipo) + (v.tipo === 'porcentagem' ? (v.base == null ? ' (base em branco)' : ' (' + v.base + ' por planta)') : '') + ', ' + (v.c == null ? 'sem limite' : 'Controle ' + String(v.c).replace('.', ',') + ' · Dano ' + String(v.d).replace('.', ','));
  const nada = !novas.length && !atual.length;
  /* revisor N2: praga nova cujo nome já existe no cadastro valendo para a mesma cultura (ex.: uma do catálogo para várias culturas) */
  const paree = novas.map(x => ({ nome: x.nome, ex: D.pragas.find(p => Catalogo.norm(p.nome) === Catalogo.norm(x.p.nome) && Catalogo.daCultura(p, (x.doc.culturas || [])[0] || '')) })).filter(x => x.ex);
  sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Importar limites<small>' + esc(IMP.j.titulo || IMP.arq) + '</small></h1></div><div class="form larg">' +
    '<div class="kv imp-kv"><span>Pragas novas</span><b>' + r.novas + '</b><span>Pragas que já existem e mudam</span><b>' + r.atualizadas + '</b><span>Indicadores</span><b>' + r.indicadores + '</b><span>Com Controle e Dano</span><b>' + r.comLimite + '</b><span>Falta preencher</span><b>' + r.falta + '</b><span>A conferir</span><b>' + r.conferir + '</b>' + (r.conflitos ? '<span>Não mudam</span><b>' + r.conflitos + '</b>' : '') + '</div>' +
    '<p class="dica">Nada é apagado. Limite que já existe no app não é trocado. Tudo fica no histórico, valendo a partir de hoje, e continua editável.</p>' +
    (conf.length ? '<div class="gr0">Não mudam: o app já tem outro limite</div>' + conf.map(x => x.conflitos.map(c => '<div class="imp-l"><div class="g"><b>' + esc(x.nome + ' · ' + c.nome) + '</b><small>No app: ' + esc(P(c.hoje)) + '. Na planilha: ' + esc(P(c.carga)) + '.</small></div></div>').join('')).join('') : '') +
    (paree.length ? '<div class="gr0">Atenção: já existe praga com o mesmo nome nesta cultura</div>' + paree.map(x => '<div class="imp-l"><div class="g"><b>' + esc(x.nome) + '</b><small>Já existe "' + esc(x.ex.nome) + '" (' + esc(culturasTxt(x.ex)) + '). As duas vão aparecer no Ponto.</small></div></div>').join('') : '') +
    (atual.length ? '<div class="gr0">Já existem e recebem o que falta</div>' + atual.map(linha).join('') : '') +
    (novas.length ? '<div class="gr0">Pragas novas</div>' + novas.map(linha).join('') : '') + (nada ? '<div class="aviso">O cadastro já está igual à planilha. Nada para gravar.</div>' : '') + '</div>' +
    '<div class="rodape">' + (nada ? '<button class="btn" data-act="fecha">Fechar</button>' : '<button class="btn" data-act="fecha">Cancelar</button><button class="btn pr" data-act="impGrava">' + ico('importar') + 'Gravar ' + plural(novas.length + atual.length, 'praga', 'pragas') + '</button>') + '</div>'); /* v0.6.28 · ITEM 462 */
}
function impGrava() {
  const pl = IMP.plano; if (!pl || IMP.gravando) return; IMP.gravando = true; let n = 0;
  const op = { origem: 'planilha', desde: hojeStr(), motivo: IMP.j.titulo || 'Planilha de limites' };
  try {
    pl.itens.forEach(x => {
      const falhou = () => toast('Uma praga não foi gravada (' + x.nome + '): confira a conexão e importe de novo; o que já entrou não duplica');
      if (x.acao === 'nova') { DB.col('pragas').set(x.id, x.doc, 'Praga ' + x.nome).catch(falhou); histRegistra({ id: x.id, nome: x.nome }, 'importada', x.reg, op); n++; }
      else if (x.acao === 'atualiza') { DB.col('pragas').update(x.id, x.patch, 'Praga ' + x.nome).catch(falhou); if (x.reg.length) histRegistra({ id: x.id, nome: x.nome }, 'importada', x.reg, op); n++; }
    });
  } finally { IMP.gravando = false; }
  IMP.j = IMP.plano = null; voltar(); toast(plural(n, 'praga gravada', 'pragas gravadas')); setTimeout(() => { prgFiltroRefaz(); prgRefaz(true); }, 80);
}

